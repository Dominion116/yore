import type { PointerEvent } from 'react'
import { lifePeriod, type LifePeriod } from '../content/periods'

type Props = { name: string; born: number | null; places: string[]; period: LifePeriod | null; still?: boolean }

const DECADE_NOW = 2020

/** A book cover drawn from the storyteller's details, with one ring for each decade. It tilts towards the pointer. */
export function BookCover({ name, born, places, period, still = false }: Props) {
  const rings = born === null ? 1 : (DECADE_NOW - born) / 10 + 1
  const title = name ? `${name}’s story` : 'Their story'
  // The longest word sets the size, so a long name never breaks in the middle.
  const longest = Math.max(...title.split(/\s|(?<=-)/).map((word) => word.length))
  const titleSize = `${Math.max(6, Math.min(14, 150 / longest))}cqw`
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--tilt-x', String((e.clientX - box.left) / box.width - 0.5))
    e.currentTarget.style.setProperty('--tilt-y', String((e.clientY - box.top) / box.height - 0.5))
  }
  const rest = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--tilt-x', '0')
    e.currentTarget.style.setProperty('--tilt-y', '0')
  }
  return (
    <div className="cover-wrap" data-still={still} onPointerMove={tilt} onPointerLeave={rest} aria-hidden="true">
      <div className="cover" data-period={period ?? 'none'}>
        <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: rings }, (_, i) => (
            <circle key={i} cx="236" cy="306" r={14 + i * 17} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0 6.200" style={{ ['--i' as string]: i }} />
          ))}
        </svg>
        <p className="cover-title" style={{ fontSize: titleSize }}>{title}</p>
        <p className="cover-facts">
          {born !== null && <span>Born in the {born}s</span>}
          {places.length > 0 && <span>{places.slice(0, 3).join(', ')}</span>}
          {period && <span>Begins with {lifePeriod(period).name.toLowerCase()}</span>}
        </p>
      </div>
    </div>
  )
}
