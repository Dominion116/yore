import { useEffect, useRef, type RefObject } from 'react'

const DOTS = 150
const loudness = (level: number) => Math.min(1, Math.sqrt(level) * 1.8)

/** Stretches or squeezes a recording's levels to fit once around the ring. */
const around = (levels: number[]) => Array.from({ length: DOTS }, (_, i) => {
  const from = Math.floor((i / DOTS) * levels.length)
  const to = Math.max(from + 1, Math.floor(((i + 1) / DOTS) * levels.length))
  return Math.max(0, ...levels.slice(from, to))
})

/**
 * One ring for each step of the interview, like a tree. An unanswered step is a faint guide,
 * an answered one keeps the shape of the voice that made it, and the live one moves with the speaker.
 */
export function VoiceRings({ rings, at, recording, live }: { rings: (number[] | null)[]; at: number; recording: boolean; live: RefObject<number[]> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const style = getComputedStyle(canvas)
    const blue = style.getPropertyValue('--color-primary')
    const ink = style.getPropertyValue('--color-ink-strong')
    const faint = style.getPropertyValue('--data-places')
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let last = 0

    const ring = (levels: number[] | null, radius: number, swell: number, colour: string) => {
      ctx.fillStyle = colour
      for (let i = 0; i < DOTS; i++) {
        if (!levels && i % 3) continue
        const a = (i / DOTS) * Math.PI * 2 - Math.PI / 2
        const loud = levels ? loudness(levels[i] ?? 0) : 0
        // Louder moments are thicker as well as further out.
        for (let k = 0; k <= Math.round(loud * 3); k++) {
          const r = radius + (loud * swell * (k + 1)) / 4
          ctx.beginPath()
          ctx.arc(Math.cos(a + k * 0.006) * r, Math.sin(a + k * 0.006) * r, levels ? 1.3 : 0.9, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    const draw = () => {
      const { clientWidth: w, clientHeight: h } = canvas
      const ratio = Math.min(devicePixelRatio, 2)
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
        canvas.width = Math.round(w * ratio)
        canvas.height = Math.round(h * ratio)
      }
      ctx.setTransform(ratio, 0, 0, ratio, (w / 2) * ratio, (h / 2) * ratio)
      ctx.clearRect(-w / 2, -h / 2, w, h)
      const inner = 94
      const gap = Math.min(34, (Math.min(w, h) / 2 - inner - 4) / rings.length)
      rings.forEach((levels, i) => {
        const radius = inner + gap * i
        if (recording && i === at) {
          const recent = live.current.slice(-DOTS)
          ring([...recent, ...Array<number>(DOTS - recent.length).fill(0)], radius, gap * 1.3, blue)
        } else ring(levels, radius, gap * 0.9, levels ? ink : faint)
      })
    }
    const loop = (now: number) => {
      if (now - last > (calm ? 500 : 0)) {
        draw()
        last = now
      }
      frame = requestAnimationFrame(loop)
    }
    const resize = new ResizeObserver(draw)
    resize.observe(canvas)
    if (recording) frame = requestAnimationFrame(loop)
    else draw()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
    }
  }, [rings, at, recording, live])
  return <canvas ref={ref} className="voice-rings" aria-hidden="true" />
}

export const toRing = around
