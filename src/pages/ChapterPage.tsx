import { useState } from 'react'
import { ChapterAudio, Said } from '../book/parts'
import { chapterById, passage, sessionRange, whereSaid, type BookChapter } from '../content/book'
import { AppShell, CopyRow } from '../family/parts'
import type { Family } from '../family/store'
import { FamilyChapter } from './FamilyChapter'
import { Button, ButtonLink, Dialog } from '../ui/kit'

/**
 * /app/book/:id, a chapter that anyone with the link can read. The example chapter is part of the site,
 * and any other address is looked up on the server.
 */
export function ChapterPage({ id, family }: { id: string; family: Family | null }) {
  const chapter = chapterById(id)
  const action = family ? <ButtonLink href="/app/family" variant="ghost" size="lg">Go to your family</ButtonLink> : <ButtonLink href="/app/new" variant="ghost" size="lg">Start a story</ButtonLink>
  if (!chapter) return <AppShell action={action}><FamilyChapter key={id} id={id} /></AppShell>
  return <AppShell action={action}><Chapter key={id} chapter={chapter} /></AppShell>
}

function Chapter({ chapter }: { chapter: BookChapter }) {
  const [open, setOpen] = useState<number | null>(0)
  const [sharing, setSharing] = useState(false)
  const url = `${location.origin}/app/book/${chapter.id}`
  const send = () => {
    navigator.share({ title: chapter.title, text: `This is an example chapter from Yore, “${chapter.title}”.`, url })
      // Closing the share sheet is not an error, and the copy button is still there.
      .catch(() => {})
  }
  return (
    <article className="chapter">
      <header className="chapter-head">
        <div className="app-head">
          <p className="title-sm">This is an example chapter.</p>
          <h1 className="display-xl">{chapter.title}</h1>
          <p className="body-lg">Tom Whelan is made up, and computer voices read this chapter. A real chapter plays the storyteller’s own voice, with a narrator in between.</p>
        </div>
        <Button size="xl" icon="link" onClick={() => setSharing(true)}>Share this chapter</Button>
      </header>

      <ChapterAudio chapter={chapter} />

      <div className="chapter-text">
        <p className="body-sm subtle chapter-hint">Yore wrote this from {sessionRange(chapter)}. Every paragraph starts with something Tom said, so open its source to read and hear his exact words.</p>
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
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <section className="chapter-end" aria-labelledby="end-title">
        <h2 id="end-title" className="headline">Whose stories would you like to keep?</h2>
        <div><ButtonLink href="/app/new" variant="inverse" size="xl">Start a story</ButtonLink></div>
      </section>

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
