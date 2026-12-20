import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  CameraOff,
  ChefHat,
  CircleHelp,
  Clock,
  Eye,
  Hourglass,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  ScanEye,
  Star,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ClipPlayer, type ClipPlayerHandle } from '../components/ClipPlayer'
import { LevelBars } from '../components/MicButton'
import { ErrorState } from '../components/States'
import { useApi } from '../lib/api'
import type { Card, CheckResponse, Recipe, Reply } from '../lib/api/types'
import { AndaazPanel } from '../components/AndaazPanel'
import { SenseCues } from '../components/SenseCues'
import { AskDadiButton } from '../components/AskDadiButton'
import { ACTION_LABEL, KitchenScene, actionFor } from '../components/KitchenScene'
import { RecipeFlow } from '../components/RecipeFlow'
import { HerTimer, TimerPill } from '../components/HerTimer'
import { chime, suggestSec, useStepTimer } from '../lib/herTimer'
import { senseCues, senseLine } from '../lib/senses'
import { CAMERA_COPY, useCamera } from '../lib/camera'
import { KIND_LABEL, fmtTime, quantityLabel, quantityText } from '../lib/format'
import { haptic, useAsync, useWakeLock } from '../lib/hooks'
import { EASE, SPRING } from '../lib/motion'
import { SPEECH_LANGS, VOICE_ERROR_COPY, useCommandListener, useSpeaker, type Command } from '../lib/voice'

type Verdict = CheckResponse['verdict']
/** The camera check needs reviewed checkpoints. Without them every camera control stays hidden. */
const canCheck = (r: Recipe) => r.cards.some((c) => c.checkpoint?.reviewed)
type CheckState =
  | { status: 'idle' }
  | { status: 'capturing' | 'checking' }
  | { status: 'done'; result: CheckResponse; manual?: boolean }
  | { status: 'error'; message: string }

const VERDICT: Record<Verdict, { word: string; tone: string; icon: typeof Eye }> = {
  wait: { word: 'Wait', tone: 'var(--warning)', icon: Hourglass },
  now: { word: 'Now', tone: 'var(--success)', icon: Eye },
  on_track: { word: 'On track', tone: 'var(--success)', icon: Eye },
  looks_wrong: { word: 'Look again', tone: 'var(--danger)', icon: AlertTriangle },
  cant_compare: { word: 'Can’t compare', tone: 'var(--ink-muted)', icon: CircleHelp },
}

const REASON_COPY: Record<string, string> = {
  view_blocked: 'Something is blocking the pan. Move the spoon or your hand and check again.',
  low_light: 'It’s too dark to compare. Move closer to the light.',
  too_dark: 'It’s too dark to compare. Move closer to the light.',
  blurred: 'The picture is blurred. Hold still and check again.',
  poor_view: 'I can’t see enough of the pan. Fit it inside the outline.',
  uncertain: 'I’m not sure enough to say. Compare with her moments by eye.',
  ambiguous: 'It doesn’t clearly match either of her moments. Compare by eye.',
  insufficient_evidence: 'Her moments for this step haven’t been reviewed yet, so I won’t guess.',
  no_reference: 'This step has no saved moments to compare with.',
  unconfirmed_prerequisite: 'It looks ready, but an earlier step isn’t done in this cook. Check that step first.',
  missing_ingredient: 'I can’t see something that should be there. Did you add it?',
  wrong_order: 'Something from a later step seems to be in already. Check the order.',
  low_confidence: 'I’m not sure enough to say. Compare with her moments by eye.',
}

/** Shown only when the recording is long and continuous enough for her time to mean something. */
function herMinutes(card: Card, recipe: Recipe) {
  const d = card.herTime?.durationSec
  const total = recipe.video?.durationSec ?? recipe.cards.reduce((n, c) => n + (c.herTime?.durationSec ?? 0), 0)
  if (d == null || d < 10 || total < 60) return null
  return d < 90 ? `${Math.round(d)} seconds` : `${Math.round(d / 60)} minutes`
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/* ───────── Setup ───────── */

function Toggle({ on, set, icon: Icon, label, hint }: { on: boolean; set: (v: boolean) => void; icon: typeof Camera; label: string; hint: string }) {
  return (
    <button onClick={() => set(!on)} aria-pressed={on} className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors ${on ? 'border-accent bg-accent/5' : 'border-line-strong'}`}>
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${on ? 'bg-accent text-accent-ink' : 'bg-surface-2 text-ink-muted'}`}>
        <Icon size={20} aria-hidden />
      </span>
      <span>
        <span className="block font-semibold">{label}</span>
        <span className="block text-sm text-ink-muted">{hint}</span>
      </span>
      <span className={`ml-auto mt-1 h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors ${on ? 'bg-accent' : 'bg-line-strong'}`}>
        <motion.span layout transition={SPRING.tactile} className={`block size-5 rounded-full bg-surface shadow ${on ? 'ml-auto' : ''}`} />
      </span>
    </button>
  )
}

