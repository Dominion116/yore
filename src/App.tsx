import { useEffect } from 'react'
import { BookPage } from './pages/BookPage'
import { ChapterPage } from './pages/ChapterPage'
import { docAt } from './content/docs'
import { gone } from './content/gone'
import { DocsPage } from './pages/DocsPage'
import { Design } from './pages/Design'
import { loadAccount, refreshAccount, useAccount } from './family/store'
import { FamilyHome } from './pages/Family'
import { InterviewPage } from './pages/InterviewPage'
import { Landing } from './pages/Landing'
import { Setup } from './pages/Setup'
import { SignIn } from './pages/SignIn'
import { Missing } from './pages/Missing'
import { applyMeta } from './meta'
import { usePageFocus, usePath } from './router'
import { Footer, Nav } from './ui/Chrome'
import { CookieNotice, StickyAction } from './ui/Notice'
import { Waking } from './ui/Waking'
import { AppShell } from './family/parts'

export function App() {
  const address = usePath().replace(/(.)\/+$/, '$1')
  const path = gone.has(address) ? '/404' : address
  const isInterview = path === '/app/try' || path.startsWith('/app/session/')
  const isFamily = path === '/app' || path === '/app/family'
  const storyCode = path.startsWith('/app/story/') ? path.slice('/app/story/'.length) : null
  const chapterId = path.startsWith('/app/book/') ? path.slice('/app/book/'.length) : null
  const doc = docAt(path)
  const { family, status } = useAccount()
  const needsAccount = path === '/app/new' || isFamily || storyCode !== null || chapterId !== null
  useEffect(() => {
    if (!needsAccount) return
    // A session may have finished since the family was last loaded.
    void loadAccount()
    void refreshAccount()
  }, [needsAccount, path])
  usePageFocus(path)
  const signedIn = family !== null
  useEffect(() => applyMeta(path, signedIn), [path, signedIn])
  if (isInterview) return <InterviewPage path={path} />
  if ((path === '/app/new' || isFamily || storyCode !== null) && status !== 'ready') {
    return <AppShell><Waking key={status === 'failed' ? 'failed' : 'waking'} failed={status === 'failed'} onRetry={() => void loadAccount()} /></AppShell>
  }
  if (path === '/app/new') return <Setup />
  if (isFamily) return family ? <FamilyHome family={family} /> : <SignIn />
  if (storyCode !== null) return <BookPage key={storyCode} code={storyCode} family={family} />
  if (chapterId !== null) return <ChapterPage id={chapterId} family={family} />
  return (
    <>
      <a className="skip-link" href="#main">Skip to the content</a>
      <Nav />
      <main id="main" tabIndex={-1}>
        {path === '/' ? <Landing /> : path === '/design' ? <Design /> : doc ? <DocsPage doc={doc} /> : <Missing />}
      </main>
      <Footer />
      {path === '/' && <StickyAction />}
      <CookieNotice />
    </>
  )
}
