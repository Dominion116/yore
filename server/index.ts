import { createReadStream, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify'
import { z } from 'zod'
import { lifePeriods, type LifePeriod } from '../src/content/periods'
import { words } from '../src/content/words'
import { chapterById, chapterCards, chapterFile, readChapter, retryChapter, rewriteChapter, type ChapterRow } from './chapters'
import { all, allow, makeId, one, run, seal, together, type SessionRow, type StoryRow, type TurnRow } from './db'
import { answer, answerVisit, begin, beginVisit, end, endVisit, extensionFor, folderOf, invitation, isVisit, Problem, questionAudio, removeSession, removeStory, skip } from './interviews'
import { runJobs, typeOf } from './jobs'
import { FAKE } from './services'
import { correctSpelling, spellingsFor } from './spellings'
import { loadSite } from './site'

const HOUR = 3_600_000
const MAX_AUDIO = 16 * 1024 * 1024

// Interview links are private and appear in addresses, so requests are never logged.
const app = Fastify({ logger: false, bodyLimit: 64 * 1024, trustProxy: true, requestTimeout: 180_000 })
app.addContentTypeParser(/^(audio|video)\//, { parseAs: 'buffer', bodyLimit: MAX_AUDIO }, (_request, body, done) => done(null, body))

app.addHook('onRequest', async (request, reply) => {
  reply.headers({
    'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; media-src 'self' blob: data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff', 'permissions-policy': 'microphone=(self), camera=(), geolocation=()',
  })
  if (!request.url.startsWith('/api/')) return
  reply.header('cache-control', 'no-store')
  // Browsers say where a request came from. Another site can't act as someone who is signed in here.
  const site = request.headers['sec-fetch-site']
  if (request.method !== 'GET' && site && site !== 'same-origin') throw new Problem(403, 'wrong-site')
})

app.setErrorHandler((error: Error & { statusCode?: number }, _request, reply) => {
  if (error instanceof Problem) return reply.code(error.status).send({ error: error.code })
  if (error instanceof z.ZodError) return reply.code(400).send({ error: 'invalid' })
  if (error.statusCode && error.statusCode < 500) return reply.code(error.statusCode).send({ error: error.statusCode === 413 ? 'too-long' : 'invalid' })
  console.error('request failed:', error.message)
  return reply.code(502).send({ error: 'unavailable' })
})

/** Tells visitors apart for the limits, without keeping their address. */
const visitor = (request: FastifyRequest) => seal('visitor', String(request.headers['fly-client-ip'] ?? request.ip)).slice(0, 16)
function limit(request: FastifyRequest, what: string, max: number, windowMs: number, everyone = max * 40) {
  if (!allow(`${what}:${visitor(request)}`, max, windowMs) || !allow(`${what}:everyone`, everyone, windowMs)) throw new Problem(429, 'too-many')
}

// ---- Families

const COOKIE = 'yore'
const STAY = 90 * 24 * HOUR
const plain = (passcode: string) => passcode.toLowerCase().replace(/[^a-z]/g, '')
const known = new Set(words)
const Passcode = z.string().max(80).refine((p) => { const w = p.trim().toLowerCase().split(/\s+/); return w.length === 3 && w.every((x) => known.has(x)) })
const item = z.string().trim().min(1).max(60)
const Details = z.object({
  name: z.string().trim().min(1).max(40), born: z.number().int().min(1900).max(2020),
  places: z.array(item).max(8), avoid: z.array(item).max(8),
  period: z.enum(lifePeriods.map((p) => p.id) as [LifePeriod, ...LifePeriod[]]),
})

function setCookie(request: FastifyRequest, reply: FastifyReply, value: string, maxAge: number) {
  const secure = request.hostname.split(':')[0] === 'localhost' ? '' : '; Secure'
  reply.header('set-cookie', `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`)
}
const tokenOf = (request: FastifyRequest) => /(?:^|;\s*)yore=([\w-]+)/.exec(request.headers.cookie ?? '')?.[1]
function signIn(request: FastifyRequest, reply: FastifyReply, familyId: string) {
  const token = makeId(40)
  run('DELETE FROM sign_ins WHERE expires < ?', Date.now())
  run('INSERT INTO sign_ins VALUES (?, ?, ?)', seal('sign-in', token), familyId, Date.now() + STAY)
  setCookie(request, reply, token, STAY / 1000)
}
function familyOf(request: FastifyRequest): string | null {
  const token = tokenOf(request)
  return (token && one<{ family_id: string }>('SELECT family_id FROM sign_ins WHERE token = ? AND expires > ?', seal('sign-in', token), Date.now())?.family_id) || null
}
function needFamily(request: FastifyRequest): string {
  const id = familyOf(request)
  if (!id) throw new Problem(401, 'signed-out')
  return id
}
function needStory(request: FastifyRequest, code: string): StoryRow {
  const story = one<StoryRow>('SELECT * FROM stories WHERE code = ? AND family_id = ?', code, needFamily(request))
  if (!story) throw new Problem(404, 'unknown-story')
  return story
}

const storyView = (s: StoryRow) => {
  const { sessions, seconds } = one<{ sessions: number; seconds: number | null }>('SELECT COUNT(DISTINCT s.id) AS sessions, SUM(t.seconds) AS seconds FROM sessions s LEFT JOIN turns t ON t.session_id = s.id WHERE s.story_id = ? AND s.ended IS NOT NULL', s.id)!
  return { code: s.code, name: s.name, born: s.born, places: JSON.parse(s.places) as string[], avoid: JSON.parse(s.avoid) as string[], period: s.period, sessions, seconds: seconds ?? 0 }
}
const familyView = (id: string) => ({ id, stories: all<StoryRow>('SELECT * FROM stories WHERE family_id = ? ORDER BY created', id).map(storyView) })

function addStory(familyId: string, d: z.infer<typeof Details>) {
  if (one<{ n: number }>('SELECT COUNT(*) AS n FROM stories WHERE family_id = ?', familyId)!.n >= 20) throw new Problem(409, 'family-full')
  const id = makeId(12)
  run('INSERT INTO stories (id, code, family_id, name, born, places, avoid, period, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', id, makeId(12), familyId, d.name, d.born, JSON.stringify(d.places), JSON.stringify(d.avoid), d.period, Date.now())
  return storyView(one<StoryRow>('SELECT * FROM stories WHERE id = ?', id)!)
}

app.get('/api/me', async (request) => {
  const id = familyOf(request)
  return { family: id && familyView(id) }
})

app.post('/api/families', async (request, reply) => {
  const { passcode, story } = z.object({ passcode: Passcode, story: Details }).parse(request.body)
  limit(request, 'new-family', 5, HOUR)
  const sealed = seal('passcode', plain(passcode))
  const made = together(() => {
    if (one('SELECT id FROM families WHERE passcode = ?', sealed)) throw new Problem(409, 'choose-other-words')
    const id = makeId(12)
    run('INSERT INTO families VALUES (?, ?, ?)', id, sealed, Date.now())
    return { id, story: addStory(id, story) }
  })
  signIn(request, reply, made.id)
  return { family: familyView(made.id), story: made.story }
})

app.post('/api/sign-in', async (request, reply) => {
  const { passcode } = z.object({ passcode: z.string().max(200) }).parse(request.body)
  limit(request, 'sign-in', 10, HOUR / 4, 200)
  const family = one<{ id: string }>('SELECT id FROM families WHERE passcode = ?', seal('passcode', plain(passcode)))
  if (!family) throw new Problem(401, 'wrong-passcode')
  signIn(request, reply, family.id)
  return { family: familyView(family.id) }
})

app.post('/api/sign-out', async (request, reply) => {
  const token = tokenOf(request)
  if (token) run('DELETE FROM sign_ins WHERE token = ?', seal('sign-in', token))
  setCookie(request, reply, '', 0)
  return { family: null }
})

/** Replaces the family's passcode, and signs out every other device. */
app.post('/api/passcode', async (request, reply) => {
  const id = needFamily(request)
  const { passcode } = z.object({ passcode: Passcode }).parse(request.body)
  limit(request, 'new-passcode', 5, HOUR)
  const sealed = seal('passcode', plain(passcode))
  together(() => {
    if (one('SELECT id FROM families WHERE passcode = ?', sealed)) throw new Problem(409, 'choose-other-words')
    run('UPDATE families SET passcode = ? WHERE id = ?', sealed, id)
    run('DELETE FROM sign_ins WHERE family_id = ?', id)
  })
  signIn(request, reply, id)
  return { family: familyView(id) }
})

app.post('/api/stories', async (request) => {
  const id = needFamily(request)
  const story = addStory(id, Details.parse(request.body))
  return { family: familyView(id), story }
})

app.delete<{ Params: { code: string } }>('/api/stories/:code', async (request) => {
  const story = needStory(request, request.params.code)
  await removeStory(story)
  return { family: familyView(story.family_id) }
})

/** Everything recorded so far, for the family's book. */
app.get<{ Params: { code: string } }>('/api/stories/:code', async (request) => {
  const story = needStory(request, request.params.code)
  const sessions = all<SessionRow>('SELECT * FROM sessions WHERE story_id = ? AND ended IS NOT NULL ORDER BY number', story.id)
  const mentions = all<{ kind: string; name: string; about: string; quote: string; turn: string; session: number }>('SELECT m.kind, m.name, m.about, m.quote, m.turn_id AS turn, s.number AS session FROM mentions m JOIN turns t ON t.id = m.turn_id JOIN sessions s ON s.id = t.session_id WHERE s.story_id = ? ORDER BY m.id', story.id)
  const gather = (kind: string) => {
    const found = new Map<string, { name: string; about: string; quote: string; said: { turn: string; session: number }[] }>()
    for (const m of mentions.filter((x) => x.kind === kind)) {
      const key = m.name.toLowerCase()
      if (!found.has(key)) found.set(key, { name: m.name, about: m.about, quote: m.quote, said: [] })
      const { said } = found.get(key)!
      if (!said.some((s) => s.turn === m.turn)) said.push({ turn: m.turn, session: m.session })
    }
    return [...found.values()]
  }
  return {
    story: storyView(story),
    sessions: sessions.map((s) => ({
      number: s.number, period: s.period, summary: s.summary, on: s.created,
      answers: all<TurnRow>('SELECT * FROM turns WHERE session_id = ? AND clip IS NOT NULL ORDER BY n', s.id).map((t) => ({ id: t.id, asked: t.text, said: t.transcript, seconds: t.seconds })),
    })),
    people: gather('people'), places: gather('places'), chapters: chapterCards(story.id), spellings: spellingsFor(story.id),
  }
})

/** Corrects a name that Yore misheard, everywhere in the story. */
const spelled = z.string().trim().min(1).max(60).regex(/[\p{L}\p{N}]/u).regex(/^[^<>\p{C}]+$/u)
app.post<{ Params: { code: string } }>('/api/stories/:code/spellings', async (request) => {
  const story = needStory(request, request.params.code)
  const { heard, correct } = z.object({ heard: spelled, correct: spelled }).refine((s) => s.heard !== s.correct).parse(request.body)
  limit(request, 'spelling', 60, HOUR)
  return { answers: correctSpelling(story, heard, correct) }
})
/** Stops using a spelling in later sessions. What it has already corrected stays. */
app.delete<{ Params: { code: string; id: string } }>('/api/stories/:code/spellings/:id', async (request) => {
  const story = needStory(request, request.params.code)
  run('DELETE FROM spellings WHERE id = ? AND story_id = ?', z.coerce.number().int().parse(request.params.id), story.id)
  return {}
})

app.get<{ Params: { id: string } }>('/api/recordings/:id', async (request, reply) => {
  const familyId = needFamily(request)
  const row = one<{ clip: string; id: string; story_id: string }>('SELECT t.clip, s.id, s.story_id FROM turns t JOIN sessions s ON s.id = t.session_id JOIN stories y ON y.id = s.story_id WHERE t.id = ? AND t.clip IS NOT NULL AND y.family_id = ?', request.params.id, familyId)
  const file = row && join(folderOf(row), row.clip)
  if (!file || !existsSync(file)) throw new Problem(404, 'unknown-recording')
  return sendSound(request, reply, file)
})

function sendSound(request: FastifyRequest, reply: FastifyReply, file: string) {
  const { size } = statSync(file)
  reply.type(typeOf(file)).header('accept-ranges', 'bytes')
  // Safari only plays sound that it can ask for in parts.
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? '')
  if (!range || (!range[1] && !range[2])) return reply.header('content-length', size).send(createReadStream(file))
  const from = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]))
  const to = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1
  if (from > to) return reply.code(416).header('content-range', `bytes */${size}`).send()
  return reply.code(206).header('content-range', `bytes ${from}-${to}/${size}`).header('content-length', to - from + 1).send(createReadStream(file, { start: from, end: to }))
}

