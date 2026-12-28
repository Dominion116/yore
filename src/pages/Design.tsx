import { useState, type ReactNode } from 'react'
import { Face } from '../art/Face'
import { Tom } from '../art/Harbour'
import { RingField } from '../art/RingField'
import { people, topics } from '../content/sample'
import { Icon, type IconName } from '../ui/Icon'
import { Accordion, Badge, Button, Choice, Dialog, Field, Tabs, Waveform } from '../ui/kit'

const contents = ['Colour', 'Type', 'Space', 'Shape', 'Controls', 'Forms', 'Disclosure', 'States', 'Illustration', 'Motion']

const core = [
  ['canvas', '#FFFFFF', 'This is the page background.'],
  ['surface', '#FAFAFA', 'This sits behind the drawings.'],
  ['surface-2', '#F4F4F5', 'This fills quiet panels.'],
  ['hairline', '#EBEBEB', 'This divides content.'],
  ['ink-strong', '#111111', 'Headings are 18.9:1 on white.'],
  ['ink', '#333333', 'Body text is 12.6:1 on white.'],
  ['ink-subtle', '#6B6B6B', 'Second-tier text is 5.3:1 on white.'],
  ['primary', '#0070E0', 'White text on this is 4.8:1.'],
]
const data = [
  ['data-childhood', '#0070E0', 'Childhood is always blue.'],
  ['data-work', '#111111', 'Work is always black.'],
  ['data-school', '#FFE92E', 'School is always yellow.'],
  ['data-love', '#C3B1F7', 'Love and family is lavender.'],
  ['data-places', '#D4D4D8', 'Places are always grey.'],
  ['data-advice', '#FF9D7A', 'Advice is always coral.'],
]
const type: [string, string, string][] = [
  ['display-xl', 'Newsreader, 44–80px', 'Tell me about the harbour.'],
  ['display-lg', 'Newsreader, 40–56px', 'The bells rang at noon.'],
  ['display-md', 'Newsreader, 32–44px', 'She kept every report.'],
  ['headline', 'Newsreader, 26–32px', 'He took the night boat.'],
  ['title', 'Inter 500, 20/26px', 'Tom has finished two chapters.'],
  ['title-sm', 'Inter 500, 16/20px', 'This names a card or a panel.'],
  ['body-lg', 'Inter 400, 18/28px', 'This introduces a section in a sentence or two.'],
  ['body-sm', 'Inter 400, 14/20px', 'This explains something inside a panel.'],
  ['mono', 'Geist Mono 500, 12/16px', 'Session 2, 03:12'],
]
const spaces = [4, 8, 12, 16, 24, 32, 40, 48, 64, 96, 128]
const icons: IconName[] = ['mic', 'play', 'pause', 'stop', 'book', 'folder', 'file', 'people', 'chart', 'search', 'link', 'lock', 'spark', 'retry', 'check', 'arrow', 'chevron', 'close', 'menu', 'bell']

function Section({ id, title, intro, children }: { id: string; title: string; intro: string; children: ReactNode }) {
  return (
    <section id={id} className="ds-section" aria-labelledby={`${id}-title`}>
      <div className="ds-intro">
        <h2 id={`${id}-title`} className="headline">{title}</h2>
        <p className="body-sm subtle">{intro}</p>
      </div>
      <div className="ds-body">{children}</div>
    </section>
  )
}

function Swatches({ items }: { items: string[][] }) {
  return (
    <div className="ds-swatches">
      {items.map(([name, hex, use]) => (
        <div key={name} className="ds-swatch">
          <div className="ds-chip" style={{ background: `var(--${name.startsWith('data') ? '' : 'color-'}${name})` }} />
          <code className="mono strong">{name}</code>
          <span className="mono subtle">{hex}</span>
          <span className="caption subtle">{use}</span>
        </div>
      ))}
    </div>
  )
}

