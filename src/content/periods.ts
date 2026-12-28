import type { Step } from './interviews'

export type LifePeriod = 'childhood' | 'school' | 'work' | 'love' | 'places' | 'advice'

type Info = { id: LifePeriod; name: string; about: string; steps: Step[] }

const ask = (...pairs: [question: string, followUp: string][]): Step[] =>
  pairs.flatMap(([question, followUp]) => [{ kind: 'question' as const, text: question }, { kind: 'followUp' as const, text: followUp }])

/** The parts of a life a story can begin with, each with a prepared first session for Phase 1. */
export const lifePeriods: Info[] = [
  {
    id: 'childhood', name: 'Childhood', about: 'The house, the street and the people who lived there.',
    steps: ask(
      ['What did the kitchen smell like when you were small?', 'Who was usually in there?'],
      ['Where did you go when you wanted to be left alone?', 'Did anyone ever find you?'],
      ['What were you told not to do, and did anyway?', 'What happened afterwards?'],
    ),
  },
  {
    id: 'school', name: 'School', about: 'The walk there, the teachers and the friends.',
    steps: ask(
      ['How did you get to school in the mornings?', 'Who did you walk or travel with?'],
      ['Which teacher do you still think about?', 'What would you say to them now?'],
      ['What were you good at that nobody marked?', 'Who noticed?'],
    ),
  },
  {
    id: 'work', name: 'Work', about: 'The first job, the long days and the people on the shift.',
    steps: ask(
      ['What do you remember about your first day at work?', 'Who showed you what to do?'],
      ['What did you do with your first wages?', 'Was it worth it?'],
      ['Which part of the job would surprise people today?', 'How did you learn to do it?'],
    ),
  },
  {
    id: 'love', name: 'Love and family', about: 'How people met, and the home they made.',
    steps: ask(
      ['Who was the first person you loved?', 'How did you know?'],
      ['What was an ordinary evening like in your first home?', 'Which of those evenings would you have again?'],
      ['What did you worry about when your family was young?', 'Who helped you with it?'],
    ),
  },
  {
    id: 'places', name: 'Places', about: 'The rooms, streets and towns the family may never have seen.',
    steps: ask(
      ['Which place would you go back to for one afternoon?', 'What would you do there first?'],
      ['What did you pack when you first left home?', 'Which of those things do you still have?'],
      ['Where have you felt most like a stranger?', 'What made it easier?'],
    ),
  },
  {
    id: 'advice', name: 'Advice', about: 'What they learned, and who they learned it from.',
    steps: ask(
      ['What is the best advice anyone gave you?', 'Did you follow it at the time?'],
      ['What did you take too seriously when you were young?', 'When did you stop?'],
      ['What would you like your family to go on doing?', 'Who did you learn that from?'],
    ),
  },
]
export const lifePeriod = (id: LifePeriod) => lifePeriods.find((p) => p.id === id)!
