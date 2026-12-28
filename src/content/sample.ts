/* Tom Whelan is a fictional storyteller. Every number on the page is derived from this file. */

export type Period = 'childhood' | 'school' | 'work' | 'love' | 'places'

/** Stacking order for the chart, bottom to top. */
export const periods: { id: Period; name: string }[] = [
  { id: 'places', name: 'Places' },
  { id: 'love', name: 'Love and family' },
  { id: 'school', name: 'School' },
  { id: 'work', name: 'Work' },
  { id: 'childhood', name: 'Childhood' },
]

export type Session = { minutes: Partial<Record<Period, number>>; detail: string; next: string }

export const sessions: Session[] = [
  { minutes: { childhood: 7 }, detail: 'His father worked the tender.', next: 'What did he tell you about the passengers?' },
  { minutes: { childhood: 9 }, detail: 'Bridie kept a tin of odd buttons.', next: 'Who came in looking for a match?' },
  { minutes: { childhood: 6, school: 2 }, detail: 'He walked to school by the quay.', next: 'What did you stop to look at on the way?' },
  { minutes: { school: 8 }, detail: 'He mended the school radio.', next: 'Who taught you how a radio worked?' },
  { minutes: { work: 9 }, detail: 'He started on the night shift.', next: 'Who showed you what to do?' },
  { minutes: { work: 8, places: 1 }, detail: 'Con Riordan trained him.', next: 'What was Con like at four in the morning?' },
  { minutes: { love: 9 }, detail: 'Maeve kept the fault reports.', next: 'Where are those reports now?' },
  { minutes: { love: 2, places: 7 }, detail: 'Mrs Doyle timed his baths.', next: 'What else did she keep count of?' },
]

/** Running total per period after each session. Index 0 is before the first one. */
export const cumulative = sessions.reduce<Record<Period, number>[]>(
  (rows, s) => {
    const last = rows[rows.length - 1]
    const row = { ...last }
    for (const p of periods) row[p.id] += s.minutes[p.id] ?? 0
    return [...rows, row]
  },
  [{ childhood: 0, school: 0, work: 0, love: 0, places: 0 }],
)
export const totalAfter = (n: number) => Object.values(cumulative[n]).reduce((a, b) => a + b, 0)
export const totalMinutes = totalAfter(sessions.length)

export type FaceSpec = {
  bg: string; skin: string; hair: string; shirt: string
  style: 'short' | 'long' | 'bun' | 'cap'; glasses?: boolean; beard?: boolean
}
export const people: { id: string; name: string; role: string; quote: string; face: FaceSpec }[] = [
  { id: 'bridie', name: 'Bridie', role: 'His mother', quote: 'She never charged for a button.', face: { bg: '#c3b1f7', skin: '#f0c5a4', hair: '#5a3522', shirt: '#111111', style: 'bun' } },
  { id: 'maeve', name: 'Maeve', role: 'His wife', quote: 'She kept all eleven fault reports.', face: { bg: '#0070e0', skin: '#f3cdb0', hair: '#a8431f', shirt: '#ffffff', style: 'long' } },
  { id: 'con', name: 'Con Riordan', role: 'He trained Tom', quote: 'He could find a fault by listening.', face: { bg: '#ffe92e', skin: '#8c5a3c', hair: '#1c1512', shirt: '#0070e0', style: 'short', glasses: true, beard: true } },
  { id: 'denis', name: 'Denis', role: 'His father', quote: 'He called it a quiet crossing.', face: { bg: '#d4d4d8', skin: '#e8b48f', hair: '#2b2b2b', shirt: '#33415c', style: 'cap', beard: true } },
  { id: 'doyle', name: 'Mrs Doyle', role: 'His landlady', quote: 'She stood outside with a watch.', face: { bg: '#ffe92e', skin: '#f0c5a4', hair: '#c9c9ce', shirt: '#6a4fc0', style: 'bun', glasses: true } },
  { id: 'aoife', name: 'Aoife', role: 'His daughter', quote: 'She asked me to do this.', face: { bg: '#c3b1f7', skin: '#f3cdb0', hair: '#3a2015', shirt: '#0070e0', style: 'long', glasses: true } },
]
export const tomFace: FaceSpec = { bg: '#0070e0', skin: '#eebd9a', hair: '#e9e9ec', shirt: '#ffffff', style: 'cap', beard: true }

