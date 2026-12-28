import { useState, type PointerEvent } from 'react'

const COLUMNS = 11
const ROWS = 3
const jack = (c: number, r: number) => ({ x: 132 + c * 66, y: 196 + r * 76 })
const jacks = Array.from({ length: COLUMNS * ROWS }, (_, i) => ({ i, ...jack(i % COLUMNS, Math.floor(i / COLUMNS)) }))
const cords = [
  { from: 280, colour: 'var(--data-school)', at: 13 },
  { from: 520, colour: 'var(--data-love)', at: 5 },
  { from: 700, colour: 'var(--data-childhood)', at: 31 },
]
const hang = (from: number, to: { x: number; y: number }) => `M${from} 470C${from} 640 ${to.x} 600 ${to.x} ${to.y + 24}`

/** The switchboard at night. The yellow cord plugs into whichever line the pointer is nearest. */
export function Exchange({ speaking }: { speaking: boolean }) {
  const [plugged, setPlugged] = useState(cords[0].at)
  const follow = (e: PointerEvent<SVGSVGElement>) => {
    const matrix = e.currentTarget.getScreenCTM()
    if (!matrix) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
    const free = jacks.filter((j) => j.i !== cords[1].at && j.i !== cords[2].at)
    setPlugged(free.reduce((a, b) => (Math.hypot(b.x - p.x, b.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? b : a)).i)
  }
  const ends = [plugged, cords[1].at, cords[2].at]
  return (
    <svg className="exchange" data-speaking={speaking} viewBox="0 0 1280 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true" onPointerMove={follow} onPointerDown={follow}>
      <path d="M0 0h1280v560H0z" fill="#1d1d21" />
      {/* The window, and the docks beyond it */}
      <path d="M936 104h232v290H936z" fill="#2a3a5e" />
      <circle cx="1106" cy="164" r="24" fill="#f4f4f5" />
      <path d="M936 338h50v-40h34v40h44v-66h12l8-34 8 34h12v66h64v56H936z" fill="#16161a" />
      {[952, 1002, 1048, 1090, 1124, 1150].map((x, i) => <circle key={x} className="dock-light" style={{ ['--i' as string]: i }} cx={x} cy={352 + (i % 2) * 14} r="3.5" fill="var(--data-school)" />)}
      <path d="M936 104h232v290H936zM1052 104v290M936 248h232" fill="none" stroke="#55555c" strokeWidth="8" />
      {/* The switchboard */}
      <path d="M84 128h808v326H84z" fill="#3a3a40" />
      <path d="M100 144h776v294H100z" fill="#2b2b2f" />
      {jacks.map((j) => {
        const lit = ends.includes(j.i)
        return (
          <g key={j.i}>
            <circle className="lamp" data-lit={lit} style={{ ['--i' as string]: (j.i * 7) % 11 }} cx={j.x} cy={j.y - 26} r="6" />
            <circle cx={j.x} cy={j.y} r="11" fill="#111" stroke="#77777e" strokeWidth="3" />
          </g>
        )
      })}
      <path d="M52 454h872v34H52z" fill="#4a4a51" />
      {cords.map((c, n) => {
        const to = jacks[ends[n]]
        return (
          <g key={c.from}>
            <path d={hang(c.from, to)} fill="none" stroke={c.colour} strokeWidth="7" strokeLinecap="round" />
            <path d={`M${to.x - 7} ${to.y - 4}h14v30h-14z`} fill="#f4f4f5" />
            <circle cx={c.from} cy="470" r="9" fill="#111" />
          </g>
        )
      })}
    </svg>
  )
}
