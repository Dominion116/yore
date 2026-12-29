import { useState, type ReactNode } from 'react'
import { Said } from '../book/parts'
import { chapterById, passage } from '../content/book'
import type { Block } from '../content/docs'
import { Link } from '../router'
import { Button, ButtonLink, Tabs, Waveform } from '../ui/kit'

/** Turns [links](/address), **strong words** and `code` into elements. */
export function Text({ children }: { children: string }) {
  return children.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/).map((part, i): ReactNode => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    if (link) return link[2].startsWith('/') ? <Link key={i} href={link[2]} className="link">{link[1]}</Link> : <a key={i} href={link[2]} className="link" rel="noreferrer">{link[1]}</a>
    if (part.startsWith('**')) return <strong key={i} className="doc-strong">{part.slice(2, -2)}</strong>
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    return part
  })
}

export function DocBlock({ block: b }: { block: Block }) {
  if (typeof b === 'string') return <p><Text>{b}</Text></p>
  if ('list' in b) return <ul className="doc-list">{b.list.map((t) => <li key={t}><Text>{t}</Text></li>)}</ul>
  if ('steps' in b) return <ol className="doc-steps">{b.steps.map((t) => <li key={t}><span><Text>{t}</Text></span></li>)}</ol>
  if ('code' in b) return <CodeBlock {...b} />
  if ('note' in b) return <div className="doc-note" role="note"><p className="title-sm">Please note</p><p><Text>{b.note}</Text></p></div>
  if ('table' in b) {
    const { head, rows } = b.table
    return (
      <table className="doc-table">
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => <tr key={r[0]}>{r.map((cell, i) => (i === 0 ? <th key={i} scope="row"><Text>{cell}</Text></th> : <td key={i} data-label={head[i]}><Text>{cell}</Text></td>))}</tr>)}
        </tbody>
      </table>
    )
  }
  return <MemoryPath />
}

function CodeBlock({ code, name }: { code: string; name: string }) {
  const [result, setResult] = useState('')
  const copy = () => navigator.clipboard.writeText(code).then(() => setResult('It is copied.'), () => setResult('Your browser didn’t allow copying.'))
  return (
    <div className="doc-code">
      <div className="doc-code-bar">
        <span className="caption subtle">{name}</span>
        <span className="caption subtle" role="status">{result}</span>
        <Button size="sm" onClick={() => void copy()}>Copy</Button>
      </div>
      <pre tabIndex={0} aria-label={`${name} commands`}><code>{code}</code></pre>
    </div>
  )
}

const stages = [
  { id: 'said', name: 'Tom says it' },
  { id: 'heard', name: 'Yore notes it' },
  { id: 'written', name: 'It is written' },
  { id: 'played', name: 'It is heard' },
]

/** One real passage from the example chapter, followed through each stage. */
function MemoryPath() {
  const [stage, setStage] = useState(stages[0].id)
  const source = passage('2c')
  const chapter = chapterById('harbour')!
  const paragraph = chapter.paragraphs.find((p) => p.from.includes(source.id))!
  return (
    <div className="path">
      <Tabs label="Stages of one memory" items={stages} value={stage} onChange={setStage} panel="path-panel" />
      <div id="path-panel" className="path-panel" role="tabpanel" aria-labelledby={`path-panel-${stage}`} data-stage={stage}>
        <div className="path-wave" aria-hidden="true"><Waveform seed={6} bars={48} active={stage === 'said' || stage === 'played'} /></div>
        {stage === 'said' && <><Said passage={source} /><p className="body-sm">He says this 3 minutes and 40 seconds into his second session.</p></>}
        {stage === 'heard' && (
          <>
            <dl className="path-notes">
              <div><dt className="body-sm subtle">Person</dt><dd>Bridie, his mother</dd></div>
              <div><dt className="body-sm subtle">Place</dt><dd>Her drapery shop</dd></div>
              <div><dt className="body-sm subtle">Detail</dt><dd>The matching buttons</dd></div>
            </dl>
            <p className="body-sm">In the next session, Yore asks: “{passage('3a').asked}”</p>
          </>
        )}
        {stage === 'written' && <><p className="path-page">{paragraph.text}</p><p className="body-sm">This is a paragraph from “{chapter.title}”, and it names the recordings it came from.</p></>}
        {stage === 'played' && <><p>The audiobook sets Tom’s own words between lines from a narrator.</p><div><ButtonLink href="/app/book/harbour" size="lg" icon="play">Open the chapter</ButtonLink></div></>}
      </div>
    </div>
  )
}
