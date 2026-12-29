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
  /** Says that someone has begun to talk, so that Yore doesn't end the session. */
  here: () => void
  answer: (turn: Turn, clip: Blob, how: 'done' | 'move') => Promise<Next>
  skip: (turn: Turn) => Promise<Next>
  end: () => Promise<void>
  /** Deletes what was kept. `archived` is true if copies had already gone to the family's Box. */
  remove: () => Promise<{ archived: boolean }>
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
    here: () => { api(`/sessions/${session}/here`, 'POST').catch(() => {}) },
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
    intro: `${number === 1 ? `Yore would like to ask you about ${subject}.` : `Welcome back. Yore remembers what you said last time, and would like to hear more about ${subject}.`} There are ${inWords[questions] ?? `${questions} questions`} today. Press one button and talk, and skip anything you would rather not answer.`,
    notes: [
      'Your family will be able to listen to your answers and read what you said.',
      'If you change your mind, you can delete today’s answers at the end.',
    ],
    limit, questions, isVisit: false, kept: 'family',
    ...live(() => api<Begun>(`/interviews/${code}/sessions`, 'POST')),
  }
}
