import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { docGroups, docs, searchDocs, type Doc } from '../content/docs'
import { DocBlock } from '../docs/blocks'
import { Link, navigate } from '../router'
import { Icon } from '../ui/Icon'

/** The three-column reader for the docs, the privacy policy and the terms. */
export function DocsPage({ doc }: { doc: Doc }) {
  const [searching, setSearching] = useState(false)
  const at = docs.indexOf(doc)
  const previous = docs[at - 1]
  const next = docs[at + 1]
  const reading = useReading(doc)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey)) return
      e.preventDefault()
      setSearching(true)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const search = (
    <button type="button" className="docs-search body-sm" onClick={() => setSearching(true)}>
      <Icon name="search" />Search the docs<kbd className="mono">{/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘K' : 'Ctrl K'}</kbd>
    </button>
  )
  const pages = docGroups.map((g) => (
    <div key={g.name} className="docs-group">
      <h2 className="body-sm strong">{g.name}</h2>
      <ul>{g.docs.map((d) => <li key={d.path}><Link href={d.path} className="docs-link body-sm" aria-current={d === doc ? 'page' : undefined}>{d.name}</Link></li>)}</ul>
    </div>
  ))
  const contents = <ul>{doc.sections.map((s) => <li key={s.id}><Link href={`#${s.id}`} className="docs-link body-sm" aria-current={reading === s.id ? 'true' : undefined}>{s.title}</Link></li>)}</ul>

  return (
    <div className="container docs">
      <aside className="docs-side">
        <div className="docs-stick">
          {search}
          <nav aria-label="All pages">{pages}</nav>
        </div>
      </aside>
      <div className="docs-small">
        {search}
        <Fold key={`pages-${doc.path}`} label={doc.name} hint="All pages"><nav aria-label="All pages">{pages}</nav></Fold>
      </div>
      <article className="docs-main">
        <header className="docs-head">
          <h1 className="display-md">{doc.title}</h1>
          <p className="body-lg">{doc.intro}</p>
          {doc.updated && <p className="body-sm subtle">This page was last updated on {doc.updated}.</p>}
        </header>
        <div className="docs-contents"><Fold key={doc.path} label="On this page"><nav aria-label="On this page">{contents}</nav></Fold></div>
        {doc.sections.map((s) => (
          <section key={s.id} className="docs-section" aria-labelledby={s.id}>
            <h2 id={s.id} className="title-lg"><Link href={`#${s.id}`}>{s.title}</Link></h2>
            {s.blocks.map((b, i) => <DocBlock key={i} block={b} />)}
          </section>
        ))}
        <nav className="docs-turn" aria-label="Previous and next pages">
          {previous && <Link href={previous.path}><span className="body-sm subtle">Go back to</span><span className="title-sm">{previous.name}</span></Link>}
          {next && <Link href={next.path} className="docs-next"><span className="body-sm subtle">Read next</span><span className="title-sm">{next.name}</span></Link>}
        </nav>
      </article>
      <aside className="docs-toc">
        <nav className="docs-stick" aria-label="On this page"><h2 className="body-sm strong">On this page</h2>{contents}</nav>
      </aside>
      <Search open={searching} onClose={() => setSearching(false)} />
    </div>
  )
}

/** The section at the top of the screen, or the last one once the page can't scroll further. */
function useReading(doc: Doc) {
  const [reading, setReading] = useState(doc.sections[0].id)
  useEffect(() => {
    const update = () => {
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2 && scrollY > 0
      const passed = doc.sections.filter((s) => (document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) < 140)
      setReading((atEnd ? doc.sections.at(-1)! : (passed.at(-1) ?? doc.sections[0])).id)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [doc])
  return reading
}

/** A drop-down used on small screens. It closes when a link inside it is chosen. */
function Fold({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="fold" data-open={open} onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}>
      <button type="button" className="fold-toggle body-sm" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span>{hint && <span className="subtle">{hint}: </span>}<span className="strong">{label}</span></span><Icon name="chevron" />
      </button>
      <div id={id} className="fold-body" hidden={!open}>{children}</div>
    </div>
  )
}

function Search({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const id = useId()
  const hits = searchDocs(query)
  useEffect(() => {
    if (!open) return dialog.current?.close()
    setQuery('')
    dialog.current?.showModal()
  }, [open])
  const go = (href: string) => {
    onClose()
    navigate(href)
  }
  return (
    <dialog ref={dialog} className="dialog search" aria-label="Search the docs" onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <form className="search-form" role="search" onSubmit={(e) => { e.preventDefault(); if (hits[0]) go(hits[0].href) }}>
        <label htmlFor={id} className="sr-only">Search the docs</label>
        <Icon name="search" size={18} />
        <input id={id} type="text" inputMode="search" enterKeyHint="search" autoComplete="off" placeholder="Try “passcode” or “delete”" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button type="button" className="search-close" aria-label="Close the search" onClick={onClose}><Icon name="close" /></button>
      </form>
      <p className="search-status body-sm subtle" role="status">
        {!query.trim() ? 'Type a word to search every page.' : hits.length ? `${hits.length === 1 ? 'One section matches' : `${hits.length} sections match`}.` : 'Nothing matches. Try a shorter or simpler word.'}
      </p>
      {hits.length > 0 && (
        <ul className="search-hits">
          {hits.map((h) => (
            <li key={h.href}>
              <a href={h.href} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(h.href) }}>
                <span className="title-sm">{h.title}</span>
                <span className="body-sm subtle">{h.page}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </dialog>
  )
}