// ---- Chapters. The address of a chapter is its key, so a family can share one without sharing the rest.

type ToChapter = { Params: { id: string } }
function needChapter(request: FastifyRequest, id: string): ChapterRow {
  limit(request, 'open-chapter', 600, HOUR, 20_000)
  const chapter = chapterById(id)
  if (!chapter) throw new Problem(404, 'unknown-chapter')
  return chapter
}
/** The story's own link, if the reader belongs to the family. */
const storyFor = (request: FastifyRequest, chapter: ChapterRow) => one<{ code: string }>('SELECT code FROM stories WHERE id = ? AND family_id = ?', chapter.story_id, familyOf(request) ?? '')?.code ?? null

app.get<ToChapter>('/api/chapters/:id', async (request) => {
  const chapter = needChapter(request, request.params.id)
  return { ...readChapter(chapter), story: storyFor(request, chapter) }
})
app.post<ToChapter>('/api/chapters/:id/retry', async (request) => {
  const chapter = needChapter(request, request.params.id)
  if (!storyFor(request, chapter)) throw new Problem(401, 'signed-out')
  limit(request, 'retry-chapter', 5, HOUR)
  retryChapter(chapter)
  return {}
})
/** Writes a chapter again. This costs as much as the first time, so it is limited. */
app.post<ToChapter>('/api/chapters/:id/rewrite', async (request) => {
  const chapter = needChapter(request, request.params.id)
  if (!storyFor(request, chapter)) throw new Problem(401, 'signed-out')
  limit(request, 'rewrite-chapter', 4, HOUR, 40)
  await rewriteChapter(chapter)
  return {}
})
app.get<ToChapter & { Params: { file: string } }>('/api/chapters/:id/:file', async (request, reply) => {
  const chapter = needChapter(request, request.params.id)
  const { file } = request.params
  const path = /^(chapter|clip-\d{1,3})\.mp3$/.test(file) && chapter.sound === 'ready' && chapterFile(chapter, file)
  if (!path || !existsSync(path)) throw new Problem(404, 'unknown-recording')
  return sendSound(request, reply, path)
})

