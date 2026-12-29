import { existsSync, mkdirSync } from 'node:fs'
import { readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { howTo, tryScript } from '../src/content/interviews'
import type { LifePeriod } from '../src/content/periods'
import { all, DATA, makeId, one, run, seal, together, type SessionRow, type StoryRow, type TurnRow } from './db'
import { respell, respellWords } from '../src/content/spelling'
import { dropChapters, planChapters } from './chapters'
import { addJob, waitForNotes } from './jobs'
import { complete, followUp, periodFor, prepared, type Exchange, type Person, type Planned } from './questions'
import { listen, recall, speak, VOICE, type Heard } from './services'
import { spellingsFor } from './spellings'

export const ANSWER_LIMIT = 300
const HOUR = 3_600_000
/** A session is finished for someone who has left. It is long enough for a cup of tea, and short enough that the Sprite can sleep. */
const LEFT_OPEN = 20 * 60_000

export class Problem extends Error {
  constructor(readonly status: number, readonly code: string) { super(code) }
}

/** A question as the interview screen receives it. */
export type TurnView = { n: number; number: number; kind: 'question' | 'followUp'; text: string }
const view = ({ n, number, kind, text }: TurnView): TurnView => ({ n, number, kind, text })

export const personOf = (s: StoryRow): Person => ({ name: s.name, born: s.born, places: JSON.parse(s.places), avoid: JSON.parse(s.avoid) })
/** Names that Deepgram should listen out for. */
const namesFor = (s: StoryRow): string[] => [...new Set([s.name, ...(JSON.parse(s.places) as string[]), ...spellingsFor(s.id).map((x) => x.correct).filter((x) => /^\p{Lu}[\p{L}'’-]+$/u.test(x))])].slice(0, 40)

/** Hears an answer, using the spellings that the family has given. */
export async function hear(audio: Buffer, type: string, sessionId: string, story: StoryRow): Promise<Heard> {
  const heard = await listen(audio, type, sessionId, namesFor(story))
  const spellings = spellingsFor(story.id)
  return { ...heard, transcript: respell(heard.transcript, spellings), words: respellWords(heard.words, spellings) }
}
export const folderOf = (session: { id: string; story_id: string }) => join(DATA, 'audio', session.story_id, session.id)

const EXTENSIONS: [string, string][] = [['webm', 'webm'], ['mp4', 'm4a'], ['ogg', 'ogg'], ['mpeg', 'mp3'], ['wav', 'wav']]
export const extensionFor = (type: string) => EXTENSIONS.find(([part]) => type.includes(part))?.[1]

// ---- Speech

const speaking = new Map<string, Promise<Buffer>>()

/** Yore's voice. Questions written in advance are shared, and a storyteller's own questions stay in their folder. */
export const speechFile = (text: string, folder: string) => join(folder, `${seal('speech', `${VOICE}:${text}`).slice(0, 24)}.mp3`)
export async function speech(text: string, folder: string, sessionId: string | null): Promise<Buffer> {
  const file = speechFile(text, folder)
  const waiting = speaking.get(file)
  if (waiting) return waiting
  const work = (async () => {
    if (existsSync(file)) return readFile(file)
    const audio = await speak(text, sessionId)
    mkdirSync(folder, { recursive: true })
    await writeFile(file, audio)
    return audio
  })().finally(() => speaking.delete(file))
  speaking.set(file, work)
  return work
}
const SHARED = join(DATA, 'audio', 'shared')
const everyPrepared = new Set((['childhood', 'school', 'work', 'love', 'places', 'advice'] as const).flatMap((p) => prepared(p).flatMap((q) => [q.text, q.followUp])).concat(howTo, tryScript.steps.map((s) => s.text)))
export const isPrepared = (text: string) => everyPrepared.has(text)
const speechFor = (text: string, session: SessionRow) => speech(text, everyPrepared.has(text) ? SHARED : folderOf(session), session.id)

/** Yore explains the button aloud before the first question. */
export const howToAudio = () => speech(howTo, SHARED, null)

// ---- A storyteller's sessions

export const storyByCode = (code: string) => one<StoryRow>('SELECT * FROM stories WHERE code = ?', code)
const sessionById = (id: string) => one<SessionRow>('SELECT * FROM sessions WHERE id = ?', id)
const turnsOf = (id: string) => all<TurnRow>('SELECT * FROM turns WHERE session_id = ? ORDER BY n', id)
const answered = (turns: TurnRow[]): Exchange[] => turns.filter((t) => t.transcript).map((t) => ({ asked: t.text, said: t.transcript! }))

/** Every question this storyteller has heard. */
const askedBefore = (storyId: string) => all<{ text: string }>('SELECT t.text FROM turns t JOIN sessions s ON s.id = t.session_id WHERE s.story_id = ?', storyId).map((t) => t.text)

/** The next session's number. One that was opened and left without a recording doesn't count. */
const nextNumber = (storyId: string) => one<{ n: number }>('SELECT COALESCE(MAX(number), 0) AS n FROM sessions s WHERE story_id = ? AND (ended IS NOT NULL OR EXISTS (SELECT 1 FROM turns t WHERE t.session_id = s.id AND t.clip IS NOT NULL))', storyId)!.n + 1

export function invitation(code: string) {
  const story = storyByCode(code)
  if (!story) throw new Problem(404, 'unknown-link')
  const number = nextNumber(story.id)
  return { name: story.name, period: periodFor(story.period as LifePeriod, number), number, limit: ANSWER_LIMIT, questions: 3 }
}

function addTurn(session: SessionRow, turn: Omit<TurnView, 'n'>): TurnView {
  const n = one<{ n: number }>('SELECT COUNT(*) AS n FROM turns WHERE session_id = ?', session.id)!.n
  run('INSERT INTO turns (id, session_id, n, number, kind, text) VALUES (?, ?, ?, ?, ?, ?)', makeId(16), session.id, n, turn.number, turn.kind, turn.text)
  // Begin making the audio now, so it is ready when the screen asks for it.
  speechFor(turn.text, session).catch(() => {})
  return { n, ...turn }
}

export async function begin(code: string) {
  const story = storyByCode(code)
  if (!story) throw new Problem(404, 'unknown-link')
  // Reloading the page starts again here, so whatever was left open is finished first and its answers are kept.
  // The next questions come from the last session, which may only just have finished.
  do {
    await closeOpen(story.id)
    await waitForNotes(story.id)
  } while (openSessions(story.id).length)
  const today = one<{ n: number }>('SELECT COUNT(*) AS n FROM sessions WHERE story_id = ? AND created > ?', story.id, Date.now() - 24 * HOUR)!.n
  if (today >= 8) throw new Problem(429, 'enough-today')
  const plan = one<{ plan: string | null }>('SELECT plan FROM stories WHERE id = ?', story.id)
  if (!plan) throw new Problem(404, 'unknown-link')
  const number = nextNumber(story.id)
  const period = periodFor(story.period as LifePeriod, number)
  const questions = complete(plan.plan ? (JSON.parse(plan.plan) as Planned[]) : [], story.period as LifePeriod, number, askedBefore(story.id))
  const now = Date.now()
  const session: SessionRow = { id: makeId(24), story_id: story.id, number, period, plan: JSON.stringify(questions), summary: null, archived: 0, touched: now, created: now, ended: null }
  run('INSERT INTO sessions (id, story_id, number, period, plan, touched, created) VALUES (?, ?, ?, ?, ?, ?, ?)', session.id, story.id, number, period, session.plan, now, now)
  return { session: session.id, questions: questions.length, turn: addTurn(session, { number: 1, kind: 'question', text: questions[0].text }) }
}

function nextQuestion(session: SessionRow, after: number): TurnView | null {
  const plan = JSON.parse(session.plan) as Planned[]
  if (after < plan.length) return addTurn(session, { number: after + 1, kind: 'question', text: plan[after].text })
  end(session.id)
  return null
}

const working = new Map<string, Promise<TurnView | null>>()

/** Runs one step of a session at a time, so a repeated request gets the first one's result. */
function step(id: string, n: number, work: (session: SessionRow, turn: TurnRow) => Promise<TurnView | null>): Promise<TurnView | null> {
  const key = `${id}:${n}`
  const already = working.get(key)
  if (already) return already
  const promise = (async () => {
    const session = sessionById(id)
    const turns = turnsOf(id)
    const turn = turns[n]
    if (!session || !turn) throw new Problem(404, 'unknown-session')
    if (turn.status !== 'asked') return turns[n + 1] ? view(turns[n + 1]) : null
    if (session.ended) throw new Problem(409, 'session-ended')
    run('UPDATE sessions SET touched = ? WHERE id = ?', Date.now(), id)
    return work(session, turn)
  })().finally(() => working.delete(key))
  working.set(key, promise)
  return promise
}

export const answer = (id: string, n: number, audio: Buffer, type: string, how: 'done' | 'move') => step(id, n, async (session, turn) => {
  const extension = extensionFor(type)
  if (!extension) throw new Problem(415, 'unknown-sound')
  const folder = folderOf(session)
  mkdirSync(folder, { recursive: true })
  const clip = `${n}.${extension}`
  // The recording is safe on disk before anything that could fail.
  await writeFile(join(folder, clip), audio)
  const story = one<StoryRow>('SELECT * FROM stories WHERE id = ?', session.story_id)!
  const heard = await hear(audio, type, id, story).catch((error: Error) => {
    console.error('listening failed:', error.message)
    addJob('listen', id, 60_000)
    return null
  })
  // The storyteller may have deleted the session while Yore was listening.
  if (!sessionById(id)) {
    await rm(folder, { recursive: true, force: true })
    throw new Problem(404, 'unknown-session')
  }
  run('UPDATE turns SET status = ?, clip = ?, seconds = ?, transcript = ?, words = ? WHERE id = ?', 'answered', clip, heard?.seconds ?? null, heard?.transcript ?? null, heard ? JSON.stringify(heard.words) : null, turn.id)
  if (how === 'move' || turn.kind === 'followUp') return nextQuestion(session, turn.number)

  const plan = JSON.parse(session.plan) as Planned[]
  let question: string | null = plan[turn.number - 1].followUp
  if (heard && !heard.transcript) question = null
  else if (heard) {
    const earlier = session.number > 1 ? await recall(session.story_id, heard.transcript).catch(() => []) : []
    question = await followUp({ person: personOf(story), soFar: answered(turnsOf(id)), earlier, sessionId: id }).catch((error: Error) => {
      console.error('follow-up failed:', error.message)
      return plan[turn.number - 1].followUp
    })
  }
  if (!sessionById(id)) throw new Problem(404, 'unknown-session')
  return question ? addTurn(session, { number: turn.number, kind: 'followUp', text: question }) : nextQuestion(session, turn.number)
})

export const skip = (id: string, n: number) => step(id, n, async (session, turn) => {
  run("UPDATE turns SET status = 'skipped' WHERE id = ?", turn.id)
  return nextQuestion(session, turn.number)
})

/** Closes a session. One with no recordings leaves no trace. */
export function end(id: string) {
  const session = sessionById(id)
  if (!session || session.ended) return
  together(() => {
    run("DELETE FROM turns WHERE session_id = ? AND status = 'asked'", id)
    if (!one('SELECT id FROM turns WHERE session_id = ? AND clip IS NOT NULL', id)) {
      run('DELETE FROM sessions WHERE id = ?', id)
      return
    }
    run('UPDATE sessions SET ended = ? WHERE id = ?', Date.now(), id)
    // A plan is only used once. The notes from this session make the next one.
    run('UPDATE stories SET plan = NULL WHERE id = ?', session.story_id)
    addJob('notes', id)
    // Box files can't be deleted through the connector, so leave time for a change of mind.
    addJob('archive', id, 10 * 60_000)
  })
}

const openSessions = (storyId: string) => all<{ id: string }>('SELECT id FROM sessions WHERE story_id = ? AND ended IS NULL', storyId).map((s) => s.id)

/** Ends a storyteller's open sessions, once any answer that is still being heard has been saved. */
async function closeOpen(storyId: string) {
  for (const id of openSessions(storyId)) {
    await Promise.allSettled([...working].filter(([key]) => key.startsWith(`${id}:`)).map(([, step]) => step))
    end(id)
  }
}

/** Someone has just begun to talk, so their session stays open. */
export function stillHere(id: string) {
  const visit = visits.get(id)
  if (visit) visit.touched = Date.now()
  else run('UPDATE sessions SET touched = ? WHERE id = ? AND ended IS NULL', Date.now(), id)
}
/** Whether anyone is being interviewed now. */
export const interviewing = () => Boolean(one('SELECT id FROM sessions WHERE ended IS NULL')) || [...visits.values()].some((v) => v.touched > Date.now() - 3 * 60_000)

/** Ends sessions that were left open, such as a page that was closed halfway. */
export function closeStale() {
  for (const { id } of all<{ id: string }>('SELECT id FROM sessions WHERE ended IS NULL AND touched < ?', Date.now() - LEFT_OPEN)) end(id)
}

/** Deletes everything from one session. Returns true if copies had already gone to Box, which Yore can't delete. */
export async function removeSession(id: string): Promise<{ archived: boolean }> {
  const session = sessionById(id)
  if (!session) return { archived: false }
  const ids = turnsOf(id).map((t) => t.id)
  together(() => {
    run('DELETE FROM sessions WHERE id = ?', id)
    run('UPDATE stories SET plan = NULL WHERE id = ?', session.story_id)
    addJob('forget', null, 0, { space: session.story_id, ids })
  })
  await rm(folderOf(session), { recursive: true, force: true })
  // A chapter repeats what was said, so it goes too. It is written again if enough is left.
  const chapters = await dropChapters(session.story_id, session.number)
  planChapters(session.story_id)
  return { archived: session.archived === 1 || chapters.archived }
}

export async function removeStory(story: StoryRow) {
  together(() => {
    run('DELETE FROM stories WHERE id = ?', story.id)
    addJob('forget', null, 0, { space: story.id, ids: 'all' })
  })
  await rm(join(DATA, 'audio', story.id), { recursive: true, force: true })
}

export async function questionAudio(id: string, n: number): Promise<Buffer> {
  const visit = visits.get(id)
  if (visit) {
    if (!visit.turns[n]) throw new Problem(404, 'unknown-session')
    const { text } = visit.turns[n]
    visit.audio[n] ??= everyPrepared.has(text) ? speech(text, SHARED, null) : speak(text, null)
    // A failure isn't kept, so "Hear it again" can work.
    visit.audio[n].catch(() => { delete visit.audio[n] })
    return visit.audio[n]
  }
  const session = sessionById(id)
  const turn = session && turnsOf(id)[n]
  if (!session || !turn) throw new Problem(404, 'unknown-session')
  return speechFor(turn.text, session)
}

// ---- Visitors who are trying Yore. Nothing they say is written to the disk.

type Visit = { turns: TurnView[]; audio: Promise<Buffer>[]; expires: number; touched: number; work?: Promise<TurnView | null> }
const visits = new Map<string, Visit>()
/** The most that Yore listens to for visitors in a day, in seconds. After that, their follow-up is the one written in advance. */
const VISITORS_DAILY = 3 * 3600
const heardToday = () => one<{ n: number | null }>("SELECT SUM(amount) AS n FROM spending WHERE what = 'deepgram-listen-seconds' AND session_id IS NULL AND at > ?", Date.now() - 24 * HOUR)?.n ?? 0
export const isVisit = (id: string) => visits.has(id)

export function beginVisit() {
  for (const [id, v] of visits) if (v.expires < Date.now()) visits.delete(id)
  const id = `try-${makeId(24)}`
  const turn: TurnView = { n: 0, number: 1, ...tryScript.steps[0] }
  visits.set(id, { turns: [turn], audio: [], expires: Date.now() + HOUR, touched: Date.now() })
  questionAudio(id, 0).catch(() => {})
  return { session: id, questions: 1, turn }
}

export async function answerVisit(id: string, n: number, audio: Buffer, type: string): Promise<TurnView | null> {
  const visit = visits.get(id)
  if (!visit) throw new Problem(404, 'unknown-session')
  visit.touched = Date.now()
  // The second answer has no follow-up, so it isn't sent anywhere.
  if (n > 0) return null
  return visit.work ??= (async () => {
    const full = heardToday() >= VISITORS_DAILY
    const { transcript } = full ? { transcript: '' } : await listen(audio, type, null)
    const question = full ? tryScript.steps[1].text : transcript
      ? await followUp({ person: null, soFar: [{ asked: visit.turns[0].text, said: transcript }], earlier: [], sessionId: null }).catch((error: Error) => {
          console.error('follow-up failed:', error.message)
          return tryScript.steps[1].text
        })
      : null
    if (!question) return null
    visit.turns[1] = { n: 1, number: 1, kind: 'followUp', text: question }
    questionAudio(id, 1).catch(() => {})
    return visit.turns[1]
  })().catch((error) => {
    visit.work = undefined
    throw error
  })
}
export const endVisit = (id: string) => visits.delete(id)