export function Design() {
  const [topic, setTopic] = useState('childhood')
  const [tab, setTab] = useState('read')
  const [dialog, setDialog] = useState(false)
  const [speaking, setSpeaking] = useState(false)

  return (
    <div className="container">
      <div className="ds-head">
        <h1 className="display-lg">This is how Yore looks and behaves.</h1>
        <p className="body-lg subtle">Every screen is built from the pieces on this page. They follow design.md, with the serif headlines and the block colours taken from the reference design.</p>
        <nav className="ds-row" aria-label="On this page">
          {contents.map((c) => <a key={c} href={`#${c.toLowerCase()}`} className="btn btn-secondary btn-md">{c}</a>)}
        </nav>
      </div>

      <Section id="colour" title="Colour is used sparingly." intro="Neutrals do most of the work. Blue marks focus, links and key data.">
        <Swatches items={core} />
        <div className="ds-group">
          <h3 className="title-sm">Each part of a life keeps one colour.</h3>
          <Swatches items={data} />
        </div>
      </Section>

      <Section id="type" title="Type sets the tone." intro="Newsreader is for headlines and chapters. Inter is for everything people operate. Geist Mono is for timestamps.">
        <div>
          {type.map(([name, spec, text]) => (
            <div key={name} className="ds-type">
              <div><p className="mono strong">{name}</p><p className="caption subtle">{spec}</p></div>
              <p className={name}>{text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="space" title="Space comes in fours." intro="The gap between two groups is at least twice the gap inside them.">
        <div className="ds-space">
          {spaces.map((s) => <div key={s}><span className="mono subtle">{s}px</span><i style={{ width: s * 2 }} /></div>)}
        </div>
        <table className="ds-table body-sm">
          <caption className="sr-only">Breakpoints</caption>
          <thead><tr><th scope="col">Width</th><th scope="col">What changes</th></tr></thead>
          <tbody>
            <tr><td className="mono">320px</td><td>Content sits in one column with 16px margins.</td></tr>
            <tr><td className="mono">640px</td><td>Margins grow to 24px and small cards pair up.</td></tr>
            <tr><td className="mono">900px</td><td>The menu opens out into a full navigation bar.</td></tr>
            <tr><td className="mono">1024px</td><td>Sections split into columns with 40px margins.</td></tr>
          </tbody>
        </table>
      </Section>

      <Section id="shape" title="Panels are square and buttons are round." intro="The contrast makes it obvious what can be pressed. Only floating panels have a shadow.">
        <div className="ds-two">
          <div className="ds-box body-sm" style={{ background: 'var(--color-surface-2)' }}>A quiet panel uses a tone.</div>
          <div className="ds-box body-sm" style={{ border: '1px solid var(--color-hairline)' }}>A list or table uses a hairline.</div>
          <div className="ds-box body-sm" style={{ boxShadow: 'var(--shadow-md)' }}>A floating panel uses a shadow.</div>
          <div className="ds-box body-sm" style={{ background: 'var(--color-primary)', color: '#fff' }}>One block per page uses colour.</div>
        </div>
      </Section>

      <Section id="controls" title="Buttons say what happens next." intro="Each view has one filled button. Labels start with a verb.">
        <div className="ds-group">
          <div className="ds-row">
            <Button variant="inverse" size="xl">Start a story</Button>
            <Button variant="secondary" size="xl">Try an interview</Button>
          </div>
          <div className="ds-row">
            <Button variant="primary" icon="mic">Record an answer</Button>
            <Button variant="secondary" icon="link">Copy the link</Button>
            <Button variant="ghost">Skip this question</Button>
            <Button variant="danger">Delete the recording</Button>
          </div>
          <div className="ds-row">
            <Button variant="inverse" loading>Writing the chapter</Button>
            <Button variant="inverse" disabled aria-describedby="why-disabled">Write the chapter</Button>
            <p id="why-disabled" className="caption subtle">A chapter needs two sessions first.</p>
          </div>
        </div>
        <div className="ds-row">
          <Badge tone="success">Chapter ready</Badge>
          <Badge tone="info">Session in progress</Badge>
          <Badge tone="warning">Needs one more session</Badge>
          <Badge tone="danger">Upload failed</Badge>
          <Badge tone="neutral">Fictional demo storyteller</Badge>
        </div>
        <div className="ds-row strong">{icons.map((i) => <Icon key={i} name={i} size={20} />)}</div>
      </Section>

      <Section id="forms" title="Forms ask for very little." intro="Labels stay visible, and errors explain how to fix the problem.">
        <div className="ds-two">
          <Field label="First name" placeholder="Tom" autoComplete="off" help="Yore uses this name when it speaks." />
          <Field label="Family passcode" type="password" autoComplete="current-password" defaultValue="harbour" error="This passcode doesn’t match. Check it with whoever set up the book." />
        </div>
        <div className="ds-row" style={{ gap: '4px 24px' }}>
          <Choice type="checkbox" label="Include childhood" defaultChecked />
          <Choice type="radio" name="ds" label="Start with work" defaultChecked />
          <Choice type="radio" name="ds" label="Start with places" />
          <Choice type="switch" label="Read questions aloud" defaultChecked />
        </div>
      </Section>

      <Section id="disclosure" title="Detail appears when it is wanted." intro="These all work from the keyboard. The arrow keys move between tabs, and Escape closes a dialog.">
        <Accordion open={topic} onOpen={setTopic} items={topics.slice(0, 3).map((t) => ({ id: t.id, title: t.name, body: t.about }))} />
        <Tabs label="Chapter views" value={tab} onChange={setTab} items={[{ id: 'read', name: 'Read' }, { id: 'listen', name: 'Listen' }, { id: 'transcript', name: 'Transcript' }]} />
        <div className="ds-row"><Button onClick={() => setDialog(true)}>Open a dialog</Button></div>
        <Dialog open={dialog} onClose={() => setDialog(false)} title="Do you want to delete this recording?" description="This removes session 2 from Yore and from your Box folder. You can’t undo it.">
          <div className="dialog-actions">
            <Button size="lg" onClick={() => setDialog(false)}>Keep it</Button>
            <Button size="lg" variant="danger" onClick={() => setDialog(false)}>Delete the recording</Button>
          </div>
        </Dialog>
      </Section>

      <Section id="states" title="Waiting and failing are designed too." intro="Each state says what is happening and what to do next.">
        <div className="ds-two">
          <div className="ds-state"><h3 className="title-sm">There are no chapters yet.</h3><p className="body-sm subtle">Yore writes the first one after two sessions.</p><Button size="lg">Share the session link</Button></div>
          <div className="ds-state"><h3 className="title-sm">That recording didn’t upload.</h3><p className="body-sm subtle">It is still saved on this device. Check your connection, then try again.</p><Button size="lg" icon="retry">Try again</Button></div>
          <div className="ds-state" role="status"><h3 className="title-sm">Yore is waking up.</h3><p className="body-sm subtle">This can take up to a minute after a quiet spell.</p><span className="skeleton" style={{ width: '80%' }} /><span className="skeleton" style={{ width: '55%' }} /></div>
          <div className="ds-state"><h3 className="title-sm">Yore is listening.</h3><p className="body-sm subtle">Take as long as you need.</p><Waveform seed={3} active /></div>
        </div>
      </Section>

      <Section id="illustration" title="Illustrations respond to you." intro="design.md prefers product screens to illustration. Yore overrides that, and every drawing has something to do.">
        <div className="ds-group">
          <div className="ds-art"><RingField /></div>
          <p className="body-sm subtle">There is one ring for each decade of Tom’s life. Move the pointer through them and they part.</p>
        </div>
        <div className="ds-group">
          <div className="ds-art" style={{ height: 360 }}><Tom speaking={speaking} /></div>
          <div className="ds-row">
            <Button onClick={() => setSpeaking(!speaking)}>{speaking ? 'Let Tom rest' : 'Let Tom speak'}</Button>
            <p className="body-sm subtle">Tom looks at the pointer. Press the tin to tip out the buttons.</p>
          </div>
        </div>
        <div className="ds-row">{people.map((p) => <Face key={p.id} face={p.face} size={56} />)}</div>
      </Section>

      <Section id="motion" title="Motion follows the hand." intro="Nothing moves on its own for decoration. When someone asks for reduced motion, it stops.">
        <table className="ds-table body-sm">
          <caption className="sr-only">Motion timings</caption>
          <thead><tr><th scope="col">Moment</th><th scope="col">Time</th><th scope="col">Behaviour</th></tr></thead>
          <tbody>
            <tr><td>Press</td><td className="mono">160ms</td><td>The button shrinks to 97%.</td></tr>
            <tr><td>Hover</td><td className="mono">150ms</td><td>Only the colour changes.</td></tr>
            <tr><td>Menu</td><td className="mono">260ms</td><td>The menu unrolls from the bar.</td></tr>
            <tr><td>Reveal</td><td className="mono">700ms</td><td>The steps rise once, on the home page.</td></tr>
          </tbody>
        </table>
      </Section>
    </div>
  )
}
