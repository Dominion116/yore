import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, codeOf } from '../api'
import { tomScript, tryScript } from '../content/interviews'
import { Interview, InterviewShell } from '../interview/Interview'
import { scripted, storyteller, visit, type Driver, type Invitation } from '../interview/drivers'
import { ButtonLink } from '../ui/kit'
import { Waking } from '../ui/Waking'

/** /app/try and /app/session/:code. */
export function InterviewPage({ path }: { path: string }) {
  const code = path.startsWith('/app/session/') ? path.slice('/app/session/'.length) : null
  const driver = useMemo(() => (code === null ? visit(tryScript) : code === 'tom' ? scripted(tomScript) : null), [code])
  if (driver) return <Interview key={path} driver={driver} />
  return <Storyteller key={path} code={code!} />
}

function Storyteller({ code }: { code: string }) {
  const [state, setState] = useState<'loading' | 'failed' | 'unknown' | Driver>('loading')
  const load = useCallback(() => {
    setState('loading')
    api<Invitation>(`/interviews/${encodeURIComponent(code)}`)
      .then((found) => setState(storyteller(code, found)))
      .catch((error) => setState(codeOf(error) === 'unknown-link' ? 'unknown' : 'failed'))
  }, [code])
  useEffect(load, [load])

  if (typeof state === 'object') return <Interview driver={state} />
  return (
    <InterviewShell>
      {state !== 'unknown' ? <main id="main" tabIndex={-1} className="iv-wait"><Waking key={state} failed={state === 'failed'} onRetry={load} /></main> : (
        <main id="main" tabIndex={-1} className="iv-intro">
          <h1 className="display-lg">This link doesn’t open an interview.</h1>
          <p className="body-lg">It may be old, or part of it may be missing. Ask the person who sent it for a new one.</p>
          <div><ButtonLink href="/" size="xl">Go to the home page</ButtonLink></div>
        </main>
      )}
    </InterviewShell>
  )
}
