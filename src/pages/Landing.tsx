import { RingField } from '../art/RingField'
import { ButtonLink, Waveform } from '../ui/kit'
import { BookPanel } from './BookPanel'
import { Conversation, Keeps, Privacy, Sample, Steps, Traced } from './sections'

export function Landing() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <RingField />
        <div className="container hero-text" data-keep-clear>
          <ul className="hero-facts mono subtle">
            <li><Waveform seed={1} bars={9} />Sessions last ten minutes.</li>
            <li><Waveform seed={4} bars={9} />Nobody has to type.</li>
          </ul>
          <h1 id="hero-title" className="display-xl">Their stories, in their voice, for good.</h1>
          <p className="body-lg subtle">Yore interviews the people you love and turns what they say into an audiobook for the family.</p>
          <div className="hero-cta">
            <ButtonLink href="/app/try" variant="inverse" size="xl">Try an interview</ButtonLink>
            <ButtonLink href="/app/new" size="xl">Start a story</ButtonLink>
          </div>
        </div>
        <div className="container hero-panel"><BookPanel /></div>
      </section>
      <Steps />
      <Conversation />
      <Sample />
      <Traced />
      <Keeps />
      <Privacy />
      <section className="closing container" aria-labelledby="closing-title">
        <h2 id="closing-title" className="display-lg">Whose story do you wish you had?</h2>
        <p className="subtle">You can begin with one question this evening.</p>
        <ButtonLink href="/app/new" variant="inverse" size="xl">Start a story</ButtonLink>
      </section>
    </>
  )
}
