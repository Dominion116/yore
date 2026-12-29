import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

/*
 * Starts the finished build with an empty folder of its own, so a test never touches real recordings
 * and never reaches an outside service.
 */
const SERVER = resolve(import.meta.dirname, '../dist/server/index.js')

const freePort = () => new Promise((done) => {
  const probe = createServer().listen(0, () => { const { port } = probe.address(); probe.close(() => done(port)) })
})
export const wait = (ms) => new Promise((done) => setTimeout(done, ms))
export async function until(what, check, ms = 20_000) {
  for (const end = Date.now() + ms; Date.now() < end; await wait(100)) {
    const found = await check()
    if (found) return found
  }
  throw new Error(`Gave up waiting for ${what}`)
}

export async function startYore(settings = {}, prepare = () => {}) {
  const data = mkdtempSync(join(tmpdir(), 'yore-test-'))
  prepare(data)
  const port = await freePort()
  const child = spawn(process.execPath, [SERVER], { cwd: data, env: { ...process.env, YORE_DATA: data, PORT: String(port), ...settings }, stdio: ['ignore', 'ignore', 'pipe'] })
  let errors = ''
  child.stderr.on('data', (d) => { errors += d })
  const address = `http://localhost:${port}`
  await until('the server', () => {
    if (child.exitCode !== null) throw new Error(`The server stopped. Run "npm run build" first.\n${errors}`)
    return fetch(`${address}/api/health`).then((r) => r.ok, () => false)
  })

  let visitors = 0
  /** Someone with their own browser: their own cookies, and their own internet address. */
  const person = () => {
    const from = `10.0.0.${++visitors}`
    let cookie = ''
    const ask = async (method, path, body, type = 'application/json') => {
      const response = await fetch(address + path, {
        method, redirect: 'manual',
        headers: { 'fly-client-ip': from, ...(cookie && { cookie }), ...(body !== undefined && { 'content-type': type }) },
        body: body === undefined || Buffer.isBuffer(body) ? body : JSON.stringify(body),
      })
      const set = response.headers.get('set-cookie')
      if (set) cookie = set.split(';')[0]
      const text = await response.text()
      let json = null
      try { json = JSON.parse(text) } catch { /* A page or a sound. */ }
      return { status: response.status, json, text }
    }
    return { get: (path) => ask('GET', path), post: (path, body, type) => ask('POST', path, body, type), remove: (path) => ask('DELETE', path) }
  }
  const stop = async () => {
    const gone = new Promise((done) => child.once('exit', done))
    child.kill()
    await gone
    rmSync(data, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  }
  return { data, person, stop }
}

export const details = { name: 'Rose', born: 1940, places: ['Accra'], avoid: ['the accident'], period: 'childhood' }
export async function makeFamily(yore, passcode) {
  const organiser = yore.person()
  const { json } = await organiser.post('/api/families', { passcode, story: details })
  return { organiser, code: json.story.code }
}

/** Records a whole session, as the storyteller's page does. Returns the session and what Yore asked. */
export async function record(storyteller, code) {
  const { json } = await storyteller.post(`/api/interviews/${code}/sessions`)
  const asked = [json.turn]
  for (let turn = json.turn; turn;) {
    const { json: answer, status } = await storyteller.post(`/api/sessions/${json.session}/turns/${turn.n}/answer`, Buffer.from('a pretend recording'), 'audio/webm')
    if (status !== 200) throw new Error(`An answer was refused with ${status}`)
    turn = answer.next
    if (turn) asked.push(turn)
  }
  return { session: json.session, asked }
}
