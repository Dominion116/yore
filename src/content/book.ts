import { chapters, sessions } from './sample'

/*
 * Tom's sample book. The passages come first, and every written paragraph names the passages it was
 * made from. In Phase 4, Claude writes the paragraphs and a check pass confirms their sources.
 */
export type Passage = {
  id: string
  session: number
  /** Where the passage starts in the recording. */
  at: string
  /** What Yore asked. It is left out when Tom simply carried on talking. */
  asked?: string
  said: string
  people?: string[]
  places?: string[]
}

export const passages: Passage[] = [
  { id: '1a', session: 1, at: '00:20', asked: 'Where did you live when you were small?', said: 'We were above the quay in Cobh, up a lot of steps. You could see the whole harbour from the landing.', places: ['cobh'] },
  { id: '1b', session: 1, at: '01:58', asked: 'What could you hear from your bedroom window?', said: 'You’d hear the tender’s engine first, then the cathedral bells.', places: ['cobh'] },
  { id: '1c', session: 1, at: '02:05', said: 'My father carried people out to the liners, and most of them never came back.', people: ['denis'] },
  { id: '1d', session: 1, at: '02:24', asked: 'You said your father carried people out to the liners. Did he ever talk about any of them?', said: 'My father wasn’t a talker. He’d hang up his coat and ask what was for tea.', people: ['denis'] },
  { id: '1e', session: 1, at: '04:40', asked: 'Did you ever go out on the boat with him?', said: 'He let me ride out with him the once, when I was seven. I held on to a rope the whole way, and he never let on he’d seen.', people: ['denis'] },

  { id: '2a', session: 2, at: '00:31', asked: 'What did he tell you about the passengers?', said: 'Not much. Most of them never came back. He’d just say it was a quiet crossing.', people: ['denis'] },
  { id: '2b', session: 2, at: '03:12', asked: 'What did your mother do?', said: 'Mam had the drapery up the hill. There was a biscuit tin under the counter, all odd buttons.', people: ['bridie'], places: ['shop'] },
  { id: '2c', session: 2, at: '03:40', said: 'If you lost one she’d find you a match. She never charged. Never once.', people: ['bridie'], places: ['shop'] },
  { id: '2d', session: 2, at: '06:15', asked: 'Did you help in the shop?', said: 'I sorted them by colour on a Saturday. The brass ones went in a jar of their own, for the uniforms.', places: ['shop'] },

  { id: '3a', session: 3, at: '00:22', asked: 'Who came in looking for a match?', said: 'Everyone did. There was a ship’s steward who came in twice for the same button. I’d say he was lonely.', places: ['shop'] },
  { id: '3b', session: 3, at: '02:50', asked: 'What did your mother do when the big ships went?', said: 'She’d close the shutters early. She said nobody buys ribbon on a day like that.', people: ['bridie'], places: ['shop'] },
  { id: '3c', session: 3, at: '06:20', asked: 'How did you get to school?', said: 'I walked by the quay. It was the long way round, and I was late most mornings.', places: ['cobh'] },

  { id: '4a', session: 4, at: '00:28', asked: 'What did you stop to look at on the way?', said: 'The ropes, mostly. There was a man splicing them, and he’d let you hold the end.', places: ['cobh'] },
  { id: '4b', session: 4, at: '03:05', asked: 'What were you good at?', said: 'The school radio packed up and nobody could fix it. I took the back off with a butter knife. It was only a loose wire.' },
  { id: '4c', session: 4, at: '05:44', asked: 'What did your teacher say?', said: 'Nothing at all. But the next week there was a broken clock on my desk.' },

  { id: '5a', session: 5, at: '00:30', asked: 'Who taught you how a radio worked?', said: 'Nobody did. I had a library book and a lot of dead batteries.' },
  { id: '5b', session: 5, at: '02:10', asked: 'How did you get to Liverpool?', said: 'I took the night boat in 1962. I was sick twice, and I had my best shoes on.', places: ['liverpool'] },
  { id: '5c', session: 5, at: '03:02', asked: 'What was your first night at the exchange like?', said: 'I was nineteen. I had a screwdriver, a torch, and no idea what I was doing.', places: ['exchange'] },
  { id: '5d', session: 5, at: '06:48', asked: 'What did the place sound like?', said: 'It was all clicking. Thousands of switches, like knitting needles. When it went quiet, you knew something was wrong.', places: ['exchange'] },

  { id: '6a', session: 6, at: '00:26', asked: 'Who showed you what to do?', said: 'Con Riordan. He could find a fault by listening. He’d put his hand up, and you stopped talking.', people: ['con'], places: ['exchange'] },
  { id: '6b', session: 6, at: '02:41', asked: 'What did he teach you?', said: 'He said a fault is only a thing that wants to be found. I’ve told that to everyone I ever trained.', people: ['con'] },
  { id: '6c', session: 6, at: '05:20', asked: 'What did you do on your break?', said: 'We had tea on the roof at three o’clock. You could see the lights on the docks, and I’d think of home.', places: ['exchange'] },
  { id: '6d', session: 6, at: '07:55', asked: 'What did you make of the city?', said: 'It was black with soot, and it was the friendliest place I ever stood in.', places: ['liverpool'] },

  { id: '7a', session: 7, at: '00:24', asked: 'What was Con like at four in the morning?', said: 'He sang. Not well. He said it kept the switches company.', people: ['con'], places: ['exchange'] },
  { id: '7b', session: 7, at: '02:15', asked: 'How did you meet Maeve?', said: 'She was on the switchboard upstairs. I kept finding faults on her line. She knew well there was nothing wrong with it.', people: ['maeve'], places: ['exchange'] },
  { id: '7c', session: 7, at: '03:06', asked: 'You kept finding faults on Maeve’s line. When did she tell you that she knew?', said: 'At the wedding, in 1966. She kept the fault reports. All eleven of them. She had them tied up in a ribbon.', people: ['maeve'] },
  { id: '7d', session: 7, at: '07:02', asked: 'What else do you remember about the wedding?', said: 'It rained, and Con sang. My mother brought over a button for each of the bridesmaids.', people: ['con', 'bridie'] },

  { id: '8a', session: 8, at: '00:27', asked: 'Where are those reports now?', said: 'They’re in the sideboard. Aoife found them last year and wanted to know what they were. She asked me to do this, after that.', people: ['aoife', 'maeve'] },
  { id: '8b', session: 8, at: '02:12', asked: 'Where did you live when you first got to Liverpool?', said: 'I had a back bedroom at Mrs Doyle’s. She charged me sixpence for a bath and stood outside with a watch.', people: ['doyle'], places: ['liverpool', 'doyles'] },
  { id: '8c', session: 8, at: '05:30', asked: 'Who else lived there?', said: 'There were five of us, and one good chair.', places: ['doyles'] },
]
export const passage = (id: string) => passages.find((p) => p.id === id)!
export const whereSaid = (p: Passage) => `Session ${p.session}, ${p.at}`

