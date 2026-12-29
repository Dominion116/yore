import { RingField } from '../art/RingField'
import { Link } from '../router'
import { ButtonLink } from '../ui/kit'
import { BookPanel } from './BookPanel'
import { Conversation, Keeps, Privacy, Sample, Steps, Traced } from './sections'

/** One clear choice for each person who arrives here. */
function Starts() {
  return (
    <section className="container starts" aria-labelledby="starts-title">
      <h2 id="starts-title" className="headline" data-no-dots>What brings you here?</h2>
      <ul>
        <li>
          <h3 className="title">I want to save someone’s stories.</h3>
          <p>Tell Yore who they are. You will get a private link to send them.</p>
          <ButtonLink href="/app/new" variant="inverse" size="xl">Start a story</ButtonLink>
        </li>
        <li>
          <h3 className="title">I was invited to tell my stories.</h3>
          <p>Open the link you were sent. It will be in a message or an email from your family. If you can’t find it, ask them to send it again.</p>
        </li>
        <li>
          <h3 className="title">I have my family’s passcode.</h3>
          <p>Your three words open the stories your family has recorded.</p>
          <ButtonLink href="/app" size="xl">Open my family’s stories</ButtonLink>
        </li>
      </ul>
      <p data-no-dots>You can also <Link href="/app/try" className="link link-tall">try an interview</Link>. It takes about two minutes, and nothing is saved.</p>
    </section>
  )
}

export function Landing() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <RingField />
        <div className="container hero-text" data-keep-clear>
          <h1 id="hero-title" className="display-xl">Their stories, in their voice, for good.</h1>
          <p className="body-lg subtle">Yore interviews the people you love and turns what they say into an audiobook for the family.</p>
        </div>
        <Starts />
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
