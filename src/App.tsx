import { useEffect } from 'react'
import { Design } from './pages/Design'
import { useFamily } from './family/store'
import { FamilyHome } from './pages/Family'
import { InterviewPage } from './pages/InterviewPage'
import { Landing } from './pages/Landing'
import { Setup } from './pages/Setup'
import { SignIn } from './pages/SignIn'
import { Soon } from './pages/Soon'
import { usePageFocus, usePath } from './router'
import { Footer, Nav } from './ui/Chrome'

export function App() {
  const path = usePath().replace(/(.)\/+$/, '$1')
  const isApp = path === '/app' || path.startsWith('/app/')
  const isInterview = path === '/app/try' || path.startsWith('/app/session/')
  const isFamily = path === '/app' || path === '/app/family'
  const family = useFamily()
  usePageFocus(path)
  useEffect(() => {
    document.title = path === '/design' ? 'Yore: design system' : path === '/' ? 'Yore: their stories, in their voice, for good' : isInterview ? 'Yore: interview' : path === '/app/new' ? 'Yore: start a story' : isFamily ? (family ? 'Yore: your family' : 'Yore: sign in') : isApp ? 'Yore: coming soon' : 'Yore: page not found'
  }, [path, isApp, isInterview, isFamily, family])
  if (isInterview) return <InterviewPage path={path} />
  if (path === '/app/new') return <Setup />
  if (isFamily) return family ? <FamilyHome family={family} /> : <SignIn />
  return (
    <>
      <a className="skip-link" href="#main">Skip to the content</a>
      <Nav />
      <main id="main" tabIndex={-1}>
        {path === '/' ? <Landing /> : path === '/design' ? <Design /> : <Soon missing={!isApp} />}
      </main>
      <Footer />
    </>
  )
}
