import { useCallback, useEffect, useRef, useState } from 'react'
import type { Line } from '../content/sample'
import { pickVoice } from './voice'

const words = (text: string) => text.split(' ').length

/** Stops whichever player on the page is speaking, so two never talk at once. */
let stopSpeaker: (() => void) | null = null

/**
 * Plays lines aloud, one at a time. A line without a sound file, or whose file can't be played,
 * is read by the browser. If the browser has no voices, or a voice stalls, the lines still advance at reading pace.
 */
export function useNarration(lines: Line[]) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const run = useRef(0)
  const timer = useRef(0)
  const player = useRef<HTMLAudioElement | null>(null)

  // Speech belongs to the whole page, so a player only cancels it while it is the one speaking.
  const pause = useCallback(() => {
    run.current++
    clearTimeout(timer.current)
    player.current?.pause()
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
      if (line.audio) {
        // One player for every line, because phones only trust the one that began with a press.
        const sound = (player.current ??= new Audio())
        const readInstead = () => { if (done || id !== run.current) return; done = true; read(line, () => say(i + 1)) }
        sound.onended = next
        sound.onerror = readInstead
        sound.src = line.audio
        sound.play().catch(readInstead)
        return
      }
      read(line, next)
    }
    const read = (line: Line, then: () => void) => {
      let done = false
      const next = () => {
        if (done || id !== run.current) return
        done = true
        then()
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
      timer.current = window.setTimeout(() => { if (done || id !== run.current) return; window.speechSynthesis.cancel(); next() }, words(line.text) * 900 + 4000)
      window.speechSynthesis.speak(utterance)
    }
    setPlaying(true)
    say(start)
  }, [pause, lines])

  // A new chapter starts from its first line, and leaving the page stops the voice.
  useEffect(() => { setIndex(0); return pause }, [lines, pause])

  return { index, playing, playFrom, pause }
}
