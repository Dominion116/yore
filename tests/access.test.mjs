import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { details, makeFamily, record, startYore, until } from './yore.mjs'

let yore, rose, other, stranger, chapter, recording
const book = async (family) => (await family.organiser.get(`/api/stories/${family.code}`)).json

before(async () => {
  yore = await startYore({ YORE_FAKE: '1' })
  rose = await makeFamily(yore, 'maple candle ribbon')
  other = await makeFamily(yore, 'copper lemon parcel')
  stranger = yore.person()
  // The storyteller has only the link, and never signs in.
  await record(yore.person(), rose.code)
  await record(yore.person(), rose.code)
  chapter = (await until('the chapter', async () => (await book(rose)).chapters.find((c) => c.status === 'ready'))).id
  recording = (await book(rose)).sessions[0].answers[0].id
})
after(() => yore?.stop())

test('one family can’t open another family’s stories or recordings', async () => {
  assert.equal((await rose.organiser.get(`/api/recordings/${recording}`)).text, 'a pretend recording')
  for (const [who, status] of [[other.organiser, 404], [stranger, 401]]) {
    assert.equal((await who.get(`/api/stories/${rose.code}`)).status, status)
    assert.equal((await who.get(`/api/recordings/${recording}`)).status, status)
    assert.equal((await who.remove(`/api/stories/${rose.code}`)).status, status)
    assert.equal((await who.post(`/api/stories/${rose.code}/spellings`, { heard: 'Ada', correct: 'Ida' })).status, status)
  }
  assert.deepEqual((await other.organiser.get('/api/me')).json.family.stories.map((s) => s.code), [other.code])
  assert.equal((await stranger.get('/api/me')).json.family, null)
})

test('an interview link opens only that interview', async () => {
  const storyteller = yore.person()
  const { status, text, json } = await storyteller.get(`/api/interviews/${rose.code}`)
  assert.equal(status, 200)
  assert.equal(json.name, 'Rose')
  assert.doesNotMatch(text, /Accra|accident|bakery/, 'the link must not show private details or old answers')
  assert.equal((await storyteller.get(`/api/stories/${rose.code}`)).status, 401)
  assert.equal((await storyteller.get(`/api/recordings/${recording}`)).status, 401)
  assert.equal((await storyteller.get('/api/me')).json.family, null)
  assert.equal((await storyteller.get('/api/interviews/abcdefghjkmn')).status, 404)
})

test('a shared chapter opens only that chapter', async () => {
  const relative = yore.person()
  const { status, json } = await relative.get(`/api/chapters/${chapter}`)
  assert.equal(status, 200)
  assert.equal(json.story, null, 'a relative isn’t told the interview link')
  assert.ok(!JSON.stringify(json).includes(rose.code))
  assert.ok(!JSON.stringify(json).includes(recording))
  assert.equal((await relative.get(`/api/stories/${rose.code}`)).status, 401)
  assert.equal((await relative.get(`/api/recordings/${recording}`)).status, 401)
  assert.equal((await relative.post(`/api/chapters/${chapter}/rewrite`)).status, 401)
  assert.equal((await relative.get(`/api/chapters/${chapter.slice(0, -1)}`)).status, 404)
})

test('a paragraph without proof is removed', async () => {
  // The stand-in writes three paragraphs. One has an invented quote, and another has a sentence that nobody said.
  const { paragraphs } = (await stranger.get(`/api/chapters/${chapter}`)).json
  assert.deepEqual(paragraphs.map((p) => p.text), ['We lived above the bakery on Quay Street.', 'My grandmother Ada was up at four every morning.'])
  assert.ok(paragraphs.every((p) => p.from.length && p.from.every((s) => s.quote)))
})

test('wrong passcodes are limited', async () => {
  const guesser = yore.person()
  const guess = async (passcode) => (await guesser.post('/api/sign-in', { passcode })).status
  for (let i = 0; i < 10; i++) assert.equal(await guess('apple apple apple'), 401)
  assert.equal(await guess('apple apple apple'), 429)
  assert.equal(await guess('maple candle ribbon'), 429, 'the right words must wait too')
  assert.equal((await yore.person().post('/api/sign-in', { passcode: ' Maple  CANDLE ribbon ' })).status, 200, 'other people can still sign in')
})

test('deleting a story removes its files', async () => {
  const folders = () => readdirSync(join(yore.data, 'audio')).filter((name) => name !== 'shared')
  const kept = folders()
  const { code } = (await other.organiser.post('/api/stories', { ...details, name: 'Kofi' })).json.story
  const { session } = await record(yore.person(), code)
  const [folder] = folders().filter((name) => !kept.includes(name))
  assert.ok(readdirSync(join(yore.data, 'audio', folder), { recursive: true }).length > 1, 'the recordings are on the disk')

  assert.equal((await other.organiser.remove(`/api/stories/${code}`)).status, 200)
  assert.ok(!existsSync(join(yore.data, 'audio', folder)))
  assert.deepEqual(folders(), kept, 'other stories stay')
  assert.equal((await yore.person().get(`/api/interviews/${code}`)).status, 404)
  assert.equal((await yore.person().get(`/api/sessions/${session}/turns/0/question.mp3`)).status, 404)
})

test('old addresses show the page for a missing address', async () => {
  for (const path of ['/app/story/tom', '/app/session/tom', '/app/book/exchange', '/nothing-here']) assert.equal((await stranger.get(path)).status, 404, path)
  for (const path of ['/', '/app', '/app/try', '/app/book/harbour', '/docs']) assert.equal((await stranger.get(path)).status, 200, path)
  assert.doesNotMatch((await stranger.get('/sitemap.xml')).text, /tom|exchange/)
})
