import { ButtonLink } from '../ui/kit'

export function Missing() {
  return (
    <div className="container soon">
      <h1 className="display-md">There is no page at this address.</h1>
      <p className="subtle">The link may be old or mistyped. You can find everything from the home page.</p>
      <ButtonLink href="/" variant="inverse" size="xl">Go to the home page</ButtonLink>
    </div>
  )
}
