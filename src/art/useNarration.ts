import { useCallback, useEffect, useRef, useState } from 'react'
import type { Line } from '../content/sample'

const words = (text: string) => text.split(' ').length

/**
 * Reads a chapter aloud with the browser's own voices, one line at a time.
 * Phase 4 replaces this with the real audio file. If the browser has no voices,
 * or a voice stalls, the lines still advance at reading pace.
 */
export function useNarration(lines: Line[]) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const run = useRef(0)
  const timer = useRef(0)

  const halt = useCallback(() => {
    run.current++
    clearTimeout(timer.current)
    window.speechSynthesis?.cancel()
  }, [])

  const playFrom = useCallback((start: number) => {
    halt()
    const id = run.current
    const say = (i: number) => {
      if (id !== run.current) return
      clearTimeout(timer.current)
      if (i >= lines.length) {
        setPlaying(false)
        setIndex(0)
        return
      }
      setIndex(i)
      const line = lines[i]
      let done = false
      const next = () => {
        if (done) return
        done = true
        say(i + 1)
      }
      const voices = window.speechSynthesis?.getVoices().filter((v) => v.lang.startsWith('en')) ?? []
      if (!voices.length) {
        timer.current = window.setTimeout(next, words(line.text) * 340 + 600)
        return
      }
      const british = voices.filter((v) => /en[-_](GB|IE)/.test(v.lang))
      const pool = british.length > 1 ? british : voices
      const utterance = new SpeechSynthesisUtterance(line.text)
      utterance.voice = line.who === 'tom' ? (pool.find((v) => /male|george|ryan|daniel|david|mark/i.test(v.name) && !/female/i.test(v.name)) ?? pool[0]) : (pool.find((v) => /female|hazel|susan|sonia|zira|kate/i.test(v.name)) ?? pool[pool.length - 1])
      utterance.rate = line.who === 'tom' ? 0.88 : 0.96
      utterance.pitch = line.who === 'tom' ? 0.8 : 1.05
      utterance.onend = next
      utterance.onerror = () => { if (id !== run.current) return; clearTimeout(timer.current); timer.current = window.setTimeout(next, words(line.text) * 340) }
      timer.current = window.setTimeout(() => { if (done || id !== run.current) return; done = true; window.speechSynthesis.cancel(); say(i + 1) }, words(line.text) * 900 + 4000)
      window.speechSynthesis.speak(utterance)
    }
    setPlaying(true)
    say(start)
  }, [halt, lines])

  const pause = useCallback(() => { halt(); setPlaying(false) }, [halt])

  // A new chapter starts from its first line, and leaving the page stops the voice.
  useEffect(() => { setIndex(0); setPlaying(false); return halt }, [lines, halt])

  return { index, playing, playFrom, pause }
}
