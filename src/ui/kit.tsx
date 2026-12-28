import { useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from '../router'
import { Icon, type IconName } from './Icon'

type Variant = 'inverse' | 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg' | 'xl'
type Look = { variant?: Variant; size?: Size; icon?: IconName; children: ReactNode }

const look = (variant: Variant, size: Size) => `btn btn-${variant} btn-${size}`

export function Button({ variant = 'secondary', size = 'md', icon, loading, children, ...rest }: Look & { loading?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={look(variant, size)} aria-busy={loading || undefined} {...rest}>
      {loading ? <span className="spinner" aria-hidden="true" /> : icon && <Icon name={icon} />}
      {children}
    </button>
  )
}

export function ButtonLink({ variant = 'secondary', size = 'md', icon, href, children, onClick }: Look & { href: string; onClick?: () => void }) {
  return (
    <Link href={href} className={look(variant, size)} onClick={onClick}>
      {icon && <Icon name={icon} />}
      {children}
    </Link>
  )
}

export function Badge({ tone, children }: { tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral'; children: ReactNode }) {
  return <span className={`badge badge-${tone}`}>{children}</span>
}

export function Accordion({ items, open, onOpen }: { items: { id: string; title: string; body: ReactNode }[]; open: string; onOpen: (id: string) => void }) {
  const base = useId()
  return (
    <div className="accordion">
      {items.map((item) => {
        const isOpen = item.id === open
        return (
          <div key={item.id} className="accordion-item" data-open={isOpen}>
            <h3>
              <button type="button" className="accordion-trigger title-sm" aria-expanded={isOpen} aria-controls={`${base}-${item.id}`} onClick={() => onOpen(item.id)}>
                {item.title}
                <Icon name="chevron" />
              </button>
            </h3>
            <div id={`${base}-${item.id}`} className="accordion-panel" inert={!isOpen}>
              <div className="accordion-inner body-sm subtle">{item.body}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function Tabs({ label, items, value, onChange, panel }: { label: string; items: { id: string; name: string }[]; value: string; onChange: (id: string) => void; panel?: string }) {
  const list = useRef<HTMLDivElement>(null)
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step) return
    const next = (items.findIndex((i) => i.id === value) + step + items.length) % items.length
    onChange(items[next].id)
    ;(list.current?.children[next] as HTMLElement | undefined)?.focus()
  }
  return (
    <div className="tabs" role="tablist" aria-label={label} ref={list} onKeyDown={onKey}>
      {items.map((i) => (
        <button key={i.id} type="button" role="tab" id={panel && `${panel}-${i.id}`} aria-controls={panel} className="tab body-sm" aria-selected={i.id === value} tabIndex={i.id === value ? 0 : -1} onClick={() => onChange(i.id)}>
          {i.name}
        </button>
      ))}
    </div>
  )
}

export function Field({ label, help, error, ...rest }: { label: string; help?: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <div className="field">
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} className="input" aria-invalid={error ? true : undefined} aria-describedby={help || error ? `${id}-help` : undefined} {...rest} />
      {(error || help) && <p id={`${id}-help`} className={`caption ${error ? 'field-error' : 'subtle'}`}>{error ?? help}</p>}
    </div>
  )
}

export function Choice({ type, label, ...rest }: { type: 'checkbox' | 'radio' | 'switch'; label: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  return (
    <label className="choice body-sm">
      <input type={type === 'radio' ? 'radio' : 'checkbox'} role={type === 'switch' ? 'switch' : undefined} className={`control-${type}`} {...rest} />
      {label}
    </label>
  )
}

export function Dialog({ open, onClose, title, description, children }: { open: boolean; onClose: () => void; title: string; description: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    if (open) ref.current?.showModal()
    else ref.current?.close()
  }, [open])
  return (
    <dialog ref={ref} className="dialog" aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="dialog-body">
        <h2 id={`${id}-t`} className="title-sm">{title}</h2>
        <p id={`${id}-d`} className="body-sm subtle">{description}</p>
        {children}
      </div>
    </dialog>
  )
}

/** A fixed waveform. The heights come from the seed, so the same clip always looks the same. */
export function Waveform({ seed, bars = 28, active = false }: { seed: number; bars?: number; active?: boolean }) {
  return (
    <span className="waveform" data-active={active} aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => {
        const h = 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7 + seed) * Math.cos(i * 0.6 + seed * 2))
        return <i key={i} style={{ height: `${Math.round(h * 100)}%`, animationDelay: `${(i % 7) * -90}ms` }} />
      })}
    </span>
  )
}
