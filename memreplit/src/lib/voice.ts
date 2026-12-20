import { useCallback, useEffect, useRef, useState } from 'react'

/* Minimal typings for the Web Speech API (not in lib.dom for every TS version). */
interface SRAlternative {
  transcript: string
  confidence: number
}
interface SRResult {
  readonly isFinal: boolean
  readonly length: number
  [index: number]: SRAlternative
}
interface SREvent extends Event {
  readonly resultIndex: number
  readonly results: { readonly length: number; [index: number]: SRResult }
}
interface SRErrorEvent extends Event {
  readonly error: string
}
interface SpeechRecognitionLike extends EventTarget {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  start(): void
  stop(): void
  abort(): void
  onresult: ((e: SREvent) => void) | null
  onerror: ((e: SRErrorEvent) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
}
type SRConstructor = new () => SpeechRecognitionLike

export function getRecognitionCtor(): SRConstructor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: SRConstructor; webkitSpeechRecognition?: SRConstructor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export const SPEECH_LANGS = [
  { code: 'en-IN', label: 'English' },
  { code: 'te-IN', label: 'తెలుగు' },
  { code: 'hi-IN', label: 'हिन्दी' },
] as const

export type VoiceStatus = 'idle' | 'starting' | 'listening' | 'done' | 'error' | 'unsupported'
export type VoiceError = 'denied' | 'no-speech' | 'network' | 'unsupported' | 'aborted' | 'other'

export const VOICE_ERROR_COPY: Record<VoiceError, string> = {
  denied: 'Microphone access is off. You can still type your question.',
  'no-speech': 'I didn’t catch that. Try again or type.',
  network: 'Speech recognition needs a connection. Type your question instead.',
  unsupported: 'This browser can’t listen. Type your question instead.',
  aborted: 'Stopped listening.',
  other: 'Something went wrong with the microphone. Try again or type.',
}

function mapError(code: string): VoiceError {
  if (code === 'not-allowed' || code === 'service-not-allowed') return 'denied'
  if (code === 'no-speech') return 'no-speech'
  if (code === 'network') return 'network'
  if (code === 'aborted') return 'aborted'
  return 'other'
}

/**
 * Live microphone level (0..1) from a real AnalyserNode, so any waveform on screen
 * reflects actual input, never an animation loop.
 */
export function useMicLevel(active: boolean) {
  const [level, setLevel] = useState(0)
  useEffect(() => {
    if (!active || !navigator.mediaDevices?.getUserMedia) return
    let raf = 0
    let stream: MediaStream | null = null
    let ctx: AudioContext | null = null
    let stopped = false
    ;(async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
        if (stopped) {
          // Permission arrived after we stopped caring: release the mic at once.
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        ctx = new AudioContext()
        const src = ctx.createMediaStreamSource(stream)
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 512
        src.connect(analyser)
        const buf = new Uint8Array(analyser.fftSize)
        const tick = () => {
          analyser.getByteTimeDomainData(buf)
          let sum = 0
          for (let i = 0; i < buf.length; i++) {
            const v = (buf[i] - 128) / 128
            sum += v * v
          }
          const rms = Math.sqrt(sum / buf.length)
          setLevel((prev) => prev * 0.6 + Math.min(1, rms * 4) * 0.4)
          raf = requestAnimationFrame(tick)
        }
        tick()
      } catch {
        setLevel(0)
      }
    })()
    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      stream?.getTracks().forEach((t) => t.stop())
      void ctx?.close()
      setLevel(0)
    }
  }, [active])
  return level
}

/** One-shot dictation: press, speak, get the final transcript (editable by the caller). */
export function useDictation(lang: string) {
  const Ctor = getRecognitionCtor()
  const [status, setStatus] = useState<VoiceStatus>(Ctor ? 'idle' : 'unsupported')
  const [interim, setInterim] = useState('')
  const [finalText, setFinalText] = useState('')
  const [error, setError] = useState<VoiceError | null>(Ctor ? null : 'unsupported')
  const recRef = useRef<SpeechRecognitionLike | null>(null)

  const stop = useCallback(() => recRef.current?.stop(), [])

  const start = useCallback(() => {
    if (!Ctor) {
      setStatus('unsupported')
      setError('unsupported')
      return
    }
    recRef.current?.abort()
    const rec = new Ctor()
    rec.lang = lang
    rec.continuous = false
    rec.interimResults = true
    rec.maxAlternatives = 1
    let gotFinal = ''
    rec.onstart = () => setStatus('listening')
    rec.onresult = (e) => {
      let live = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) gotFinal += r[0].transcript
        else live += r[0].transcript
      }
      setInterim(live)
      if (gotFinal) setFinalText(gotFinal.trim())
    }
    rec.onerror = (e) => {
      const err = mapError(e.error)
      setError(err)
      setStatus(err === 'aborted' ? 'idle' : 'error')
    }
    rec.onend = () => {
      setInterim('')
      setStatus((s) => (s === 'error' ? s : gotFinal ? 'done' : 'error'))
      if (!gotFinal) setError((e) => e ?? 'no-speech')
    }
    setError(null)
    setFinalText('')
    setInterim('')
    setStatus('starting')
    recRef.current = rec
    try {
      rec.start()
    } catch {
      setStatus('error')
      setError('other')
    }
  }, [Ctor, lang])

  useEffect(() => () => recRef.current?.abort(), [])

  return { supported: !!Ctor, status, interim, finalText, error, start, stop, reset: () => { setFinalText(''); setStatus('idle'); setError(null) } }
}

export type Command = 'next' | 'back' | 'repeat' | 'check' | 'why' | 'howmuch' | 'play' | 'pause' | 'resume' | 'stop' | 'timer' | 'stoptimer'

