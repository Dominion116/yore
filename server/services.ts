import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import type { z } from 'zod'
import { one, run } from './db'

/*
 * The four services Yore uses. They are reached through the Sprite's gateway, which adds the keys,
 * so no key is ever on this machine. YORE_FAKE=1 replaces them with stand-ins for work on a PC.
 */
export const FAKE = process.env.YORE_FAKE === '1'
const GATEWAY = process.env.YORE_GATEWAY ?? 'http://sprite.internal/v1/gateway'
const INDEX = 'yore-memory'
/** Heather, one of Deepgram's Flux voices. Yore keeps the sound files of each voice apart, so a change takes effect at once. */
export const VOICE = 'flux-heather-en'
const MODEL = process.env.YORE_MODEL ?? 'claude-sonnet-5-6'
const DAILY_USD = Number(process.env.YORE_DAILY_USD ?? 2)

type Provider = 'deepgram' | 'anthropic' | 'pinecone' | 'box'
let found: Promise<Map<string, string>> | undefined

async function base(provider: Provider): Promise<string> {
  found ??= fetch(`${GATEWAY}/list`, { signal: AbortSignal.timeout(10_000) })
    .then(async (r) => {
      const { connections = [] } = (await r.json()) as { connections?: { gateway_base_url: string }[] }
      return new Map(connections.map((c) => [c.gateway_base_url.split('/').at(-2)!, c.gateway_base_url]))
    })
  try {
    const url = (await found).get(provider)
    if (url) return url
  } catch {
    // Reported below, and looked up again next time.
  }
  found = undefined
  throw Object.assign(new Error(`${provider} isn't connected to this Sprite`), { status: 503 })
}

/** How long to wait before each new try. Together they are about as long as someone will wait for a question. */
const PAUSES = [300, 800, 1800, 3500]

/** Connectors can fail for a few seconds after the Sprite wakes. A slow answer isn't tried again, because someone is waiting. */
async function persist<T>(work: () => Promise<T>, tries = PAUSES.length + 1): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await work()
    } catch (error) {
      const { status } = error as { status?: number }
      const slow = error instanceof Anthropic.APIConnectionTimeoutError
      const brief = status === undefined ? error instanceof TypeError || error instanceof Anthropic.APIConnectionError : status >= 500 || status === 429
      if (slow || !brief || i + 1 >= tries) throw error
      await new Promise((r) => setTimeout(r, PAUSES[i]))
    }
  }
}

async function call(provider: Provider, path: string, init: RequestInit & { ms?: number } = {}): Promise<Response> {
  const { ms = 30_000, ...rest } = init
  const response = await fetch((await base(provider)) + path, { ...rest, signal: AbortSignal.timeout(ms) })
  if (response.ok) return response
  // The body can repeat what someone said, so only the status is kept.
  await response.body?.cancel()
  throw Object.assign(new Error(`${provider} answered ${response.status}`), { status: response.status })
}

const spent = (what: string, amount: number, usd: number, sessionId: string | null) => run('INSERT INTO spending VALUES (?, ?, ?, ?, ?)', Date.now(), sessionId, what, Math.round(amount), usd)

// ---- Deepgram: hearing and speaking

export type Heard = { transcript: string; seconds: number; words: { word: string; start: number; end: number }[] }

/** `names` are spellings the family gave, such as places, which Deepgram then listens out for. */
export async function listen(audio: Buffer, type: string, sessionId: string | null, names: string[] = []): Promise<Heard> {
  if (FAKE) {
    const transcript = 'We lived above the bakery on Quay Street, and my grandmother Ada was up at four every morning.'
    return { transcript, seconds: 6, words: transcript.split(' ').map((word, i) => ({ word, start: i * 0.2, end: i * 0.2 + 0.18 })) }
  }
  // mip_opt_out keeps the recording out of Deepgram's model training.
  const response = await persist(() => call('deepgram', `/v1/listen?model=nova-3&language=en-GB&smart_format=true&mip_opt_out=true${names.map((n) => `&keyterm=${encodeURIComponent(n)}`).join('')}`, { method: 'POST', headers: { 'content-type': type }, body: new Uint8Array(audio), ms: 90_000 }))
  const result = (await response.json()) as { metadata: { duration: number }; results: { channels: { alternatives: { transcript: string; words: { punctuated_word?: string; word: string; start: number; end: number }[] }[] }[] } }
  const best = result.results.channels[0]?.alternatives[0]
  spent('deepgram-listen-seconds', result.metadata.duration, 0, sessionId)
  return {
    transcript: best?.transcript.trim() ?? '',
    seconds: result.metadata.duration,
    words: (best?.words ?? []).map((w) => ({ word: w.punctuated_word ?? w.word, start: w.start, end: w.end })),
  }
}

export async function speak(text: string, sessionId: string | null): Promise<Buffer> {
  if (FAKE) throw new Error('The stand-in has no voice')
  const response = await persist(() => call('deepgram', `/v2/speak?model=${VOICE}&encoding=mp3&bit_rate=48000&mip_opt_out=true`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) }))
  spent('deepgram-speak-characters', text.length, 0, sessionId)
  return Buffer.from(await response.arrayBuffer())
}

// ---- Claude: questions and memory

