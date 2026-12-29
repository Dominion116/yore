import { chapters } from './sample'

/*
 * The example chapter. The passages come first, and every written paragraph names the passages it was made from.
 */
export type Passage = {
  id: string
  session: number
  /** Where the passage starts in the recording. */
  at: string
  /** What Yore asked. It is left out when Tom simply carried on talking. */
  asked?: string
  said: string
}

export const passages: Passage[] = [
  { id: '1a', session: 1, at: '00:20', asked: 'Where did you live when you were small?', said: 'We were above the quay in Cobh, up a lot of steps. You could see the whole harbour from the landing.' },
  { id: '1b', session: 1, at: '01:58', asked: 'What could you hear from your bedroom window?', said: 'You’d hear the tender’s engine first, then the cathedral bells.' },
  { id: '1c', session: 1, at: '02:05', said: 'My father carried people out to the liners, and most of them never came back.' },
  { id: '1d', session: 1, at: '02:24', asked: 'You said your father carried people out to the liners. Did he ever talk about any of them?', said: 'My father wasn’t a talker. He’d hang up his coat and ask what was for tea.' },
  { id: '1e', session: 1, at: '04:40', asked: 'Did you ever go out on the boat with him?', said: 'He let me ride out with him the once, when I was seven. I held on to a rope the whole way, and he never let on he’d seen.' },

  { id: '2a', session: 2, at: '00:31', asked: 'What did he tell you about the passengers?', said: 'Not much. Most of them never came back. He’d just say it was a quiet crossing.' },
  { id: '2b', session: 2, at: '03:12', asked: 'What did your mother do?', said: 'Mam had the drapery up the hill. There was a biscuit tin under the counter, all odd buttons.' },
  { id: '2c', session: 2, at: '03:40', said: 'If you lost one she’d find you a match. She never charged. Never once.' },
  { id: '2d', session: 2, at: '06:15', asked: 'Did you help in the shop?', said: 'I sorted them by colour on a Saturday. The brass ones went in a jar of their own, for the uniforms.' },

  { id: '3a', session: 3, at: '00:22', asked: 'Who came in looking for a match?', said: 'Everyone did. There was a ship’s steward who came in twice for the same button. I’d say he was lonely.' },
  { id: '3b', session: 3, at: '02:50', asked: 'What did your mother do when the big ships went?', said: 'She’d close the shutters early. She said nobody buys ribbon on a day like that.' },
  { id: '3c', session: 3, at: '06:20', asked: 'How did you get to school?', said: 'I walked by the quay. It was the long way round, and I was late most mornings.' },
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

/** The three sentences shown on the landing page. */
export const traced = [
  { id: '2b', written: 'My mother kept a drapery shop on the hill, and under the counter she had a biscuit tin of odd buttons.' },
  { id: '2c', written: 'If you lost one, she would find you a match, and she never charged for it.' },
  { id: '1c', written: 'My father carried people out to the liners, and most of them never came back.' },
].map((t) => ({ ...t, said: passage(t.id).said, source: whereSaid(passage(t.id)) }))
