import { useId, useState, type PointerEvent } from 'react'
import { Face } from '../art/Face'
import { cumulative, people, periods, sessions, tomFace, totalAfter, totalMinutes, type Period } from '../content/sample'
import { Icon } from '../ui/Icon'

const W = 800
const H = 280
const TOP = 80 // minutes at the top of the chart
const count = sessions.length
const x = (n: number) => (n / count) * W
const y = (minutes: number) => H - (minutes / TOP) * H

const layers = periods.map((p, i) => {
  const below = (n: number) => periods.slice(0, i).reduce((sum, q) => sum + cumulative[n][q.id], 0)
  const upper = cumulative.map((row, n) => `${x(n)},${y(below(n) + row[p.id])}`)
  const lower = cumulative.map((_, n) => `${x(n)},${y(below(n))}`).reverse()
  return { ...p, points: [...upper, ...lower].join(' ') }
})

/** The hero's product panel. Moving across the chart steps through Tom's sessions. */
export function BookPanel() {
  const [filter, setFilter] = useState<Period | null>(null)
  const [at, setAt] = useState(5)
  const slider = useId()
  const session = sessions[at - 1]
  const shown = filter ? cumulative[at][filter] : totalAfter(at)

  const follow = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    setAt(Math.max(1, Math.min(count, Math.round(((e.clientX - box.left) / box.width) * count))))
  }

  return (
    <div className="panel-wrap">
      <div className="panel" role="group" aria-label="An example book, showing Tom Whelan’s sessions">
        <div className="panel-rail" aria-hidden="true">
          <span className="panel-mark">Y</span>
          <span data-on><Icon name="chart" /></span>
          <span><Icon name="book" /></span>
          <span><Icon name="people" /></span>
          <span><Icon name="folder" /></span>
        </div>
        <div className="panel-main">
          <div className="panel-top">
            <span className="panel-owner body-sm"><Face face={people[5].face} size={28} /><span>Aoife set up this book.</span></span>
            <span className="caption subtle panel-label">Tom and his family are made up, to show how Yore works.</span>
          </div>
          <h2 className="title">Tom Whelan’s book</h2>
          <dl className="panel-stats">
            <div><dt className="caption subtle">Recorded so far</dt><dd className="panel-number">{totalMinutes}<small> min</small></dd></div>
            <div><dt className="caption subtle">Sessions</dt><dd className="panel-number">{count}</dd></div>
            <div><dt className="caption subtle">People remembered</dt><dd className="panel-number">{people.length}</dd></div>
          </dl>
          <div className="panel-filter caption" role="group" aria-label="Show one part of Tom’s life">
            <button type="button" aria-pressed={!filter} onClick={() => setFilter(null)}>All</button>
            {[...periods].reverse().map((p) => (
              <button key={p.id} type="button" aria-pressed={filter === p.id} onClick={() => setFilter(filter === p.id ? null : p.id)}>
                <i style={{ background: `var(--data-${p.id})` }} />{p.name}
              </button>
            ))}
          </div>
          <div className="chart">
            <div className="chart-axis caption subtle numeric" aria-hidden="true">{[60, 40, 20].map((m) => <span key={m} style={{ top: `${(1 - m / TOP) * 100}%` }}>{m}m</span>)}</div>
            <div className="chart-plot" onPointerMove={follow} onPointerDown={follow}>
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
                {sessions.map((_, n) => <path key={n} d={`M${x(n + 1)} 0V${H}`} stroke="var(--color-hairline)" vectorEffect="non-scaling-stroke" />)}
                {layers.map((l) => <polygon key={l.id} points={l.points} fill={`var(--data-${l.id})`} className="chart-layer" data-dim={filter !== null && filter !== l.id} />)}
              </svg>
              <div className="chart-cursor" style={{ left: `${(at / count) * 100}%` }} data-flip={at > 5}>
                <div className="chart-tip"><b className="numeric">{shown} min</b><span className="caption">after session {at}</span></div>
              </div>
              <label className="sr-only" htmlFor={slider}>Session</label>
              <input id={slider} className="chart-slider" type="range" min={1} max={count} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-valuetext={`Session ${at}. ${shown} minutes recorded. ${session.detail}`} />
            </div>
          </div>
        </div>
      </div>
      <div className="float">
        <div className="float-note">
          <Face face={tomFace} size={36} />
          <div><span className="caption subtle">Tom said this in session {at}.</span><p className="body-sm strong">{session.detail}</p></div>
        </div>
        <div className="float-ask">
          <span className="float-spark"><Icon name="spark" size={18} /></span>
          <div><span className="caption">Yore will ask this next.</span><p className="body-sm">{session.next}</p></div>
        </div>
      </div>
    </div>
  )
}
