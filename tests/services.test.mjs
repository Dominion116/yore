import assert from 'node:assert/strict'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { makeFamily, record, startYore, until } from './yore.mjs'

/* A stand-in for the Sprite's gateway. It answers like the real services, and can fail for a while like they do after a rest. */
const SAID = 'We lived above the bakery on Quay Street, and my grandmother Ada was up at four every morning.'
const requests = []
const failing = { deepgram: 0, anthropic: 0, pinecone: 0 }
let gateway, yore, family

const claude = (body) => {
  const wants = JSON.stringify(body.output_config)
  if (wants.includes('unsupported')) return { unsupported: [] }
  if (wants.includes('audiobook')) return { title: 'Above the bakery', teaser: '', paragraphs: [{ text: 'We lived above the bakery.', sources: [{ answer: 1, quote: 'We lived above the bakery' }] }], audiobook: [] }
  if (wants.includes('summary')) return { summary: 'Ada rose early.', people: [], places: [], questions: [] }
  return { detail: 'Ada', question: 'What was Ada doing up at four?' }
}

before(async () => {
  gateway = createServer(async (request, response) => {
    const chunks = []
    for await (const chunk of request) chunks.push(chunk)
    const [, provider] = request.url.split('/')
    const send = (status, body) => response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body))
    if (request.url === '/list') return send(200, { connections: ['deepgram', 'anthropic', 'pinecone', 'box'].map((p) => ({ gateway_base_url: `http://localhost:${gateway.address().port}/${p}/one` })) })
    requests.push(request.url)
    if (failing[provider] > 0) { failing[provider]--; return send(502, {}) }
    if (request.url.includes('/v1/listen')) return send(200, { metadata: { duration: 6 }, results: { channels: [{ alternatives: [{ transcript: SAID, words: SAID.split(' ').map((word, i) => ({ word, start: i * 0.2, end: i * 0.2 + 0.18 })) }] }] } })
    if (request.url.includes('/speak')) return response.writeHead(200, { 'content-type': 'audio/mpeg' }).end('a pretend voice')
    if (provider === 'anthropic') {
      const body = JSON.parse(Buffer.concat(chunks))
      return send(200, { id: 'message', type: 'message', role: 'assistant', model: body.model, stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(claude(body)) }], usage: { input_tokens: 1, output_tokens: 1 } })
    }
    if (request.url.includes('/search')) return send(200, { result: { hits: [] } })
    return send(200, { id: '1' })
  })
  await new Promise((done) => gateway.listen(0, done))
  yore = await startYore(
    { YORE_FAKE: '', YORE_GATEWAY: `http://localhost:${gateway.address().port}`, YORE_KEEP_AWAKE: 'node awake.mjs' },
    // Notes what Yore asks the Sprite to do.
    (data) => writeFileSync(join(data, 'awake.mjs'), "import { appendFileSync } from 'node:fs'\nappendFileSync('awake.txt', process.argv.slice(2).join(' ') + '\\n')\n"),
  )
  family = await makeFamily(yore, 'maple candle ribbon')
})
after(async () => { await yore?.stop(); gateway?.close(); gateway?.closeAllConnections() })
const awake = () => (existsSync(join(yore.data, 'awake.txt')) ? readFileSync(join(yore.data, 'awake.txt'), 'utf8').trim().split('\n') : [])

test('services that fail for a moment are tried again while someone waits', async () => {
  const storyteller = yore.person()
  Object.assign(failing, { deepgram: 3, anthropic: 3, pinecone: 2 })
  const { json } = await storyteller.post(`/api/interviews/${family.code}/sessions`)
  assert.equal((await storyteller.get(`/api/sessions/${json.session}/turns/0/question.mp3`)).text, 'a pretend voice')
  Object.assign(failing, { deepgram: 3, anthropic: 3, pinecone: 2 })
  const { json: answer } = await storyteller.post(`/api/sessions/${json.session}/turns/0/answer`, Buffer.from('a pretend recording'), 'audio/webm')
  assert.equal(answer.next.text, 'What was Ada doing up at four?', 'the follow-up still comes from the answer')
  await storyteller.post(`/api/sessions/${json.session}/end`)
})

test('the Sprite stays awake until the chapter is written, and is then allowed to sleep', async () => {
  await record(yore.person(), family.code)
  // Everyone has closed the page. Nothing below asks the server to do any work.
  await until('the chapter', async () => (await family.organiser.get(`/api/stories/${family.code}`)).json.chapters[0]?.status === 'ready')
  assert.ok(awake().length > 0 && awake().every((line) => line === '--for 10m'), 'it is held awake, and not let go early')
  // With the story gone, there is nothing left to do.
  await family.organiser.remove(`/api/stories/${family.code}`)
  await until('the Sprite to be released', () => awake().at(-1) === '--release', 45_000)
})

test('Deepgram is told not to learn from any recording or text', () => {
  const sent = requests.filter((url) => url.startsWith('/deepgram/'))
  assert.ok(sent.some((url) => url.includes('/listen')) && sent.some((url) => url.includes('/speak')))
  for (const url of sent) assert.match(url, /[?&]mip_opt_out=true/)
})
