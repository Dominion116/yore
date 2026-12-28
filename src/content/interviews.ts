/* Sample interviews for Phase 1. Phase 3 replaces the prepared follow-ups with ones based on the answer. */

export type Step = { kind: 'question' | 'followUp'; text: string }
export type Script = {
  id: 'try' | 'session'
  title: string
  intro: string
  notes: string[]
  /** The longest answer, in seconds. */
  limit: number
  steps: Step[]
}

const pair = (question: string, followUp: string): Step[] => [
  { kind: 'question', text: question },
  { kind: 'followUp', text: followUp },
]

export const tryScript: Script = {
  id: 'try',
  title: 'May Yore ask you about your childhood?',
  intro: 'You will hear two short questions. It takes about two minutes, and you can stop whenever you like.',
  notes: [
    'Your recording stays in this browser tab. It is gone when you close the page.',
    'Yore can’t understand your answer in this preview, so the second question was written in advance.',
  ],
  limit: 90,
  steps: pair('What could you see from your bedroom window when you were small?', 'Who else would have known that view?'),
}

/** Tom's ninth session. The first question picks up the last thing he talked about. */
export const tomScript: Script = {
  id: 'session',
  title: 'Hello, Tom.',
  intro: 'Last time you talked about Mrs Doyle’s house. There are four questions today, and you can skip any of them.',
  notes: [
    'This is a sample session for a fictional storyteller, so the follow-ups were written in advance.',
    'Recordings stay in this browser tab. They are gone when you close the page.',
  ],
  limit: 300,
  steps: [
    ...pair('Last time you said Mrs Doyle stood outside the bathroom with a watch. What else did she keep count of?', 'What did the other lodgers make of her?'),
    ...pair('What did your room at Mrs Doyle’s look like?', 'Which of those things did you bring from home?'),
    ...pair('Where did you go on your first free day in Liverpool?', 'Who did you tell about it afterwards?'),
    ...pair('When did Liverpool start to feel like home?', 'What did you still miss about Cobh?'),
  ],
}

export const sessionScripts: Record<string, Script> = { tom: tomScript }
