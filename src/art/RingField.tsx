import { useEffect, useRef } from 'react'

type Dot = { x: number; y: number; dx: number; dy: number; size: number }

const REACH = 110
/** Small deterministic generator, so the rings look the same on every visit. */
const random = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

type Clear = { x: number; y: number; rx: number; ry: number } | null

function grow(width: number, height: number, clear: Clear): Dot[] {
  const next = random(1943)
  const cx = width / 2
  const cy = height
  const outer = Math.hypot(cx, height * 0.62)
  const dots: Dot[] = []
  // One ring for each decade of Tom's life, each a little uneven, like a tree.
  for (let ring = 0; ring < 9; ring++) {
    const r0 = outer * (0.4 + ring * 0.075)
    const count = Math.round(r0 * 2.6)
    for (let i = 0; i < count; i++) {
      const a = Math.PI + (i / count) * Math.PI
      const wobble = Math.sin(a * 3 + ring) * 7 + Math.sin(a * 7 + ring * 2) * 3
      const spread = (next() + next() + next() - 1.5) * (7 + ring * 1.6)
      const r = r0 + wobble + spread
      const x = cx + Math.cos(a) * r
      const y = cy + Math.sin(a) * r
      const grain = next()
      if (x < 0 || x > width || y < 0) continue
      // Keep the words clean: dots thin out towards the headline and never sit behind it.
      if (clear) {
        const near = Math.hypot((x - clear.x) / clear.rx, (y - clear.y) / clear.ry)
        if (y < 72 || near < 1 + grain * 0.5) continue
      }
      dots.push({ x, y, dx: 0, dy: 0, size: next() < 0.12 ? 2 : 1.2 })
    }
  }
  return dots
}

/** Stippled growth rings that part around the pointer. The loop only runs while dots are moving. */
export function RingField() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const host = canvas.parentElement!
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    let dots: Dot[] = []
    let pointer: { x: number; y: number } | null = null
    let frame = 0
    let width = 0
    let height = 0

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = '#a3a3a8'
      for (const d of dots) ctx.fillRect(d.x + d.dx, d.y + d.dy, d.size, d.size)
    }
    const step = () => {
      let moving = false
      for (const d of dots) {
        let tx = 0
        let ty = 0
        if (pointer) {
          const vx = d.x - pointer.x
          const vy = d.y - pointer.y
          const dist = Math.hypot(vx, vy) || 1
          if (dist < REACH) {
            const push = (1 - dist / REACH) ** 2 * 60
            tx = (vx / dist) * push
            ty = (vy / dist) * push
          }
        }
        d.dx += (tx - d.dx) * 0.14
        d.dy += (ty - d.dy) * 0.14
        if (Math.abs(tx - d.dx) + Math.abs(ty - d.dy) > 0.1) moving = true
      }
      draw()
      frame = moving ? requestAnimationFrame(step) : 0
    }
    const wake = () => { if (!frame && !still.matches) frame = requestAnimationFrame(step) }
    const onMove = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      pointer = { x: e.clientX - box.left, y: e.clientY - box.top }
      wake()
    }
    const onLeave = () => { pointer = null; wake() }
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      const words = host.querySelector('[data-keep-clear]')?.getBoundingClientRect()
      const box = canvas.getBoundingClientRect()
      dots = grow(width, height, words ? { x: words.left - box.left + words.width / 2, y: words.top - box.top + words.height / 2, rx: Math.min(words.width / 2, 400), ry: words.height * 0.62 } : null)
      // The other words in front of the dots stay easy to read.
      const clear = [...host.querySelectorAll('[data-no-dots]')].map((el) => el.getBoundingClientRect())
      dots = dots.filter((d) => !clear.some((c) => d.x > c.left - box.left - 16 && d.x < c.right - box.left + 16 && d.y > c.top - box.top - 12 && d.y < c.bottom - box.top + 12))
      draw()
    })
    resize.observe(canvas)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [])
  return <canvas ref={ref} className="ring-field" aria-hidden="true" />
}
