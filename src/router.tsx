import { useEffect, useRef, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react'

const EVENT = 'yore:navigate'

const scrollToHash = () => {
  const target = location.hash && document.getElementById(location.hash.slice(1))
  if (target) target.scrollIntoView()
  else window.scrollTo({ top: 0, behavior: 'instant' })
}

export function navigate(href: string) {
  const samePage = new URL(href, location.href).pathname === location.pathname
  history.pushState(null, '', href)
  if (samePage) scrollToHash()
  else dispatchEvent(new Event(EVENT))
}

export function usePath() {
  const [path, setPath] = useState(location.pathname)
  useEffect(() => {
    const update = () => setPath(location.pathname)
    addEventListener('popstate', update)
    addEventListener(EVENT, update)
    return () => {
      removeEventListener('popstate', update)
      removeEventListener(EVENT, update)
    }
  }, [])
  return path
}

/** Restores the scroll target and moves focus to the new page. */
export function usePageFocus(path: string) {
  const previous = useRef(path)
  useEffect(() => {
    if (path !== previous.current) document.getElementById('main')?.focus({ preventScroll: true })
    previous.current = path
    scrollToHash()
  }, [path])
}

export function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(href)
  }
  return <a href={href} onClick={handle} {...rest} />
}
