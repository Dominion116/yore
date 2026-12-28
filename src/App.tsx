import { useEffect } from 'react'
import { Design } from './pages/Design'
import { InterviewPage } from './pages/InterviewPage'
import { Landing } from './pages/Landing'
import { Soon } from './pages/Soon'
import { usePageFocus, usePath } from './router'
import { Footer, Nav } from './ui/Chrome'

export function App() {
  const path = usePath().replace(/(.)\/+$/, '$1')
  const isApp = path === '/app' || path.startsWith('/app/')
  const isInterview = path === '/app/try' || path.startsWith('/app/session/')
  usePageFocus(path)
  useEffect(() => {
    document.title = path === '/design' ? 'Yore: design system' : path === '/' ? 'Yore: their stories, in their voice, for good' : isInterview ? 'Yore: interview' : isApp ? 'Yore: coming soon' : 'Yore: page not found'
  }, [path, isApp, isInterview])
  if (isInterview) return <InterviewPage path={path} />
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
