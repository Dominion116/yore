import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { lifePeriod, type LifePeriod } from '../src/content/periods'
import { all, one, run, together, type SessionRow, type StoryRow, type TurnRow } from './db'
import { respell } from '../src/content/spelling'
import { keepAwake } from './awake'
import { closeStale, folderOf, hear, interviewing, personOf } from './interviews'
import { periodFor, takeNotes } from './questions'
import { chapterFile, makeAudiobook, planChapters, writeChapter, type ChapterRow } from './chapters'
import { boxFile, boxFolder, forget, LimitReached, remember, type Memory } from './services'
import { spellingsFor } from './spellings'

/*
 * Work that can wait. Each job is saved, so it survives the Sprite falling asleep or restarting,
 * and a job that fails is tried again later.
 */
type Kind = 'listen' | 'notes' | 'remember' | 'archive' | 'forget' | 'chapter' | 'audiobook' | 'bind'
type Job = { id: number; kind: Kind; session_id: string | null; data: string | null; due: number; attempts: number }

export function addJob(kind: Kind, sessionId: string | null, delay = 0, data?: unknown) {
  if (sessionId && one('SELECT id FROM jobs WHERE kind = ? AND session_id = ?', kind, sessionId)) return
  run('INSERT INTO jobs (kind, session_id, data, due) VALUES (?, ?, ?, ?)', kind, sessionId, data === undefined ? null : JSON.stringify(data), Date.now() + delay)
  setImmediate(() => void runJobs())
}

const answersOf = (id: string) => all<TurnRow>('SELECT * FROM turns WHERE session_id = ? AND clip IS NOT NULL ORDER BY n', id)
const typeOf = (clip: string) => ({ webm: 'audio/webm', m4a: 'audio/mp4', ogg: 'audio/ogg', mp3: 'audio/mpeg', wav: 'audio/wav' })[clip.split('.').pop()!] ?? 'application/octet-stream'
export { typeOf }

/** The storyteller's folders in Box, made the first time that something is copied there. */
type Folders = { recordings: string; transcripts: string; chapters: string }
async function foldersFor(story: StoryRow): Promise<Folders> {
  if (story.folders) {
    const saved = JSON.parse(story.folders) as Partial<Folders>
    if (saved.chapters) return saved as Folders
  }
  const home = await boxFolder(`${boxName(story.name)} (${story.id.slice(0, 5)})`, await boxFolder('Yore', '0'))
  const folders = { recordings: await boxFolder('Recordings', home), transcripts: await boxFolder('Transcripts', home), chapters: await boxFolder('Chapters', home) }
  run('UPDATE stories SET folders = ? WHERE id = ?', JSON.stringify(folders), story.id)
  return folders
}

/** Box doesn't allow slashes in names, or spaces and full stops at the end. */
const boxName = (name: string) => name.replace(/[\\/\p{C}]/gu, ' ').replace(/[. ]+$/, '').trim() || 'Storyteller'

