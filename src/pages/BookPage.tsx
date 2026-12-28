import { useState } from 'react'
import { BookCover } from '../art/BookCover'
import { Face } from '../art/Face'
import { Said, Scene } from '../book/parts'
import { book, mentions, passage, passages, places, sessionMinutes, sessionRange } from '../content/book'
import { lifePeriod } from '../content/periods'
import { people, sessions, totalMinutes } from '../content/sample'
import { AppShell, ShareLink } from '../family/parts'
import { possessive, sampleFamily, type Family, type Story } from '../family/store'
import { Link } from '../router'
import { Accordion, Badge, ButtonLink, Tabs } from '../ui/kit'

const views = [
  { id: 'chapters', name: 'Chapters' },
  { id: 'recordings', name: 'Recordings' },
  { id: 'people', name: 'People and places' },
]

const inWords = (n: number) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] ?? String(n)

/** /app/story/:code, the storyteller's book. The sample book opens for everyone. */
export function BookPage({ code, family }: { code: string; family: Family | null }) {
  const action = family ? <ButtonLink href="/app/family" variant="ghost" size="lg">Go to your family</ButtonLink> : <ButtonLink href="/app/new" variant="ghost" size="lg">Start a story</ButtonLink>
  if (code === 'tom') return <AppShell action={action}><SampleBook /></AppShell>
  const story = family?.stories.find((s) => s.code === code)
  if (story) return <AppShell action={action}><NewBook story={story} /></AppShell>
  return (
    <AppShell action={action}>
      <div className="signin">
        <div className="app-head">
          <h1 className="display-lg">{family ? 'This book isn’t in your family.' : 'Sign in to open this book.'}</h1>
          <p className="body-lg">{family ? 'It may have been deleted, or it may belong to another family.' : 'Only the storyteller’s family can read it. You will need the three words of the family passcode.'}</p>
        </div>
        <div><ButtonLink href={family ? '/app/family' : '/app'} variant="inverse" size="xl">{family ? 'Go to your family' : 'Sign in'}</ButtonLink></div>
      </div>
    </AppShell>
  )
}

function NewBook({ story }: { story: Story }) {
  return (
    <div className="book-head">
      <div className="book-cover"><BookCover {...story} /></div>
      <div className="book-about">
        <h1 className="display-lg">{possessive(story.name)} book is still empty.</h1>
        <p className="body-lg">Yore writes a chapter once {story.name} has talked about a part of life in two sessions. The first session is about {lifePeriod(story.period).name.toLowerCase()}.</p>
        <ShareLink code={story.code} name={story.name} />
        <div className="setup-actions">
          <ButtonLink href={`/app/session/${story.code}`} variant="inverse" size="xl">Open the interview</ButtonLink>
          <ButtonLink href="/app/story/tom" size="xl">See a finished book</ButtonLink>
        </div>
      </div>
    </div>
  )
}

