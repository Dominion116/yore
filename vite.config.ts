import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { fixedPaths, headFor, metaFor, SITE_URL } from './src/meta'

const OUT = 'dist/web'
const MARK = /<!--meta-->[\s\S]*<!--\/meta-->/
const withHead = (html: string, path: string) => html.replace(MARK, () => `<!--meta-->\n    ${headFor(path)}\n    <!--/meta-->`)

/** Writes one HTML file for each page, plus the 404 page, robots.txt, sitemap.xml and the host's rules. */
function pages(): Plugin {
  return {
    name: 'yore-pages',
    transformIndexHtml: (html) => withHead(html, '/'),
    closeBundle() {
      const html = readFileSync(join(OUT, 'index.html'), 'utf8')
      const write = (file: string, text: string) => {
        mkdirSync(dirname(join(OUT, file)), { recursive: true })
        writeFileSync(join(OUT, file), text)
      }
      for (const path of fixedPaths) if (path !== '/') write(`${path.slice(1)}.html`, withHead(html, path))
      write('404.html', withHead(html, '/404'))
      // Private pages have addresses that aren't known in advance, so they share these files.
      write('shell-session.html', withHead(html, '/app/session/any'))
      write('shell-story.html', withHead(html, '/app/story/any'))
      write('shell-chapter.html', withHead(html, '/app/book/any'))
      write('shell-sample.html', withHead(html, '/app/story/tom'))
      write('_redirects', ['/app/session/* /shell-session 200', '/app/story/tom /shell-sample 200', '/app/story/* /shell-story 200', ''].join('\n'))
      // Private pages say noindex themselves. Blocking them here would stop crawlers from reading that.
      write('robots.txt', ['User-agent: *', 'Allow: /', '', `Sitemap: ${SITE_URL}/sitemap.xml`, ''].join('\n'))
      const urls = fixedPaths.filter((p) => metaFor(p).index).map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`)
      write('sitemap.xml', ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>', ''].join('\n'))
    },
  }
}

// The server serves dist/web. vite.server.config.ts builds it.
export default defineConfig({
  plugins: [react(), pages()],
  build: { outDir: OUT, emptyOutDir: true },
  // `npm start` runs the server that answers these during development.
  server: { proxy: { '/api': 'http://localhost:8080' } },
})