// ---- Interviews

app.get<{ Params: { code: string } }>('/api/interviews/:code', async (request) => {
  limit(request, 'open-link', 120, HOUR, 5000)
  return invitation(request.params.code)
})
app.post<{ Params: { code: string } }>('/api/interviews/:code/sessions', async (request) => {
  limit(request, 'begin', 20, HOUR)
  return begin(request.params.code)
})
app.post('/api/visits', async (request) => {
  if (!allow(`visit:${visitor(request)}`, 3, HOUR) || !allow('visit:everyone', 200, 24 * HOUR)) throw new Problem(429, 'visit-limit')
  return beginVisit()
})

type AtTurn = { Params: { id: string; n: string }; Querystring: { how?: string } }
const turnNumber = (n: string) => z.coerce.number().int().min(0).max(20).parse(n)

app.post<AtTurn & { Body: Buffer }>('/api/sessions/:id/turns/:n/answer', async (request) => {
  const { id } = request.params
  const n = turnNumber(request.params.n)
  const type = String(request.headers['content-type'] ?? '')
  if (!Buffer.isBuffer(request.body) || !request.body.length || !extensionFor(type)) throw new Problem(415, 'unknown-sound')
  const next = isVisit(id) ? await answerVisit(id, n, request.body, type) : await answer(id, n, request.body, type, request.query.how === 'move' ? 'move' : 'done')
  return { next }
})
app.post<AtTurn>('/api/sessions/:id/turns/:n/skip', async (request) => ({ next: isVisit(request.params.id) ? null : await skip(request.params.id, turnNumber(request.params.n)) }))
app.post<AtTurn>('/api/sessions/:id/end', async (request) => {
  if (!endVisit(request.params.id)) end(request.params.id)
  return {}
})
app.delete<AtTurn>('/api/sessions/:id', async (request) => (endVisit(request.params.id) ? { archived: false } : removeSession(request.params.id)))
app.get<AtTurn>('/api/sessions/:id/turns/:n/question.mp3', async (request, reply) => reply.type('audio/mpeg').send(await questionAudio(request.params.id, turnNumber(request.params.n))))

app.get('/api/health', async () => ({ ok: true }))
app.all('/api/*', async () => { throw new Problem(404, 'unknown-address') })

const site = loadSite(join(import.meta.dirname, '../web'))
app.setNotFoundHandler(site)

await app.listen({ port: Number(process.env.PORT ?? 8080), host: '0.0.0.0' })
console.log(`Yore is ready${FAKE ? ', with stand-ins for its services' : ''}.`)

void runJobs()
const timer = setInterval(() => void runJobs(), 20_000)
for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => {
    clearInterval(timer)
    void app.close().then(() => process.exit(0))
  })
}
