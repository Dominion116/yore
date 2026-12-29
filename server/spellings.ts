import { respell, respellWords, tidy, type Spelling, type TimedWord } from '../src/content/spelling'
import { queueBind, type ChapterRow } from './chapters'
import { all, one, run, together, type StoryRow, type TurnRow } from './db'
import { isPrepared, Problem } from './interviews'
import { addJob } from './jobs'

export type SpellingRow = Spelling & { id: number }
export const spellingsFor = (storyId: string) => all<SpellingRow>('SELECT id, heard, correct FROM spellings WHERE story_id = ? ORDER BY id', storyId)

/** Corrects a spelling everywhere in a story, and remembers it for later sessions. Returns how many answers it changed. */
export function correctSpelling(story: StoryRow, wrong: string, right: string): number {
  const spelling = { heard: tidy(wrong), correct: tidy(right) }
  const fix = (text: string) => respell(text, [spelling])
  const fixAll = (json: string) => JSON.stringify(JSON.parse(json, (key, value: unknown) => (typeof value === 'string' && !KEYS.has(key) ? fix(value) : value)))
  return together(() => {
    let answers = 0
    let changed = false
    const again = new Set<string>()
    for (const t of all<TurnRow>('SELECT t.* FROM turns t JOIN sessions s ON s.id = t.session_id WHERE s.story_id = ?', story.id)) {
      const text = isPrepared(t.text) ? t.text : fix(t.text)
      const transcript = t.transcript && fix(t.transcript)
      if (text === t.text && transcript === t.transcript) continue
      changed = true
      if (transcript !== t.transcript) answers++
      again.add(t.session_id)
      run('UPDATE turns SET text = ?, transcript = ?, words = ? WHERE id = ?', text, transcript, t.words && JSON.stringify(respellWords(JSON.parse(t.words) as TimedWord[], [spelling])), t.id)
    }
    for (const s of all<{ id: string; summary: string }>('SELECT id, summary FROM sessions WHERE story_id = ? AND summary IS NOT NULL', story.id)) run('UPDATE sessions SET summary = ? WHERE id = ?', fix(s.summary), s.id)
    for (const m of all<{ id: number; name: string; about: string; quote: string }>('SELECT m.* FROM mentions m JOIN turns t ON t.id = m.turn_id JOIN sessions s ON s.id = t.session_id WHERE s.story_id = ?', story.id)) {
      const next = [fix(m.name), fix(m.about), fix(m.quote)]
      if (next[0] !== m.name) changed = true
      run('UPDATE mentions SET name = ?, about = ?, quote = ? WHERE id = ?', ...next, m.id)
    }
    const { plan } = one<{ plan: string | null }>('SELECT plan FROM stories WHERE id = ?', story.id)!
    if (plan) run('UPDATE stories SET plan = ? WHERE id = ?', fixAll(plan), story.id)

    for (const c of all<ChapterRow>("SELECT * FROM chapters WHERE story_id = ? AND status = 'ready'", story.id)) {
      const next = { title: c.title && fix(c.title), teaser: c.teaser && fix(c.teaser), paragraphs: fixAll(c.paragraphs), lines: fixAll(c.lines) }
      if (next.title === c.title && next.teaser === c.teaser && next.paragraphs === c.paragraphs && next.lines === c.lines) continue
      changed = true
      run('UPDATE chapters SET title = ?, teaser = ?, paragraphs = ?, lines = ? WHERE id = ?', next.title, next.teaser, next.paragraphs, next.lines, c.id)
      // Only the narrator's voice is made from text. The storyteller's clips never change.
      const read = (json: string) => JSON.stringify((JSON.parse(json) as { who: string; text: string }[]).filter((l) => l.who === 'narrator').map((l) => l.text))
      if (c.sound === 'ready' && read(next.lines) !== read(c.lines)) {
        run("UPDATE chapters SET sound = 'making' WHERE id = ?", c.id)
        addJob('audiobook', null, 0, { chapter: c.id })
      }
      queueBind(c.id)
    }
    if (!changed) throw new Problem(409, 'not-found')

    // An older correction that led to this word now leads to the new one.
    run('UPDATE spellings SET correct = ? WHERE story_id = ? AND correct = ?', spelling.correct, story.id, spelling.heard)
    run('DELETE FROM spellings WHERE story_id = ? AND (heard = correct OR heard = ?)', story.id, spelling.heard)
    if (one<{ n: number }>('SELECT COUNT(*) AS n FROM spellings WHERE story_id = ?', story.id)!.n >= 60) throw new Problem(409, 'too-many-spellings')
    run('INSERT INTO spellings (story_id, heard, correct) VALUES (?, ?, ?)', story.id, spelling.heard, spelling.correct)
    for (const id of again) if (one('SELECT id FROM sessions WHERE id = ? AND ended IS NOT NULL', id)) addJob('remember', id)
    return answers
  })
}
/** Parts of saved work that aren't words anyone reads. */
const KEYS = new Set(['turn', 'who', 'id'])
