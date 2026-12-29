import { useSyncExternalStore } from 'react'
import { api } from '../api'
import type { LifePeriod } from '../content/periods'
import { words } from '../content/words'

/* The server owns every family. This file keeps a copy of the one that is signed in. */
export type Details = { name: string; born: number; places: string[]; avoid: string[]; period: LifePeriod }
export type Story = Details & { code: string; sessions: number; seconds: number }
export type Family = { id: string; stories: Story[] }

type Account = { status: 'unknown' | 'loading' | 'ready' | 'failed'; family: Family | null }
let account: Account = { status: 'unknown', family: null }
const listeners = new Set<() => void>()
const set = (next: Account) => {
  account = next
  listeners.forEach((l) => l())
}
const keep = (family: Family | null) => set({ status: 'ready', family })

/** Finds out who is signed in. It runs once, or again after a failure. */
export async function loadAccount() {
  if (account.status === 'loading' || account.status === 'ready') return
  set({ status: 'loading', family: null })
  try {
    keep((await api<{ family: Family | null }>('/me')).family)
  } catch {
    set({ status: 'failed', family: null })
  }
}

/** Asks again, for example to count a session that has just finished. */
export async function refreshAccount() {
  if (account.status !== 'ready' || !account.family) return
  await api<{ family: Family | null }>('/me').then((r) => keep(r.family)).catch(() => {})
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const useAccount = () => useSyncExternalStore(subscribe, () => account)

export async function signIn(passcode: string) {
  const { family } = await api<{ family: Family }>('/sign-in', 'POST', { passcode })
  keep(family)
}
export async function signOut() {
  keep((await api<{ family: null }>('/sign-out', 'POST')).family)
}

export const makePasscode = () => {
  const picked = crypto.getRandomValues(new Uint32Array(3))
  return Array.from(picked, (n) => words[n % words.length]).join(' ')
}

/** Adds a story to the signed-in family, or begins a new family with this passcode. */
export async function addStory(details: Details, passcode: string | null): Promise<Story> {
  const { family, story } = passcode === null
    ? await api<{ family: Family; story: Story }>('/stories', 'POST', details)
    : await api<{ family: Family; story: Story }>('/families', 'POST', { passcode, story: details })
  keep(family)
  return story
}

export const removeStory = async (code: string) => keep((await api<{ family: Family }>(`/stories/${code}`, 'DELETE')).family)

/** Gives the family new words, and signs out every other device. */
export async function changePasscode() {
  const passcode = makePasscode()
  keep((await api<{ family: Family }>('/passcode', 'POST', { passcode })).family)
  return passcode
}

export const sessionLink = (code: string) => `${location.origin}/app/session/${code}`
export const possessive = (name: string) => `${name}’s`
export const minutes = (seconds: number) => {
  const n = Math.max(1, Math.round(seconds / 60))
  return `${n} ${n === 1 ? 'minute' : 'minutes'}`
}
