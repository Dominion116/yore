import { useMemo, type PointerEvent } from 'react'
import { Exchange } from '../art/Exchange'
import { Harbour } from '../art/Harbour'
import { useNarration } from '../art/useNarration'
import { whereSaid, type BookChapter, type Passage } from '../content/book'
import type { LifePeriod } from '../content/periods'
import { Icon } from '../ui/Icon'
import { Button, Waveform } from '../ui/kit'

/** The picture for a family's chapter: rings in the colour of that part of life. They part as the pointer moves, and pulse with the sound. */
export function PeriodScene({ period, speaking = false }: { period: LifePeriod; speaking?: boolean }) {
  return (
    <div className="scene scene-period" data-period={period} data-speaking={speaking} onPointerMove={drift} aria-hidden="true">
      <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 13 }, (_, i) => <circle key={i} cx="640" cy="560" r={36 + i * 46} pathLength={Math.round((2 * Math.PI * (36 + i * 46)) / 17) * 17} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeDasharray="0 17" style={{ ['--i' as string]: i }} />)}
      </svg>
    </div>
  )
}

const drift = (e: PointerEvent<HTMLDivElement>) => {
  const box = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--drift', String((e.clientX - box.left) / box.width - 0.5))
}

/** The picture for a chapter. Both scenes respond to the pointer. */
export function Scene({ chapter, speaking = false }: { chapter: string; speaking?: boolean }) {
  return <div className="scene" onPointerMove={drift} aria-hidden="true">{chapter === 'harbour' ? <Harbour /> : <Exchange speaking={speaking} />}</div>
}

export function ChapterAudio({ chapter }: { chapter: BookChapter }) {
  const { index, playing, playFrom, pause } = useNarration(chapter.lines)
  const line = chapter.lines[index]
  return (
    <section aria-label="The audiobook chapter">
      <Scene chapter={chapter.id} speaking={playing} />
      <div className="player">
        <Button variant="inverse" size="xl" icon={playing ? 'pause' : 'play'} onClick={() => (playing ? pause() : playFrom(index))}>{playing ? 'Pause' : 'Listen'}</Button>
        <div className="player-words">
          <p className="caption subtle">{line.who === 'tom' ? 'Tom says' : 'The narrator says'}</p>
          <p className="title">{line.text}</p>
        </div>
        <div className="sample-lines" role="group" aria-label="Lines in this chapter">
          {chapter.lines.map((l, i) => <button key={i} type="button" data-who={l.who} data-past={i <= index} aria-current={i === index || undefined} aria-label={`Play from line ${i + 1}`} onClick={() => playFrom(i)}><i /></button>)}
        </div>
      </div>
      <p className="caption subtle">Tom is fictional, so computer voices read this chapter. A family’s audiobook uses the storyteller’s own recordings.</p>
    </section>
  )
}

/** One thing Tom said, with the question before it and a button to hear it. */
export function Said({ passage: p, showQuestion = true }: { passage: Passage; showQuestion?: boolean }) {
  const lines = useMemo(() => [{ who: 'tom' as const, text: p.said, audio: `/voice/${p.id}.mp3` }], [p])
  const { playing, playFrom, pause } = useNarration(lines)
  return (
    <div className="said">
      {showQuestion && p.asked && <p className="said-asked">{p.asked}</p>}
      <p className="said-words">“{p.said}”</p>
      <button type="button" className="said-play mono" aria-label={`${playing ? 'Pause' : 'Play'} the clip from ${whereSaid(p)}`} onClick={() => (playing ? pause() : playFrom(0))}>
        <Icon name={playing ? 'pause' : 'play'} />
        <span className="numeric">{p.at}</span>
        <Waveform seed={p.session * 3 + p.at.charCodeAt(4)} bars={18} active={playing} />
      </button>
    </div>
  )
}
