import { ButtonLink } from '../ui/kit'

/** Stands in for the /app screens until they are built later in Phase 1. */
export function Soon({ missing }: { missing: boolean }) {
  return (
    <div className="container soon">
      <h1 className="display-md">{missing ? 'There is no page at this address.' : 'This part of Yore isn’t ready yet.'}</h1>
      <p className="subtle">{missing ? 'The link may be old or mistyped. The home page has everything we have built so far.' : 'We are still building the interview. In the meantime, you can see how Yore follows up on one of Tom’s stories.'}</p>
      <ButtonLink href={missing ? '/' : '/#conversation'} variant="inverse" size="xl">{missing ? 'Go to the home page' : 'See a conversation'}</ButtonLink>
    </div>
  )
}
