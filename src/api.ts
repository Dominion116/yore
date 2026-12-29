/** What went wrong, as a short code from the server. `offline` means the server couldn't be reached. */
export class ApiError extends Error {
  constructor(readonly code: string) { super(code) }
}

/** How long to wait before each new try. A connection can drop for a moment, for example while the Sprite wakes. */
const PAUSES = [500, 1500, 3000]
/** These can safely arrive twice. The server keeps only one copy of an answer. */
const repeatable = (path: string, method: string, body: unknown) => method === 'GET' || body instanceof Blob || path.endsWith('/end')

export async function api<T>(path: string, method: 'GET' | 'POST' | 'DELETE' = 'GET', body?: unknown): Promise<T> {
  const tries = repeatable(path, method, body) ? PAUSES.length : 0
  for (let i = 0; ; i++) {
    try {
      return await send<T>(path, method, body)
    } catch (error) {
      if (!(error instanceof ApiError && error.code === 'offline') || i >= tries || !navigator.onLine) throw error
      await new Promise((r) => setTimeout(r, PAUSES[i]))
    }
  }
}

async function send<T>(path: string, method: string, body: unknown): Promise<T> {
  const sound = body instanceof Blob
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { 'content-type': sound ? body.type : 'application/json' },
      body: body === undefined ? undefined : sound ? body : JSON.stringify(body),
      // A sleeping Sprite can take up to a minute to wake.
      signal: AbortSignal.timeout(150_000),
    })
  } catch (error) {
    // Waiting again after such a long wait wouldn't help anyone.
    throw new ApiError((error as Error).name === 'TimeoutError' ? 'unavailable' : 'offline')
  }
  const reply = (await response.json().catch(() => null)) as (T & { error?: string }) | null
  // Yore's own errors have a code. One without it came from the network in between.
  if (!response.ok || !reply) throw new ApiError(reply?.error ?? (response.status >= 502 ? 'offline' : 'unavailable'))
  return reply
}

export const codeOf = (error: unknown) => (error instanceof ApiError ? error.code : 'unavailable')

/** The sentence to show when something couldn't be done. */
export const explain = (error: unknown) => {
  switch (codeOf(error)) {
    case 'offline': return 'Yore can’t be reached. Check your connection, then try again.'
    case 'too-many': return 'There have been too many tries. Wait a few minutes, then try again.'
    case 'signed-out': return 'You have been signed out. Sign in again to carry on.'
    default: return 'Something went wrong at Yore’s end. Please try again.'
  }
}
