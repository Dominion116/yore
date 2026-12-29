export type Speaker = 'narrator' | 'tom'

/** The browser's best English voice for a speaker, or null if it has none. */
export function pickVoice(who: Speaker): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis?.getVoices().filter((v) => v.lang.startsWith('en')) ?? []
  if (!voices.length) return null
  const british = voices.filter((v) => /en[-_](GB|IE)/.test(v.lang))
  const pool = british.length > 1 ? british : voices
  return who === 'tom'
    ? (pool.find((v) => /male|george|ryan|daniel|david|mark/i.test(v.name) && !/female/i.test(v.name)) ?? pool[0])
    : (pool.find((v) => /female|hazel|susan|sonia|zira|kate/i.test(v.name)) ?? pool[pool.length - 1])
}

let player: HTMLAudioElement | undefined
let turn = 0

export const hush = () => {
  turn++
  player?.pause()
  window.speechSynthesis?.cancel()
}

const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='

/** Phones only allow sound that begins with a press, so this is called from one. */
export function warmUp() {
  player ??= new Audio()
  player.onended = player.onerror = null
  player.src = SILENCE
  void player.play().catch(() => {})
}

export type Spoken = { text: string; audio?: string }

/** Says some lines in order, from Yore's own recordings where there are any, or else in a voice from the browser. */
export function say(...lines: Spoken[]) {
  hush()
  const mine = turn
  const next = (i: number) => {
    const line = lines[i]
    if (!line || mine !== turn) return
    let done = false
    const once = (then: () => void) => () => { if (!done && mine === turn) { done = true; then() } }
    const after = () => next(i + 1)
    const instead = once(() => sayWithBrowser(line.text, after))
    if (!line.audio) return instead()
    player ??= new Audio()
    player.onended = once(after)
    player.onerror = instead
    player.src = line.audio
    player.play().catch(instead)
  }
  next(0)
}

function sayWithBrowser(text: string, then: () => void) {
  const voice = pickVoice('narrator')
  if (!voice) return then()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.voice = voice
  utterance.rate = 0.92
  utterance.onend = then
  window.speechSynthesis.speak(utterance)
}
