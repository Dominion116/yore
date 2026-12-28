import { useEffect, useRef, useState } from 'react'
import { Link } from '../router'
import { Icon } from './Icon'
import { ButtonLink } from './kit'

const links = [
  { href: '/#how', name: 'How it works' },
  { href: '/#conversation', name: 'The conversation' },
  { href: '/#sample', name: 'Sample book' },
  { href: '/#privacy', name: 'Privacy' },
  { href: '/docs', name: 'Docs' },
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 8)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    const onDown = (e: PointerEvent) => !header.current?.contains(e.target as Node) && setOpen(false)
    const wide = matchMedia('(min-width: 1024px)')
    const onWide = () => wide.matches && setOpen(false)
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', onDown)
    wide.addEventListener('change', onWide)
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('pointerdown', onDown)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  const close = () => setOpen(false)
  return (
    <header ref={header} className="nav" data-solid={scrolled || open}>
      <div className="container nav-bar">
        <Link href="/" className="logo" aria-label="Yore, go to the home page" onClick={close}>Yore</Link>
        <nav className="nav-links body-sm" aria-label="Main">
          {links.map((l) => <Link key={l.href} href={l.href}>{l.name}</Link>)}
        </nav>
        <div className="nav-actions body-sm">
          <Link href="/app" className="nav-signin">Sign in</Link>
          <ButtonLink href="/app/new" variant="inverse" size="lg">Start a story</ButtonLink>
        </div>
        <button ref={toggle} type="button" className="nav-toggle" aria-expanded={open} aria-controls="nav-menu" aria-label={open ? 'Close the menu' : 'Open the menu'} onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} size={22} />
        </button>
      </div>
      <nav id="nav-menu" className="nav-menu" data-open={open} inert={!open} aria-label="Mobile">
        <div className="container">
          {links.map((l) => <Link key={l.href} href={l.href} className="nav-menu-link title" onClick={close}>{l.name}</Link>)}
          <Link href="/app" className="nav-menu-link title" onClick={close}>Sign in</Link>
          <ButtonLink href="/app/new" variant="inverse" size="xl" onClick={close}>Start a story</ButtonLink>
        </div>
      </nav>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" className="logo" aria-label="Yore, go to the home page">Yore</Link>
          <p className="body-sm subtle">Yore means long ago, which is when the best stories happened.</p>
        </div>
        <nav aria-label="The product">
          <h2 className="body-sm strong">The product</h2>
          {links.map((l) => <Link key={l.href} href={l.href} className="body-sm subtle">{l.name}</Link>)}
        </nav>
        <nav aria-label="Your family">
          <h2 className="body-sm strong">Your family</h2>
          <Link href="/app/new" className="body-sm subtle">Start a story</Link>
          <Link href="/app/try" className="body-sm subtle">Try an interview</Link>
          <Link href="/app" className="body-sm subtle">Sign in</Link>
        </nav>
        <nav aria-label="The project">
          <h2 className="body-sm strong">The project</h2>
          <Link href="/design" className="body-sm subtle">Design system</Link>
          <Link href="/privacy" className="body-sm subtle">Privacy policy</Link>
          <Link href="/terms" className="body-sm subtle">Terms of service</Link>
        </nav>
      </div>
      <div className="container footer-bar caption subtle">
        <p>© 2026 Yore. The code is open source under the MIT licence.</p>
        <p>Tom Whelan is a fictional demo storyteller.</p>
      </div>
    </footer>
  )
}
