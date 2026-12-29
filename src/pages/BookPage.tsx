import { AppShell } from '../family/parts'
import type { Family } from '../family/store'
import { ButtonLink } from '../ui/kit'
import { FamilyBook } from './FamilyBook'

/** /app/story/:code, the storyteller's book. Only the family can open it. */
export function BookPage({ code, family }: { code: string; family: Family | null }) {
  const action = family ? <ButtonLink href="/app/family" variant="ghost" size="lg">Go to your family</ButtonLink> : <ButtonLink href="/app/new" variant="ghost" size="lg">Start a story</ButtonLink>
  const story = family?.stories.find((s) => s.code === code)
  if (story) return <AppShell action={action}><FamilyBook story={story} /></AppShell>
  return (
    <AppShell action={action}>
      <div className="signin">
        <div className="app-head">
          <h1 className="display-lg">{family ? 'This book isn’t in your family.' : 'Sign in to open this book.'}</h1>
          <p className="body-lg">{family ? 'It may have been deleted, or it may belong to another family.' : 'Only the storyteller’s family can read it. You will need the three words of the family passcode.'}</p>
        </div>
        <div><ButtonLink href={family ? '/app/family' : '/app'} variant="inverse" size="xl">{family ? 'Go to your family' : 'Sign in'}</ButtonLink></div>
      </div>
    </AppShell>
  )
}
