import { useEffect, useRef, useState, type FormEvent } from 'react'
import { codeOf, explain } from '../api'
import { BookCover } from '../art/BookCover'
import { lifePeriod, lifePeriods, type LifePeriod } from '../content/periods'
import { AppShell, CopyRow, ListField, ShareLink, withDraft } from '../family/parts'
import { addStory, makePasscode, possessive, useAccount, type Story } from '../family/store'
import { Button, ButtonLink, Field } from '../ui/kit'

const decades = Array.from({ length: 10 }, (_, i) => 1920 + i * 10)
const LAST = 3

export function Setup() {
  const { family } = useAccount()
  const joins = family !== null
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [born, setBorn] = useState<number | null>(null)
  const [places, setPlaces] = useState<string[]>([])
  const [placeDraft, setPlaceDraft] = useState('')
  const [avoid, setAvoid] = useState<string[]>([])
  const [avoidDraft, setAvoidDraft] = useState('')
  const [period, setPeriod] = useState<LifePeriod | null>(null)
  const [passcode, setPasscode] = useState(makePasscode)
  const [errors, setErrors] = useState<{ name?: string; born?: string; period?: string }>({})
  const [made, setMade] = useState<{ story: Story; passcode: string | null } | null>(null)
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const moved = useRef(false)

  // Each step is a history entry, so the browser's back button goes back one step.
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const to = (e.state as { step?: number } | null)?.step ?? 0
      moved.current = true
      setErrors({})
      setStep(to)
    }
    addEventListener('popstate', onPop)
    return () => removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    if (!moved.current) return
    scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [step, made])

  useEffect(() => {
    if (Object.values(errors).some(Boolean)) form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"] input')?.focus()
  }, [errors])

  const cleanName = name.trim().replace(/\s+/g, ' ')
  const they = cleanName || 'they'

  const next = async (e: FormEvent) => {
    e.preventDefault()
    if (saving) return
    const found: typeof errors = {}
    if (step === 0) {
      if (!cleanName) found.name = 'Enter a first name, so Yore knows what to call them.'
      if (born === null) found.born = 'Choose a decade. A good guess is fine.'
    }
    if (step === 2 && !period) found.period = 'Choose the part of life to begin with.'
    setErrors(found)
    if (Object.keys(found).length) return
    if (step === 1) {
      setPlaces(withDraft(places, placeDraft))
      setAvoid(withDraft(avoid, avoidDraft))
      setPlaceDraft('')
      setAvoidDraft('')
    }
    moved.current = true
    if (step < LAST) {
      history.pushState({ step: step + 1 }, '')
      setStep(step + 1)
      return
    }
    if (born === null || !period) return
    setSaving(true)
    setProblem(null)
    try {
      const story = await addStory({ name: cleanName, born, places, avoid, period }, joins ? null : passcode)
      setMade({ story, passcode: joins ? null : passcode })
    } catch (error) {
      if (codeOf(error) === 'choose-other-words') setPasscode(makePasscode())
      setProblem(codeOf(error) === 'choose-other-words' ? 'Those three words can’t be used, so Yore has chosen others. Check them, then create the story again.'
        : codeOf(error) === 'family-full' ? 'A family can have 20 storytellers. Delete one to make room.'
        : explain(error))
    }
    setSaving(false)
  }

  if (made) {
    const { story } = made
    return (
      <AppShell action={<ButtonLink href="/app/family" variant="ghost" size="lg">Go to your family</ButtonLink>}>
        <div className="setup">
          <div className="setup-form">
            <div className="app-head">
              <h1 ref={heading} tabIndex={-1} className="display-lg">{possessive(story.name)} story is ready to begin.</h1>
              <p className="body-lg">Send {story.name} the link when there are ten quiet minutes to spare. There is nothing to install, and nothing to type.</p>
            </div>
            <ShareLink code={story.code} name={story.name} />
            {made.passcode && (
              <div className="setup-passcode">
                <CopyRow label="Your family passcode" value={made.passcode} copyLabel="Copy the passcode" />
                <p className="body-sm subtle">Write this down now, because Yore can’t show it again. It opens the stories, and it is not the same as the interview link.</p>
              </div>
            )}
            <div className="setup-actions">
              <ButtonLink href="/app/family" variant="inverse" size="xl">Go to your family</ButtonLink>
              <ButtonLink href={`/app/session/${story.code}`} size="xl">Open the interview</ButtonLink>
            </div>
          </div>
          <div className="setup-cover" data-always><BookCover {...story} /></div>
        </div>
      </AppShell>
    )
  }

  const titles = ['Whose story is it?', `What should Yore know about ${they}?`, 'Where should Yore begin?', 'Is this right?']
  const intros = [
    'It can be a parent, a grandparent or you.',
    'Both of these are optional. They help Yore ask better questions.',
    'You can come back for the other parts of life later.',
    joins ? 'You can add more people to your family at any time.' : 'You will get a link for the interview and a passcode for the family.',
  ]
  const details: [label: string, value: string, step: number][] = [
    ['First name', cleanName, 0],
    ['Born', `In the ${born}s`, 0],
    ['Places', places.join(', ') || 'None were added.', 1],
    ['Topics to avoid', avoid.join(', ') || 'None were added.', 1],
    ['Begins with', period ? lifePeriod(period).name : '', 2],
  ]

  return (
    <AppShell action={<ButtonLink href={family ? '/app/family' : '/'} variant="ghost" size="lg">Leave</ButtonLink>}>
      <div className="setup">
        <form ref={form} className="setup-form" onSubmit={(e) => void next(e)} noValidate>
          <div className="setup-progress">
            <p className="body-sm subtle numeric">Step {step + 1} of {LAST + 1}</p>
            <div aria-hidden="true"><i style={{ scale: `${(step + 1) / (LAST + 1)} 1` }} /></div>
          </div>
          <div className="app-head">
            <h1 ref={heading} tabIndex={-1} className="display-lg">{titles[step]}</h1>
            <p className="body-lg">{intros[step]}</p>
          </div>

          {step === 0 && (
            <>
              <Field label="First name" value={name} maxLength={40} autoComplete="off" autoCapitalize="words" onChange={(e) => { setName(e.target.value); setErrors({ ...errors, name: undefined }) }} error={errors.name} help="Yore uses this name when it speaks." />
              <fieldset className="choices" data-invalid={Boolean(errors.born)} aria-describedby="born-help">
                <legend className="label">When were they born?</legend>
                <div className="decades">
                  {decades.map((d) => <label key={d} className="pill"><input type="radio" name="born" checked={born === d} onChange={() => { setBorn(d); setErrors({ ...errors, born: undefined }) }} />{d}s</label>)}
                </div>
                <p id="born-help" className={`caption ${errors.born ? 'field-error' : 'subtle'}`}>{errors.born ?? 'This helps Yore picture the world they grew up in.'}</p>
              </fieldset>
            </>
          )}

          {step === 1 && (
            <>
              <ListField label="Places they have lived" help="Add a town or a country, one at a time." example="Accra" addLabel="Add this place" items={places} draft={placeDraft} onItems={setPlaces} onDraft={setPlaceDraft} />
              <ListField label="Topics to avoid" help="Add anything Yore shouldn’t bring up. The storyteller won’t see this list." example="The accident" addLabel="Add this topic" items={avoid} draft={avoidDraft} onItems={setAvoid} onDraft={setAvoidDraft} />
            </>
          )}

          {step === 2 && (
            <fieldset className="choices" data-invalid={Boolean(errors.period)} aria-describedby={errors.period ? 'period-help' : undefined}>
              <legend className="sr-only">Part of life</legend>
              <div className="periods">
                {lifePeriods.map((p) => (
                  <label key={p.id} className="period">
                    <input type="radio" name="period" checked={period === p.id} onChange={() => { setPeriod(p.id); setErrors({}) }} />
                    <i data-period={p.id} aria-hidden="true" />
                    <span><span className="title-sm">{p.name}</span><span className="body-sm subtle">{p.about}</span></span>
                  </label>
                ))}
              </div>
              {errors.period && <p id="period-help" className="caption field-error">{errors.period}</p>}
            </fieldset>
          )}

          {step === LAST && (
            <>
              <dl className="review">
                {details.map(([label, value, to]) => (
                  <div key={label}>
                    <dt className="body-sm subtle">{label}</dt>
                    <dd>{value}</dd>
                    <Button variant="ghost" size="md" aria-label={`Change: ${label}`} onClick={() => history.go(to - LAST)}>Change</Button>
                  </div>
                ))}
              </dl>
              {!joins && (
                <div className="setup-passcode">
                  <p className="label">Your family passcode</p>
                  <p className="headline" aria-live="polite">{passcode}</p>
                  <p className="body-sm subtle">Yore chose three words, so nobody has to share a password they use elsewhere.</p>
                  <div><Button size="lg" icon="retry" onClick={() => setPasscode(makePasscode())}>Choose other words</Button></div>
                </div>
              )}
            </>
          )}

          {problem && step === LAST && <p className="iv-alert body-sm" role="alert">{problem}</p>}
          <div className="setup-actions">
            <Button type="submit" variant="inverse" size="xl" disabled={saving}>{saving ? 'Creating the story…' : step === LAST ? 'Create the story' : 'Continue'}</Button>
            {step > 0 && <Button size="xl" variant="ghost" onClick={() => history.back()}>Go back</Button>}
          </div>
        </form>
        <div className="setup-cover"><BookCover name={cleanName} born={born} places={places} period={period} /></div>
      </div>
    </AppShell>
  )
}
