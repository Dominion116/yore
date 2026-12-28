import { useSyncExternalStore } from 'react'
import { sessionScripts, type Script } from '../content/interviews'
import { lifePeriod, type LifePeriod } from '../content/periods'

/*
 * Phase 1 keeps families in this browser. From Phase 2 the server owns them: it makes and checks
 * passcodes, limits attempts, and gives out session codes.
 */
export type Details = { name: string; born: number; places: string[]; avoid: string[]; period: LifePeriod }
export type Story = Details & { code: string }
export type Family = { id: string; passcode: string; stories: Story[] }
type Saved = { families: Family[]; signedIn: string | null }

const KEY = 'yore.preview.v1'
const empty: Saved = { families: [], signedIn: null }

export const sampleFamily: Family = {
  id: 'sample',
  passcode: '',
  stories: [{ code: 'tom', name: 'Tom', born: 1940, places: ['Cobh', 'Liverpool'], avoid: [], period: 'childhood' }],
}

function load(): Saved {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
    return saved && Array.isArray(saved.families) ? saved : empty
  } catch {
    return empty
  }
}

let state = load()
const listeners = new Set<() => void>()

function save(next: Saved) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Storage can be full or switched off. The family still works until the page closes.
  }
  listeners.forEach((l) => l())
}

// Keep other open tabs in step.
addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  state = load()
  listeners.forEach((l) => l())
})

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

const current = (s: Saved) => (s.signedIn === sampleFamily.id ? sampleFamily : (s.families.find((f) => f.id === s.signedIn) ?? null))

/** The family that is signed in, or null. */
export const useFamily = () => useSyncExternalStore(subscribe, () => current(state))

const plain = (passcode: string) => passcode.toLowerCase().replace(/[^a-z]/g, '')

export function signIn(passcode: string) {
  const family = state.families.find((f) => plain(f.passcode) === plain(passcode))
  if (family) save({ ...state, signedIn: family.id })
  return Boolean(family)
}
export const openSample = () => save({ ...state, signedIn: sampleFamily.id })
export const signOut = () => save({ ...state, signedIn: null })

const pick = (from: string | string[], count: number) =>
  Array.from(crypto.getRandomValues(new Uint32Array(count)), (n) => from[n % from.length])

const words = 'amber anchor apple basket beacon blanket bramble bridge butter button candle carpet cedar cherry clover cobble copper cottage cotton curtain daisy dresser ember fiddle garden ginger harbour hazel honey juniper kettle ladder lantern lavender lemon linen marble meadow mitten needle nutmeg orchard paper parsley pebble pepper pillow plum pocket quilt ribbon river saddle saucer shutter silver teapot thimble thistle timber velvet walnut willow window'.split(' ')

export const makePasscode = () => pick(words, 3).join(' ')

/** Adds a story to the signed-in family, or begins a new family with this passcode. */
export function addStory(details: Details, passcode: string): Story {
  const story = { ...details, code: pick('abcdefghjkmnpqrstuvwxyz23456789', 10).join('') }
  const mine = state.families.find((f) => f.id === state.signedIn)
  if (mine) save({ ...state, families: state.families.map((f) => (f === mine ? { ...f, stories: [...f.stories, story] } : f)) })
  else save({ families: [...state.families, { id: story.code, passcode, stories: [story] }], signedIn: story.code })
  return story
}

export function removeStory(code: string) {
  save({ ...state, families: state.families.map((f) => ({ ...f, stories: f.stories.filter((s) => s.code !== code) })) })
}

/** The interview behind a session link, or undefined if the link isn't known here. */
export function scriptFor(code: string): Script | undefined {
  if (Object.hasOwn(sessionScripts, code)) return sessionScripts[code]
  const story = state.families.flatMap((f) => f.stories).find((s) => s.code === code)
  if (!story) return undefined
  const period = lifePeriod(story.period)
  return {
    id: 'session',
    title: `Hello, ${story.name}.`,
    intro: `Yore would like to ask you about ${period.name.toLowerCase()}. There are three questions today, and you can skip any of them.`,
    notes: [
      'Yore can’t understand your answers in this preview, so every question was written in advance.',
      'Recordings stay in this browser tab. They are gone when you close the page.',
    ],
    limit: 300,
    steps: period.steps,
  }
}

export const sessionLink = (code: string) => `${location.origin}/app/session/${code}`
export const possessive = (name: string) => `${name}’s`
