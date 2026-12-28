import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { lifePeriod, type LifePeriod } from '../src/content/periods'
import { all, one, run, together, type SessionRow, type StoryRow, type TurnRow } from './db'
import { closeStale, folderOf, namesFor, personOf } from './interviews'
import { periodFor, takeNotes } from './questions'
import { boxFile, boxFolder, forget, listen, remember, type Memory } from './services'

/*
 * Work that can wait. Each job is saved, so it survives the Sprite falling asleep or restarting,
 * and a job that fails is tried again later.
 */
type Kind = 'listen' | 'notes' | 'remember' | 'archive' | 'forget'
type Job = { id: number; kind: Kind; session_id: string | null; data: string | null; due: number; attempts: number }

export function addJob(kind: Kind, sessionId: string | null, delay = 0, data?: unknown) {
  if (sessionId && one('SELECT id FROM jobs WHERE kind = ? AND session_id = ?', kind, sessionId)) return
  run('INSERT INTO jobs (kind, session_id, data, due) VALUES (?, ?, ?, ?)', kind, sessionId, data === undefined ? null : JSON.stringify(data), Date.now() + delay)
  if (!delay) setImmediate(() => void runJobs())
}

const answersOf = (id: string) => all<TurnRow>('SELECT * FROM turns WHERE session_id = ? AND clip IS NOT NULL ORDER BY n', id)
const typeOf = (clip: string) => ({ webm: 'audio/webm', m4a: 'audio/mp4', ogg: 'audio/ogg', mp3: 'audio/mpeg', wav: 'audio/wav' })[clip.split('.').pop()!] ?? 'application/octet-stream'
export { typeOf }

/** Box doesn't allow slashes in names, or spaces and full stops at the end. */
const boxName = (name: string) => name.replace(/[\\/\p{C}]/gu, ' ').replace(/[. ]+$/, '').trim() || 'Storyteller'

