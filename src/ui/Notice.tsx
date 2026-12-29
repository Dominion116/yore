import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link } from '../router'
import { Icon } from './Icon'
import { ButtonLink } from './kit'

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

/** Watches whether the notice would lie over the choices at the top of the home page. */
function useClearOfChoices(open: boolean) {
  const notice = useRef<HTMLElement>(null)
  const [clear, setClear] = useState(false)
  useEffect(() => {
    if (!open) return
    const look = () => {
      const mine = notice.current?.getBoundingClientRect()
      const choices = document.querySelector('.starts')?.getBoundingClientRect()
      setClear(!mine || !choices || choices.bottom <= mine.top || choices.top >= mine.bottom || choices.right <= mine.left || choices.left >= mine.right)
    }
    look()
    // Fonts can move the page after it first appears.
    void document.fonts?.ready.then(look)
    addEventListener('scroll', look, { passive: true })
    addEventListener('resize', look)
    return () => {
      removeEventListener('scroll', look)
      removeEventListener('resize', look)
    }
  })
  return { notice, clear }
}

/** The only cookie keeps a family signed in, so this explains it instead of asking for consent. */
export function CookieNotice() {
  const closed = useClosed()
  const { notice, clear } = useClearOfChoices(!closed)
  if (closed) return null
  return (
    <section ref={notice} className="notice" data-shown={clear} aria-label="Cookies and storage">
      <p><strong className="strong">Yore doesn’t track you.</strong> It uses one cookie, which keeps your family signed in. <Link href="/privacy" className="link">Read the privacy policy</Link></p>
      <button type="button" className="notice-close" aria-label="Close this notice" onClick={close}><Icon name="close" size={20} /></button>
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
    document.querySelectorAll('.starts, .closing, .footer').forEach((el) => watch.observe(el))
    return () => watch.disconnect()
  }, [])
  const shown = away && noticeClosed
  return (
    <div className="sticky-action" data-shown={shown} inert={!shown}>
      <ButtonLink href="/app/new" variant="inverse" size="xl">Start a story</ButtonLink>
    </div>
  )
}
