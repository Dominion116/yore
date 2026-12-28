import { useRef, useState } from 'react'
import { BookCover } from '../art/BookCover'
import { lifePeriod } from '../content/periods'
import { AppShell, ShareLink } from '../family/parts'
import { possessive, removeStory, sampleFamily, signOut, type Family, type Story } from '../family/store'
import { navigate } from '../router'
import { Badge, Button, ButtonLink, Dialog } from '../ui/kit'

export function FamilyHome({ family }: { family: Family }) {
  const [sharing, setSharing] = useState<Story | null>(null)
  const [removing, setRemoving] = useState<Story | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const sample = family === sampleFamily

  const leave = () => {
    signOut()
    navigate('/app')
  }
  return (
    <AppShell action={<Button variant="ghost" size="lg" onClick={leave}>{sample ? 'Leave the sample' : 'Sign out'}</Button>}>
      <div className="family">
        <div className="family-head">
          <div className="app-head">
            <h1 ref={heading} tabIndex={-1} className="display-lg">{sample ? 'This is a sample family.' : 'These are your family’s stories.'}</h1>
            <p className="body-lg">{sample ? 'Tom Whelan is a fictional storyteller. You can look around, but you can’t change anything.' : 'Send a link when someone is ready to talk. Their chapters will appear here.'}</p>
          </div>
          {family.stories.length > 0 && <ButtonLink href="/app/new" variant="inverse" size="xl">{sample ? 'Start your own' : 'Add a storyteller'}</ButtonLink>}
        </div>
        {family.stories.length === 0 && (
          <div className="family-empty">
            <h2 className="title">There are no stories yet.</h2>
            <p className="subtle">Add someone, choose where to begin, and Yore will make their interview link.</p>
            <ButtonLink href="/app/new" variant="inverse" size="xl">Add a storyteller</ButtonLink>
          </div>
        )}
        <ul className="stories">
          {family.stories.map((s) => (
            <li key={s.code} className="story">
              <div className="story-cover"><BookCover {...s} still /></div>
              <div className="story-body">
                <div className="story-title">
                  <h2 className="headline">{sample ? 'Tom Whelan' : s.name}</h2>
                  {sample ? <Badge tone="success">2 chapters ready</Badge> : <Badge tone="info">Ready for the first session</Badge>}
                </div>
                <p className="subtle">{sample ? 'Tom has recorded eight sessions. The next one picks up at Mrs Doyle’s house.' : `The first session is about ${lifePeriod(s.period).name.toLowerCase()}.`}</p>
                <div className="setup-actions">
                  <ButtonLink href={`/app/story/${s.code}`} size="lg" icon="book">Open the book</ButtonLink>
                  <Button size="lg" icon="link" onClick={() => setSharing(s)}>Share the link</Button>
                  <ButtonLink href={`/app/session/${s.code}`} size="lg">Open the interview</ButtonLink>
                  {!sample && <Button size="lg" variant="ghost" aria-label={`Delete ${possessive(s.name)} story`} onClick={() => setRemoving(s)}>Delete</Button>}
                </div>
              </div>
            </li>
          ))}
        </ul>
        {!sample && <p className="body-sm subtle">Your family passcode is <strong className="strong">{family.passcode}</strong>. This preview keeps your family in this browser only.</p>}
      </div>
      <Dialog open={sharing !== null} onClose={() => setSharing(null)} title={`Share ${sharing ? possessive(sharing.name) : 'the'} interview`} description="Anyone with this link can record an answer, so send it only to the storyteller.">
        {sharing && <ShareLink code={sharing.code} name={sharing.name} />}
        <div className="dialog-actions"><Button size="lg" onClick={() => setSharing(null)}>Close</Button></div>
      </Dialog>
      <Dialog open={removing !== null} onClose={() => setRemoving(null)} title={`Do you want to delete ${removing ? possessive(removing.name) : 'this'} story?`} description="This removes their details and stops the interview link from working. You can’t undo it.">
        <div className="dialog-actions">
          <Button size="lg" onClick={() => setRemoving(null)}>Keep the story</Button>
          <Button size="lg" variant="danger" onClick={() => { if (removing) removeStory(removing.code); setRemoving(null); requestAnimationFrame(() => heading.current?.focus()) }}>Delete the story</Button>
        </div>
      </Dialog>
    </AppShell>
  )
}