const work: Record<Kind, (job: Job, session: SessionRow, story: StoryRow) => Promise<void>> = {
  /** Listens again to anything that couldn't be written down at the time. */
  async listen(_job, session, story) {
    for (const turn of answersOf(session.id).filter((t) => t.transcript === null)) {
      const heard = await listen(await readFile(join(folderOf(session), turn.clip!)), typeOf(turn.clip!), session.id, namesFor(story))
      run('UPDATE turns SET seconds = ?, transcript = ?, words = ? WHERE id = ?', heard.seconds, heard.transcript, JSON.stringify(heard.words), turn.id)
    }
  },

  /** Finds the people, places and next questions in a finished session. */
  async notes(_job, session, story) {
    await work.listen(_job, session, story)
    const turns = answersOf(session.id).filter((t) => t.transcript)
    if (!turns.length) return
    const next = periodFor(story.period as LifePeriod, session.number + 1)
    const summaries = all<{ summary: string }>('SELECT summary FROM sessions WHERE story_id = ? AND summary IS NOT NULL AND number < ? ORDER BY number', story.id, session.number).map((s) => s.summary)
    const notes = await takeNotes({ person: personOf(story), answers: turns.map((t) => ({ asked: t.text, said: t.transcript! })), next, summaries, sessionId: session.id })
    together(() => {
      // Deleted while Yore was reading it.
      if (!one('SELECT id FROM sessions WHERE id = ?', session.id)) return
      run('UPDATE sessions SET summary = ? WHERE id = ?', notes.summary, session.id)
      for (const kind of ['people', 'places'] as const) {
        for (const m of notes[kind]) run('INSERT INTO mentions (turn_id, kind, name, about, quote) VALUES (?, ?, ?, ?, ?)', turns[m.answer - 1].id, kind, m.name, m.about, m.quote)
      }
      const plan = notes.questions.map((q) => ({ text: q.question, followUp: q.followUp })).slice(0, 3)
      const latest = one<{ id: string }>('SELECT id FROM sessions WHERE story_id = ? ORDER BY number DESC LIMIT 1', story.id)
      if (latest?.id === session.id) run('UPDATE stories SET plan = ? WHERE id = ?', JSON.stringify(plan), story.id)
      addJob('remember', session.id)
    })
  },

  /** Puts the answers where later sessions can search them. */
  async remember(_job, session, story) {
    const records: Memory[] = answersOf(session.id).filter((t) => t.transcript).map((t) => ({ _id: t.id, text: `${t.text} ${t.transcript}`, session: session.number, period: session.period }))
    await remember(story.id, records)
    if (!one('SELECT id FROM sessions WHERE id = ?', session.id)) await forget(story.id, records.map((r) => r._id))
  },

  /** Copies the recordings and the transcript to the family's Box. */
  async archive(_job, session, story) {
    let folders = story.folders ? (JSON.parse(story.folders) as { recordings: string; transcripts: string }) : null
    if (!folders) {
      const home = await boxFolder(`${boxName(story.name)} (${story.id.slice(0, 5)})`, await boxFolder('Yore', '0'))
      folders = { recordings: await boxFolder('Recordings', home), transcripts: await boxFolder('Transcripts', home) }
      run('UPDATE stories SET folders = ? WHERE id = ?', JSON.stringify(folders), story.id)
    }
    const turns = answersOf(session.id)
    const day = new Date(session.created).toISOString().slice(0, 10)
    run('UPDATE sessions SET archived = 1 WHERE id = ?', session.id)
    for (const [i, turn] of turns.entries()) {
      // Stop if the session is deleted partway through.
      if (!one('SELECT id FROM sessions WHERE id = ?', session.id)) return
      await boxFile(`${day} session ${session.number}, answer ${i + 1}.${turn.clip!.split('.').pop()}`, folders.recordings, await readFile(join(folderOf(session), turn.clip!)), typeOf(turn.clip!))
    }
    const text = [`${story.name}, session ${session.number}: ${lifePeriod(session.period as LifePeriod).name}`, day, ...turns.map((t, i) => `Answer ${i + 1}\nYore asked: ${t.text}\n${story.name} said: ${t.transcript || 'Yore couldn’t make out any words.'}`)].join('\n\n')
    await boxFile(`${day} session ${session.number}.txt`, folders.transcripts, `${text}\n`, 'text/plain')
  },

  async forget(job) {
    const { space, ids } = JSON.parse(job.data!) as { space: string; ids: string[] | 'all' }
    if (ids.length) await forget(space, ids)
  },
}

const MAX_ATTEMPTS = 8
const running = new Map<number, Promise<void>>()

function start(job: Job): Promise<void> {
  const already = running.get(job.id)
  if (already) return already
  const promise = (async () => {
    try {
      const session = job.session_id ? one<SessionRow>('SELECT * FROM sessions WHERE id = ?', job.session_id) : undefined
      const story = session && one<StoryRow>('SELECT * FROM stories WHERE id = ?', session.story_id)
      if (job.kind === 'forget' || (session && story)) await work[job.kind](job, session!, story!)
      run('DELETE FROM jobs WHERE id = ?', job.id)
    } catch (error) {
      const message = (error as Error).message
      console.error(`job ${job.kind} failed (try ${job.attempts + 1}):`, message)
      run('UPDATE jobs SET attempts = attempts + 1, error = ?, due = ? WHERE id = ?', message.slice(0, 300), Date.now() + 30_000 * 2 ** job.attempts, job.id)
    } finally {
      running.delete(job.id)
    }
  })()
  running.set(job.id, promise)
  return promise
}

export async function runJobs() {
  closeStale()
  const due = all<Job>('SELECT * FROM jobs WHERE due <= ? AND attempts < ? ORDER BY due LIMIT 5', Date.now(), MAX_ATTEMPTS)
  await Promise.all(due.map(start))
}

/** Gives the last session's notes a moment to finish, so the next session can follow up on it. */
export async function waitForNotes(storyId: string) {
  const job = one<Job>("SELECT j.* FROM jobs j JOIN sessions s ON s.id = j.session_id WHERE j.kind = 'notes' AND s.story_id = ? AND j.attempts < ? ORDER BY j.id DESC LIMIT 1", storyId, 2)
  if (job) await Promise.race([start(job), new Promise((r) => setTimeout(r, 25_000))])
}
