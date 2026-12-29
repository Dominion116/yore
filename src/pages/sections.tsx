import { useEffect, useRef, useState } from 'react'
import { Face } from '../art/Face'
import { Harbour, Tom } from '../art/Harbour'
import { useNarration } from '../art/useNarration'
import { chapters, people, tomFace, topics, totalAfter, totalMinutes } from '../content/sample'
import { traced } from '../content/book'
import { Link } from '../router'
import { Icon } from '../ui/Icon'
import { Accordion, Waveform } from '../ui/kit'

const steps = [
  { day: 'Day 1', minutes: totalAfter(1), what: 'first session', text: 'Yore asks about one part of life, then listens.' },
  { day: 'Day 8', minutes: totalAfter(2), what: 'second session', text: 'Yore opens with a detail from last time.' },
  { day: 'Day 15', minutes: totalAfter(3), what: 'first chapter', text: 'Yore writes the chapter and cuts the audio.' },
  { day: 'Day 50', minutes: totalMinutes, what: 'eighth session', text: 'The family has two chapters to hear.' },
]

export function Steps() {
  const ref = useRef<HTMLOListElement>(null)
  const [waiting, setWaiting] = useState(false)
  // The steps are drawn at full height by default. They only wait if they start below the fold.
  useEffect(() => {
    const el = ref.current!
    if (el.getBoundingClientRect().top < innerHeight || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setWaiting(true)
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setWaiting(false)
      seen.disconnect()
    }, { threshold: 0.3 })
    seen.observe(el)
    return () => seen.disconnect()
  }, [])
  return (
    <section id="how" aria-labelledby="how-title">
      <div className="container how-head">
        <div>
          <h2 id="how-title" className="display-md">A book grows from<br /> ten minutes a week.</h2>
          <p>The storyteller only has to talk. Yore asks the questions, keeps track of the answers and writes the chapters.</p>
        </div>
        <div className="how-total">
          <p className="title">Tom has talked for</p>
          <p className="how-number numeric">{totalMinutes}<span>min</span></p>
        </div>
      </div>
      <ol className="steps" ref={ref} data-waiting={waiting}>
        {steps.map((s, i) => (
          <li key={s.day} style={{ ['--level' as string]: s.minutes / totalMinutes, ['--i' as string]: i }}>
            <span className="step-day body-sm">{s.day}</span>
            <div className="step-block">
              <h3><b>{s.minutes} min</b> ({s.what})</h3>
              <p className="body-sm">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

type Stage = 'answered' | 'thinking' | 'asked'

export function Conversation() {
  const [open, setOpen] = useState(topics[0].id)
  const [stage, setStage] = useState<Stage>('answered')
  const at = topics.findIndex((t) => t.id === open)
  const topic = topics[at]

  useEffect(() => {
    if (stage !== 'thinking') return
    const timer = setTimeout(() => setStage('asked'), 1100)
    return () => clearTimeout(timer)
  }, [stage])

  const choose = (id: string) => { setOpen(id); setStage('answered') }

  return (
    <section id="conversation" className="section container" aria-labelledby="conversation-title">
      <div className="split-head">
        <h2 id="conversation-title" className="display-md">What would you ask,<br /> if you had the time?</h2>
        <p className="subtle">Yore listens for the small details, then asks about them. Pick a part of Tom’s life and see where it goes.</p>
      </div>
      <div className="talk">
        <div className="talk-stage">
          <div className="talk-back" aria-hidden="true">
            <span className="logo">Yore</span>
            <p className="caption subtle">People in this story</p>
            {people.slice(0, 4).map((p) => <span key={p.id} className="talk-person caption"><Face face={p.face} size={22} />{p.name}</span>)}
          </div>
          <div className="talk-window">
            <div className="talk-title">
              <Face face={tomFace} size={36} />
              <div><h3 className="title-sm">Tom Whelan</h3><p className="caption subtle">{topic.name}</p></div>
            </div>
            <div className="talk-log" aria-live="polite">
              <div className="talk-msg" key={`${topic.id}-q`}>
                <p className="caption subtle">Yore asks</p>
                <p className="talk-question">{topic.question}</p>
              </div>
              <div className="talk-msg talk-tom" key={`${topic.id}-a`}>
                <p className="caption subtle">Tom answers</p>
                <Waveform seed={at + 2} active={stage === 'thinking'} />
                <p className="body-sm">{topic.answer[0]}<mark data-on={stage !== 'answered'}>{topic.answer[1]}</mark>{topic.answer[2]}</p>
              </div>
              {stage === 'thinking' && <p className="talk-msg body-sm subtle">Yore is thinking about what Tom said…</p>}
              {stage === 'asked' && (
                <div className="talk-msg">
                  <p className="caption subtle">Yore follows up</p>
                  <p className="talk-question">{topic.followUp}</p>
                </div>
              )}
            </div>
            <div className="talk-bar">
              {stage === 'asked'
                ? <button type="button" className="btn btn-secondary btn-lg" onClick={() => choose(topics[(at + 1) % topics.length].id)}>Ask about {topics[(at + 1) % topics.length].name.toLowerCase()}</button>
                : <button type="button" className="btn btn-primary btn-lg" disabled={stage === 'thinking'} onClick={() => setStage('thinking')}><Icon name="spark" />See the follow-up</button>}
            </div>
          </div>
        </div>
        <div className="talk-list">
          <div className="talk-progress" aria-hidden="true"><i style={{ translate: `${at * 100}% 0` }} /></div>
          <Accordion open={open} onOpen={choose} items={topics.map((t) => ({ id: t.id, title: t.name, body: t.about }))} />
        </div>
      </div>
    </section>
  )
}

export function Sample() {
  const [chapterId, setChapterId] = useState(chapters[0].id)
  const chapter = chapters.find((c) => c.id === chapterId)!
  const { index, playing, playFrom, pause } = useNarration(chapter.lines)
  const line = chapter.lines[index]
  const stage = useRef<HTMLDivElement>(null)

  return (
    <section id="sample" className="sample-section" aria-labelledby="sample-title">
      <h2 id="sample-title" className="sr-only">You can hear a sample chapter.</h2>
      <div
        ref={stage}
        className="sample"
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          e.currentTarget.style.setProperty('--drift', String((e.clientX - box.left) / box.width - 0.5))
        }}
      >
        <Harbour />
        <div className="sample-list">
          {chapters.map((c) => (
            <button key={c.id} type="button" className="sample-card" aria-pressed={c.id === chapterId} onClick={() => setChapterId(c.id)}>
              <span className="sample-thumb" data-chapter={c.number}><Waveform seed={c.number} bars={12} active={playing && c.id === chapterId} /></span>
              <span><span className="mono subtle">Chapter {c.number}</span><span className="title-sm">{c.title}</span><span className="caption subtle">{c.teaser}</span></span>
            </button>
          ))}
        </div>
        <Tom speaking={playing && line.who === 'tom'} />
        <div className="sample-foot">
          <div className="sample-words">
            <p className="caption">{line.who === 'tom' ? 'Tom says' : 'The narrator says'}</p>
            <p className="headline" aria-live="off">{line.text}</p>
          </div>
          <div className="sample-lines" role="group" aria-label="Lines in this chapter">
            {chapter.lines.map((l, i) => <button key={i} type="button" data-who={l.who} data-past={i <= index} aria-current={i === index || undefined} aria-label={`Play from line ${i + 1}`} onClick={() => playFrom(i)}><i /></button>)}
          </div>
          <div className="sample-name">
            <div><p className="title">Tom Whelan</p><p className="body-sm sample-note">He is a fictional demo storyteller. Computer voices read this preview aloud. <Link href={`/app/book/${chapter.id}`} className="link link-tall">Read this chapter.</Link></p></div>
            <button type="button" className="sample-play mono" onClick={() => (playing ? pause() : playFrom(index))}>
              <Icon name={playing ? 'pause' : 'play'} />{playing ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Traced() {
  const [on, setOn] = useState(traced[0].id)
  return (
    <section className="section container" aria-labelledby="traced-title">
      <div className="split-head">
        <h2 id="traced-title" className="display-md">Nothing in the book<br /> is made up.</h2>
        <p className="subtle">Every sentence leads back to something the storyteller said. Choose a sentence to see where it came from.</p>
      </div>
      <div className="trace">
        <div className="trace-page">
          <p className="caption subtle">Chapter 1</p>
          <h3 className="headline">The harbour years</h3>
          <div className="trace-text">
            {traced.map((t) => <button key={t.id} type="button" aria-pressed={on === t.id} onClick={() => setOn(t.id)} onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(t.id)}><span>{t.written}</span></button>)}
          </div>
        </div>
        <ul className="trace-said">
          {traced.map((t, i) => (
            <li key={t.id} data-on={on === t.id}>
              <div className="trace-meta"><span className="mono">{t.source}</span><Waveform seed={i + 5} bars={18} /></div>
              <p className="body-sm">“{t.said}”</p>
              {on === t.id && <span className="sr-only">This is the source of the chosen sentence.</span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const folders = [
  { id: 'recordings', files: ['Session 1, answer 1', 'Session 1, answer 2', 'Session 2, answer 1'] },
  { id: 'transcripts', files: ['Session 1', 'Session 2', 'Session 3'] },
  { id: 'chapters', files: ['The harbour years', 'The night shift'] },
]

export function Keeps() {
  const [folder, setFolder] = useState(folders[0])
  const [person, setPerson] = useState(people[0].id)
  return (
    <section className="keeps-section" aria-labelledby="keeps-title">
      <h2 id="keeps-title" className="display-md">The family keeps<br /> all of it.</h2>
      <div className="keeps">
        <div className="keep">
          <h3 className="title-sm">Every storyteller has a folder in Box.</h3>
          <div className="keep-visual">
            <div className="keep-folders" role="group" aria-label="Folders in Tom’s archive">
              {folders.map((f) => <button key={f.id} type="button" className="caption" aria-pressed={f.id === folder.id} onClick={() => setFolder(f)}><Icon name="folder" size={18} />{f.id}</button>)}
            </div>
            <ul className="keep-files caption">{folder.files.map((f) => <li key={f}><Icon name="file" size={14} />{f}</li>)}</ul>
          </div>
        </div>
        <div className="keep keep-blue">
          <h3 className="title-sm">Two sessions are enough for a first chapter.</h3>
          <div className="keep-two" aria-hidden="true">2<Icon name="double" size={56} /></div>
        </div>
        <div className="keep">
          <h3 className="title-sm">Yore remembers the people Tom talks about.</h3>
          <ul className="keep-visual keep-people">
            {people.slice(0, 4).map((p) => (
              <li key={p.id}>
                <button type="button" aria-pressed={p.id === person} onClick={() => setPerson(p.id)}>
                  <Face face={p.face} size={36} />
                  <span><span className="caption subtle">{p.name}</span><span className="body-sm strong">{p.id === person ? `“${p.quote}”` : `${p.role}.`}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

const promises = [
  ['The voice is always real.', 'Yore never clones a voice. You hear the storyteller’s own recordings, with a narrator in between.'],
  ['The pages are private.', 'There is no public feed. Only people with your family’s passcode can open its book.'],
  ['The stories belong to you.', 'We claim no ownership of what your family records, and you can delete a story from your family page.'],
  ['Some subjects can stay closed.', 'You can list topics to avoid, and the storyteller can skip a question or stop at any time.'],
]

export function Privacy() {
  return (
    <section id="privacy" className="section container" aria-labelledby="privacy-title">
      <div className="split-head"><h2 id="privacy-title" className="display-md">These stories are personal,<br /> so we made some promises.</h2></div>
      <dl className="promises">
        {promises.map(([name, text]) => <div key={name}><dt className="title-sm">{name}</dt><dd className="body-sm subtle">{text}</dd></div>)}
      </dl>
      <p className="body-sm promises-more"><Link href="/privacy" className="link link-tall">Read the privacy policy</Link></p>
    </section>
  )
}