const idOf = (job: Job) => (JSON.parse(job.data!) as { chapter: string }).chapter
const work: Record<Kind, (job: Job, session: SessionRow, story: StoryRow) => Promise<void>> = {
  /** Listens again to anything that couldn't be written down at the time. */
  async listen(_job, session, story) {
    for (const turn of answersOf(session.id).filter((t) => t.transcript === null)) {
      const heard = await hear(await readFile(join(folderOf(session), turn.clip!)), typeOf(turn.clip!), session.id, story)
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
    // The family may have corrected a name while Yore was reading.
    const fix = (text: string) => respell(text, spellingsFor(story.id))
    together(() => {
      // Deleted while Yore was reading it.
      if (!one('SELECT id FROM sessions WHERE id = ?', session.id)) return
      run('UPDATE sessions SET summary = ? WHERE id = ?', fix(notes.summary), session.id)
      for (const kind of ['people', 'places'] as const) {
        for (const m of notes[kind]) run('INSERT INTO mentions (turn_id, kind, name, about, quote) VALUES (?, ?, ?, ?, ?)', turns[m.answer - 1].id, kind, fix(m.name), fix(m.about), fix(m.quote))
      }
      const plan = notes.questions.map((q) => ({ text: fix(q.question), followUp: fix(q.followUp) })).slice(0, 3)
      const latest = one<{ id: string }>('SELECT id FROM sessions WHERE story_id = ? ORDER BY number DESC LIMIT 1', story.id)
      if (latest?.id === session.id) run('UPDATE stories SET plan = ? WHERE id = ?', JSON.stringify(plan), story.id)
      addJob('remember', session.id)
    })
    planChapters(story.id)
  },

  /** Puts the answers where later sessions can search them. */
  async remember(_job, session, story) {
    const records: Memory[] = answersOf(session.id).filter((t) => t.transcript).map((t) => ({ _id: t.id, text: `${t.text} ${t.transcript}`, session: session.number, period: session.period }))
    await remember(story.id, records)
    if (!one('SELECT id FROM sessions WHERE id = ?', session.id)) await forget(story.id, records.map((r) => r._id))
  },

  /** Copies the recordings and the transcript to the family's Box. */
  async archive(_job, session, story) {
    const folders = await foldersFor(story)
    const turns = answersOf(session.id)
    const day = new Date(session.created).toISOString().slice(0, 10)
    // Box keeps the first of two files with the same name, and a deleted session's number is used again, so each name is made unique.
    const label = `${day} session ${session.number} (${session.id.slice(0, 5)})`
    run('UPDATE sessions SET archived = 1 WHERE id = ?', session.id)
    for (const [i, turn] of turns.entries()) {
      // Stop if the session is deleted partway through.
      if (!one('SELECT id FROM sessions WHERE id = ?', session.id)) return
      await boxFile(`${label}, answer ${i + 1}.${turn.clip!.split('.').pop()}`, folders.recordings, await readFile(join(folderOf(session), turn.clip!)), typeOf(turn.clip!))
    }
    const text = [`${story.name}, session ${session.number}: ${lifePeriod(session.period as LifePeriod).name}`, day, ...turns.map((t, i) => `Answer ${i + 1}\nYore asked: ${t.text}\n${story.name} said: ${t.transcript || 'Yore couldn’t make out any words.'}`)].join('\n\n')
    await boxFile(`${label}.txt`, folders.transcripts, `${text}\n`, 'text/plain')
  },

  chapter: (job) => writeChapter(idOf(job), (JSON.parse(job.data!) as { again?: boolean }).again),
  audiobook: (job) => makeAudiobook(idOf(job)),

  /** Copies a finished chapter to Box, as words and as sound. */
  async bind(job) {
    const chapter = one<ChapterRow>('SELECT * FROM chapters WHERE id = ?', idOf(job))
    if (!chapter || chapter.status !== 'ready') return
    if (chapter.sound === 'making') throw new Error('The audiobook isn’t finished yet')
    const story = one<StoryRow>('SELECT * FROM stories WHERE id = ?', chapter.story_id)!
    const { chapters } = await foldersFor(story)
    // Box files can't be replaced through the connector, so a corrected chapter is added beside the old one.
    const { copy = 1 } = JSON.parse(job.data!) as { copy?: number }
    const name = `${boxName(`${new Date(chapter.created).toISOString().slice(0, 10)} ${chapter.title}`)} (${chapter.id.slice(0, 5)}${copy > 1 ? `, version ${copy}` : ''})`
    run('UPDATE chapters SET archived = ? WHERE id = ?', copy, chapter.id)
    const text = [chapter.title, `Told by ${story.name}. Written by Yore from ${story.name}’s recordings.`, ...(JSON.parse(chapter.paragraphs) as { text: string }[]).map((p) => p.text)].join('\n\n')
    await boxFile(`${name}.txt`, chapters, `${text}\n`, 'text/plain')
    const sound = chapterFile(chapter, 'chapter.mp3')
    if (existsSync(sound)) await boxFile(`${name}.mp3`, chapters, await readFile(sound), 'audio/mpeg')
  },

  async forget(job) {
    const { space, ids } = JSON.parse(job.data!) as { space: string; ids: string[] | 'all' }
    if (ids.length) await forget(space, ids)
  },
}

const MAX_ATTEMPTS = 8
/** Writing a chapter is the most expensive thing Yore does, so it is tried fewer times. */
const CHAPTER_ATTEMPTS = 3
const triesFor = (kind: Kind) => (kind === 'chapter' ? CHAPTER_ATTEMPTS : MAX_ATTEMPTS)
/** Whether a finished chapter is being written again, or couldn't be. The old one stays until the new one is ready. */
export function rewriting(chapterId: string): 'now' | 'failed' | null {
  const job = one<Job>("SELECT * FROM jobs WHERE kind = 'chapter' AND json_extract(data, '$.chapter') = ? AND json_extract(data, '$.again')", chapterId)
  return job ? (job.attempts < CHAPTER_ATTEMPTS ? 'now' : 'failed') : null
}
const running = new Map<number, Promise<void>>()

function start(job: Job): Promise<void> {
  const already = running.get(job.id)
  if (already) return already
  const promise = (async () => {
    try {
      const session = job.session_id ? one<SessionRow>('SELECT * FROM sessions WHERE id = ?', job.session_id) : undefined
      const story = session && one<StoryRow>('SELECT * FROM stories WHERE id = ?', session.story_id)
      if (!job.session_id || (session && story)) await work[job.kind](job, session!, story!)
      run('DELETE FROM jobs WHERE id = ?', job.id)
    } catch (error) {
      const message = (error as Error).message
      if (error instanceof LimitReached) {
        // Yesterday's costs stop counting as the day goes on, so this waits without using up its tries.
        run('UPDATE jobs SET error = ?, due = ? WHERE id = ?', message, Date.now() + 3_600_000, job.id)
        return
      }
      const last = job.attempts + 1 >= triesFor(job.kind)
      if (last && job.kind === 'chapter') run("UPDATE chapters SET status = 'failed' WHERE id = ? AND status = 'writing'", idOf(job))
      if (last && job.kind === 'audiobook') run("UPDATE chapters SET sound = 'failed' WHERE id = ?", idOf(job))
      console.error(`job ${job.kind} failed (try ${job.attempts + 1}):`, message)
      run('UPDATE jobs SET attempts = attempts + 1, error = ?, due = ? WHERE id = ?', message.slice(0, 300), Date.now() + 30_000 * 2 ** job.attempts, job.id)
    } finally {
      running.delete(job.id)
    }
  })()
  running.set(job.id, promise)
  return promise
}

/** Work that is due later than this waits until the Sprite is next awake. */
const SOON = 15 * 60_000
const UNFINISHED = "attempts < CASE kind WHEN 'chapter' THEN ? ELSE ? END"

export async function runJobs() {
  closeStale()
  // Work on a chapter that has been deleted would only keep the Sprite awake.
  run("DELETE FROM jobs WHERE kind IN ('chapter', 'audiobook', 'bind') AND NOT EXISTS (SELECT 1 FROM chapters c WHERE c.id = json_extract(jobs.data, '$.chapter'))")
  keepAwake(interviewing() || Boolean(one(`SELECT id FROM jobs WHERE due <= ? AND ${UNFINISHED}`, Date.now() + SOON, CHAPTER_ATTEMPTS, MAX_ATTEMPTS)))
  const due = all<Job>(`SELECT * FROM jobs WHERE due <= ? AND ${UNFINISHED} ORDER BY due LIMIT 5`, Date.now(), CHAPTER_ATTEMPTS, MAX_ATTEMPTS)
  await Promise.all(due.map(start))
}

/** Gives the last session's notes a moment to finish, so the next session can follow up on it. */
export async function waitForNotes(storyId: string) {
  const job = one<Job>("SELECT j.* FROM jobs j JOIN sessions s ON s.id = j.session_id WHERE j.kind = 'notes' AND s.story_id = ? AND j.attempts < ? ORDER BY j.id DESC LIMIT 1", storyId, 2)
  if (job) await Promise.race([start(job), new Promise((r) => setTimeout(r, 25_000))])
}
