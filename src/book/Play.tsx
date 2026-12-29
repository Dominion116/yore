import { useRef, useState } from 'react'
import { Icon } from '../ui/Icon'

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** Plays one recording or clip from the server, and stops any other that is playing. */
export function Play({ src, seconds, label }: { src: string; seconds: number | null; label: string }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const toggle = () => {
    const el = audio.current!
    if (!el.paused) return el.pause()
    document.querySelectorAll('audio').forEach((other) => other !== el && other.pause())
    setFailed(false)
    void el.play().catch((error: DOMException) => { if (error.name !== 'AbortError') setFailed(true) })
  }
  return (
    <>
      <button type="button" className="said-play mono" aria-label={`${playing ? 'Pause' : 'Play'} ${label}`} onClick={toggle}>
        <Icon name={playing ? 'pause' : 'play'} />
        <span className="numeric">{seconds === null ? 'Listen' : clock(seconds)}</span>
      </button>
      {failed && <p className="caption field-error" role="alert">This recording didn’t play. Please try again.</p>}
      <audio ref={audio} src={src} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
    </>
  )
}
