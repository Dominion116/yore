import { useEffect, useState, type FormEvent } from 'react'
import { api, codeOf, explain } from '../api'
import { countChanges, tidy } from '../content/spelling'
import { Icon } from '../ui/Icon'
import { Button, Dialog, Field } from '../ui/kit'

export type Saved = { id: number; heard: string; correct: string }
const inAnswers = (n: number) => (n === 0 ? 'its notes' : n === 1 ? 'one answer' : `${n} answers`)

/** Lets the family correct a name that Yore misheard, everywhere at once. `start` is the name to begin with. */
export function Corrections({ code, name, start, answers, names, saved, onClose, onSaved }: {
  code: string; name: string; start: string | null; answers: string[]; names: string[]; saved: Saved[]; onClose: () => void; onSaved: () => Promise<void>
}) {
  const [heard, setHeard] = useState('')
  const [correct, setCorrect] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ good: boolean; text: string } | null>(null)
  useEffect(() => {
    if (start === null) return
    setHeard(start)
    setCorrect('')
    setMessage(null)
  }, [start])

  const spelling = { heard: tidy(heard), correct: tidy(correct) }
  // Counted with a stand-in until the right spelling is typed.
  const found = (texts: string[]) => (spelling.heard ? texts.filter((t) => countChanges(t, { heard: spelling.heard, correct: spelling.correct && spelling.correct !== spelling.heard ? spelling.correct : '\u2022' })).length : 0)
  const count = found(answers)
  const any = count > 0 || found(names) > 0
  const act = async (work: () => Promise<string>) => {
    setBusy(true)
    setMessage(null)
    try {
      const text = await work()
      await onSaved()
      setMessage({ good: true, text })
    } catch (error) {
      const code = codeOf(error)
      setMessage({ good: false, text: code === 'not-found' ? 'Yore hasn’t written those words. Check the capital letters too.' : code === 'too-many-spellings' ? 'You have reached the limit of 60 corrections. Remove one you no longer need, then try again.' : explain(error) })
    }
    setBusy(false)
  }
  const save = (e: FormEvent) => {
    e.preventDefault()
    void act(async () => {
      const reply = await api<{ answers: number }>(`/stories/${code}/spellings`, 'POST', spelling)
      setHeard('')
      setCorrect('')
      return `Yore corrected “${spelling.heard}” to “${spelling.correct}” in ${inAnswers(reply.answers)}.`
    })
  }
  return (
    <Dialog open={start !== null} onClose={onClose} title="Correct a name" description={`Yore will correct it everywhere in ${name}’s book and use the right spelling in later sessions. The recordings don’t change.`}>
      <form className="corrections" onSubmit={save}>
        <Field label="What Yore wrote" value={heard} maxLength={60} autoComplete="off" spellCheck={false} onChange={(e) => { setHeard(e.target.value); setMessage(null) }}
          help={!spelling.heard ? 'Copy it exactly, including capital letters.' : any ? `Yore wrote this in ${inAnswers(count)}.` : 'Yore hasn’t written this. Check the capital letters too.'} />
        <Field label="The right spelling" value={correct} maxLength={60} autoComplete="off" spellCheck={false} onChange={(e) => { setCorrect(e.target.value); setMessage(null) }} />
        <p className={`body-sm ${message?.good === false ? 'field-error' : ''}`} role="status">{message?.text}</p>
        <div className="dialog-actions">
          <Button size="lg" type="button" onClick={onClose}>Close</Button>
          <Button size="lg" type="submit" variant="inverse" disabled={busy || !any || !spelling.correct || spelling.correct === spelling.heard}>{busy ? 'Yore is correcting it…' : 'Correct it'}</Button>
        </div>
      </form>
      {saved.length > 0 && (
        <section className="corrections-saved" aria-labelledby="corrections-title">
          <h3 id="corrections-title" className="label">Yore uses these in later sessions.</h3>
          <ul className="list-items">
            {saved.map((s) => (
              <li key={s.id} className="body-sm">
                <span>“{s.heard}” becomes “{s.correct}”</span>
                <button type="button" disabled={busy} aria-label={`Stop changing ${s.heard} to ${s.correct}`} onClick={() => void act(async () => { await api(`/stories/${code}/spellings/${s.id}`, 'DELETE'); return `Yore won’t change “${s.heard}” in later sessions. What it has already corrected stays.` })}><Icon name="close" /></button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Dialog>
  )
}
