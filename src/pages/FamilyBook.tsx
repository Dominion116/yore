import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { BookCover } from '../art/BookCover'
import { PeriodScene } from '../book/parts'
import { Corrections, type Saved } from '../book/Corrections'
import { Play } from '../book/Play'
import { lifePeriod, type LifePeriod } from '../content/periods'
import { ShareLink } from '../family/parts'
import { minutes, possessive, type Story } from '../family/store'
import { Link } from '../router'
import { Accordion, Button, ButtonLink, Tabs } from '../ui/kit'

type Answer = { id: string; asked: string; said: string | null; seconds: number | null }
type Found = { name: string; about: string; quote: string; said: { turn: string; session: number }[] }
type ChapterCard = { id: string; number: number; status: 'writing' | 'ready' | 'failed'; period: LifePeriod; title: string | null; teaser: string | null; sessions: number[]; seconds: number | null }
type Recorded = {
  chapters: ChapterCard[]
  spellings: Saved[]
  sessions: { number: number; period: LifePeriod; summary: string | null; on: number; answers: Answer[] }[]
  people: Found[]
  places: Found[]
}

/** The book of a storyteller in the signed-in family. */
export function FamilyBook({ story }: { story: Story }) {
  const [recorded, setRecorded] = useState<Recorded | null>(null)
  const [failed, setFailed] = useState(false)
  const load = useCallback(() => {
    setFailed(false)
    return api<Recorded>(`/stories/${story.code}`).then(setRecorded).catch(() => setFailed(true))
  }, [story.code])
  useEffect(() => void load(), [load])
  // Looks again while a chapter is being written.
  const writing = recorded?.chapters.some((c) => c.status === 'writing') ?? false
  useEffect(() => {
    if (!writing) return
    const timer = setInterval(() => { api<Recorded>(`/stories/${story.code}`).then(setRecorded).catch(() => {}) }, 6000)
    return () => clearInterval(timer)
  }, [writing, story.code])

  const count = recorded?.sessions.length ?? story.sessions
  const ready = recorded?.chapters.filter((c) => c.status === 'ready') ?? []
  const next = ready.length ? `Yore has written ${ready.length === 1 ? 'one chapter' : `${ready.length} chapters`} so far.` : writing ? 'Yore is writing a chapter now.' : `Yore writes a chapter once ${story.name} has talked about a part of life in two sessions.`
  return (
    <div className="book">
      <div className="book-head">
        <div className="book-cover"><BookCover {...story} /></div>
        <div className="book-about">
          <h1 className="display-lg">{count ? `This is ${possessive(story.name)} book.` : `${possessive(story.name)} book is still empty.`}</h1>
          <p className="body-lg">{count ? `${story.name} has recorded ${minutes(story.seconds)} in ${count} ${count === 1 ? 'session' : 'sessions'}. ${next}` : `${next} The first session is about ${lifePeriod(story.period).name.toLowerCase()}.`}</p>
          <ShareLink code={story.code} name={story.name} />
          <div className="setup-actions">
            {ready.length > 0 && <ButtonLink href={`/app/book/${ready[ready.length - 1].id}`} variant="inverse" size="xl" icon="book">Open the latest chapter</ButtonLink>}
            <ButtonLink href={`/app/session/${story.code}`} variant={ready.length ? 'secondary' : 'inverse'} size="xl">Open the {count ? 'next ' : ''}interview</ButtonLink>
            {!ready.length && <ButtonLink href="/app/book/harbour" size="xl">See an example chapter</ButtonLink>}
          </div>
        </div>
      </div>
      {failed && (
        <div className="iv-alert body-sm" role="alert">
          <p>The recordings didn’t load. They are safe, so check your connection and try again.</p>
          <Button size="lg" icon="retry" onClick={() => void load()}>Try again</Button>
        </div>
      )}
      {!recorded && !failed && story.sessions > 0 && <div role="status" aria-label="The recordings are loading."><span className="skeleton iv-waking" /></div>}
      {recorded && count > 0 && <Contents story={story} recorded={recorded} onChanged={load} />}
    </div>
  )
}

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

