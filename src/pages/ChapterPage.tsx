import { useState } from 'react'
import { ChapterAudio, Said, Scene } from '../book/parts'
import { book, chapterById, passage, sessionRange, whereSaid, type BookChapter } from '../content/book'
import { AppShell, CopyRow } from '../family/parts'
import type { Family } from '../family/store'
import { Link } from '../router'
import { Badge, Button, ButtonLink, Dialog } from '../ui/kit'

/**
 * /app/book/:id, a chapter that anyone with the link can read. In Phase 1, `?state=writing` and
 * `?state=no-audio` show the states that only a real server can cause.
 */
export function ChapterPage({ id, family }: { id: string; family: Family | null }) {
  const chapter = chapterById(id)
  const state = new URLSearchParams(location.search).get('state')
  const action = family ? <ButtonLink href="/app/family" variant="ghost" size="lg">Go to your family</ButtonLink> : <ButtonLink href="/app/new" variant="ghost" size="lg">Start a story</ButtonLink>
  if (!chapter) {
    return (
      <AppShell action={action}>
        <div className="signin">
          <div className="app-head">
            <h1 className="display-lg">This link doesn’t open a chapter.</h1>
            <p className="body-lg">It may be old, or part of it may be missing. Ask the person who sent it for a new one.</p>
          </div>
          <div><ButtonLink href="/app/story/tom" size="xl">Open the sample book</ButtonLink></div>
        </div>
      </AppShell>
    )
  }
  if (state === 'writing') {
    return (
      <AppShell action={action}>
        <article className="chapter">
          <div className="app-head" role="status">
            <h1 className="display-lg">Yore is writing this chapter.</h1>
            <p className="body-lg">It takes a few minutes to write the chapter and check it against the recordings. The page will open by itself.</p>
          </div>
          <div className="chapter-waiting" aria-hidden="true">{[96, 100, 88, 97, 54].map((w) => <span key={w} className="skeleton" style={{ width: `${w}%` }} />)}</div>
        </article>
      </AppShell>
    )
  }
  return <AppShell action={action}><Chapter key={id} chapter={chapter} audioFailed={state === 'no-audio'} /></AppShell>
}

function Chapter({ chapter, audioFailed }: { chapter: BookChapter; audioFailed: boolean }) {
  const [open, setOpen] = useState<number | null>(0)
  const [sharing, setSharing] = useState(false)
  const [silent, setSilent] = useState(audioFailed)
  const other = book.find((c) => c.id !== chapter.id)!
  const url = `${location.origin}/app/book/${chapter.id}`
  const send = () => {
    navigator.share({ title: chapter.title, text: `This is a chapter from Tom Whelan’s book, “${chapter.title}”.`, url })
      // Closing the share sheet is not an error, and the copy button is still there.
      .catch(() => {})
  }
  return (
    <article className="chapter">
      <header className="chapter-head">
        <div className="app-head">
          <p className="body-sm"><Link href="/app/story/tom" className="link link-tall">Tom Whelan’s book</Link></p>
          <h1 className="display-xl">{chapter.title}</h1>
          <p className="body-lg">This is chapter {chapter.number}. Tom told it, and Yore wrote it down from {sessionRange(chapter)}.</p>
          <div><Badge tone="neutral">Fictional demo storyteller</Badge></div>
        </div>
        <Button size="xl" icon="link" onClick={() => setSharing(true)}>Share this chapter</Button>
      </header>

      {silent ? (
        <div>
          <Scene chapter={chapter.id} />
          <div className="player" role="alert">
            <div className="player-words"><p className="title">The audio didn’t load.</p><p className="body-sm subtle">You can still read the chapter below.</p></div>
            <Button size="xl" icon="retry" onClick={() => setSilent(false)}>Try again</Button>
          </div>
        </div>
      ) : <ChapterAudio chapter={chapter} />}

      <div className="chapter-text">
        <p className="body-sm subtle chapter-hint">Every paragraph comes from something Tom said. Open its source to read his exact words.</p>
        {chapter.paragraphs.map((p, i) => {
          const isOpen = open === i
          const from = p.from.map(passage)
          return (
            <div key={i} className="paragraph" data-open={isOpen}>
              <p className="paragraph-words"><span>{p.text}</span></p>
              <div className="source">
                <button type="button" className="source-toggle mono" aria-expanded={isOpen} aria-controls={`source-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                  <span className="sr-only">Source of paragraph {i + 1}: </span>{from.map(whereSaid).join(' and ')}
                </button>
                <div id={`source-${i}`} hidden={!isOpen}>
                  {isOpen && from.map((s) => (
                    <div key={s.id} className="source-said">
                      <Said passage={s} />
                      <Link href={`/app/story/tom?view=recordings#said-${s.id}`} className="link body-sm">Open session {s.session}</Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <nav className="chapter-next" aria-label="Chapters">
        <Link href={`/app/book/${other.id}`} className="chapter-card">
          <Scene chapter={other.id} />
          <span className="chapter-words">
            <span className="body-sm subtle">{other.number > chapter.number ? 'Read the next chapter' : 'Read the chapter before this'}</span>
            <span className="headline">{other.title}</span>
            <span>{other.teaser}</span>
          </span>
        </Link>
      </nav>

      <Dialog open={sharing} onClose={() => setSharing(false)} title="Share this chapter" description="Anyone with this link can read and hear the chapter. They can’t open the rest of a family’s stories.">
        <CopyRow label="Chapter link" value={url} copyLabel="Copy the link" />
        <div className="dialog-actions">
          {typeof navigator.share === 'function' && <Button size="lg" icon="link" onClick={send}>Send the link</Button>}
          <Button size="lg" onClick={() => setSharing(false)}>Close</Button>
        </div>
      </Dialog>
    </article>
  )
}
