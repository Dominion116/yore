import { sessionScripts, tryScript } from '../content/interviews'
import { Interview, InterviewShell } from '../interview/Interview'
import { ButtonLink } from '../ui/kit'

/**
 * /app/try and /app/session/:code. In Phase 1, `?state=waking` and `?state=upload` show the states
 * that only a real server can cause.
 */
export function InterviewPage({ path }: { path: string }) {
  const state = new URLSearchParams(location.search).get('state')
  const code = path.startsWith('/app/session/') ? path.slice('/app/session/'.length) : null
  const script = code === null ? tryScript : Object.hasOwn(sessionScripts, code) ? sessionScripts[code] : undefined

  if (state === 'waking') {
    return (
      <InterviewShell>
        <main id="main" tabIndex={-1} className="iv-intro" role="status">
          <h1 className="display-lg">Yore is waking up.</h1>
          <p className="body-lg">This can take up to a minute after a quiet spell. The page will open by itself.</p>
          <span className="skeleton iv-waking" />
        </main>
      </InterviewShell>
    )
  }
  if (!script) {
    return (
      <InterviewShell>
        <main id="main" tabIndex={-1} className="iv-intro">
          <h1 className="display-lg">This link doesn’t open an interview.</h1>
          <p className="body-lg">It may be old, or part of it may be missing. Ask the person who sent it for a new one.</p>
          <div><ButtonLink href="/" size="xl">Go to the home page</ButtonLink></div>
        </main>
      </InterviewShell>
    )
  }
  return <Interview key={path} script={script} uploadFails={state === 'upload'} />
}
