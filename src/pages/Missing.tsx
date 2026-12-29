import { Scene } from '../book/parts'
import { ButtonLink } from '../ui/kit'

export function Missing() {
  return (
    <div className="container missing">
      <div className="missing-words">
        <p className="mono subtle">Error 404</p>
        <h1 className="display-lg">There is no page at this address.</h1>
        <p className="body-lg">The link may be old or mistyped. You can find everything from the home page.</p>
        <div className="setup-actions">
          <ButtonLink href="/" variant="inverse" size="xl">Go to the home page</ButtonLink>
          <ButtonLink href="/docs" size="xl">Read the help pages</ButtonLink>
        </div>
      </div>
      <Scene chapter="exchange" />
    </div>
  )
}
