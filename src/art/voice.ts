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

export const hush = () => window.speechSynthesis?.cancel()

/** Says one line in Yore's own voice. Does nothing if the browser can't speak. */
export function say(text: string) {
  hush()
  const voice = pickVoice('narrator')
  if (!voice) return
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.voice = voice
  utterance.rate = 0.92
  window.speechSynthesis.speak(utterance)
}