export type Paragraph = { text: string; from: string[] }
const written: Record<string, Paragraph[]> = {
  harbour: [
    { text: 'We lived above the quay in Cobh, up a lot of steps, and you could see the whole harbour from the landing. From my bedroom window, you would hear the tender’s engine first, then the cathedral bells.', from: ['1a', '1b'] },
    { text: 'My father carried people out to the liners, and most of them never came back. He didn’t tell me much about them. He would just say it was a quiet crossing.', from: ['1c', '2a'] },
    { text: 'He wasn’t a talker. He would hang up his coat and ask what was for tea. But he let me ride out with him once, when I was seven. I held on to a rope the whole way, and he never let on that he had seen.', from: ['1d', '1e'] },
    { text: 'My mother kept a drapery shop on the hill, and under the counter she had a biscuit tin of odd buttons. If you lost one, she would find you a match, and she never charged for it.', from: ['2b', '2c'] },
    { text: 'On Saturdays I sorted the buttons by colour. The brass ones went in a jar of their own, for the uniforms.', from: ['2d'] },
    { text: 'Everyone came in looking for a match. One ship’s steward came in twice for the same button. I would say he was lonely.', from: ['3a'] },
    { text: 'When the big ships went, my mother would close the shutters early. She said nobody buys ribbon on a day like that.', from: ['3b'] },
    { text: 'I walked to school by the quay. It was the long way round, and I was late most mornings.', from: ['3c'] },
  ],
  exchange: [
    { text: 'I took the night boat to Liverpool in 1962. I was sick twice, and I had my best shoes on.', from: ['5b'] },
    { text: 'I was nineteen on my first night at the exchange. I had a screwdriver, a torch, and no idea what I was doing.', from: ['5c'] },
    { text: 'The place was all clicking. There were thousands of switches, like knitting needles. When it went quiet, you knew something was wrong.', from: ['5d'] },
    { text: 'Con Riordan showed me what to do. He could find a fault by listening. He would put his hand up, and you stopped talking. He said a fault is only a thing that wants to be found, and I have told that to everyone I ever trained.', from: ['6a', '6b'] },
    { text: 'We had tea on the roof at three o’clock. You could see the lights on the docks, and I would think of home. At four in the morning Con sang. He didn’t sing well. He said it kept the switches company.', from: ['6c', '7a'] },
    { text: 'Maeve was on the switchboard upstairs. I kept finding faults on her line, and she knew well there was nothing wrong with it.', from: ['7b'] },
    { text: 'She told me so at the wedding, in 1966. She had kept the fault reports, all eleven of them, tied up in a ribbon.', from: ['7c'] },
    { text: 'It rained, and Con sang. My mother brought over a button for each of the bridesmaids.', from: ['7d'] },
  ],
}

