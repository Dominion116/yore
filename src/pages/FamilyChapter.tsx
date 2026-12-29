import { useCallback, useEffect, useRef, useState } from 'react'
import { api, codeOf, explain } from '../api'
import { PeriodScene } from '../book/parts'
import { clock, Play } from '../book/Play'
import type { LifePeriod } from '../content/periods'
import { CopyRow } from '../family/parts'
import { possessive } from '../family/store'
import { Link } from '../router'
import { Button, ButtonLink, Dialog } from '../ui/kit'
import { Waking } from '../ui/Waking'
import { inSessions } from './FamilyBook'

type Source = { session: number; asked: string; quote: string; clip: number | null; seconds: number | null }
type Line = { who: 'narrator' | 'storyteller'; text: string; at: number }
type Chapter = {
  id: string; number: number; name: string; period: LifePeriod; title: string | null; sessions: number[]; seconds: number | null
  status: 'writing' | 'ready' | 'failed'; sound: 'making' | 'ready' | 'failed' | 'none'
  /** This chapter stays while Yore writes a new version of it. */
  rewriting: 'now' | 'failed' | null
  paragraphs: { text: string; from: Source[] }[]; lines: Line[]
  /** The code of the story, which only the family receives. */
  story: string | null
}

/** A chapter that Yore wrote for a family. Anyone with the link can read it. */
export function FamilyChapter({ id }: { id: string }) {
  const [chapter, setChapter] = useState<Chapter | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const load = useCallback(() => api<Chapter>(`/chapters/${id}`).then((c) => { setChapter(c); setProblem(null) }, (e) => setProblem(codeOf(e))), [id])
  useEffect(() => void load(), [load])
  const waiting = chapter !== null && (chapter.status === 'writing' || chapter.rewriting === 'now' || (chapter.status === 'ready' && chapter.sound === 'making'))
  useEffect(() => {
    if (!waiting) return
    const timer = setInterval(() => void load(), 5000)
    return () => clearInterval(timer)
  }, [waiting, load])
  useEffect(() => { if (chapter?.title) document.title = `Yore: ${chapter.title}` }, [chapter?.title])

  if (problem === 'unknown-chapter') {
    return (
      <div className="signin">
        <div className="app-head">
          <h1 className="display-lg">This link doesn’t open a chapter.</h1>
          <p className="body-lg">The chapter may have been deleted, or part of the link may be missing. Ask the person who sent it for a new one.</p>
        </div>
        <div><ButtonLink href="/app/book/harbour" size="xl">See an example chapter</ButtonLink></div>
      </div>
    )
  }
  if (!chapter) return <Waking key={problem ? 'failed' : 'waking'} failed={problem !== null} onRetry={() => { setProblem(null); void load() }} />
  if (chapter.status === 'ready') return <Finished chapter={chapter} onRetried={load} />
  return (
    <article className="chapter">
      {chapter.status === 'writing' ? (
        <>
          <div className="app-head" role="status">
            <h1 className="display-lg">Yore is writing this chapter.</h1>
            <p className="body-lg">It usually takes a minute or two to write the chapter and check it against the recordings. The page will open by itself.</p>
          </div>
          <div className="chapter-waiting" aria-hidden="true">{[96, 100, 88, 97, 54].map((w) => <span key={w} className="skeleton" style={{ width: `${w}%` }} />)}</div>
        </>
      ) : (
        <div className="signin">
          <div className="app-head">
            <h1 className="display-lg">Yore couldn’t finish this chapter.</h1>
            <p className="body-lg">The recordings are safe, and you can still play them.</p>
          </div>
          <Retry chapter={chapter} onRetried={load} />
        </div>
      )}
      {chapter.story && <div><ButtonLink href={`/app/story/${chapter.story}`} size="xl">Go to {possessive(chapter.name)} book</ButtonLink></div>}
    </article>
  )
}

