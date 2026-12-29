import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'
import type { FastifyReply, FastifyRequest } from 'fastify'

type Page = { type: string; cache: string; body: Buffer; br?: Buffer; gzip?: Buffer }

const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', txt: 'text/plain; charset=utf-8',
  xml: 'application/xml', png: 'image/png', woff2: 'font/woff2', woff: 'font/woff',
}

/**
 * Loads the built site into memory. Only files found here can ever be served, so an address can't
 * reach anything else on the disk.
 */
export function loadSite(folder: string) {
  const pages = new Map<string, Page>()
  for (const entry of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || entry.name.startsWith('_')) continue
    const file = join(entry.parentPath, entry.name)
    const extension = entry.name.split('.').pop()!
    const type = TYPES[extension]
    if (!type) continue
    const address = `/${relative(folder, file).split(sep).join('/')}`
    const body = readFileSync(file)
    const squash = /^(text|image\/svg|application\/xml)/.test(type)
    pages.set(address.replace(/\/index\.html$/, '/').replace(/\.html$/, ''), {
      type, body, cache: address.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
      br: squash ? brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } }) : undefined,
      gzip: squash ? gzipSync(body) : undefined,
    })
  }

  /** The same rules as `_redirects`, for private pages whose addresses aren't known in advance. */
  const find = (path: string) => {
    if (path.startsWith('/shell-')) return undefined
    if (path.startsWith('/app/session/')) return pages.get('/shell-session')
    if (path === '/app/story/tom') return pages.get('/shell-sample') ?? pages.get(path)
    if (path.startsWith('/app/story/')) return pages.get('/shell-story')
    if (path.startsWith('/app/book/')) return pages.get(path) ?? pages.get('/shell-chapter')
    return path === '/404' ? undefined : pages.get(path)
  }

  return (request: FastifyRequest, reply: FastifyReply) => {
    const path = request.url.split('?')[0]
    if (path.length > 1 && path.endsWith('/')) return reply.redirect(`/${path.replace(/^\/+|\/+$/g, '')}`, 308)
    const page = find(path) ?? pages.get('/404')
    if (!page) return reply.code(404).type('text/plain').send('There is no page at this address.')
    const accepts = String(request.headers['accept-encoding'] ?? '')
    const encoding = page.br && /\bbr\b/.test(accepts) ? 'br' : page.gzip && /\bgzip\b/.test(accepts) ? 'gzip' : undefined
    if (page.br) reply.header('vary', 'accept-encoding')
    if (encoding) reply.header('content-encoding', encoding)
    return reply.code(page === pages.get('/404') ? 404 : 200).header('cache-control', page.cache).type(page.type).send(encoding ? page[encoding] : page.body)
  }
}
