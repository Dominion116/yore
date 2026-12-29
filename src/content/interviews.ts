/* What Yore says at the start, and the question a visitor is asked. */

/** Yore says this aloud before the first question. */
export const howTo = 'Before we start, here is how it works. When you are ready to answer, press the big blue button and start talking. When you have finished, press it again. Take all the time you need. Here is the first question.'

export type Step = { kind: 'question' | 'followUp'; text: string }
export type Script = {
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
  title: 'May Yore ask you about your childhood?',
  intro: 'Yore will ask you two short questions. Press one button and talk. It takes about two minutes, and you can stop whenever you like.',
  notes: [
    'Yore listens to your first answer so that it can ask about it, and doesn’t keep the recording.',
    'You can listen to your answers until you close this page. Nothing is saved.',
  ],
  limit: 90,
  steps: pair('What could you see from your bedroom window when you were small?', 'Who else would have known that view?'),
}
