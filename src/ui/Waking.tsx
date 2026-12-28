import { useEffect, useState } from 'react'
import { Button } from './kit'

/** Shown while the server is being reached. It only speaks up if that takes a while. */
export function Waking({ failed, onRetry }: { failed: boolean; onRetry: () => void }) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 1200)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div className="iv-intro" role="status" aria-busy={!failed}>
      {failed ? (
        <>
          <h1 className="display-lg">Yore can’t be reached.</h1>
          <p className="body-lg">Check your connection, then try again. Nothing has been lost.</p>
          <div><Button variant="inverse" size="xl" icon="retry" onClick={onRetry}>Try again</Button></div>
        </>
      ) : slow && (
        <>
          <h1 className="display-lg">Yore is waking up.</h1>
          <p className="body-lg">This can take up to a minute after a quiet spell. The page will open by itself.</p>
          <span className="skeleton iv-waking" />
        </>
      )}
    </div>
  )
}
