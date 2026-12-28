import { useId, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { Link } from '../router'
import { Icon } from '../ui/Icon'
import { Button } from '../ui/kit'
import { sessionLink } from './store'

/** The plain header used by every page behind the sign-in. */
export function AppShell({ action, children }: { action?: ReactNode; children: ReactNode }) {
  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to the content</a>
      <header className="container app-bar">
        <Link href="/" className="logo" aria-label="Yore, go to the home page">Yore</Link>
        <div className="app-bar-end">{action}</div>
      </header>
      <main id="main" tabIndex={-1} className="container app-main">{children}</main>
    </div>
  )
}

/** Collects a few short entries, such as places. `draft` is lifted up so unfinished text is never lost. */
export function ListField({ label, help, example, addLabel, items, draft, onItems, onDraft, max = 8 }: {
  label: string; help: string; example: string; addLabel: string
  items: string[]; draft: string; onItems: (items: string[]) => void; onDraft: (text: string) => void; max?: number
}) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const full = items.length >= max
  const add = () => {
    onItems(withDraft(items, draft))
    onDraft('')
    input.current?.focus()
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || !draft.trim()) return
    e.preventDefault()
    add()
  }
  return (
    <div className="field">
      <label className="label" htmlFor={id}>{label}</label>
      <div className="list-entry">
        <input ref={input} id={id} className="input" value={draft} maxLength={60} placeholder={example} disabled={full} autoComplete="off" aria-describedby={`${id}-help`} onChange={(e) => onDraft(e.target.value)} onKeyDown={onKey} />
        <Button size="lg" onClick={add} disabled={full || !draft.trim()} aria-label={addLabel}>Add</Button>
      </div>
      <p id={`${id}-help`} className="caption subtle">{full ? `You have added ${max}, which is plenty to begin with.` : help}</p>
      {items.length > 0 && (
        <ul className="list-items">
          {items.map((item) => (
            <li key={item} className="body-sm">
              {item}
              <button type="button" aria-label={`Remove ${item}`} onClick={() => { onItems(items.filter((i) => i !== item)); input.current?.focus() }}><Icon name="close" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Adds unfinished text to a list, ignoring blanks and repeats. */
export function withDraft(items: string[], draft: string) {
  const text = draft.trim().replace(/\s+/g, ' ')
  return !text || items.some((i) => i.toLowerCase() === text.toLowerCase()) ? items : [...items, text]
}

export function CopyRow({ label, value, copyLabel, inputRef }: { label: string; value: string; copyLabel: string; inputRef?: Ref<HTMLInputElement> }) {
  const id = useId()
  const [result, setResult] = useState<'copied' | 'manual' | null>(null)
  const field = useRef<HTMLInputElement | null>(null)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setResult('copied')
    } catch {
      field.current?.focus()
      field.current?.select()
      setResult('manual')
    }
  }
  return (
    <div className="field">
      <label className="label" htmlFor={id}>{label}</label>
      <div className="list-entry">
        <input
          id={id} className="input" readOnly value={value} onFocus={(e) => e.target.select()}
          ref={(el) => {
            field.current = el
            if (typeof inputRef === 'function') inputRef(el)
            else if (inputRef) inputRef.current = el
          }}
        />
        <Button size="lg" icon={result === 'copied' ? 'check' : undefined} onClick={() => void copy()}>{copyLabel}</Button>
      </div>
      <p className="caption subtle" role="status">{result === 'copied' ? 'It is copied and ready to paste.' : result === 'manual' ? 'Your browser didn’t allow copying. The text is selected, so copy it from there.' : ''}</p>
    </div>
  )
}

export function ShareLink({ code, name }: { code: string; name: string }) {
  const url = sessionLink(code)
  const canShare = typeof navigator.share === 'function'
  const share = () => {
    navigator.share({ title: `An interview for ${name}`, text: `Hello ${name}, this link opens your interview with Yore. Press the button and talk. There is nothing to type.`, url })
      // Closing the share sheet is not an error, and the copy button is still there.
      .catch(() => {})
  }
  return (
    <div className="share">
      <CopyRow label={`${name}’s interview link`} value={url} copyLabel="Copy the link" />
      {canShare && <div><Button size="lg" icon="link" onClick={share}>Send the link</Button></div>}
      <p className="body-sm subtle">{code === 'tom' ? 'This is the sample storyteller’s link, and it opens anywhere.' : 'In this preview, the link only opens in this browser. It will work on any device once Yore’s server is running.'}</p>
    </div>
  )
}