function SampleBook() {
  const [view, setView] = useState(() => {
    const wanted = new URLSearchParams(location.search).get('view')
    return views.some((v) => v.id === wanted) ? wanted! : 'chapters'
  })
  // A link such as #said-2b opens that session and marks the passage.
  const [marked, setMarked] = useState(() => (view === 'recordings' ? passage(location.hash.slice('#said-'.length))?.id : undefined))
  const [open, setOpen] = useState(() => String(marked ? passage(marked).session : 1))

  // The address follows the view, so Back and a refresh return to the same place.
  const show = (next: string, hash = '') => {
    setView(next)
    history.replaceState(null, '', `${location.pathname}${next === 'chapters' ? '' : `?view=${next}`}${hash}`)
  }
  const goTo = (id: string) => {
    show('recordings', `#said-${id}`)
    setMarked(id)
    setOpen(String(passage(id).session))
    requestAnimationFrame(() => {
      const target = document.getElementById(`said-${id}`)
      target?.scrollIntoView({ block: 'center' })
      target?.focus({ preventScroll: true })
    })
  }
  const found = (kind: 'people' | 'places', id: string, name: string) => (
    <div className="found">
      {mentions(kind, id).map((p) => <button key={p.id} type="button" className="btn btn-secondary btn-md" aria-label={`Open session ${p.session}, where Tom talks about ${name}`} onClick={() => goTo(p.id)}>Session {p.session}</button>)}
    </div>
  )

  return (
    <div className="book">
      <div className="book-head">
        <div className="book-cover"><BookCover {...sampleFamily.stories[0]} /></div>
        <div className="book-about">
          <div><Badge tone="neutral">Fictional demo storyteller</Badge></div>
          <h1 className="display-lg">This is Tom Whelan’s book.</h1>
          <p className="body-lg">Tom grew up in Cobh and worked nights at a Liverpool telephone exchange. His daughter, Aoife, asked him to tell his story.</p>
          <dl className="book-facts">
            <div><dt className="body-sm subtle">Recorded</dt><dd className="title-lg numeric">{totalMinutes} minutes</dd></div>
            <div><dt className="body-sm subtle">Sessions</dt><dd className="title-lg numeric">{sessions.length}</dd></div>
            <div><dt className="body-sm subtle">Chapters</dt><dd className="title-lg numeric">{book.length}</dd></div>
          </dl>
          <div className="setup-actions">
            <ButtonLink href={`/app/book/${book[0].id}`} variant="inverse" size="xl" icon="book">Open chapter 1</ButtonLink>
            <ButtonLink href="/app/session/tom" size="xl">Open the next interview</ButtonLink>
          </div>
        </div>
      </div>

      <div className="book-body">
        <Tabs label="Parts of Tom’s book" items={views} value={view} onChange={(id) => show(id)} panel="book-panel" />
        <div id="book-panel" role="tabpanel" aria-labelledby={`book-panel-${view}`} tabIndex={-1}>
          {view === 'chapters' && (
            <ul className="chapters">
              {book.map((c) => (
                <li key={c.id}>
                  <Link href={`/app/book/${c.id}`} className="chapter-card">
                    <Scene chapter={c.id} />
                    <span className="chapter-words">
                      <span className="body-sm subtle">Chapter {c.number}</span>
                      <span className="headline">{c.title}</span>
                      <span>{c.teaser}</span>
                      <span className="body-sm subtle">Yore wrote this from {sessionRange(c)}.</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {view === 'recordings' && (
            <div className="recordings">
              <p className="subtle">These are the passages Yore kept from each session. The full recordings will be in the family’s Box folder.</p>
              <Accordion
                open={open}
                onOpen={(id) => setOpen(id === open ? '' : id)}
                items={sessions.map((s, i) => ({
                  id: String(i + 1),
                  title: `Session ${i + 1}: ${s.detail}`,
                  body: (
                    <>
                      <p className="body-sm subtle">This session lasted {sessionMinutes(i + 1)} minutes.</p>
                      <ol className="passages">
                        {passages.filter((p) => p.session === i + 1).map((p) => <li key={p.id} id={`said-${p.id}`} tabIndex={-1} data-marked={p.id === marked}><Said passage={p} /></li>)}
                      </ol>
                    </>
                  ),
                }))}
              />
            </div>
          )}
          {view === 'people' && (
            <div className="mentioned">
              <section aria-labelledby="people-title">
                <h2 id="people-title" className="headline">Tom has talked about {inWords(people.length)} people.</h2>
                <ul className="mention-list">
                  {people.map((p) => (
                    <li key={p.id}>
                      <Face face={p.face} size={56} />
                      <div className="mention-words">
                        <h3 className="title-sm">{p.name}</h3>
                        <p className="body-sm subtle">{p.role}</p>
                        <p>“{p.quote}”</p>
                        {found('people', p.id, p.name)}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="places-title">
                <h2 id="places-title" className="headline">He has described {inWords(places.length)} places.</h2>
                <ul className="mention-list">
                  {places.map((p) => (
                    <li key={p.id}>
                      <div className="mention-words">
                        <h3 className="title-sm">{p.name}</h3>
                        <p>{p.about}</p>
                        {found('places', p.id, p.name)}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
