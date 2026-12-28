import { useEffect } from 'react'
import { BookPage } from './pages/BookPage'
import { ChapterPage } from './pages/ChapterPage'
import { chapterById } from './content/book'
import { docAt } from './content/docs'
import { DocsPage } from './pages/DocsPage'
import { Design } from './pages/Design'
import { useFamily } from './family/store'
import { FamilyHome } from './pages/Family'
import { InterviewPage } from './pages/InterviewPage'
import { Landing } from './pages/Landing'
import { Setup } from './pages/Setup'
import { SignIn } from './pages/SignIn'
import { Missing } from './pages/Missing'
import { usePageFocus, usePath } from './router'
import { Footer, Nav } from './ui/Chrome'

export function App() {
  const path = usePath().replace(/(.)\/+$/, '$1')
  const isInterview = path === '/app/try' || path.startsWith('/app/session/')
  const isFamily = path === '/app' || path === '/app/family'
  const storyCode = path.startsWith('/app/story/') ? path.slice('/app/story/'.length) : null
  const chapterId = path.startsWith('/app/book/') ? path.slice('/app/book/'.length) : null
  const doc = docAt(path)
  const family = useFamily()
  usePageFocus(path)
  useEffect(() => {
    document.title = doc ? `Yore: ${doc.name}` : path === '/design' ? 'Yore: design system' : path === '/' ? 'Yore: their stories, in their voice, for good' : isInterview ? 'Yore: interview' : path === '/app/new' ? 'Yore: start a story' : isFamily ? (family ? 'Yore: your family' : 'Yore: sign in') : storyCode !== null ? (storyCode === 'tom' ? 'Yore: Tom Whelan’s book' : 'Yore: a family book') : chapterId !== null ? `Yore: ${chapterById(chapterId)?.title ?? 'chapter not found'}` : 'Yore: page not found'
  }, [path, isInterview, isFamily, storyCode, chapterId, doc, family])
  if (isInterview) return <InterviewPage path={path} />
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
    </>
  )
}
