import { useEffect, useRef, useState } from 'react'

const SKIN = '#eebd9a'
const SHADE = '#dda27c'
const WHITE = '#f1f1f3'
const INK = '#111111'

/** The quay at Cobh. Each layer drifts by a different amount as the pointer moves. */
export function Harbour() {
  return (
    <svg className="harbour" viewBox="0 0 1280 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g className="drift-far" fill="#e9e9eb">
        <path d="M-60 400c120-50 240-70 380-62s210 34 360 28 250-60 400-58 220 30 320 52v240H-60z" />
      </g>
      <g className="drift-mid">
        <g fill="#dcdce0">
          <path d="M560 372V230l16-60 16 60v142zM592 372v-92h74v92z" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${300 + i * 37} 392v-${62 + i * 5}l16-16 16 16v${62 + i * 5}z`} />)}
        </g>
        <g fill="#f8f8f9">
          <circle cx="576" cy="252" r="6" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${311 + i * 37} ${350 - i * 5}h10v14h-10z`} />)}
        </g>
      </g>
      <path d="M-60 392h1400v170H-60z" fill="#ececee" />
      <g className="drift-near"><g transform="translate(360 0)">
        <path d="M96 408h316l-34 40H130z" fill="#3a3a3f" />
        <path d="M150 384h196v24H150zM190 366h120v18H190z" fill="#fff" />
        <path d="M214 330h22v36h-22zM262 330h22v36h-22z" fill="var(--color-primary)" />
        <path d="M214 330h22v8h-22zM262 330h22v8h-22z" fill={INK} />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={168 + i * 32} cy="396" r="3.500" fill="var(--data-school)" />)}
      </g></g>
      <g stroke="#d4d4d8" strokeWidth="2" strokeLinecap="round">
        <path d="M480 478h70M540 498h130M470 520h90M640 534h70" />
      </g>
    </svg>
  )
}

const tinColours = ['#0070e0', '#ffe92e', '#c3b1f7', '#ffffff', '#d92d20', '#d4d4d8', '#0070e0', '#ffe92e']

