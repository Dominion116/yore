import { api } from '../api'
import type { Script } from '../content/interviews'
import { lifePeriod, type LifePeriod } from '../content/periods'

export type Turn = { n: number; number: number; kind: 'question' | 'followUp'; text: string; audio?: string }
export type Next = Turn | null

/** Where an interview's questions come from, and where its answers go. */
export type Driver = {
  title: string
  intro: string
  notes: string[]
  /** The longest answer, in seconds. */
  limit: number
  questions: number
  /** Where the recordings are when the interview ends: with the family, or only in this tab. */
  kept: 'family' | 'tab'
  isVisit: boolean
  begin: () => Promise<Turn>
  answer: (turn: Turn, clip: Blob, how: 'done' | 'move') => Promise<Next>
  skip: (turn: Turn) => Promise<Next>
  end: () => Promise<void>
  /** Deletes what was kept. `archived` is true if copies had already gone to the family's Box. */
  remove: () => Promise<{ archived: boolean }>
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Tom's sample session, which is written in advance and never leaves the browser. */
export function scripted(script: Script): Driver {
  const { steps, ...rest } = script
  const at = (n: number): Next => (steps[n] ? { ...steps[n], n, number: steps.slice(0, n + 1).filter((s) => s.kind === 'question').length } : null)
  const afterFollowUp = (turn: Turn) => at(turn.kind === 'question' ? turn.n + 2 : turn.n + 1)
  return {
    ...rest, isVisit: false, kept: 'tab',
    questions: steps.filter((s) => s.kind === 'question').length,
    begin: async () => at(0)!,
    answer: async (turn, _clip, how) => {
      if (how === 'move') return afterFollowUp(turn)
      if (turn.kind === 'question') await wait(1800)
      return at(turn.n + 1)
    },
    skip: async (turn) => afterFollowUp(turn),
    end: async () => {},
    remove: async () => ({ archived: false }),
  }
}

type Begun = { session: string; questions: number; turn: Turn }

function live(start: () => Promise<Begun>) {
  let session = ''
  const voiced = (turn: Next): Next => turn && { ...turn, audio: `/api/sessions/${session}/turns/${turn.n}/question.mp3` }
  const go = async (path: string, body?: Blob) => voiced((await api<{ next: Next }>(`/sessions/${session}/turns/${path}`, 'POST', body)).next)
  return {
    begin: async () => {
      const begun = await start()
      session = begun.session
      return voiced(begun.turn)!
    },
    answer: (turn: Turn, clip: Blob, how: 'done' | 'move') => go(`${turn.n}/answer?how=${how}`, clip),
    skip: (turn: Turn) => go(`${turn.n}/skip`),
    end: async () => { if (session) await api(`/sessions/${session}/end`, 'POST') },
    remove: () => api<{ archived: boolean }>(`/sessions/${session}`, 'DELETE'),
  }
}

export function visit(script: Script): Driver {
  const { title, intro, notes, limit } = script
  return { title, intro, notes, limit, questions: 1, isVisit: true, kept: 'tab', ...live(() => api<Begun>('/visits', 'POST')) }
}

export type Invitation = { name: string; period: LifePeriod; number: number; limit: number; questions: number }
const inWords = ['no questions', 'one question', 'two questions', 'three questions', 'four questions', 'five questions']

export function storyteller(code: string, { name, period, number, limit, questions }: Invitation): Driver {
  const subject = lifePeriod(period).name.toLowerCase()
  return {
    title: `Hello, ${name}.`,
    intro: `${number === 1 ? `Yore would like to ask you about ${subject}.` : `Welcome back. Yore remembers what you said last time, and would like to hear more about ${subject}.`} There are ${inWords[questions] ?? `${questions} questions`} today, and you can skip any of them.`,
    notes: [
      'Your recordings are kept for your family, who can listen to them and read what you said.',
      'You can delete everything from today’s session when it ends.',
    ],
    limit, questions, isVisit: false, kept: 'family',
    ...live(() => api<Begun>(`/interviews/${code}/sessions`, 'POST')),
  }
}
