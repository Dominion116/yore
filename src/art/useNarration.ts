import { useCallback, useEffect, useRef, useState } from 'react'
import type { Line } from '../content/sample'
import { pickVoice } from './voice'

const words = (text: string) => text.split(' ').length

/** Stops whichever player on the page is speaking, so two never talk at once. */
let stopSpeaker: (() => void) | null = null

/**
 * Reads lines aloud with the browser's own voices, one at a time.
 * Phase 4 replaces this with the real audio file. If the browser has no voices,
 * or a voice stalls, the lines still advance at reading pace.
 */
export function useNarration(lines: Line[]) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const run = useRef(0)
  const timer = useRef(0)

  // Speech belongs to the whole page, so a player only cancels it while it is the one speaking.
  const pause = useCallback(() => {
    run.current++
    clearTimeout(timer.current)
    setPlaying(false)
    if (stopSpeaker !== pause) return
    stopSpeaker = null
    window.speechSynthesis?.cancel()
  }, [])

  const playFrom = useCallback((start: number) => {
    stopSpeaker?.()
    pause()
    stopSpeaker = pause
    const id = run.current
    const say = (i: number) => {
      if (id !== run.current) return
      clearTimeout(timer.current)
      if (i >= lines.length) {
        pause()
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
      const voice = pickVoice(line.who)
      if (!voice) {
        timer.current = window.setTimeout(next, words(line.text) * 340 + 600)
        return
      }
      const utterance = new SpeechSynthesisUtterance(line.text)
      utterance.voice = voice
      utterance.rate = line.who === 'tom' ? 0.88 : 0.96
      utterance.pitch = line.who === 'tom' ? 0.8 : 1.05
      utterance.onend = next
      utterance.onerror = () => { if (id !== run.current) return; clearTimeout(timer.current); timer.current = window.setTimeout(next, words(line.text) * 340) }
      timer.current = window.setTimeout(() => { if (done || id !== run.current) return; done = true; window.speechSynthesis.cancel(); say(i + 1) }, words(line.text) * 900 + 4000)
      window.speechSynthesis.speak(utterance)
    }
    setPlaying(true)
    say(start)
  }, [pause, lines])

  // A new chapter starts from its first line, and leaving the page stops the voice.
  useEffect(() => { setIndex(0); return pause }, [lines, pause])

  return { index, playing, playFrom, pause }
}
