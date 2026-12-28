import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { hush, say } from '../art/voice'
import type { Script } from '../content/interviews'
import { Icon } from '../ui/Icon'
import { Button, ButtonLink, Choice, Dialog } from '../ui/kit'
import { useRecorder, type Clip, type Trouble } from './useRecorder'
import { toRing, VoiceRings } from './VoiceRings'

type Phase = 'intro' | 'question' | 'thinking' | 'ended'

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`

const troubles: Record<Trouble, string> = {
  blocked: 'Your browser is blocking the microphone. Allow it in the address bar or your browser settings, then press the button again.',
  missing: 'Yore can’t find a microphone. Connect one, then press the button again.',
  unsupported: 'This browser can’t record sound. Open this page in an up-to-date Chrome, Safari, Edge or Firefox.',
  failed: 'The microphone didn’t start. Close any other app that is using it, then press the button again.',
  short: 'That was too short to keep. Press the button, talk, then press it again when you have finished.',
  silent: 'Yore couldn’t hear anything. Check that your microphone isn’t muted, then try again.',
}

/** The bare page used by the interview, with no site navigation to press by accident. */
export function InterviewShell({ progress, action, children }: { progress?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="iv">
      <header className="iv-bar">
        <span className="logo">Yore</span>
        {progress && <p className="body-sm subtle numeric">{progress}</p>}
        <div className="iv-bar-end">{action}</div>
      </header>
      {children}
    </div>
  )
}

export function Interview({ script, uploadFails = false }: { script: Script; uploadFails?: boolean }) {
  const { steps, limit } = script
  const [phase, setPhase] = useState<Phase>('intro')
  const [at, setAt] = useState(0)
  const [aloud, setAloud] = useState(true)
  const [clips, setClips] = useState<(Clip | null)[]>(() => steps.map(() => null))
  const { status, seconds, trouble, levels, start, finish, clearTrouble } = useRecorder()
  const busy = useRef(false)
  const kept = useRef<Clip[]>([])

  const recording = status === 'recording'
  const step = steps[at]
  const questions = steps.filter((s) => s.kind === 'question').length
  const questionNumber = steps.slice(0, at + 1).filter((s) => s.kind === 'question').length
  const rings = useMemo(() => clips.map((c) => c && toRing(c.levels)), [clips])
  const hasClips = clips.some(Boolean)

  useEffect(() => () => { hush(); kept.current.forEach((c) => URL.revokeObjectURL(c.url)) }, [])

  // The recordings only live in this tab, so ask before it closes.
  useEffect(() => {
    if (!hasClips && !recording) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [hasClips, recording])

  const show = (index: number) => {
    clearTrouble()
    if (index >= steps.length) {
      hush()
      setPhase('ended')
      return
    }
    setAt(index)
    setPhase('question')
    if (aloud) say(steps[index].text)
  }

  useEffect(() => {
    if (phase !== 'thinking') return
    const timer = setTimeout(() => show(at + 1), 1800)
    return () => clearTimeout(timer)
    // `show` only reads values that can't change while Yore is thinking.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, at])

  /** Saves the current answer, if there is one, then moves on. Skipping or stopping never loses a recording. */
  const leave = async (how: 'done' | 'skip' | 'stop') => {
    if (busy.current) return
    busy.current = true
    hush()
    const clip = recording || status === 'asking' ? await finish() : null
    busy.current = false
    if (clip) {
      kept.current.push(clip)
      setClips((all) => all.map((c, i) => (i === at ? clip : c)))
    }
    if (how === 'stop') {
      clearTrouble()
      setPhase('ended')
    } else if (how === 'done') {
      if (!clip) return
      if (step.kind === 'question') setPhase('thinking')
      else show(at + 1)
    } else show(step.kind === 'question' ? at + 2 : at + 1)
  }

  const timeUp = recording && seconds >= limit
  useEffect(() => {
    if (timeUp) void leave('done')
    // Runs once, at the moment the time limit is reached.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeUp])

  const press = () => {
    if (phase !== 'question' || status === 'asking') return
    if (recording) void leave('done')
    else {
      hush()
      void start()
    }
  }

  const remove = () => {
    kept.current.forEach((c) => URL.revokeObjectURL(c.url))
    kept.current = []
    setClips(steps.map(() => null))
  }

  if (phase === 'intro') {
    return (
      <InterviewShell action={<ButtonLink href="/" variant="ghost" size="lg">Leave</ButtonLink>}>
        <main id="main" tabIndex={-1} className="iv-intro">
          <h1 className="display-lg">{script.title}</h1>
          <p className="body-lg">{script.intro}</p>
          <Choice type="switch" label="Read the questions aloud" checked={aloud} onChange={(e) => setAloud(e.target.checked)} />
          <div><Button variant="inverse" size="xl" onClick={() => show(0)}>Begin the interview</Button></div>
          <ul className="iv-notes body-sm subtle">{script.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </main>
      </InterviewShell>
    )
  }

  if (phase === 'ended') {
    return (
      <Ending
        script={script}
        clips={clips}
        uploadFails={uploadFails}
        onRemove={remove}
        onAgain={() => { remove(); setAt(0); setPhase('intro') }}
        onResume={clips[at] || at >= steps.length ? undefined : () => show(at)}
      />
    )
  }

  const thinking = phase === 'thinking'
  const left = limit - seconds
  return (
    <InterviewShell
      progress={questions > 1 ? `Question ${questionNumber} of ${questions}` : undefined}
      action={<Button size="lg" icon="stop" onClick={() => void leave('stop')}>Stop here</Button>}
    >
      <main id="main" tabIndex={-1} className="iv-main">
        <div className="iv-question" aria-live="polite">
          {thinking
            ? <h1 className="display-md iv-thinking">Yore is thinking…</h1>
            : (
              <>
                {step.kind === 'followUp' && <p className="body-sm subtle">Yore has a follow-up.</p>}
                <h1 key={at} className="display-md">{step.text}</h1>
              </>
            )}
        </div>
        <div className="iv-stage">
          <VoiceRings rings={rings} at={at} recording={recording} live={levels} />
          <button type="button" className="iv-record" data-recording={recording} aria-disabled={thinking || status === 'asking'} onClick={press}>
            <Icon name={recording ? 'check' : 'mic'} size={36} />
            <span>{recording ? 'I’ve finished' : 'Start talking'}</span>
          </button>
        </div>
        <div className="iv-foot">
          <p className="iv-status" role="status" data-trouble={trouble !== null}>
            {trouble ? troubles[trouble]
              : thinking ? 'Your answer has been kept.'
              : status === 'asking' ? 'Your browser may ask to use the microphone. Please allow it.'
              : recording ? (left <= 15 ? 'There are a few seconds left.' : 'Yore is listening. Take as long as you need.')
              : 'Press the button when you are ready to talk.'}
          </p>
          <p className="iv-clock mono" aria-hidden={!recording}>{recording ? clock(seconds) : ''}</p>
          <div className="iv-actions">
            <Button size="xl" variant="ghost" disabled={thinking || recording} onClick={() => say(step.text)}>Hear it again</Button>
            <Button size="xl" disabled={thinking} onClick={() => void leave('skip')}>{recording ? 'Move on' : 'Skip this one'}</Button>
          </div>
        </div>
      </main>
    </InterviewShell>
  )
}

function Ending({ script, clips, uploadFails, onRemove, onAgain, onResume }: { script: Script; clips: (Clip | null)[]; uploadFails: boolean; onRemove: () => void; onAgain: () => void; onResume?: () => void }) {
  const [asking, setAsking] = useState<'delete' | 'again' | null>(null)
  const [removed, setRemoved] = useState(false)
  const [failed, setFailed] = useState(uploadFails)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  const answers = clips.flatMap((clip, i) => (clip ? [{ clip, text: script.steps[i].text }] : []))
  const total = answers.reduce((sum, a) => sum + a.clip.seconds, 0)

  const title = removed ? 'Your recordings are deleted.' : answers.length ? 'Thank you for telling that story.' : 'Nothing was recorded this time.'
  const text = removed
    ? 'Nothing you said has been kept.'
    : answers.length
      ? `You talked for ${total < 60 ? `${Math.max(1, Math.round(total))} seconds` : `${Math.round(total / 60)} ${Math.round(total / 60) === 1 ? 'minute' : 'minutes'}`}. You can listen back before you go.`
      : 'That is fine. You can begin again whenever it suits you.'

  return (
    <InterviewShell action={<ButtonLink href="/" variant="ghost" size="lg">Leave</ButtonLink>}>
      <main id="main" tabIndex={-1} className="iv-end">
        <div className="iv-end-head">
          <h1 ref={heading} tabIndex={-1} className="display-lg">{title}</h1>
          <p className="body-lg">{text}</p>
        </div>
        {failed && answers.length > 0 && (
          <div className="iv-alert body-sm" role="alert">
            <p>Your answers didn’t upload. They are still in this tab, so keep it open and try again.</p>
            <Button size="lg" icon="retry" onClick={() => setFailed(false)}>Try again</Button>
          </div>
        )}
        {answers.length > 0 && <ul className="iv-clips">{answers.map((a) => <ClipRow key={a.clip.url} {...a} />)}</ul>}
        <div className="iv-end-actions">
          {onResume && !removed && <Button size="xl" onClick={onResume}>Go back to the question</Button>}
          {script.id === 'try' || !answers.length
            ? <ButtonLink href="/app/book/harbour" variant="inverse" size="xl">Hear a finished chapter</ButtonLink>
            : null}
          <Button size="xl" onClick={() => (answers.length ? setAsking('again') : onAgain())}>Begin again</Button>
          {answers.length > 0 && <Button size="xl" variant="ghost" onClick={() => setAsking('delete')}>Delete my recordings</Button>}
        </div>
        {answers.length > 0 && <p className="body-sm subtle">Your recordings are only in this tab. They are deleted when you leave or close this page.</p>}
        <Dialog open={asking !== null} onClose={() => setAsking(null)} title={asking === 'again' ? 'Do you want to begin again?' : 'Do you want to delete your recordings?'} description="This deletes every answer on this page. You can’t undo it.">
          <div className="dialog-actions">
            <Button size="lg" onClick={() => setAsking(null)}>Keep my recordings</Button>
            <Button size="lg" variant="danger" onClick={() => { setAsking(null); if (asking === 'again') return onAgain(); setRemoved(true); onRemove(); heading.current?.focus() }}>{asking === 'again' ? 'Delete them and begin again' : 'Delete my recordings'}</Button>
          </div>
        </Dialog>
      </main>
    </InterviewShell>
  )
}

const BARS = 40

function ClipRow({ clip, text }: { clip: Clip; text: string }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const bars = useMemo(() => {
    const peak = Math.max(0.01, ...clip.levels)
    return Array.from({ length: BARS }, (_, i) => {
      const from = Math.floor((i / BARS) * clip.levels.length)
      const part = clip.levels.slice(from, Math.max(from + 1, Math.floor(((i + 1) / BARS) * clip.levels.length)))
      return Math.max(0.08, Math.max(0, ...part) / peak)
    })
  }, [clip])
  const toggle = () => {
    const el = audio.current!
    if (!el.paused) return el.pause()
    // Only one answer plays at a time.
    document.querySelectorAll('audio').forEach((other) => other !== el && other.pause())
    void el.play().catch(() => setPlaying(false))
  }
  return (
    <li className="iv-clip">
      <button type="button" className="iv-clip-play" aria-label={`${playing ? 'Pause' : 'Play'} your answer to: ${text}`} onClick={toggle}><Icon name={playing ? 'pause' : 'play'} size={20} /></button>
      <div>
        <p className="title-sm">{text}</p>
        <div className="iv-clip-wave" aria-hidden="true">{bars.map((h, i) => <i key={i} data-past={time > 0 && i / BARS <= time / clip.seconds} style={{ height: `${h * 100}%` }} />)}</div>
      </div>
      <span className="mono subtle">{clock(clip.seconds)}</span>
      <audio ref={audio} src={clip.url} preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); setTime(0) }} onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} />
    </li>
  )
}
