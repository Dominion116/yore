import { useRef, useState, type FormEvent } from 'react'
import { AppShell } from '../family/parts'
import { openSample, signIn } from '../family/store'
import { navigate } from '../router'
import { Button, ButtonLink, Choice, Field } from '../ui/kit'

export function SignIn() {
  const [passcode, setPasscode] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState<string>()
  const form = useRef<HTMLFormElement>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (passcode.trim() && signIn(passcode)) return navigate('/app/family')
    setError(passcode.trim() ? 'This passcode doesn’t match a family. Check the three words with whoever set up the story.' : 'Enter the three words of your family passcode.')
    form.current?.querySelector('input')?.focus()
  }
  return (
    <AppShell action={<ButtonLink href="/" variant="ghost" size="lg">Leave</ButtonLink>}>
      <div className="signin">
        <div className="app-head">
          <h1 className="display-lg">Welcome back.</h1>
          <p className="body-lg">Your family passcode is three words. It opens every story your family has recorded.</p>
        </div>
        <form ref={form} className="app-form" onSubmit={submit} noValidate>
          <Field label="Family passcode" type={visible ? 'text' : 'password'} autoComplete="current-password" autoCapitalize="none" spellCheck={false} value={passcode} onChange={(e) => { setPasscode(e.target.value); setError(undefined) }} error={error} help="Capital letters and spaces don’t matter." />
          <Choice type="checkbox" label="Show the passcode" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
          <div><Button type="submit" variant="inverse" size="xl">Sign in</Button></div>
        </form>
        <div className="signin-other">
          <div><p className="title-sm">You don’t have a family yet.</p><ButtonLink href="/app/new" size="lg">Start a story</ButtonLink></div>
          <div><p className="title-sm">You only want to look around.</p><Button size="lg" onClick={() => { openSample(); navigate('/app/family') }}>Open the sample family</Button></div>
        </div>
        <p className="body-sm subtle">This is a preview, so a passcode only works in the browser where the story was made.</p>
      </div>
    </AppShell>
  )
}
