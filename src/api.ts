/** What went wrong, as a short code from the server. `offline` means the server couldn't be reached. */
export class ApiError extends Error {
  constructor(readonly code: string) { super(code) }
}

export async function api<T>(path: string, method: 'GET' | 'POST' | 'DELETE' = 'GET', body?: unknown): Promise<T> {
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
  } catch {
    throw new ApiError('offline')
  }
  const reply = (await response.json().catch(() => null)) as (T & { error?: string }) | null
  if (!response.ok || !reply) throw new ApiError(reply?.error ?? 'unavailable')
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