function Contents({ story, recorded, onChanged }: { story: Story; recorded: Recorded; onChanged: () => Promise<void> }) {
  const { chapters, sessions, people, places } = recorded
  const [view, setView] = useState(chapters.length ? 'chapters' : 'recordings')
  const [open, setOpen] = useState(String(sessions[sessions.length - 1].number))
  const [marked, setMarked] = useState<string>()
  // The name being corrected. A chapter page links here with ?correct, to open this straight away.
  const [correcting, setCorrecting] = useState<string | null>(() => (new URLSearchParams(location.search).has('correct') ? '' : null))

  const goTo = (turn: string, session: number) => {
    setView('recordings')
    setOpen(String(session))
    setMarked(turn)
    requestAnimationFrame(() => {
      const target = document.getElementById(`said-${turn}`)
      target?.scrollIntoView({ block: 'center' })
      target?.focus({ preventScroll: true })
    })
  }
  const list = (title: string, items: Found[]) => items.length > 0 && (
    <section>
      <h2 className="headline">{title}</h2>
      <ul className="mention-list">
        {items.map((p) => (
          <li key={p.name}>
            <div className="mention-words">
              <h3 className="title-sm">{p.name}</h3>
              <p className="body-sm subtle">{p.about}</p>
              <p>“{p.quote}”</p>
              <div className="found">
                <button type="button" className="btn btn-ghost btn-md" aria-label={`Correct the name ${p.name}`} onClick={() => setCorrecting(p.name)}>Correct the name</button>
                {p.said.map((s) => <button key={s.turn} type="button" className="btn btn-secondary btn-md" aria-label={`Open session ${s.session}, where ${story.name} talks about ${p.name}`} onClick={() => goTo(s.turn, s.session)}>Session {s.session}</button>)}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )

  return (
    <div className="book-body">
      <Tabs label={`Parts of ${possessive(story.name)} book`} items={[{ id: 'chapters', name: 'Chapters' }, { id: 'recordings', name: 'Recordings' }, { id: 'people', name: 'People and places' }]} value={view} onChange={setView} panel="book-panel" />
      <div id="book-panel" role="tabpanel" aria-labelledby={`book-panel-${view}`} tabIndex={-1}>
        {view === 'chapters' && (chapters.length
          ? <ul className="chapters">{chapters.map((c) => <li key={c.id}><Card chapter={c} name={story.name} /></li>)}</ul>
          : <p className="subtle">The first chapter will appear here once {story.name} has talked about one part of life in two sessions.</p>)}
        {view === 'recordings' && (
          <div className="recordings">
            <div className="correct-hint">
              <p className="subtle">Yore writes down what it hears, so a name may be spelled wrongly. The recording is always right.</p>
              <Button size="lg" onClick={() => setCorrecting('')}>Correct a name</Button>
            </div>
            <Accordion
              open={open}
              onOpen={(id) => setOpen(id === open ? '' : id)}
              items={sessions.map((s) => ({
                id: String(s.number),
                title: `Session ${s.number}: ${s.summary ?? `${lifePeriod(s.period).name}.`}`,
                body: (
                  <>
                    <p className="body-sm subtle">This was recorded on {day.format(s.on)}.</p>
                    <ol className="passages">
                      {s.answers.map((a) => (
                        <li key={a.id} id={`said-${a.id}`} tabIndex={-1} data-marked={a.id === marked}>
                          <div className="said">
                            <p className="said-asked">{a.asked}</p>
                            {a.said === null ? <p className="subtle">Yore hasn’t written this down yet. You can still listen to it.</p>
                              : a.said ? <p className="said-words">“{a.said}”</p>
                              : <p className="subtle">Yore couldn’t make out any words in this one.</p>}
                            <Play src={`/api/recordings/${a.id}`} seconds={a.seconds} label={`the answer to: ${a.asked}`} />
                          </div>
                        </li>
                      ))}
                    </ol>
                  </>
                ),
              }))}
            />
          </div>
        )}
        {view === 'people' && (
          people.length + places.length > 0
            ? <div className="mentioned">{list(`${story.name} has talked about these people.`, people)}{list('These places have come up.', places)}</div>
            : <p className="subtle">Yore adds people and places here a minute or two after each session.</p>
        )}
      </div>
      <Corrections code={story.code} name={story.name} start={correcting} answers={sessions.flatMap((s) => s.answers.map((a) => a.said ?? ''))} names={[...people, ...places].map((p) => p.name)} saved={recorded.spellings} onClose={() => setCorrecting(null)} onSaved={onChanged} />
    </div>
  )
}

export const inSessions = (sessions: number[]) => {
  const list = new Intl.ListFormat('en-GB').format(sessions.map(String))
  return `${sessions.length === 1 ? 'session' : 'sessions'} ${list}`
}

function Card({ chapter: c, name }: { chapter: ChapterCard; name: string }) {
  return (
    <Link href={`/app/book/${c.id}`} className="chapter-card">
      <PeriodScene period={c.period} />
      <span className="chapter-words">
        <span className="body-sm subtle">Chapter {c.number}</span>
        <span className="headline">{c.title ?? lifePeriod(c.period).name}</span>
        <span>{c.status === 'writing' ? 'Yore is writing this chapter. It usually takes a minute or two.' : c.status === 'failed' ? 'Yore couldn’t finish this chapter. Open it to try again.' : c.teaser || `${name} talks about ${lifePeriod(c.period).name.toLowerCase()}.`}</span>
        {c.status === 'ready' && <span className="body-sm subtle">Yore wrote this from {inSessions(c.sessions)}.</span>}
      </span>
    </Link>
  )
}