function Setup({ recipe, onStart }: { recipe: Recipe; onStart: (o: { camera: boolean; voice: boolean; read: boolean }) => void }) {
  const hasCheck = canCheck(recipe)
  const [camera, setCamera] = useState(hasCheck)
  const [voice, setVoice] = useState(true)
  const [read, setRead] = useState(true)
  const checkpoints = recipe.cards.filter((c) => c.checkpoint?.reviewed).length
  return (
    <div className="mx-auto grid min-h-dvh max-w-5xl items-center gap-10 px-5 py-10 lg:grid-cols-2">
      <div>
        <Link to={`/recipes/${recipe.id}`} className="link-underline inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
          <ArrowLeft size={15} aria-hidden /> Back to the recipe
        </Link>
        <p className="eyebrow mt-8">Part 2 · Replicate</p>
        <h1 className="mt-2 text-[clamp(2.4rem,5vw,4rem)] leading-[1]">
          Set up like <em className="text-accent">{recipe.cookName ?? 'her'}</em>.
        </h1>
        <ol className="mt-6 space-y-3 text-[1.05rem]">
          {[hasCheck ? 'Put the phone on a tripod beside your stove, angled down at the pan, away from flame and steam.' : 'Put this screen where you can see it, away from flame and steam.', hasCheck ? 'Fit your pan inside the outline on screen.' : 'Cook until you see her sign. She did not measure, so you don’t have to.', 'Keep the volume up: her voice guides every step.'].map((t, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-accent-ink">{i + 1}</span>
              <span className="text-ink-muted">{t}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-ink-muted">
          {recipe.cards.length} steps{hasCheck ? ` · ${checkpoints} camera checkpoint${checkpoints === 1 ? '' : 's'}` : ''} · say “next”, “repeat”, {hasCheck ? '“check”, ' : ''}“why”, “how much” or “timer”.
        </p>
      </div>
      <div className="card-surface space-y-3 rounded-[2rem] p-6">
        {hasCheck && <Toggle on={camera} set={setCamera} icon={Camera} label="Camera" hint="Watches your pan when you say “check”. A frame leaves the phone only then." />}
        <Toggle on={voice} set={setVoice} icon={Mic} label="Voice assistant" hint="Hands-free: listens for your commands, pauses while it talks." />
        <Toggle on={read} set={setRead} icon={Volume2} label="Read each step aloud" hint="Then plays her own clip for that step." />
        <button className="btn btn-primary mt-3 !min-h-16 w-full text-lg" onClick={() => onStart({ camera, voice, read })}>
          <ChefHat size={20} aria-hidden /> Start cooking
        </button>
      </div>
    </div>
  )
}

/* ───────── Kitchen ───────── */

function Kitchen({ recipe, initial }: { recipe: Recipe; initial: { camera: boolean; voice: boolean; read: boolean } }) {
  const { api } = useApi()
  const navigate = useNavigate()
  const cards = useMemo(() => [...recipe.cards].sort((a, b) => a.order - b.order), [recipe.cards])
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const hasCheck = canCheck(recipe)
  const [cameraOn, setCameraOn] = useState(initial.camera)
  const [voiceOn, setVoiceOn] = useState(initial.voice)
  const [readOn, setReadOn] = useState(initial.read)
  const [paused, setPaused] = useState(false)
  const [lang, setLang] = useState('en-IN')
  const [videoPlaying, setVideoPlaying] = useState(false)
  const [audioPlaying, setAudioPlaying] = useState(false)
  /** Mic hold: set synchronously before anything plays, released 400 ms after everything stops. */
  const [hold, setHold] = useState(false)
  const [check, setCheck] = useState<CheckState>({ status: 'idle' })
  const [toast, setToast] = useState<string | null>(null)
  const [label, setLabel] = useState<string | null>(null)
  const [confirmSkip, setConfirmSkip] = useState(false)
  const [compareByEye, setCompareByEye] = useState(false)
  const [, rerender] = useState(0)
  const playerRef = useRef<ClipPlayerHandle>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  /** Bumped on step change, pause and leaving: any await that finds it changed stops. */
  const gen = useRef(0)
  /** Bumped when a check is superseded (Repeat, Back, pause, camera off, a new check). */
  const checkGen = useRef(0)
  const checkCtrl = useRef<AbortController | null>(null)
  const lastCheckAt = useRef(0)
  const completed = useRef<string[]>([])
  const resolved = useRef(new Set<string>())
  const playedReplies = useRef(new Set<string>())
  const nudged = useRef(new Set<string>())
  const elapsed = useRef<Record<string, number>>({})
  const tickFrom = useRef<number | null>(null)
  const runId = useRef(`run-${Date.now().toString(36)}`)

  const speaker = useSpeaker()
  const cam = useCamera(cameraOn)
  useWakeLock(true)
  const card = cards[i]

  const flash = (m: string) => {
    setToast(m)
    setTimeout(() => setToast((t) => (t === m ? null : t)), 2200)
  }

  /* Active time on this step, excluding pauses. Preserved when you go back. */
  useEffect(() => {
    if (paused) return
    tickFrom.current = performance.now()
    const t = setInterval(() => rerender((n) => n + 1), 1000)
    return () => {
      clearInterval(t)
      if (tickFrom.current != null) elapsed.current[card.id] = (elapsed.current[card.id] ?? 0) + (performance.now() - tickFrom.current)
      tickFrom.current = null
    }
  }, [card.id, paused])
  const myMs = (elapsed.current[card.id] ?? 0) + (tickFrom.current != null ? performance.now() - tickFrom.current : 0)

  /* Never listen while the app talks, a clip or reply plays, or a check runs; resume 400 ms after. */
  const sounding = speaker.speaking || videoPlaying || audioPlaying || check.status === 'checking' || check.status === 'capturing'
  useEffect(() => {
    if (sounding) return setHold(true)
    const t = setTimeout(() => setHold(false), 400)
    return () => clearTimeout(t)
  }, [sounding])
  const soundingRef = useRef(sounding)
  soundingRef.current = sounding
  const holdTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  /** Hold the mic now; if nothing actually starts playing (e.g. autoplay blocked), release it after 1.5 s. */
  const armHold = useCallback(() => {
    setHold(true)
    clearTimeout(holdTimer.current)
    holdTimer.current = setTimeout(() => {
      if (!soundingRef.current) setHold(false)
    }, 1500)
  }, [])
  const busy = hold || sounding || paused

  const cancelCheck = useCallback(() => {
    checkGen.current++
    checkCtrl.current?.abort()
    checkCtrl.current = null
    setCheck((c) => (c.status === 'capturing' || c.status === 'checking' ? { status: 'idle' } : c))
  }, [])

  const stopAll = useCallback(() => {
    speaker.cancel()
    playerRef.current?.pause()
    audioRef.current?.pause()
    audioRef.current = null
    setAudioPlaying(false)
  }, [speaker])

  const say = useCallback(
    async (text: string) => {
      if (!readOn) return
      armHold()
      await speaker.speak(text)
    },
    [readOn, speaker, armHold],
  )

  /* Timer from her time: at the end, chime and point back to her sign. Never moves on by itself. */
  const timerCtl = useStepTimer((t) => {
    const c = cards.find((x) => x.id === t.cardId)
    chime()
    try {
      navigator.vibrate?.([200, 100, 200])
    } catch {
      /* unsupported */
    }
    if (!c) return
    flash(`Time for “${c.title}”. Check her sign.`)
    const cues = senseLine(senseCues(c))
    void say(`Time for ${c.title}. ${cues || (c.andaaz ? `Check her sign: ${c.andaaz.cue}` : 'Check the pan.')}`)
  })

  const playClip = useCallback(
    (clip: { startSec: number; endSec: number } | undefined, tag: string) => {
      if (!clip || !recipe.video?.url) return
      armHold()
      setLabel(tag)
      playerRef.current?.play(clip, card.id)
    },
    [recipe.video?.url, card.id, armHold],
  )

  useEffect(() => () => {
    gen.current++
    cancelCheck()
    audioRef.current?.pause()
    clearTimeout(holdTimer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (!cameraOn) cancelCheck()
  }, [cameraOn, cancelCheck])
  useEffect(() => {
    if (paused) {
      gen.current++
      cancelCheck()
    }
  }, [paused, cancelCheck])

  /** Step start: say it, then play her clip (unless the cook moved on meanwhile). */
  const announce = useCallback(
    async (idx: number) => {
      const c = cards[idx]
      cancelCheck()
      const g = ++gen.current
      const q = quantityText(c.quantity)
      await say(`Step ${idx + 1}. ${c.title}.${q ? ` ${q}.` : ''}${c.andaaz?.from === 'said' ? ` ${c.andaaz.cue}` : ''}`)
      if (g !== gen.current) return
      playClip(c.clip, `${recipe.cookName ?? 'Her'} · original cook`)
    },
    [cards, say, playClip, recipe.cookName, cancelCheck],
  )

  useEffect(() => {
    setCheck({ status: 'idle' })
    setConfirmSkip(false)
    setCompareByEye(false)
    void announce(i)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i])

  /* One gentle nudge if you're well past her time (never a countdown, never automatic). */
  useEffect(() => {
    const d = card.herTime?.durationSec
    if (!d || !herMinutes(card, recipe) || nudged.current.has(card.id) || resolved.current.has(card.id) || busy || timerCtl.timer?.cardId === card.id) return
    if (myMs / 1000 >= Math.max(d * 1.5, d + 60)) {
      nudged.current.add(card.id)
      void say(`${recipe.cookName ?? 'She'} usually finished around now.${hasCheck ? ' Shall we check the pan?' : ''}`)
      flash(`She usually finished around now.${hasCheck ? ' Check the pan?' : ''}`)
    }
  })

  const go = (delta: number, force = false) => {
    const next = Math.min(cards.length - 1, Math.max(0, i + delta))
    if (next === i) return
    if (delta > 0 && card.important && card.checkpoint?.reviewed && !resolved.current.has(card.id) && !force) {
      setConfirmSkip(true)
      void say('This is an important step. Check the pan first, or say next again to skip the check.')
      return
    }
    if (delta > 0 && !completed.current.includes(card.id)) completed.current.push(card.id)
    gen.current++
    cancelCheck()
    stopAll()
    setDir(delta)
    setI(next)
  }

  /** Finish also respects an unresolved important checkpoint on the last step. */
  const finish = (force = false) => {
    if (card.important && card.checkpoint?.reviewed && !resolved.current.has(card.id) && !confirmSkip && !force) {
      setConfirmSkip(true)
      void say('This is an important step. Check the pan first, or tap Finish again.')
      return
    }
    navigate(`/recipes/${recipe.id}`)
  }

  const playReply = async (reply: Reply, g: number) => {
    if (!reply.mediaId) return false
    try {
      const url = await api.mediaUrl(recipe.id, reply.mediaId)
      if (g !== gen.current) return false // the cook moved on while the link loaded
      stopAll()
      const a = new Audio(url)
      audioRef.current = a
      armHold()
      setLabel(`${recipe.cookName ?? 'Amma'} · reply to your attempt`)
      setAudioPlaying(true)
      a.onended = () => setAudioPlaying(false)
      a.onerror = () => setAudioPlaying(false)
      await a.play()
      return true
    } catch {
      setAudioPlaying(false)
      return false
    }
  }

  const react = async (result: CheckResponse, g: number) => {
    const v = result.verdict
    const cp = card.checkpoint
    if (v === 'now' || v === 'on_track') resolved.current.add(card.id)
    if (v === 'wait') {
      // The first matching Wait in this run plays her reply to your attempt, if there is one.
      // Exact match only: this step, a Wait trigger, and the same checkpoint version it was pinned to.
      const fits = (r: Reply) => r.cardId === card.id && r.when === 'wait' && (cp?.version == null ? r.version == null : r.version === cp.version)
      const reply = (result.replyId ? recipe.replies?.find((r) => r.id === result.replyId && fits(r)) : undefined) ?? recipe.replies?.find(fits)
      const key = reply ? `${runId.current}|${card.id}|${reply.id}` : ''
      if (reply && !playedReplies.current.has(key)) {
        await say('Wait.')
        if (g !== gen.current) return
        if (await playReply(reply, g)) {
          playedReplies.current.add(key) // consumed only once it actually played
          return
        }
      }
      await say(cp?.waitAdvice ? `Wait. ${cp.waitAdvice}` : 'Wait. Not like hers yet.')
      if (g === gen.current) playClip(result.replay ?? card.reference?.wait, `${recipe.cookName ?? 'Her'} · her “not yet”`)
    } else if (v === 'now') {
      await say(cp?.nowAdvice ? `Now. ${cp.nowAdvice}` : 'Now. It looks like hers.')
      const nowReply = recipe.replies?.find((r) => r.cardId === card.id && r.when === 'now')
      if (g !== gen.current) return
      if (!(nowReply && (await playReply(nowReply, g))) && g === gen.current) playClip(card.reference?.now, `${recipe.cookName ?? 'Her'} · her “now”`)
    } else if (v === 'on_track') {
      await say(`That looks like ${recipe.cookName ?? 'her'} bowl at this step.`)
    } else if (v === 'looks_wrong') {
      await say(REASON_COPY[result.reasonCode ?? ''] ?? 'Something doesn’t look like hers. Look again.')
    } else {
      await say(REASON_COPY[result.reasonCode ?? ''] ?? 'I can’t see enough to compare.')
    }
  }

  const runCheck = async () => {
    if (paused || check.status === 'capturing' || check.status === 'checking') return
    if (!card.checkpoint && !card.reference) {
      // No saved moments for this step: don't send frames for nothing.
      await say('This step has no camera check. Compare with her clip.')
      playClip(card.clip, `${recipe.cookName ?? 'Her'} · original cook`)
      return
    }
    if (!cameraOn || cam.status !== 'live') {
      setCompareByEye(true)
      return flash('Camera is off: compare with her moments by eye.')
    }
    if (Date.now() - lastCheckAt.current < 5000) return flash('One moment: checking again in a few seconds.')
    lastCheckAt.current = Date.now()
    cancelCheck()
    const g = gen.current
    const cg = checkGen.current
    const stale = () => g !== gen.current || cg !== checkGen.current
    stopAll()
    setCompareByEye(false)
    setCheck({ status: 'capturing' })
    await say('Checking your pan.')
    if (stale()) return
    const a = await cam.captureFrame()
    await sleep(1500)
    if (stale()) return
    const b = await cam.captureFrame()
    if (stale()) return
    if (!a || !b) return setCheck({ status: 'error', message: 'Couldn’t read the camera. Try again, or compare by eye.' })
    setCheck({ status: 'checking' })
    const ctrl = new AbortController()
    checkCtrl.current = ctrl
    const timeout = setTimeout(() => ctrl.abort(), 10_000)
    try {
      const result = await api.checkPan(recipe.id, { cardId: card.id, frames: [a, b], intervalMs: 1500, completedIds: completed.current, version: card.checkpoint?.version }, ctrl.signal)
      if (stale()) return
      setCheck({ status: 'done', result })
      haptic(20)
      await react(result, g)
    } catch (e) {
      if (stale()) return
      setCheck({ status: 'error', message: (e as Error).name === 'AbortError' ? 'The check took too long. Try again, or compare by eye.' : `${(e as Error).message} Compare by eye instead.` })
    } finally {
      clearTimeout(timeout)
      if (checkCtrl.current === ctrl) checkCtrl.current = null
    }
  }

  const howMuch = async () => {
    const g = gen.current
    const q = card.quantity
    if (q?.value) await say(`${card.title}: ${quantityText(q)}, ${q.source === 'spoken' ? 'as she said' : q.status === 'confirmed' ? 'as the family confirmed' : 'a family estimate, not confirmed'}.`)
    else if (card.andaaz) {
      await say(`Not measured. ${card.andaaz.from === 'said' ? card.andaaz.cue : `It should look like this: ${card.andaaz.cue}.`}`)
      if (g === gen.current) playClip(card.andaaz.clip ?? card.clip, `${recipe.cookName ?? 'Her'} · the sign`)
      return
    } else if (card.kind === 'condition') await say(card.body)
    else await say(`${recipe.cookName ?? 'She'} didn’t say how much. Here’s what she said.`)
    if (g === gen.current) playClip(card.clip, `${recipe.cookName ?? 'Her'} · original cook`)
  }
  const why = async () => {
    const g = gen.current
    if (card.why) await say(card.why)
    if (g === gen.current) playClip(card.clip, `${recipe.cookName ?? 'Her'} · original cook`)
  }

  const onCommand = (c: Command, heard: string) => {
    haptic()
    flash(`Heard “${heard}”`)
    if (c === 'stoptimer') return timerCtl.cancel()
    if (c === 'timer') {
      const sec = suggestSec(card)
      if (sec == null) return flash('No time from her video for this step.')
      return timerCtl.start(card.id, sec)
    }
    if (c === 'pause') return (stopAll(), setPaused(true))
    if (c === 'resume') return setPaused(false)
    if (c === 'stop') return (gen.current++, cancelCheck(), stopAll())
    if (paused) return
    if (c === 'next') (i === cards.length - 1 ? finish() : go(1, confirmSkip))
    else if (c === 'back') go(-1)
    else if (c === 'repeat') void announce(i)
    else if (c === 'check' && hasCheck) void runCheck()
    else if (c === 'why') void why()
    else if (c === 'howmuch') void howMuch()
    else if (c === 'play') playClip(card.clip, `${recipe.cookName ?? 'Her'} · original cook`)
  }
  const cmd = useCommandListener(voiceOn, busy, lang, onCommand)
  const micState = !voiceOn || cmd.error === 'denied' ? 'Mic off' : paused ? 'Paused' : check.status === 'capturing' || check.status === 'checking' ? 'Checking' : speaker.speaking || videoPlaying || audioPlaying ? 'Speaking' : cmd.listening ? 'Listening' : 'Starting…'

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.repeat) return
      if ((e.target as HTMLElement)?.closest('input,textarea,select,button,a,[role="slider"]')) return
      if (paused && e.key !== ' ' && e.key !== 'Escape') return
      if (e.key === 'ArrowRight') (i === cards.length - 1 ? finish() : go(1, confirmSkip))
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key.toLowerCase() === 'r') void announce(i)
      else if (e.key.toLowerCase() === 'c' && hasCheck) void runCheck()
      else if (e.key.toLowerCase() === 'w') void why()
      else if (e.key === ' ') setPaused((p) => !p)
      else if (e.key === 'Escape') navigate(`/recipes/${recipe.id}`)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const ql = quantityLabel(card.quantity)
  const qText = quantityText(card.quantity)
  const quote = card.quotes?.[0]
  const her = herMinutes(card, recipe)
  const result = check.status === 'done' ? check.result : null
  const V = result ? VERDICT[result.verdict] : null

  /* Fallback: compare by eye with her two moments (offline, camera off, refusals, errors). */
  const showCompare = !!card.reference && (!cameraOn || result?.verdict === 'cant_compare' || check.status === 'error' || compareByEye || cam.status !== 'live')
  const comparePanel = showCompare ? (
              <div className="card-surface rounded-[1.75rem] p-5">
                <p className="font-semibold">Compare by eye</p>
                <p className="text-sm text-ink-muted">Watch her two moments, then say which one your pan looks like.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {card.reference?.wait && (
                    <button className="btn btn-ghost" onClick={() => playClip(card.reference!.wait, `${recipe.cookName ?? 'Her'} · her “not yet”`)}>
                      <Hourglass size={16} aria-hidden /> Her “not yet”
                    </button>
                  )}
                  {card.reference?.now && (
                    <button className="btn btn-ghost" onClick={() => playClip(card.reference!.now, `${recipe.cookName ?? 'Her'} · her “now”`)}>
                      <Eye size={16} aria-hidden /> Her “now”
                    </button>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(['wait', 'now'] as const).map((v) => (
                    <button
                      key={v}
                      className="btn btn-primary"
                      onClick={() => {
                        const r: CheckResponse = { verdict: v, reason: '', reasonCode: v === 'wait' ? 'wait_match' : 'now_match' }
                        cancelCheck() // a late server answer must not replace the cook's own call
                        setCheck({ status: 'done', result: r, manual: true })
                        void react(r, gen.current)
                      }}
                    >
                      Mine looks like her {v === 'wait' ? '“not yet”' : '“now”'}
                    </button>
                  ))}
                </div>
              </div>
  ) : null

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="flex items-center gap-2 border-b border-line px-4 py-3 sm:px-6">
        <Link to={`/recipes/${recipe.id}`} className="grid size-11 place-items-center rounded-full hover:bg-surface-2" aria-label="Leave cooking">
          <X size={20} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="font-display truncate text-lg leading-tight">{recipe.title}</p>
          <div className="mt-1 flex items-center gap-1" aria-label={`Step ${i + 1} of ${cards.length}`}>
            {cards.map((c, k) => (
              <button key={c.id} onClick={() => (gen.current++, cancelCheck(), stopAll(), setDir(k > i ? 1 : -1), setI(k))} className="h-1.5 rounded-full transition-all duration-300" style={{ width: k === i ? 28 : 12, background: k <= i ? 'var(--accent)' : 'var(--color-line-strong)' }} aria-label={`Go to step ${k + 1}: ${c.title}`} />
            ))}
          </div>
        </div>
        <span className={`chip hidden sm:inline-flex ${micState === 'Listening' ? 'text-success' : micState === 'Mic off' ? 'text-ink-muted' : 'text-accent'}`} aria-live="polite">
          {micState === 'Listening' ? <LevelBars active /> : micState === 'Mic off' ? <MicOff size={12} aria-hidden /> : null} {micState}
        </span>
        <select value={lang} onChange={(e) => setLang(e.target.value)} className="hidden rounded-full border border-line-strong bg-surface px-3 py-2 text-sm md:block" aria-label="Command language">
          {SPEECH_LANGS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
        <button className="grid size-11 place-items-center rounded-full hover:bg-surface-2" onClick={() => (paused ? setPaused(false) : (stopAll(), setPaused(true)))} aria-label={paused ? 'Resume' : 'Pause'}>
          {paused ? <Play size={19} /> : <Pause size={19} />}
        </button>
        <button className="grid size-11 place-items-center rounded-full hover:bg-surface-2" onClick={() => setVoiceOn((v) => !v)} aria-pressed={voiceOn} aria-label="Voice assistant">
          {voiceOn ? <Mic size={19} /> : <MicOff size={19} className="text-ink-muted" />}
        </button>
        <button className="grid size-11 place-items-center rounded-full hover:bg-surface-2" onClick={() => setReadOn((v) => !v)} aria-pressed={readOn} aria-label="Read steps aloud">
          {readOn ? <Volume2 size={19} /> : <VolumeX size={19} className="text-ink-muted" />}
        </button>
        {hasCheck && (
          <button className="grid size-11 place-items-center rounded-full hover:bg-surface-2" onClick={() => setCameraOn((v) => !v)} aria-pressed={cameraOn} aria-label={cameraOn ? 'Stop camera' : 'Start camera'}>
            {cameraOn ? <Camera size={19} /> : <CameraOff size={19} className="text-ink-muted" />}
          </button>
        )}
      </header>

      <RecipeFlow cards={cards} index={i} onPick={(k) => (gen.current++, cancelCheck(), stopAll(), setDir(k > i ? 1 : -1), setI(k))} />
      {timerCtl.timer && timerCtl.timer.cardId !== card.id && (
        <TimerPill cards={cards} ctl={timerCtl} onJump={(k) => (gen.current++, cancelCheck(), stopAll(), setDir(k > i ? 1 : -1), setI(k))} />
      )}

      {(cmd.error || (voiceOn && !cmd.supported)) && (
        <p role="alert" className="bg-warning/10 px-6 py-2 text-sm text-warning">
          {cmd.error === 'denied' ? 'Microphone access is off. Use the big buttons below, or the arrow keys.' : cmd.error ? VOICE_ERROR_COPY[cmd.error] : 'This browser can’t listen for commands. Use the big buttons below.'}
        </p>
      )}
      {paused && <p className="bg-surface-2 px-6 py-2 text-center text-sm font-semibold">Paused · say “resume” or tap ▶</p>}

      <main className={`grid flex-1 gap-5 p-4 sm:p-6 ${cameraOn ? 'lg:grid-cols-[1fr_1fr]' : 'mx-auto w-full max-w-3xl'}`}>
        <section className="flex min-w-0 flex-col gap-4" aria-live="polite">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.article
              key={card.id}
              initial={{ opacity: 0, x: dir * 50 }}
              animate={{ opacity: 1, x: 0, transition: { duration: 0.28, ease: EASE.enter } }}
              exit={{ opacity: 0, x: dir * -50, transition: { duration: 0.16 } }}
              className="card-surface grain relative overflow-hidden rounded-[2rem] p-6 sm:p-8"
            >
              <div aria-hidden className="pointer-events-none absolute -right-4 -top-2 opacity-[0.16] sm:opacity-25">
                <KitchenScene action={actionFor(card)} size={220} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="eyebrow">
                  Step {i + 1} of {cards.length} · {KIND_LABEL[card.kind]} · {ACTION_LABEL[actionFor(card)]}
                </p>
                {card.important && (
                  <span className="chip text-accent">
                    <Star size={11} fill="currentColor" aria-hidden /> Important
                  </span>
                )}
                {card.checkpoint?.reviewed && (
                  <span className="chip text-success">
                    <ScanEye size={11} aria-hidden /> Camera check
                  </span>
                )}
                {card.nativeTitle && (
                  <span lang="te" className="telugu ml-auto text-lg text-ink-muted">
                    {card.nativeTitle}
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-[clamp(2rem,4vw,2.8rem)] leading-[1.05]">{card.title}</h2>
              {(qText || card.quantity) && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {qText && <span className="font-display text-4xl tabular">{qText}</span>}
                  <span className={`chip ${ql.tone === 'success' ? 'text-success' : ql.tone === 'warning' ? 'text-warning' : 'text-ink-muted'}`}>
                    {ql.mark} {ql.label}
                  </span>
                </div>
              )}
              {card.body && <p className="mt-4 text-[1.3rem] leading-snug">{card.body}</p>}
              <AndaazPanel card={card} large action={<AskDadiButton card={card} recipe={recipe.title} cook={recipe.cookName} className="mt-3" />} />
              {!card.andaaz && <SenseCues card={card} large className="mt-4" />}
              {!card.andaaz && <AskDadiButton card={card} recipe={recipe.title} cook={recipe.cookName} className="mt-3" />}
              {quote && !(card.kind === 'ingredient' && card.ingredients) && (
                <blockquote className="mt-4 rounded-2xl bg-surface-2/70 p-4">
                  <p className="quote text-[1.2rem] leading-snug">“{quote.original}”</p>
                  {quote.translation && <p className="mt-1 text-ink-muted">{quote.translation}</p>}
                </blockquote>
              )}
              {card.why && (
                <p className="mt-4">
                  <span className="font-semibold">Why · </span>
                  <span className="text-ink-muted">{card.why}</span>
                </p>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink-muted tabular">
                {her && (
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} aria-hidden /> {recipe.cookName ?? 'She'} took about {her}
                  </span>
                )}
                <span>You: {fmtTime(myMs / 1000)} on this step</span>
              </div>
              <HerTimer card={card} cook={recipe.cookName} ctl={timerCtl} />
            </motion.article>
          </AnimatePresence>

          {!cameraOn && comparePanel}
          {card.clip && (
            <div>
              {label && <p className="mb-1.5 text-xs font-semibold text-ink-muted">{label}</p>}
              <ClipPlayer ref={playerRef} video={recipe.video} cards={[card]} label={undefined} onState={(s) => setVideoPlaying(s.playing)} />
            </div>
          )}
        </section>

        {cameraOn && (
          <section aria-label="Your pan" className="flex min-w-0 flex-col gap-4">
            <div className="card-surface relative overflow-hidden rounded-[2rem] bg-black">
              <div className="relative aspect-[4/3]">
                <video ref={cam.videoRef} playsInline muted className="size-full object-cover" />
                {cam.status === 'live' && (
                  <svg viewBox="0 0 400 300" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
                    <ellipse cx="200" cy="158" rx="130" ry="104" fill="none" stroke="white" strokeOpacity=".75" strokeWidth="2" strokeDasharray="8 8" />
                  </svg>
                )}
                {cam.status !== 'live' && (
                  <div className="absolute inset-0 grid place-items-center p-6 text-center text-white/85">
                    <div>
                      {cam.status === 'requesting' ? <Loader2 className="mx-auto mb-3 animate-spin" aria-hidden /> : <CameraOff className="mx-auto mb-3" aria-hidden />}
                      <p>{CAMERA_COPY[cam.status as Exclude<typeof cam.status, 'live'>]}</p>
                    </div>
                  </div>
                )}
                {cam.lowLight && (
                  <p className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-xl bg-black/65 px-3 py-2 text-sm text-white">
                    <Sun size={15} aria-hidden /> Too dark to compare. Move closer to the light.
                  </p>
                )}
                <AnimatePresence>
                  {(check.status === 'capturing' || check.status === 'checking') && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center bg-black/45 text-white">
                      <p className="flex items-center gap-3 text-2xl font-semibold">
                        <Loader2 className="animate-spin" aria-hidden /> {check.status === 'capturing' ? 'Hold still…' : 'Comparing with her moments…'}
                      </p>
                    </motion.div>
                  )}
                  {V && result && (
                    <motion.div key={result.verdict + (check.status === 'done' && check.manual ? 'm' : '')} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-x-3 bottom-3 rounded-2xl bg-black/75 p-4 text-white backdrop-blur">
                      <p className="flex items-center gap-3 font-display text-[clamp(2.6rem,6vw,4.4rem)] leading-none" style={{ color: V.tone === 'var(--ink-muted)' ? '#ddd' : V.tone }}>
                        <V.icon size={44} aria-hidden /> {V.word}
                      </p>
                      <p className="mt-2 text-lg">
                        {result.verdict === 'wait' ? (card.checkpoint?.waitAdvice ?? 'Not like hers yet.') : result.verdict === 'now' ? (card.checkpoint?.nowAdvice ?? 'It looks like hers.') : (REASON_COPY[result.reasonCode ?? ''] ?? result.reason)}
                      </p>
                      <p className="mt-1 text-xs text-white/60">
                        {check.status === 'done' && check.manual ? 'Manual comparison (by eye)' : `Bedrock described the pan; our rule decided${result.requestId ? ` · ${result.requestId}` : ''}${result.model === 'demo' ? ' · demo, no vision model' : ''}`}
                        {' · “Now” means it looks like hers, never that it’s safe.'}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
            {check.status === 'error' && <p role="alert" className="rounded-2xl bg-danger/10 px-4 py-3 text-danger">{check.message}</p>}

            {comparePanel}
            {card.reference && !compareByEye && result?.verdict !== 'cant_compare' && check.status !== 'error' && cam.status === 'live' && (
              <button className="self-start text-sm font-semibold text-accent underline-offset-2 hover:underline" onClick={() => setCompareByEye(true)}>
                Compare with her moments by eye
              </button>
            )}
          </section>
        )}
      </main>

      {confirmSkip && (
        <div className="mx-4 mb-2 flex flex-wrap items-center gap-3 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm sm:mx-6">
          <Star size={16} className="text-accent" aria-hidden /> This step matters. Check the pan, or skip the check.
          <button className="ml-auto font-semibold text-accent underline" onClick={() => (i === cards.length - 1 ? finish(true) : go(1, true))}>
            Skip the check
          </button>
        </div>
      )}

      <footer className="sticky bottom-0 z-30 border-t border-line bg-bg/90 px-4 py-4 backdrop-blur sm:px-6">
        <div className={`mx-auto grid max-w-4xl ${hasCheck ? 'grid-cols-5' : 'grid-cols-4'} gap-2 sm:gap-3`}>
          <button className="btn btn-ghost !min-h-16 flex-col !gap-0.5 !rounded-2xl !px-2 text-sm" onClick={() => go(-1)} disabled={i === 0 || paused}>
            <ArrowLeft size={22} aria-hidden /> Back
          </button>
          <button className="btn btn-ghost !min-h-16 flex-col !gap-0.5 !rounded-2xl !px-2 text-sm" onClick={() => void announce(i)} disabled={paused}>
            <RotateCcw size={22} aria-hidden /> Repeat
          </button>
          {hasCheck && <button className="btn btn-primary !min-h-16 flex-col !gap-0.5 !rounded-2xl !px-2 text-sm" onClick={() => void runCheck()} disabled={paused || check.status === 'capturing' || check.status === 'checking'}>
            {check.status === 'capturing' || check.status === 'checking' ? <Loader2 size={22} className="animate-spin" aria-hidden /> : <ScanEye size={22} aria-hidden />} Check
          </button>}
          <button className="btn btn-ghost !min-h-16 flex-col !gap-0.5 !rounded-2xl !px-2 text-sm" onClick={() => void why()} disabled={paused}>
            <CircleHelp size={22} aria-hidden /> Why
          </button>
          <button className="btn btn-ghost !min-h-16 flex-col !gap-0.5 !rounded-2xl !px-2 text-sm" disabled={paused} onClick={() => (i === cards.length - 1 ? finish() : go(1, confirmSkip))}>
            <ArrowRight size={22} aria-hidden /> {i === cards.length - 1 ? 'Finish' : 'Next'}
          </button>
        </div>
        <p className="mt-2 text-center text-xs text-ink-muted">Say “next”, “repeat”, {hasCheck ? '“check”, ' : ''}“why”, “how much”, “timer”, “pause” · Keys: ← → R {hasCheck ? 'C ' : ''}W Space Esc</p>
      </footer>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 10, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, x: '-50%' }} className="fixed bottom-36 left-1/2 z-50 rounded-full bg-ink px-4 py-2 text-sm text-bg shadow-xl">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Replicate() {
  const { id = '' } = useParams()
  const { api } = useApi()
  const s = useAsync((signal) => api.getRecipe(id, signal), [api, id])
  const [started, setStarted] = useState<{ camera: boolean; voice: boolean; read: boolean } | null>(null)
  if (s.status === 'loading') return <div className="grid min-h-dvh place-items-center" aria-busy="true"><Loader2 className="animate-spin text-accent" /></div>
  if (s.status === 'error') return <div className="px-5 py-20"><ErrorState error={s.error} onRetry={s.reload} /></div>
  if (s.data.cards.length === 0) return <div className="px-5 py-20"><ErrorState error={new Error('This recipe has no steps yet.')} /></div>
  return started ? <Kitchen recipe={s.data} initial={started} /> : <Setup recipe={s.data} onStart={setStarted} />
}
