import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link } from '../router'
import { Button, ButtonLink } from './kit'

const KEY = 'yore.notice.v1'
const listeners = new Set<() => void>()
let closed = read()

function read() {
  try {
    return localStorage.getItem(KEY) === 'closed'
  } catch {
    return false
  }
}
function close() {
  closed = true
  try {
    localStorage.setItem(KEY, 'closed')
  } catch {
    // Without storage, the notice comes back on the next visit.
  }
  listeners.forEach((l) => l())
}
const useClosed = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => closed)

/** The only cookie keeps a family signed in, so this explains it instead of asking for consent. */
export function CookieNotice() {
  if (useClosed()) return null
  return (
    <section className="notice" aria-label="Cookies and storage">
      <p className="body-sm"><strong className="strong">Yore doesn’t track you.</strong> It uses one cookie, which keeps your family signed in. <Link href="/privacy" className="link">Read the privacy policy</Link></p>
      <Button size="lg" variant="inverse" onClick={close}>Close this notice</Button>
    </section>
  )
}

/** On phones, keeps the main action in reach between the hero and the closing section. */
export function StickyAction() {
  const [away, setAway] = useState(false)
  const noticeClosed = useClosed()
  useEffect(() => {
    const seen = new Set<Element>()
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target)
        else seen.delete(e.target)
      }
      setAway(seen.size === 0)
    })
    document.querySelectorAll('.hero-cta, .closing, .footer').forEach((el) => watch.observe(el))
    return () => watch.disconnect()
  }, [])
  const shown = away && noticeClosed
  return (
    <div className="sticky-action" data-shown={shown} inert={!shown}>
      <ButtonLink href="/app/try" variant="inverse" size="xl">Try an interview</ButtonLink>
    </div>
  )
}
