import { book, chapterById } from './content/book'
import { docAt, docs } from './content/docs'

/*
 * The title and description of every page. The app uses this as people move around, and the build
 * writes it into each page's HTML, because link previews don't run JavaScript.
 */

/** The address of the live site, used in link previews and the sitemap. */
export const SITE_URL = 'https://yore-busgz.sprites.app'

export type Meta = { title: string; description: string; index: boolean }

const pages: Record<string, Meta> = {
  '/': { title: 'Yore: their stories, in their voice, for good', description: 'Yore interviews the people you love, one short conversation at a time, and turns their stories into an audiobook for the family.', index: true },
  '/design': { title: 'Yore: design system', description: 'See the colours, type, components and illustrations that make up the Yore interface.', index: true },
  '/app': { title: 'Yore: sign in', description: 'Enter the three words of your family passcode to open your family’s stories.', index: true },
  '/app/try': { title: 'Yore: try an interview', description: 'Answer two short questions about your childhood aloud. You don’t need to sign in, and your recordings aren’t kept.', index: true },
  '/app/new': { title: 'Yore: start a story', description: 'Set up a storyteller in four steps, then send them a link to their first interview.', index: true },
  '/app/family': { title: 'Yore: your family', description: 'See your family’s storytellers, share interview links and open their books.', index: false },
  '/app/story/tom': { title: 'Yore: Tom Whelan’s book', description: 'Read and hear a sample book. Tom, a fictional storyteller, grew up in Cobh and worked nights at a Liverpool telephone exchange.', index: true },
}

export function metaFor(path: string): Meta {
  if (Object.hasOwn(pages, path)) return pages[path]
  const doc = docAt(path)
  if (doc) return { title: `Yore: ${doc.name.charAt(0).toLowerCase()}${doc.name.slice(1)}`, description: doc.intro, index: true }
  const chapter = path.startsWith('/app/book/') && chapterById(path.slice('/app/book/'.length))
  if (chapter) return { title: `Yore: ${chapter.title}`, description: `${chapter.teaser} Read and hear chapter ${chapter.number} of a sample book, with the source of every paragraph.`, index: true }
  if (path.startsWith('/app/book/')) return { title: 'Yore: a chapter', description: 'Read and hear a chapter of a family’s book.', index: false }
  if (path.startsWith('/app/session/')) return { title: 'Yore: interview', description: 'Open your interview with Yore. Press the button and talk, because there is nothing to type.', index: false }
  if (path.startsWith('/app/story/')) return { title: 'Yore: a family book', description: 'This book belongs to a family. You need their passcode to open it.', index: false }
  return { title: 'Yore: page not found', description: 'There is no page at this address. You can find everything from the home page.', index: false }
}

/** Every page with a fixed address. */
export const fixedPaths = [...Object.keys(pages), ...book.map((c) => `/app/book/${c.id}`), ...docs.map((d) => d.path)]

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export function headFor(path: string): string {
  const { title, description, index } = metaFor(path)
  const url = SITE_URL + path
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<meta name="robots" content="${index ? 'index, follow' : 'noindex'}" />`,
    ...(index ? [`<link rel="canonical" href="${url}" />`, `<meta property="og:url" content="${url}" />`] : []),
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Yore" />',
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:image" content="${SITE_URL}/og.png" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="The words “Their stories, in their voice, for good” beside a blue book called Tom’s story" />',
    '<meta name="twitter:card" content="summary_large_image" />',
  ].join('\n    ')
}

/** Keeps the page's details right as someone moves around the app. */
export function applyMeta(path: string, signedIn: boolean) {
  const { index } = metaFor(path)
  const { title, description } = path === '/app' && signedIn ? pages['/app/family'] : path === '/app/family' && !signedIn ? pages['/app'] : metaFor(path)
  document.title = title
  const set = (selector: string, make: () => HTMLElement, name: string, value: string | null) => {
    const found = document.head.querySelector(selector)
    if (value === null) return found?.remove()
    const el = found ?? document.head.appendChild(make())
    el.setAttribute(name, value)
  }
  const tag = (kind: string, attrs: Record<string, string>) => () => Object.assign(document.createElement(kind), attrs)
  set('meta[name="description"]', tag('meta', { name: 'description' }), 'content', description)
  set('meta[name="robots"]', tag('meta', { name: 'robots' }), 'content', index ? 'index, follow' : 'noindex')
  set('link[rel="canonical"]', tag('link', { rel: 'canonical' }), 'href', index ? SITE_URL + path : null)
}
