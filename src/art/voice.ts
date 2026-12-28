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
  player.src = SILENCE
  void player.play().catch(() => {})
}

/** Says one line, from Yore's own recording if there is one, or else in a voice from the browser. */
export function say(text: string, audio?: string) {
  hush()
  if (!audio) return sayWithBrowser(text)
  const mine = turn
  player ??= new Audio()
  player.src = audio
  player.play().catch(() => { if (mine === turn) sayWithBrowser(text) })
}

function sayWithBrowser(text: string) {
  const voice = pickVoice('narrator')
  if (!voice) return
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.voice = voice
  utterance.rate = 0.92
  window.speechSynthesis.speak(utterance)
}
