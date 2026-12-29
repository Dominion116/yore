import { createHmac, randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { DatabaseSync, type SQLInputValue } from 'node:sqlite'

/** Everything the server keeps: the database, the recordings and the secret that protects passcodes. */
export const DATA = resolve(process.env.YORE_DATA ?? 'data')
mkdirSync(DATA, { recursive: true, mode: 0o700 })

const file = new DatabaseSync(join(DATA, 'yore.db'))
file.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS families (id TEXT PRIMARY KEY, passcode TEXT NOT NULL UNIQUE, created INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS sign_ins (token TEXT PRIMARY KEY, family_id TEXT NOT NULL REFERENCES families ON DELETE CASCADE, expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS stories (
    id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, family_id TEXT NOT NULL REFERENCES families ON DELETE CASCADE,
    name TEXT NOT NULL, born INTEGER NOT NULL, places TEXT NOT NULL, avoid TEXT NOT NULL, period TEXT NOT NULL,
    plan TEXT, folders TEXT, created INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY, story_id TEXT NOT NULL REFERENCES stories ON DELETE CASCADE,
    number INTEGER NOT NULL, period TEXT NOT NULL, plan TEXT NOT NULL, summary TEXT,
    archived INTEGER NOT NULL DEFAULT 0, touched INTEGER NOT NULL, created INTEGER NOT NULL, ended INTEGER);
  CREATE TABLE IF NOT EXISTS turns (
    id TEXT PRIMARY KEY, session_id TEXT NOT NULL REFERENCES sessions ON DELETE CASCADE,
    n INTEGER NOT NULL, number INTEGER NOT NULL, kind TEXT NOT NULL, text TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'asked',
    clip TEXT, seconds REAL, transcript TEXT, words TEXT, UNIQUE (session_id, n));
  CREATE TABLE IF NOT EXISTS mentions (
    id INTEGER PRIMARY KEY, turn_id TEXT NOT NULL REFERENCES turns ON DELETE CASCADE,
    kind TEXT NOT NULL, name TEXT NOT NULL, about TEXT NOT NULL, quote TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY, kind TEXT NOT NULL, session_id TEXT REFERENCES sessions ON DELETE CASCADE, data TEXT,
    due INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, error TEXT);
  CREATE TABLE IF NOT EXISTS chapters (
    id TEXT PRIMARY KEY, story_id TEXT NOT NULL REFERENCES stories ON DELETE CASCADE, period TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'writing', sound TEXT NOT NULL DEFAULT 'making', title TEXT, teaser TEXT,
    paragraphs TEXT NOT NULL DEFAULT '[]', lines TEXT NOT NULL DEFAULT '[]', sessions TEXT NOT NULL, seconds REAL,
    archived INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, UNIQUE (story_id, period));
  CREATE TABLE IF NOT EXISTS spellings (
    id INTEGER PRIMARY KEY, story_id TEXT NOT NULL REFERENCES stories ON DELETE CASCADE, heard TEXT NOT NULL, correct TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS counters (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS spending (at INTEGER NOT NULL, session_id TEXT, what TEXT NOT NULL, amount INTEGER NOT NULL, usd REAL NOT NULL);
`)

export const run = (sql: string, ...values: SQLInputValue[]) => file.prepare(sql).run(...values)
export const one = <T>(sql: string, ...values: SQLInputValue[]) => file.prepare(sql).get(...values) as T | undefined
export const all = <T>(sql: string, ...values: SQLInputValue[]) => file.prepare(sql).all(...values) as T[]

/** Makes several changes together, or none of them. `work` must not wait for anything. */
export function together<T>(work: () => T): T {
  file.exec('BEGIN IMMEDIATE')
  try {
    const result = work()
    file.exec('COMMIT')
    return result
  } catch (error) {
    file.exec('ROLLBACK')
    throw error
  }
}

const secretFile = join(DATA, 'secret')
if (!existsSync(secretFile)) writeFileSync(secretFile, randomBytes(32), { mode: 0o600 })
const secret = readFileSync(secretFile)

/** A one-way fingerprint. Passcodes, sign-ins and visitors' addresses are only ever stored like this. */
export const seal = (purpose: string, value: string) => createHmac('sha256', secret).update(`${purpose}:${value}`).digest('base64url')

const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789'
export const makeId = (length: number) => {
  let id = ''
  // Values of 248 and over would make some letters more likely than others.
  while (id.length < length) for (const byte of randomBytes(length)) if (byte < 248 && id.length < length) id += LETTERS[byte % 31]
  return id
}

/** Counts one use of `key`, and returns false once it has been used `max` times in the window. */
export function allow(key: string, max: number, windowMs: number): boolean {
  const now = Date.now()
  run('DELETE FROM counters WHERE expires < ?', now)
  const { count } = one<{ count: number }>('INSERT INTO counters VALUES (?, 1, ?) ON CONFLICT (key) DO UPDATE SET count = count + 1 RETURNING count', key, now + windowMs)!
  return count <= max
}

export type StoryRow = { id: string; code: string; family_id: string; name: string; born: number; places: string; avoid: string; period: string; plan: string | null; folders: string | null; created: number }
export type SessionRow = { id: string; story_id: string; number: number; period: string; plan: string; summary: string | null; archived: number; touched: number; created: number; ended: number | null }
export type TurnRow = { id: string; session_id: string; n: number; number: number; kind: 'question' | 'followUp'; text: string; status: 'asked' | 'answered' | 'skipped'; clip: string | null; seconds: number | null; transcript: string | null; words: string | null }
