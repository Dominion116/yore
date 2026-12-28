import { useRef, useState } from 'react'
import { explain } from '../api'
import { BookCover } from '../art/BookCover'
import { lifePeriod } from '../content/periods'
import { AppShell, CopyRow, ShareLink } from '../family/parts'
import { changePasscode, minutes, possessive, removeStory, sampleFamily, signOut, type Family, type Story } from '../family/store'
import { navigate } from '../router'
import { Badge, Button, ButtonLink, Dialog } from '../ui/kit'

export function FamilyHome({ family }: { family: Family }) {
  const [sharing, setSharing] = useState<Story | null>(null)
  const [removing, setRemoving] = useState<Story | null>(null)
  const [passcode, setPasscode] = useState<string | null>(null)
  const [changing, setChanging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const sample = family === sampleFamily

  /** Does something on the server, and says so if it fails. */
  const attempt = async (work: () => Promise<unknown>) => {
    setBusy(true)
    setProblem(null)
    try {
      await work()
    } catch (error) {
      setProblem(explain(error))
    }
    setBusy(false)
  }
  const leave = () => attempt(async () => { await signOut(); navigate('/app') })
  const alert = problem && <p className="iv-alert body-sm" role="alert">{problem}</p>
  return (
    <AppShell action={<Button variant="ghost" size="lg" disabled={busy} onClick={() => void leave()}>{sample ? 'Leave the sample' : 'Sign out'}</Button>}>
      <div className="family">
        <div className="family-head">
          <div className="app-head">
            <h1 ref={heading} tabIndex={-1} className="display-lg">{sample ? 'This is a sample family.' : 'These are your family’s stories.'}</h1>
            <p className="body-lg">{sample ? 'Tom Whelan is a fictional storyteller. You can look around, but you can’t change anything.' : 'Send a link when someone is ready to talk. Their chapters will appear here.'}</p>
          </div>
          {family.stories.length > 0 && <ButtonLink href="/app/new" variant="inverse" size="xl">{sample ? 'Start your own' : 'Add a storyteller'}</ButtonLink>}
        </div>
        {!removing && !changing && alert}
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
                  {sample ? <Badge tone="success">2 chapters ready</Badge> : s.sessions ? <Badge tone="success">{s.sessions === 1 ? '1 session recorded' : `${s.sessions} sessions recorded`}</Badge> : <Badge tone="info">Ready for the first session</Badge>}
                </div>
                <p className="subtle">{sample ? 'Tom has recorded eight sessions. The next one picks up at Mrs Doyle’s house.' : s.sessions ? `${s.name} has recorded ${minutes(s.seconds)} so far.` : `The first session is about ${lifePeriod(s.period).name.toLowerCase()}.`}</p>
                <div className="setup-actions">
                  <ButtonLink href={`/app/story/${s.code}`} size="lg" icon="book">Open the book</ButtonLink>
                  <Button size="lg" icon="link" onClick={() => setSharing(s)}>Share the link</Button>
                  <ButtonLink href={`/app/session/${s.code}`} size="lg">Open the interview</ButtonLink>
                  {!sample && <Button size="lg" variant="ghost" aria-label={`Delete ${possessive(s.name)} story`} onClick={() => { setProblem(null); setRemoving(s) }}>Delete</Button>}
                </div>
              </div>
            </li>
          ))}
        </ul>
        {!sample && (
          <div className="family-passcode">
            <p className="body-sm subtle">Yore can’t show your family passcode again, because it only keeps a scrambled copy. If it is lost, you can make a new one.</p>
            <Button size="lg" onClick={() => { setProblem(null); setPasscode(null); setChanging(true) }}>Make a new passcode</Button>
          </div>
        )}
      </div>
      <Dialog open={sharing !== null} onClose={() => setSharing(null)} title={`Share ${sharing ? possessive(sharing.name) : 'the'} interview`} description="Anyone with this link can record an answer, so send it only to the storyteller.">
        {sharing && <ShareLink code={sharing.code} name={sharing.name} />}
        <div className="dialog-actions"><Button size="lg" onClick={() => setSharing(null)}>Close</Button></div>
      </Dialog>
      <Dialog open={changing} onClose={() => setChanging(false)} title={passcode ? 'This is your new passcode.' : 'Do you want to make a new passcode?'} description={passcode ? 'Write it down now, and share it with the family.' : 'The old one will stop working, and every other device will be signed out.'}>
        {passcode && <CopyRow label="Your family passcode" value={passcode} copyLabel="Copy the passcode" />}
        {alert}
        <div className="dialog-actions">
          <Button size="lg" onClick={() => setChanging(false)}>{passcode ? 'Close' : 'Keep the old one'}</Button>
          {!passcode && <Button size="lg" variant="inverse" disabled={busy} onClick={() => void attempt(async () => setPasscode(await changePasscode()))}>Make a new passcode</Button>}
        </div>
      </Dialog>
      <Dialog open={removing !== null} onClose={() => setRemoving(null)} title={`Do you want to delete ${removing ? possessive(removing.name) : 'this'} story?`} description="This deletes their details, recordings and transcripts from Yore, and the interview link stops working. Copies already in Box stay there until we delete them by hand. You can’t undo it.">
        {alert}
        <div className="dialog-actions">
          <Button size="lg" onClick={() => setRemoving(null)}>Keep the story</Button>
          <Button size="lg" variant="danger" disabled={busy} onClick={() => void attempt(async () => { await removeStory(removing!.code); setRemoving(null); requestAnimationFrame(() => heading.current?.focus()) })}>{busy ? 'Deleting…' : 'Delete the story'}</Button>
        </div>
      </Dialog>
    </AppShell>
  )
}
