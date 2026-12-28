import { useCallback, useEffect, useRef, useState } from 'react'

export type Clip = { url: string; blob: Blob; seconds: number; levels: number[] }
export type Trouble = 'blocked' | 'missing' | 'unsupported' | 'failed' | 'short' | 'silent'

const TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus']
const SAMPLE_MS = 50

type Live = { stream: MediaStream; recorder: MediaRecorder; context: AudioContext; chunks: Blob[]; started: number; timer: number }

/**
 * Records one answer at a time. The microphone is only open while an answer is being recorded.
 * `levels` is updated in place about 20 times a second, for drawing.
 */
export function useRecorder() {
  const [status, setStatus] = useState<'idle' | 'asking' | 'recording'>('idle')
  const [seconds, setSeconds] = useState(0)
  const [trouble, setTrouble] = useState<Trouble | null>(null)
  const levels = useRef<number[]>([])
  const live = useRef<Live | null>(null)
  const attempt = useRef(0)

  const release = useCallback(() => {
    attempt.current++
    const l = live.current
    live.current = null
    if (!l) return
    clearInterval(l.timer)
    l.stream.getTracks().forEach((t) => t.stop())
    void l.context.close()
  }, [])
  useEffect(() => release, [release])

  const start = useCallback(async () => {
    release()
    const id = attempt.current
    setTrouble(null)
    setSeconds(0)
    levels.current = []
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setTrouble('unsupported')
      return
    }
    setStatus('asking')
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      if (id !== attempt.current) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      const mimeType = TYPES.find((t) => MediaRecorder.isTypeSupported(t))
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      const context = new AudioContext()
      void context.resume()
      const meter = context.createAnalyser()
      meter.fftSize = 1024
      context.createMediaStreamSource(stream).connect(meter)
      const samples = new Float32Array(meter.fftSize)
      const started = performance.now()
      const timer = window.setInterval(() => {
        meter.getFloatTimeDomainData(samples)
        levels.current.push(Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0) / samples.length))
        setSeconds(Math.floor((performance.now() - started) / 1000))
      }, SAMPLE_MS)
      const chunks: Blob[] = []
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }
      // Collect audio every second, so a dropped microphone still leaves what was said.
      recorder.start(1000)
      live.current = { stream, recorder, context, chunks, started, timer }
      setStatus('recording')
    } catch (error) {
      stream?.getTracks().forEach((t) => t.stop())
      if (id !== attempt.current) return
      const name = error instanceof DOMException ? error.name : ''
      setTrouble(name === 'NotAllowedError' ? 'blocked' : name === 'NotFoundError' ? 'missing' : 'failed')
      setStatus('idle')
    }
  }, [release])

  /** Ends the recording and returns it, or returns null and sets `trouble` if there was nothing to keep. */
  const finish = useCallback(async (): Promise<Clip | null> => {
    const l = live.current
    if (!l) {
      release()
      setStatus('idle')
      return null
    }
    const seconds = (performance.now() - l.started) / 1000
    if (l.recorder.state !== 'inactive') {
      await new Promise<void>((resolve) => {
        l.recorder.onstop = () => resolve()
        l.recorder.stop()
      })
    }
    if (live.current !== l) return null
    const heard = l.context.state !== 'running' || Math.max(0, ...levels.current) > 0.003
    release()
    setStatus('idle')
    if (seconds < 0.8 || !l.chunks.length) setTrouble('short')
    else if (!heard) setTrouble('silent')
    else {
      const blob = new Blob(l.chunks, { type: l.recorder.mimeType })
      return { blob, url: URL.createObjectURL(blob), seconds, levels: [...levels.current] }
    }
    return null
  }, [release])

  const clearTrouble = useCallback(() => setTrouble(null), [])
  return { status, seconds, trouble, levels, start, finish, clearTrouble }
}
