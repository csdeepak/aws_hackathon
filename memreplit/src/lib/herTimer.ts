import { useCallback, useEffect, useRef, useState } from 'react'
import type { Card } from './api/types'

/**
 * A kitchen timer that starts from her time on a step. Her video can be cut shorter than real
 * cooking, so the time is a starting point the cook can change, and the timer only ever says
 * "now check her sign". It never moves on to the next step by itself.
 */
export interface StepTimer {
  cardId: string
  /** Seconds the timer was set to (grows with +30 s). */
  totalSec: number
  /** Wall-clock end while running; null while paused. Food keeps cooking when the app pauses. */
  endAt: number | null
  /** Time left at the moment it was paused. */
  leftMs: number
  /** True once the end alert has fired. */
  fired: boolean
}

const MIN_SEC = 5
const MAX_SEC = 3 * 60 * 60

/** Her time on this step, rounded to 5 s (at least 10 s). Null when the recording has no time for it. */
export function suggestSec(card: Card): number | null {
  const d = card.herTime?.durationSec
  if (d == null || !Number.isFinite(d) || d <= 0) return null
  return clampSec(Math.max(10, Math.round(d / 5) * 5))
}

export const clampSec = (sec: number) => Math.min(MAX_SEC, Math.max(MIN_SEC, Math.round(sec)))

/** Stepper size: 5 s under a minute, 15 s under five minutes, then 30 s. */
export const stepFor = (sec: number) => (sec < 60 ? 5 : sec < 300 ? 15 : 30)

export function leftMs(t: StepTimer, now: number) {
  return t.endAt == null ? t.leftMs : t.endAt - now
}

/** "1:05" before the end, "+0:07" after it. */
export function fmtLeft(ms: number) {
  const over = ms < 0
  const s = over ? Math.floor(-ms / 1000) : Math.ceil(ms / 1000)
  return `${over ? '+' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export const startTimer = (cardId: string, sec: number, now: number): StepTimer => ({
  cardId,
  totalSec: clampSec(sec),
  endAt: now + clampSec(sec) * 1000,
  leftMs: clampSec(sec) * 1000,
  fired: false,
})

export const pauseTimer = (t: StepTimer, now: number): StepTimer => (t.endAt == null ? t : { ...t, endAt: null, leftMs: t.endAt - now })
export const resumeTimer = (t: StepTimer, now: number): StepTimer => (t.endAt != null ? t : { ...t, endAt: now + t.leftMs })

/** Add time; after the end this restarts the countdown from what is left plus the extra. */
export function addTime(t: StepTimer, sec: number, now: number): StepTimer {
  const left = Math.max(0, leftMs(t, now)) + sec * 1000
  return { ...t, totalSec: t.totalSec + sec, fired: false, endAt: t.endAt == null ? null : now + left, leftMs: left }
}

/** Soft three-note chime. Uses Web Audio, so there is no sound file to load. */
export function chime() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    ;[660, 880, 990].forEach((f, k) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      const t0 = ctx.currentTime + k * 0.32
      o.frequency.value = f
      o.type = 'sine'
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.03)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6)
      o.connect(g).connect(ctx.destination)
      o.start(t0)
      o.stop(t0 + 0.65)
    })
    setTimeout(() => void ctx.close(), 1800)
  } catch {
    /* no audio: the toast and vibration still show it */
  }
}

/** One timer for the whole cook-along. It keeps running when you move to another step. */
export function useStepTimer(onEnd: (t: StepTimer) => void) {
  const [timer, setTimer] = useState<StepTimer | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const endRef = useRef(onEnd)
  endRef.current = onEnd

  useEffect(() => {
    if (!timer || timer.endAt == null) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [timer])

  useEffect(() => {
    if (timer && !timer.fired && timer.endAt != null && timer.endAt <= now) {
      const done = { ...timer, fired: true }
      setTimer(done)
      endRef.current(done)
    }
  }, [timer, now])

  const act = useCallback((fn: (t: StepTimer, at: number) => StepTimer | null) => {
    const at = Date.now()
    setNow(at)
    setTimer((t) => (t ? fn(t, at) : t))
  }, [])

  return {
    timer,
    left: timer ? leftMs(timer, now) : 0,
    start: (cardId: string, sec: number) => {
      const at = Date.now()
      setNow(at)
      setTimer(startTimer(cardId, sec, at))
    },
    pause: () => act(pauseTimer),
    resume: () => act(resumeTimer),
    add: (sec: number) => act((t, at) => addTime(t, sec, at)),
    cancel: () => setTimer(null),
  }
}
