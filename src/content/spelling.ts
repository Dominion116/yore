/** A correction from the family: what Yore wrote, and how it should be spelled. */
export type Spelling = { heard: string; correct: string }

export const tidy = (text: string) => text.trim().replace(/\s+/g, ' ')
const pattern = (text: string) => tidy(text).split(' ').map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "['’]")).join('\\s+')

type Change = { from: number; to: number; text: string }

/** Finds every place to correct. Whole words only, and never inside a place that is already right. */
function changes(text: string, { heard, correct }: Spelling): Change[] {
  // A capital letter is taken seriously, so that correcting "Will" leaves "I will" alone.
  const flags = heard === heard.toLowerCase() ? 'giu' : 'gu'
  const onlyCase = heard.toLowerCase() === correct.toLowerCase()
  const find = new RegExp(`(?<![\\p{L}\\p{N}])(?:${onlyCase ? '(?!)()' : `(${pattern(correct)})`}|${pattern(heard)})(?![\\p{L}\\p{N}])`, flags)
  const found: Change[] = []
  for (const m of text.matchAll(find)) {
    if (m[1]) continue
    const startsSentence = /(^|[.!?]["”’]?\s+)["“‘]?$/.test(text.slice(0, m.index))
    const capital = startsSentence && /^\p{Lu}/u.test(m[0])
    const right = capital ? correct.charAt(0).toUpperCase() + correct.slice(1) : correct
    if (right !== m[0]) found.push({ from: m.index, to: m.index + m[0].length, text: right })
  }
  return found
}

export const countChanges = (text: string, spelling: Spelling) => changes(text, spelling).length

export const respell = (text: string, spellings: Spelling[]) => spellings.reduce((done, spelling) => {
  let shift = 0
  for (const c of changes(done, spelling)) {
    done = done.slice(0, c.from + shift) + c.text + done.slice(c.to + shift)
    shift += c.text.length - (c.to - c.from)
  }
  return done
}, text)

export type TimedWord = { word: string; start: number; end: number }

/** Corrects words that each have a time. New words share the time of the ones they replace. */
export const respellWords = (words: TimedWord[], spellings: Spelling[]) => spellings.reduce((done, spelling) => {
  const text = done.map((w) => w.word).join(' ')
  const found = changes(text, spelling)
  if (!found.length) return done
  const out: TimedWord[] = []
  let at = 0
  for (let i = 0; i < done.length; i++) {
    const end = at + done[i].word.length
    const inside = found.filter((c) => c.from < end && c.to > at)
    if (!inside.length) {
      out.push(done[i])
      at = end + 1
      continue
    }
    // Take in every word that this correction, or one that touches it, covers.
    const from = at
    let last = i
    let to = end
    const group = [...inside]
    while (group[group.length - 1].to > to) {
      to += 1 + done[++last].word.length
      for (const c of found) if (!group.includes(c) && c.from < to && c.to > from) group.push(c)
    }
    const fixed = group.reduceRight((t, c) => t.slice(0, c.from - from) + c.text + t.slice(c.to - from), text.slice(from, to)).split(' ')
    const step = (done[last].end - done[i].start) / fixed.length
    fixed.forEach((word, k) => out.push(fixed.length === last - i + 1 ? { ...done[i + k], word } : { word, start: done[i].start + k * step, end: done[i].start + (k + 1) * step }))
    i = last
    at = to + 1
  }
  return out
}, words)