/** Tom's eyes follow the pointer, his mouth moves while the chapter plays, and the tin can be tipped. */
export function Tom({ speaking }: { speaking: boolean }) {
  const ref = useRef<SVGSVGElement>(null)
  const [tipped, setTipped] = useState(false)

  useEffect(() => {
    const svg = ref.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const onMove = (e: PointerEvent) => {
      const box = svg.getBoundingClientRect()
      const clamp = (v: number) => Math.max(-1, Math.min(1, v))
      svg.style.setProperty('--look-x', String(clamp((e.clientX - (box.left + box.width * 0.5)) / 500)))
      svg.style.setProperty('--look-y', String(clamp((e.clientY - (box.top + box.height * 0.35)) / 400)))
    }
    addEventListener('pointermove', onMove, { passive: true })
    return () => removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div className="tom">
      <svg ref={ref} viewBox="0 0 580 600" role="img" aria-label="An illustration of Tom Whelan, an older man in a flat cap and a blue checked shirt, sitting beside a tin of buttons">
        <defs>
          <pattern id="check" width="18" height="18" patternUnits="userSpaceOnUse">
            <rect width="18" height="18" fill="#dbe9fb" />
            <path d="M0 5h18M5 0v18" stroke="#5e9fe8" strokeWidth="2" />
            <path d="M0 13h18M13 0v18" stroke="#a9ccf4" strokeWidth="1" />
          </pattern>
        </defs>
        {/* Body */}
        <path d="M70 600c-6-120 6-200 50-236 34-26 78-34 140-34s106 8 140 34c44 36 56 116 50 236z" fill="url(#check)" />
        <path d="M260 344v256" stroke="#5e9fe8" strokeWidth="3" />
        {[400, 446].map((y) => <circle key={y} cx="270" cy={y} r="5" fill="#fff" stroke="#5e9fe8" strokeWidth="2" />)}
        <path d="M222 270h76v66c0 22-16 38-38 38s-38-16-38-38z" fill={SHADE} />
        <path d="M216 326l-26 18 38 56 32-34zM304 326l26 18-38 56-32-34z" fill="#c4dcf8" stroke="#5e9fe8" strokeWidth="2" strokeLinejoin="round" />
        {/* Head */}
        <g className="tom-head">
          <ellipse cx="170" cy="206" rx="15" ry="22" fill={SHADE} />
          <ellipse cx="350" cy="206" rx="15" ry="22" fill={SHADE} />
          <path d="M174 170c0-62 34-92 86-92s86 30 86 92v50c0 58-36 92-86 92s-86-34-86-92z" fill={SKIN} />
          <path d="M172 186c-4-22 0-44 8-54l10 34-6 46zM348 186c4-22 0-44-8-54l-10 34 6 46z" fill={WHITE} />
          <path d="M172 196c-2 94 33 136 88 136s90-42 88-136c-8 30-26 44-48 44-14 0-26-6-40-6s-26 6-40 6c-22 0-40-14-48-44z" fill={WHITE} />
          <g className="tom-features">
            <path d="M206 168c10-9 26-10 36-3M278 165c10-7 26-6 36 3" fill="none" stroke={WHITE} strokeWidth="9" strokeLinecap="round" />
            <g className="tom-eyes" fill={INK}><ellipse cx="225" cy="190" rx="5.500" ry="7" /><ellipse cx="295" cy="190" rx="5.500" ry="7" /></g>
            <path d="M204 204c-7 1-12 4-15 8M316 204c7 1 12 4 15 8" fill="none" stroke={SHADE} strokeWidth="3" strokeLinecap="round" />
            <path d="M260 186c2 14 12 24 10 32-2 7-16 7-22 1" fill="none" stroke={SHADE} strokeWidth="5" strokeLinecap="round" />
            <path className="tom-mouth" data-speaking={speaking} d="M232 252c16 9 40 9 56 0-4 17-15 25-28 25s-24-8-28-25z" fill="#6d2f22" />
            <path d="M214 244c14-14 32-14 46-5 14-9 32-9 46 5-16 8-32 9-46 4-14 5-30 4-46-4z" fill="#fff" />
          </g>
          <path d="M150 158c-10-40 28-72 92-80 74-9 140 18 154 64 4 14-6 20-20 16-66-16-150-16-210 2-8 2-14 4-16-2z" fill={INK} />
          <path d="M172 128c50-26 130-30 200-6" fill="none" stroke="#3a3a3a" strokeWidth="2" strokeLinecap="round" />
          <path d="M178 154c46-16 140-16 184-2 14 5 18 14 10 19-48-13-148-14-196-3-12 2-12-9 2-14z" fill="#2b2b2b" />
        </g>
        {/* Arms folded on the table */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M392 542H250" stroke={SHADE} strokeWidth="40" />
          <path d="M410 392q44 72 22 148h-66" stroke="#5e9fe8" strokeWidth="66" strokeLinecap="butt" pathLength={100} strokeDasharray="0 26 100" />
          <path d="M410 392q44 72 22 148h-66" stroke="url(#check)" strokeWidth="62" />
          <path d="M150 542l150-6" stroke={SKIN} strokeWidth="42" />
          <path d="M110 392q-44 72-22 148h70" stroke="#5e9fe8" strokeWidth="66" strokeLinecap="butt" pathLength={100} strokeDasharray="0 26 100" />
          <path d="M110 392q-44 72-22 148h70" stroke="url(#check)" strokeWidth="62" />
        </g>
        <path d="M290 516c26-8 54-8 72 2 10 6 8 16-2 17 8 2 8 13-2 14 4 4 0 11-8 11-24 2-44 0-62-4z" fill={SKIN} />
        <path d="M330 535h30M332 549h26" stroke={SHADE} strokeWidth="3" strokeLinecap="round" />
        <path d="M-3000 568h6000v60h-6000z" fill={INK} />
        {/* The button tin */}
        <g className="tin" data-tipped={tipped} transform="translate(70 0)">
          {tinColours.map((c, i) => (
            <g key={i} className="tin-button" style={{ ['--i' as string]: i, ['--tx' as string]: `${(i - 5) * 24}px`, ['--ty' as string]: `${-54 - ((i * 37) % 60)}px` }}>
              <circle cx={448 + (i % 4) * 10 - 15} cy="506" r="9" fill={c} stroke={INK} strokeWidth="1.500" />
              <path d={`M${445 + (i % 4) * 10 - 15} 506h.01M${451 + (i % 4) * 10 - 15} 506h.01`} stroke={INK} strokeWidth="3" strokeLinecap="round" />
            </g>
          ))}
          <path d="M404 506h88v66h-88z" fill="var(--data-love)" />
          <path d="M404 506h88v12h-88z" fill="#a892ec" />
          <path d="M418 532h60v26h-60z" fill="#fff" />
          <path d="M426 541h44M426 549h28" stroke={INK} strokeWidth="2.500" />
        </g>
      </svg>
      <button type="button" className="tin-hit" aria-pressed={tipped} aria-label="Tip out Bridie’s button tin" onClick={() => setTipped(!tipped)} />
    </div>
  )
}