/** Dollars for a million tokens, in and out. */
const PRICES: Record<string, [number, number]> = { 'claude-sonnet-5-6': [2, 10], 'claude-haiku-5-5': [0.1, 0.5], 'claude-opus-5-6': [4, 20] }
let claude: Anthropic | undefined

/** Claude has cost as much as it may today. The work isn't wrong, so it waits. */
export class LimitReached extends Error {
  constructor() { super('The daily limit for Claude has been reached') }
}
export const spentToday = () => one<{ usd: number | null }>('SELECT SUM(usd) AS usd FROM spending WHERE at > ?', Date.now() - 86_400_000)?.usd ?? 0

export async function ask<T extends z.ZodType>({ schema, system, prompt, effort, maxTokens, ms, sessionId, fake }: {
  schema: T; system: string; prompt: string; effort: 'low' | 'medium'; maxTokens: number; ms: number; sessionId: string | null; fake: () => z.infer<T>
}): Promise<z.infer<T>> {
  if (FAKE) return fake()
  if (spentToday() >= DAILY_USD) throw new LimitReached()
  const response = await persist(async () => {
    // The gateway replaces this placeholder with the real key.
    claude ??= new Anthropic({ baseURL: await base('anthropic'), apiKey: 'sprites', maxRetries: 0 })
    return claude.messages.parse({
      model: MODEL, max_tokens: maxTokens, system,
      messages: [{ role: 'user', content: prompt }],
      output_config: { effort, format: zodOutputFormat(schema) },
    }, { timeout: ms })
  })
  const [input, output] = PRICES[MODEL] ?? PRICES['claude-opus-5-6']
  spent(MODEL, response.usage.input_tokens + response.usage.output_tokens, (response.usage.input_tokens * input + response.usage.output_tokens * output) / 1e6, sessionId)
  if (response.stop_reason !== 'end_turn' || !response.parsed_output) throw new Error(`Claude stopped early: ${response.stop_reason}`)
  return response.parsed_output
}

// ---- Pinecone: finding what was said before

const pinecone = { 'x-pinecone-api-version': '2025-10' }
export type Memory = { _id: string; text: string; session: number; period: string }

export async function remember(space: string, records: Memory[]) {
  if (FAKE || !records.length) return
  const send = () => call('pinecone', `/indexes/${INDEX}/records/namespaces/${space}/upsert`, { method: 'POST', headers: { ...pinecone, 'content-type': 'application/x-ndjson' }, body: records.map((r) => JSON.stringify(r)).join('\n') })
  try {
    await send()
  } catch (error) {
    if ((error as { status?: number }).status !== 404) throw error
    await call('pinecone', '/indexes/create-for-model', { method: 'POST', headers: { ...pinecone, 'content-type': 'application/json' }, body: JSON.stringify({ name: INDEX, cloud: 'aws', region: 'us-east-1', embed: { model: 'llama-text-embed-v2', field_map: { text: 'text' } } }) })
    throw new Error('The memory index is being created, so this will be tried again', { cause: error })
  }
}

export async function recall(space: string, text: string): Promise<string[]> {
  if (FAKE) return []
  const response = await persist(() => call('pinecone', `/indexes/${INDEX}/records/namespaces/${space}/search`, { method: 'POST', headers: { ...pinecone, 'content-type': 'application/json' }, body: JSON.stringify({ query: { inputs: { text: text.slice(0, 1500) }, top_k: 3 }, fields: ['text'] }), ms: 2500 }), 3)
  const { result } = (await response.json()) as { result: { hits: { fields: { text: string } }[] } }
  return result.hits.map((h) => h.fields.text)
}

export async function forget(space: string, ids: string[] | 'all') {
  if (FAKE) return
  try {
    await call('pinecone', `/indexes/${INDEX}/vectors/delete`, { method: 'POST', headers: { ...pinecone, 'content-type': 'application/json' }, body: JSON.stringify({ namespace: space, ...(ids === 'all' ? { deleteAll: true } : { ids }) }) })
  } catch (error) {
    // Nothing was ever stored there.
    if ((error as { status?: number }).status !== 404) throw error
  }
}

// ---- Box: the family's archive

export async function boxFolder(name: string, parent: string): Promise<string> {
  if (FAKE) return 'fake'
  const response = await fetch(`${await base('box')}/2.0/folders`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, parent: { id: parent } }), signal: AbortSignal.timeout(30_000) })
  const body = (await response.json()) as { id?: string; context_info?: { conflicts?: { id: string }[] } }
  const id = response.ok ? body.id : response.status === 409 ? body.context_info?.conflicts?.[0]?.id : undefined
  if (!id) throw Object.assign(new Error(`box answered ${response.status}`), { status: response.status })
  return id
}

export async function boxFile(name: string, folder: string, content: Buffer | string, type: string) {
  if (FAKE) return
  const form = new FormData()
  form.append('attributes', JSON.stringify({ name, parent: { id: folder } }))
  form.append('file', new Blob([typeof content === 'string' ? content : new Uint8Array(content)], { type }), name)
  try {
    await call('box', '/upload/files/content', { method: 'POST', body: form, ms: 120_000 })
  } catch (error) {
    // The same file is already there from an earlier try.
    if ((error as { status?: number }).status !== 409) throw error
  }
}