export const book = chapters.map((c) => {
  const paragraphs = written[c.id]
  const from = [...new Set(paragraphs.flatMap((p) => p.from.map((id) => passage(id).session)))].sort((a, b) => a - b)
  return { ...c, paragraphs, sessions: from }
})
export type BookChapter = (typeof book)[number]
export const chapterById = (id: string) => book.find((c) => c.id === id)

/** "sessions 1 to 3" */
export const sessionRange = (c: BookChapter) => `sessions ${c.sessions[0]} to ${c.sessions[c.sessions.length - 1]}`

export const sessionMinutes = (n: number) => Object.values(sessions[n - 1].minutes).reduce((a, b) => a + b, 0)

export const places: { id: string; name: string; about: string }[] = [
  { id: 'cobh', name: 'Cobh', about: 'Tom grew up above the quay here.' },
  { id: 'shop', name: 'Bridie’s drapery shop', about: 'His mother kept the button tin under the counter.' },
  { id: 'liverpool', name: 'Liverpool', about: 'He arrived on the night boat in 1962.' },
  { id: 'exchange', name: 'The telephone exchange', about: 'He worked nights here, one floor below Maeve.' },
  { id: 'doyles', name: 'Mrs Doyle’s house', about: 'He had the back bedroom.' },
]

/** The first passage in each session that mentions this person or place. */
export const mentions = (kind: 'people' | 'places', id: string) =>
  passages.filter((p) => p[kind]?.includes(id)).filter((p, i, all) => all.findIndex((q) => q.session === p.session) === i)

/** The three sentences shown on the landing page. */
export const traced = [
  { id: '2b', written: 'My mother kept a drapery shop on the hill, and under the counter she had a biscuit tin of odd buttons.' },
  { id: '2c', written: 'If you lost one, she would find you a match, and she never charged for it.' },
  { id: '1c', written: 'My father carried people out to the liners, and most of them never came back.' },
].map((t) => ({ ...t, said: passage(t.id).said, source: whereSaid(passage(t.id)) }))