export type Topic = {
  id: string; name: string; about: string; question: string
  answer: [before: string, detail: string, after: string]; followUp: string
}
export const topics: Topic[] = [
  {
    id: 'childhood', name: 'Childhood',
    about: 'Yore starts with small things that are easy to picture, such as a window, a kitchen or a walk to school.',
    question: 'What could you hear from your bedroom window?',
    answer: ['You’d hear the tender’s engine first, then the cathedral bells. My father ', 'carried people out to the liners', ', and most of them never came back.'],
    followUp: 'You said your father carried people out to the liners. Did he ever talk about any of them?',
  },
  {
    id: 'work', name: 'Work',
    about: 'Yore asks about the first day, the people on the shift and the things nobody wrote down.',
    question: 'What was your first night at the exchange like?',
    answer: ['I was nineteen. I had ', 'a screwdriver, a torch', ', and no idea what I was doing.'],
    followUp: 'You had a screwdriver, a torch and no idea. Who showed you what to do?',
  },
  {
    id: 'love', name: 'Love and family',
    about: 'Yore goes gently here. The storyteller can skip any question, and you can list topics to avoid.',
    question: 'How did you meet Maeve?',
    answer: ['She was on the switchboard upstairs. I kept ', 'finding faults on her line', '. She knew well there was nothing wrong with it.'],
    followUp: 'You kept finding faults on Maeve’s line. When did she tell you that she knew?',
  },
  {
    id: 'places', name: 'Places',
    about: 'Yore asks about the rooms, streets and towns that the family may never have seen.',
    question: 'Where did you live when you first got to Liverpool?',
    answer: ['I had a back bedroom at Mrs Doyle’s. She charged me sixpence for a bath and ', 'stood outside with a watch', '.'],
    followUp: 'Mrs Doyle stood outside with a watch. What else did she keep count of?',
  },
]

export type Line = { who: 'narrator' | 'tom'; text: string }
export const chapters: { id: string; number: number; title: string; teaser: string; lines: Line[] }[] = [
  {
    id: 'harbour', number: 1, title: 'The harbour years', teaser: 'Tom grows up above the quay in Cobh.',
    lines: [
      { who: 'narrator', text: 'Tom Whelan was born in 1943 in Cobh, on the south coast of Ireland.' },
      { who: 'tom', text: 'You’d hear the tender’s engine first, then the cathedral bells.' },
      { who: 'narrator', text: 'His father, Denis, worked the boat that took passengers out to the liners.' },
      { who: 'tom', text: 'Most of them never came back. He’d just say it was a quiet crossing.' },
      { who: 'narrator', text: 'His mother, Bridie, kept a drapery shop on the hill.' },
      { who: 'tom', text: 'She had a biscuit tin of odd buttons. If you lost one, she’d find you a match.' },
    ],
  },
  {
    id: 'exchange', number: 2, title: 'The night shift', teaser: 'Tom finds work, and Maeve, in Liverpool.',
    lines: [
      { who: 'narrator', text: 'In 1962 Tom took the night boat to Liverpool. He was nineteen.' },
      { who: 'tom', text: 'I had a screwdriver, a torch, and no idea what I was doing.' },
      { who: 'narrator', text: 'A switchboard operator named Maeve worked on the floor above.' },
      { who: 'tom', text: 'I kept finding faults on her line. She knew well there was nothing wrong with it.' },
      { who: 'narrator', text: 'They married in 1966.' },
      { who: 'tom', text: 'She kept the fault reports. All eleven of them.' },
    ],
  },
]

export const traced = [
  { id: 'a', written: 'My mother kept a drapery shop on the hill, and under the counter she had a biscuit tin of odd buttons.', said: 'Mam had the drapery up the hill. There was a biscuit tin under the counter, all odd buttons.', source: 'Session 2, 03:12' },
  { id: 'b', written: 'If you lost one, she would find you a match, and she never charged for it.', said: 'If you lost one she’d find you a match. She never charged. Never once.', source: 'Session 2, 03:40' },
  { id: 'c', written: 'My father carried people out to the liners, and most of them never came back.', said: 'My father carried people out to the liners, and most of them never came back.', source: 'Session 1, 02:05' },
]
