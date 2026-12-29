import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { codeOf, explain } from '../api'
import { hush, say, warmUp } from '../art/voice'
import { howTo } from '../content/interviews'
import { Icon } from '../ui/Icon'
import { Button, ButtonLink, Choice, Dialog } from '../ui/kit'
import type { Driver, Next, Turn } from './drivers'
import { useRecorder, type Clip, type Trouble } from './useRecorder'
import { toRing, VoiceRings } from './VoiceRings'

type Phase = 'intro' | 'starting' | 'question' | 'thinking' | 'stuck' | 'ended'

const GUIDE = '/api/how-to.mp3'
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`

const troubles: Record<Trouble, string> = {
  blocked: 'Yore isn’t allowed to use the microphone yet. Press the button again and choose “Allow”. If nothing appears, look for a small padlock or microphone at the top of the screen, or ask someone to help you.',
  missing: 'Yore can’t find a microphone. Phones and tablets have one built in, so try opening your link on one of those.',
  unsupported: 'Yore can’t record here. Try opening your link on another phone, tablet or computer.',
  failed: 'The microphone didn’t start. If you are on a phone call, end it first. Then press the button again.',
  short: 'That was too short to keep. Press the button once, talk, then press it again when you have finished.',
  silent: 'Yore couldn’t hear anything. Move a little closer, then press the button and try again.',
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

export function Interview({ driver }: { driver: Driver }) {
  const { limit, questions } = driver
  const [phase, setPhase] = useState<Phase>('intro')
  const [turns, setTurns] = useState<Turn[]>([])
  const [clips, setClips] = useState<Record<number, Clip>>({})
  const [aloud, setAloud] = useState(true)
  const [problem, setProblem] = useState<string | null>(null)
  const { status, seconds, trouble, levels, start, finish, clearTrouble } = useRecorder()
  const busy = useRef(false)
  const kept = useRef<Clip[]>([])
  const retry = useRef<() => void>(() => {})
  const gone = useRef(false)
  const guide = useRef(GUIDE)

  const recording = status === 'recording'
  const turn = turns[turns.length - 1]
  // Every question can have a follow-up, so there is a ring for each of them.
  const rings = useMemo(() => Array.from({ length: questions * 2 }, (_, i) => (clips[i] ? toRing(clips[i].levels) : null)), [clips, questions])
  const atRisk = recording || phase === 'stuck' || (driver.kept === 'tab' && Object.keys(clips).length > 0)

  useEffect(() => {
    gone.current = false
    return () => { gone.current = true; hush(); kept.current.forEach((c) => URL.revokeObjectURL(c.url)) }
  }, [])

  // The spoken guide is fetched early, so nobody waits in silence after pressing the button.
  useEffect(() => {
    let url = ''
    fetch(GUIDE).then(async (r) => {
      if (!r.ok || gone.current) return
      guide.current = url = URL.createObjectURL(await r.blob())
    }).catch(() => {})
    return () => { guide.current = GUIDE; URL.revokeObjectURL(url) }
  }, [])

  // Ask before closing a tab that holds the only copy of something.
  useEffect(() => {
    if (!atRisk) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [atRisk])

  const show = (next: Next) => {
    clearTrouble()
    if (!next) {
      hush()
      setPhase('ended')
      void driver.end().catch(() => {})
      return
    }
    setTurns((all) => [...all, next])
    setPhase('question')
    // The button is explained once, before the first question.
    if (aloud) say(...(next.n === 0 ? [{ text: howTo, audio: guide.current }] : []), next)
  }

  /** Waits for the next question. If Yore can't be reached, nothing is lost and the same step can be tried again. */
  const go = async (work: () => Promise<Next>) => {
    setPhase('thinking')
    setProblem(null)
    try {
      const next = await work()
      if (!gone.current) show(next)
    } catch (error) {
      if (gone.current) return
      retry.current = () => void go(work)
      setProblem(codeOf(error) === 'unknown-session' || codeOf(error) === 'session-ended' ? 'ended' : explain(error))
      setPhase('stuck')
    }
  }

  const begin = async () => {
    warmUp()
    setPhase('starting')
    setProblem(null)
    try {
      const first = await driver.begin()
      if (!gone.current) show(first)
    } catch (error) {
      if (gone.current) return
      const code = codeOf(error)
      setProblem(code === 'visit-limit' ? 'You have used your three tries for this hour. You can still hear a finished chapter.'
        : code === 'enough-today' ? 'That is plenty for one day. Come back tomorrow, and Yore will carry on from here.'
        : explain(error))
      setPhase('intro')
    }
  }

  /** Saves the current answer, if there is one, then moves on. Skipping or stopping never loses a recording. */
  const leave = async (how: 'done' | 'skip' | 'stop') => {
    if (busy.current) return
    busy.current = true
    hush()
    const clip = recording || status === 'asking' ? await finish() : null
    busy.current = false
    if (clip) {
      kept.current.push(clip)
      setClips((all) => ({ ...all, [turn.n]: clip }))
      return go(async () => {
        const next = await driver.answer(turn, clip.blob, how === 'done' ? 'done' : 'move')
        return how === 'stop' ? null : next
      })
    }
    if (how === 'stop') show(null)
    else if (how === 'skip') void go(() => driver.skip(turn))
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
      driver.here()
      void start()
    }
  }

  const clear = () => {
    kept.current.forEach((c) => URL.revokeObjectURL(c.url))
    kept.current = []
    setClips({})
  }

  if (phase === 'intro' || phase === 'starting') {
    const starting = phase === 'starting'
    return (
      <InterviewShell action={<ButtonLink href="/" variant="ghost" size="lg">Leave</ButtonLink>}>
        <main id="main" tabIndex={-1} className="iv-intro">
          <h1 className="display-lg">{driver.title}</h1>
          <p className="body-lg">{driver.intro}</p>
          {problem && <p className="iv-status" role="alert" data-trouble="true">{problem}</p>}
          <Choice type="switch" label="Read the questions aloud" checked={aloud} onChange={(e) => setAloud(e.target.checked)} />
          <div className="setup-actions">
            <Button variant="inverse" size="xl" disabled={starting} onClick={() => void begin()}>{starting ? 'Yore is getting ready…' : 'Begin the interview'}</Button>
            {problem && driver.isVisit && <ButtonLink href="/app/book/harbour" size="xl">Hear a finished chapter</ButtonLink>}
          </div>
          <ul className="iv-notes body-sm subtle">{driver.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </main>
      </InterviewShell>
    )
  }

  if (phase === 'ended') {
    return (
      <Ending
        driver={driver}
        answers={turns.flatMap((t) => (clips[t.n] ? [{ clip: clips[t.n], text: t.text }] : []))}
        onRemove={async () => { const result = await driver.remove(); clear(); return result }}
        onAgain={() => { clear(); setTurns([]); setPhase('intro') }}
      />
    )
  }

  const thinking = phase === 'thinking'
  const stuck = phase === 'stuck'
  const lost = stuck && problem === 'ended'
  const left = limit - seconds
  return (
    <InterviewShell
      progress={questions > 1 ? `Question ${turn.number} of ${questions}` : undefined}
      action={!stuck && <Button size="lg" icon="stop" disabled={thinking} onClick={() => void leave('stop')}>Stop here</Button>}
    >
      <main id="main" tabIndex={-1} className="iv-main">
        <div className="iv-question" aria-live="polite">
          {thinking ? <h1 className="display-md iv-thinking">Yore is thinking…</h1>
            : stuck ? <h1 className="display-md">{lost ? 'This session has ended.' : clips[turn.n] ? 'Your answer hasn’t been sent yet.' : 'Yore has lost the connection.'}</h1>
            : (
              <>
                {turn.kind === 'followUp' && <p className="body-sm subtle">Yore would like to hear a little more.</p>}
                <h1 key={turn.n} className="display-md">{turn.text}</h1>
              </>
            )}
        </div>
        <div className="iv-stage">
          <VoiceRings rings={rings} at={turn.n} recording={recording} live={levels} />
          <button type="button" className="iv-record" data-recording={recording} aria-disabled={thinking || stuck || status === 'asking'} onClick={press}>
            <Icon name={recording ? 'check' : 'mic'} size={36} />
            <span>{recording ? 'I’ve finished' : 'Start talking'}</span>
          </button>
        </div>
        <div className="iv-foot">
          <p className="iv-status" role="status" data-trouble={trouble !== null || stuck}>
            {stuck ? (lost ? 'It was left open for too long. You can listen back to today’s answers on the next page.' : `${problem}${clips[turn.n] ? ' Your answer is safe, so keep this page open.' : ''}`)
              : trouble ? troubles[trouble]
              : thinking ? (clips[turn.n] ? 'Yore is listening to your answer. This takes a few seconds.' : 'The next question is on its way.')
              : status === 'asking' ? 'You may be asked if Yore can use the microphone. Please choose “Allow”.'
              : recording ? (left <= 15 ? 'There are a few seconds left.' : 'Yore is listening. Press the button again when you have finished.')
              : 'Press the blue button when you are ready to talk.'}
          </p>
          <p className="iv-clock mono" aria-hidden={!recording}>{recording ? clock(seconds) : ''}</p>
          <div className="iv-actions">
            {stuck
              ? <Button size="xl" variant="inverse" icon={lost ? undefined : 'retry'} onClick={() => (lost ? setPhase('ended') : retry.current())}>{lost ? 'Continue' : 'Try again'}</Button>
              : (
                <>
                  <Button size="xl" variant="ghost" disabled={thinking || recording} onClick={() => say(turn)}>Hear it again</Button>
                  <Button size="xl" disabled={thinking} onClick={() => void leave('skip')}>{recording ? 'Move on' : 'Skip this one'}</Button>
                </>
              )}
          </div>
        </div>
      </main>
    </InterviewShell>
  )
}

function Ending({ driver, answers, onRemove, onAgain }: { driver: Driver; answers: { clip: Clip; text: string }[]; onRemove: () => Promise<{ archived: boolean }>; onAgain: () => void }) {
  const [asking, setAsking] = useState<'delete' | 'again' | null>(null)
  const [removed, setRemoved] = useState<{ archived: boolean } | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  const withFamily = driver.kept === 'family'
  const remove = async () => {
    setAsking(null)
    setDeleting(true)
    setFailed(null)
    try {
      setRemoved(await onRemove())
      heading.current?.focus()
    } catch (error) {
      setFailed(`Your recordings haven’t been deleted. ${explain(error)}`)
    }
    setDeleting(false)
  }
  const total = answers.reduce((sum, a) => sum + a.clip.seconds, 0)

  const title = removed ? 'Your recordings are deleted.' : answers.length ? 'Thank you for telling that story.' : 'Nothing was recorded this time.'
  const text = removed
    ? (removed.archived ? 'Yore has deleted its recordings. A second copy had already been made, and we have to delete that one by hand.' : 'Nothing you said has been kept.')
    : answers.length
      ? `You talked for ${total < 60 ? `${Math.max(1, Math.round(total))} seconds` : `${Math.round(total / 60)} ${Math.round(total / 60) === 1 ? 'minute' : 'minutes'}`}. ${withFamily ? 'Your family can hear it now, so you can close this page.' : 'You can listen to it before you go.'}`
      : 'That is fine. You can begin again whenever it suits you.'

  return (
    <InterviewShell action={<ButtonLink href="/" variant="ghost" size="lg">Leave</ButtonLink>}>
      <main id="main" tabIndex={-1} className="iv-end">
        <div className="iv-end-head">
          <h1 ref={heading} tabIndex={-1} className="display-lg">{title}</h1>
          <p className="body-lg">{text}</p>
        </div>
        {failed && <div className="iv-alert body-sm" role="alert"><p>{failed}</p></div>}
        {answers.length > 0 && <ul className="iv-clips">{answers.map((a) => <ClipRow key={a.clip.url} {...a} />)}</ul>}
        <div className="iv-end-actions">
          {driver.isVisit || !answers.length
            ? <ButtonLink href="/app/book/harbour" variant="inverse" size="xl">Hear a finished chapter</ButtonLink>
            : null}
          <Button size="xl" onClick={() => (answers.length && !withFamily ? setAsking('again') : onAgain())}>{withFamily && answers.length ? 'Record another session' : 'Begin again'}</Button>
          {answers.length > 0 && <Button size="xl" variant="ghost" disabled={deleting} onClick={() => setAsking('delete')}>{deleting ? 'Yore is deleting them…' : 'Delete my recordings'}</Button>}
        </div>
        {answers.length > 0 && <p className="body-sm subtle">{withFamily ? 'If you would rather not keep these answers, press “Delete my recordings”. If you wait longer than ten minutes, a second copy will have been made, and we have to delete that one by hand.' : 'Your recordings are only on this page. They are deleted when you leave it or close it.'}</p>}
        <Dialog open={asking !== null} onClose={() => setAsking(null)} title={asking === 'again' ? 'Do you want to begin again?' : 'Do you want to delete your recordings?'} description={withFamily ? 'This deletes today’s recordings and everything Yore learned from them. You can’t undo it.' : 'This deletes every answer on this page. You can’t undo it.'}>
          <div className="dialog-actions">
            <Button size="lg" onClick={() => setAsking(null)}>Keep my recordings</Button>
            <Button size="lg" variant="danger" onClick={() => { if (asking !== 'again') return void remove(); setAsking(null); onAgain() }}>{asking === 'again' ? 'Delete them and begin again' : 'Delete my recordings'}</Button>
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