/** Whole phrases only (after dropping fillers). "Don't go next" never matches "next". */
const PHRASES: Record<Command, string[]> = {
  next: ['next', 'next step', 'continue', 'done', 'go on', 'aage', 'tarvata', 'taruvatha'],
  back: ['back', 'go back', 'previous', 'previous step', 'pichhe', 'venakki'],
  repeat: ['repeat', 'again', 'say again', 'repeat that', 'once more', 'malli', 'malli cheppu', 'phir se'],
  check: ['check', 'check my pan', 'check the pan', 'check pan', 'check now', 'compare', 'choodu', 'chudu', 'dekho', 'is it ready', 'like this'],
  why: ['why', 'tell me why', 'hear why', 'why amma', 'enduku', 'kyun'],
  howmuch: ['how much', 'how many', 'how much amma', 'entha', 'kitna'],
  play: ['play', 'play clip', 'show me', 'show her'],
  pause: ['pause', 'wait a moment', 'hold on', 'aagu', 'ruko'],
  resume: ['resume', 'carry on', 'start again'],
  stop: ['stop', 'quiet', 'be quiet'],
  timer: ['timer', 'start timer', 'start the timer', 'set timer', 'set a timer', 'set the timer', 'timer pettu', 'timer lagao'],
  stoptimer: ['stop timer', 'stop the timer', 'cancel timer', 'cancel the timer', 'timer off'],
}
const FILLERS = /\b(ok|okay|please|amma|dadi|hey|so|um|uh|now)\b/g

export function parseCommand(text: string): Command | null {
  const t = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, ' ')
    .replace(FILLERS, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!t) return null
  for (const [cmd, list] of Object.entries(PHRASES) as [Command, string[]][]) if (list.includes(t)) return cmd
  return null
}

/**
 * Continuous hands-free listening for cook-along commands.
 * Pauses itself while the app is speaking (`muted`) so guidance never triggers a command.
 */
export function useCommandListener(enabled: boolean, muted: boolean, lang: string, onCommand: (c: Command, heard: string) => void) {
  const Ctor = getRecognitionCtor()
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState('')
  const [error, setError] = useState<VoiceError | null>(null)
  const cb = useRef(onCommand)
  cb.current = onCommand
  const last = useRef<{ cmd: Command | null; at: number }>({ cmd: null, at: 0 })

  useEffect(() => {
    if (!enabled || muted || !Ctor) {
      setListening(false)
      return
    }
    let alive = true
    let rec: SpeechRecognitionLike | null = null
    const begin = () => {
      if (!alive) return
      rec = new Ctor()
      rec.lang = lang
      rec.continuous = true
      rec.interimResults = true
      rec.onstart = () => setListening(true)
      rec.onresult = (e) => {
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i]
          const text = r[0].transcript.trim()
          setHeard(text)
          // Only final results count: an interim guess must never send a camera frame.
          if (!r.isFinal) continue
          const cmd = parseCommand(text)
          // Ignore the same command repeated within 1.2 s (across recognition restarts); a different command goes through.
          if (cmd && !(last.current.cmd === cmd && Date.now() - last.current.at < 1200)) {
            last.current = { cmd, at: Date.now() }
            cb.current(cmd, text)
          }
        }
      }
      rec.onerror = (e) => {
        const err = mapError(e.error)
        if (err === 'denied') {
          alive = false
          setError('denied')
        } else if (err !== 'no-speech' && err !== 'aborted') setError(err)
      }
      rec.onend = () => {
        setListening(false)
        // Chrome ends continuous sessions after silence; restart while enabled.
        if (alive) setTimeout(begin, 250)
      }
      try {
        rec.start()
      } catch {
        /* already started */
      }
    }
    setError(null)
    begin()
    return () => {
      alive = false
      rec?.abort()
      setListening(false)
    }
  }, [enabled, muted, lang, Ctor])

  return { supported: !!Ctor, listening, heard, error }
}

/* ───────── Speech synthesis ───────── */

export function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  if (typeof speechSynthesis === 'undefined') return undefined
  const voices = speechSynthesis.getVoices()
  return (
    voices.find((v) => v.lang === lang && /female|heera|veena|raveena|neerja|google/i.test(v.name)) ??
    voices.find((v) => v.lang === lang) ??
    voices.find((v) => v.lang.startsWith(lang.split('-')[0])) ??
    voices.find((v) => v.lang.startsWith('en'))
  )
}

/** Speak text with the browser voice. Returns a promise that resolves when speech ends. */
export function useSpeaker() {
  const [speaking, setSpeaking] = useState(false)
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => {
    if (!supported) return
    // Voices load async in Chrome.
    speechSynthesis.getVoices()
    const on = () => speechSynthesis.getVoices()
    speechSynthesis.addEventListener?.('voiceschanged', on)
    return () => {
      speechSynthesis.removeEventListener?.('voiceschanged', on)
      speechSynthesis.cancel()
    }
  }, [supported])

  const speak = useCallback(
    (text: string, lang = 'en-IN', rate = 0.98) =>
      new Promise<void>((resolve) => {
        if (!supported || !text) return resolve()
        speechSynthesis.cancel()
        const u = new SpeechSynthesisUtterance(text)
        u.lang = lang
        u.rate = rate
        const v = pickVoice(lang)
        if (v) u.voice = v
        u.onstart = () => setSpeaking(true)
        u.onend = () => {
          setSpeaking(false)
          resolve()
        }
        u.onerror = () => {
          setSpeaking(false)
          resolve()
        }
        speechSynthesis.speak(u)
      }),
    [supported],
  )

  const cancel = useCallback(() => {
    if (supported) speechSynthesis.cancel()
    setSpeaking(false)
  }, [supported])

  return { supported, speaking, speak, cancel }
}