/** Only the family can ask Yore to try again. */
function Retry({ chapter, onRetried }: { chapter: Chapter; onRetried: () => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const retry = async () => {
    setBusy(true)
    setProblem('')
    await api(`/chapters/${chapter.id}/retry`, 'POST').then(onRetried, (e) => setProblem(explain(e)))
    setBusy(false)
  }
  if (!chapter.story) return null
  return <div><Button size="xl" icon="retry" disabled={busy} onClick={() => void retry()}>Try again</Button>{problem && <p className="caption field-error" role="alert">{problem}</p>}</div>
}

function Finished({ chapter, onRetried }: { chapter: Chapter; onRetried: () => Promise<void> }) {
  const [open, setOpen] = useState<number | null>(0)
  const [sharing, setSharing] = useState(false)
  const [rewriting, setRewriting] = useState(false)
  const [problem, setProblem] = useState('')
  const rewrite = async () => {
    setProblem('')
    await api(`/chapters/${chapter.id}/rewrite`, 'POST').then(async () => { await onRetried(); setRewriting(false) }, (e) => setProblem(codeOf(e) === 'too-many' ? 'You can do this a few times an hour. Please try again later.' : explain(e)))
  }
  const { name, title, paragraphs } = chapter
  const url = `${location.origin}/app/book/${chapter.id}`
  const send = () => {
    navigator.share({ title: title!, text: `This is a chapter from ${possessive(name)} book, “${title}”.`, url })
      // Closing the share sheet is not an error, and the copy button is still there.
      .catch(() => {})
  }
  return (
    <article className="chapter">
      <header className="chapter-head">
        <div className="app-head">
          {chapter.story && <p className="body-sm"><Link href={`/app/story/${chapter.story}`} className="link link-tall">{possessive(name)} book</Link></p>}
          <h1 className="display-xl">{title}</h1>
          <p className="body-lg">This is chapter {chapter.number}. {name} told it, and Yore wrote it down from {inSessions(chapter.sessions)}.</p>
        </div>
        {chapter.story && <Button size="xl" icon="link" onClick={() => setSharing(true)}>Share this chapter</Button>}
      </header>

      {chapter.sound === 'ready' ? <Audiobook chapter={chapter} /> : (
        <div>
          <PeriodScene period={chapter.period} />
          {chapter.sound !== 'none' && (
            <div className="player" role="status">
              <div className="player-words">
                <p className="title">{chapter.sound === 'making' ? 'Yore is putting the audiobook together.' : 'Yore couldn’t make the audiobook.'}</p>
                <p className="body-sm subtle">{chapter.sound === 'making' ? 'It will appear here in a minute or two. You can read the chapter now.' : 'You can still read the chapter below.'}</p>
              </div>
              {chapter.sound === 'failed' && <Retry chapter={chapter} onRetried={onRetried} />}
            </div>
          )}
        </div>
      )}

      <div className="chapter-text">
        <p className="body-sm subtle chapter-hint">Every paragraph starts with something {name} said. Open its source to read the exact words{chapter.sound === 'ready' ? ' and hear them' : ''}.</p>
        {paragraphs.map((p, i) => {
          const isOpen = open === i
          return (
            <div key={i} className="paragraph" data-open={isOpen}>
              <p className="paragraph-words"><span>{p.text}</span></p>
              <div className="source">
                <button type="button" className="source-toggle mono" aria-expanded={isOpen} aria-controls={`source-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                  <span className="sr-only">Source of paragraph {i + 1}: </span>{sourceName(p.from)}
                </button>
                <div id={`source-${i}`} hidden={!isOpen}>
                  {isOpen && p.from.map((s, k) => (
                    <div key={k} className="source-said">
                      <div className="said">
                        <p className="said-asked">{s.asked}</p>
                        <p className="said-words">“{s.quote}”</p>
                        {s.clip !== null && <Play src={`/api/chapters/${chapter.id}/clip-${s.clip}.mp3`} seconds={s.seconds} label={`this clip from session ${s.session}`} />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <p className="body-sm subtle chapter-hint">AI wrote this chapter from {possessive(name)} recordings, so check anything important against {possessive(name)} own words.</p>

      {chapter.story && (
        <section className="chapter-fix" aria-labelledby="fix-title">
          <h2 id="fix-title" className="headline">Is something wrong?</h2>
          <p className="subtle">If Yore misheard a name, you can correct it everywhere at once. If the chapter still doesn’t read well, Yore can write it again.</p>
          <div className="setup-actions">
            <ButtonLink href={`/app/story/${chapter.story}?correct`} size="xl">Correct a name</ButtonLink>
            <Button size="xl" variant="ghost" disabled={chapter.sound === 'making' || chapter.rewriting === 'now'} onClick={() => setRewriting(true)}>Write this chapter again</Button>
          </div>
          {chapter.rewriting && <p role="status">{chapter.rewriting === 'now' ? 'Yore is writing a new version. This one will stay here until it is ready.' : 'Yore couldn’t write a new version, so this one hasn’t changed. You can try again.'}</p>}
        </section>
      )}

      <Dialog open={rewriting} onClose={() => setRewriting(false)} title="Do you want Yore to write this chapter again?" description="This version stays here until the new one is ready. The new one may use different words and clips. The recordings and the chapter’s link stay the same.">
        {problem && <p className="body-sm field-error" role="alert">{problem}</p>}
        <div className="dialog-actions">
          <Button size="lg" onClick={() => setRewriting(false)}>Keep this version</Button>
          <Button size="lg" variant="inverse" onClick={() => void rewrite()}>Write it again</Button>
        </div>
      </Dialog>
      <Dialog open={sharing} onClose={() => setSharing(false)} title="Share this chapter" description={`Anyone with this link can read and hear the chapter, including the quotes behind it. They can’t open the rest of ${possessive(name)} story.`}>
        <CopyRow label="Chapter link" value={url} copyLabel="Copy the link" />
        <div className="dialog-actions">
          {typeof navigator.share === 'function' && <Button size="lg" icon="link" onClick={send}>Send the link</Button>}
          <Button size="lg" onClick={() => setSharing(false)}>Close</Button>
        </div>
      </Dialog>
    </article>
  )
}

const sourceName = (from: Source[]) => {
  const text = inSessions([...new Set(from.map((s) => s.session))])
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function Audiobook({ chapter }: { chapter: Chapter }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [time, setTime] = useState(0)
  const { lines, name } = chapter
  // A small margin, because a player may land just before the moment it was sent to.
  const index = Math.max(0, lines.findLastIndex((l) => l.at <= time + 0.05))
  const line = lines[index]
  const play = (from?: number) => {
    const el = audio.current!
    document.querySelectorAll('audio').forEach((other) => other !== el && other.pause())
    setFailed(false)
    if (from !== undefined) {
      el.currentTime = from
      setTime(from)
    }
    setLoading(el.readyState < HTMLMediaElement.HAVE_FUTURE_DATA)
    void el.play().catch((error: DOMException) => { if (error.name !== 'AbortError') setFailed(true) })
  }
  return (
    <section aria-label="The audiobook chapter">
      <PeriodScene period={chapter.period} speaking={playing && !loading} />
      <div className="player">
        <Button variant="inverse" size="xl" icon={playing ? 'pause' : 'play'} onClick={() => (playing ? audio.current!.pause() : play())}>{!playing ? 'Listen' : loading ? 'Loading' : 'Pause'}</Button>
        <div className="player-words">
          <p className="caption subtle">{line.who === 'storyteller' ? `This is ${possessive(name)} own voice.` : 'The narrator says'}</p>
          <p className="title">{line.text}</p>
        </div>
        <div className="sample-lines" role="group" aria-label="Lines in this chapter">
          {lines.map((l, i) => <button key={i} type="button" data-who={l.who} data-past={i <= index} aria-current={i === index || undefined} aria-label={`Play from line ${i + 1}`} onClick={() => play(l.at)}><i /></button>)}
        </div>
      </div>
      {failed ? <p className="caption field-error" role="alert">The audiobook didn’t play. Please try again.</p>
        : <p className="caption subtle">This lasts {clock(chapter.seconds ?? 0)}. A computer voice reads the narrator’s lines, and every other word is {possessive(name)} own recording.</p>}
      <audio ref={audio} src={`/api/chapters/${chapter.id}/chapter.mp3`} preload="metadata" onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onWaiting={() => setLoading(true)} onPlaying={() => setLoading(false)} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); setTime(0) }} />
    </section>
  )
}
