import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CameraOff,
  ChefHat,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  ScanEye,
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
import type { Card, CheckResponse, Recipe } from '../lib/api/types'
import { CAMERA_COPY, useCamera } from '../lib/camera'
import { KIND_LABEL, quantityLabel, quantityText } from '../lib/format'
import { haptic, useAsync, useWakeLock } from '../lib/hooks'
import { EASE, SPRING } from '../lib/motion'
import { SPEECH_LANGS, VOICE_ERROR_COPY, useCommandListener, useSpeaker, type Command } from '../lib/voice'

const VERDICT_COPY: Record<CheckResponse['verdict'], { title: string; tone: string; body: string }> = {
  wait: { title: 'Wait', tone: 'var(--warning)', body: 'Not quite like hers yet. Compare the two frames.' },
  now: { title: 'Now', tone: 'var(--success)', body: 'This looks like her moment. Ready for the next step?' },
  cant_compare: { title: 'Can’t compare', tone: 'var(--ink-muted)', body: 'I can’t see enough to compare. Adjust the camera or decide by eye.' },
}

function stepSpeech(card: Card, i: number, total: number) {
  const q = quantityText(card.quantity)
  const parts = [`Step ${i + 1} of ${total}. ${card.title}.`]
  if (q) parts.push(`${q}.`)
  parts.push(card.body)
  return parts.join(' ')
}

/* ───────── Setup splash ───────── */

function Toggle({ on, set, icon: Icon, label, hint }: { on: boolean; set: (v: boolean) => void; icon: typeof Camera; label: string; hint: string }) {
return (
  <button
    onClick={() => set(!on)}
    aria-pressed={on}
    className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors ${on ? 'border-accent bg-accent/5' : 'border-line-strong hover:border-accent/60'}`}
  >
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
  const [camera, setCamera] = useState(true)
  const [voice, setVoice] = useState(true)
  const [read, setRead] = useState(true)
  return (
    <div className="mx-auto grid min-h-dvh max-w-5xl items-center gap-10 px-5 py-10 lg:grid-cols-2">
      <div>
        <Link to={`/recipes/${recipe.id}`} className="link-underline inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
          <ArrowLeft size={15} aria-hidden /> Back to the recipe
        </Link>
        <p className="eyebrow mt-8">Cook along</p>
        <h1 className="mt-2 text-[clamp(2.4rem,5vw,4rem)] leading-[1]">
          Set up like <em className="text-accent">{recipe.cookName ?? 'her'}</em>.
        </h1>
        <p className="mt-4 text-[1.1rem] text-ink-muted">
          Mount your phone beside the stove, angled down at the pan, not directly over the flame. Steam fogs the lens and the area above the burner gets hot.
        </p>
        <ul className="mt-6 space-y-2 text-ink-muted">
          <li>
            Say <strong className="text-ink">“next”</strong>, <strong className="text-ink">“repeat”</strong>, <strong className="text-ink">“check”</strong> or{' '}
            <strong className="text-ink">“back”</strong>.
          </li>
          <li>A camera frame leaves this device only when you ask for a check.</li>
          <li>The screen stays awake while you cook, where supported.</li>
        </ul>
      </div>
      <div className="card-surface space-y-3 rounded-[2rem] p-6">
        <Toggle on={camera} set={setCamera} icon={Camera} label="Camera" hint="Frame your pan and check it against her moments." />
        <Toggle on={voice} set={setVoice} icon={Mic} label="Voice commands" hint="Hands-free: next, repeat, check, back." />
        <Toggle on={read} set={setRead} icon={Volume2} label="Read steps aloud" hint="Then play her own clip for each step." />
        <button className="btn btn-primary mt-3 !min-h-14 w-full text-[1.05rem]" onClick={() => onStart({ camera, voice, read })}>
          <ChefHat size={19} aria-hidden /> Start cooking
        </button>
      </div>
    </div>
  )
}

/* ───────── Kitchen mode ───────── */

function Kitchen({ recipe, initial }: { recipe: Recipe; initial: { camera: boolean; voice: boolean; read: boolean } }) {
  const { api } = useApi()
  const navigate = useNavigate()
  const cards = useMemo(() => [...recipe.cards].sort((a, b) => a.order - b.order), [recipe.cards])
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [cameraOn, setCameraOn] = useState(initial.camera)
  const [voiceOn, setVoiceOn] = useState(initial.voice)
  const [readOn, setReadOn] = useState(initial.read)
  const [lang, setLang] = useState('en-IN')
  const [check, setCheck] = useState<{ status: 'idle' | 'comparing' | 'done' | 'error'; frameUrl?: string; result?: CheckResponse; error?: string }>({ status: 'idle' })
  const [toast, setToast] = useState<string | null>(null)
  const playerRef = useRef<ClipPlayerHandle>(null)
  /** Bumped on every step change / camera stop: a check that returns late is discarded. */
  const checkGen = useRef(0)
  /** Bumped on every step change: narration that finishes late must not start an old clip. */
  const stepGen = useRef(0)
  const speaker = useSpeaker()
  const cam = useCamera(cameraOn)
  const awake = useWakeLock(true)
  const card = cards[i]

  const flash = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast((t) => (t === msg ? null : t)), 1600)
  }

  const announce = useCallback(
    async (idx: number) => {
      const c = cards[idx]
      if (!c) return
      const gen = ++stepGen.current
      if (readOn) await speaker.speak(stepSpeech(c, idx, cards.length))
      if (gen !== stepGen.current) return
      if (c.clip && recipe.video?.url) playerRef.current?.play(c.clip, c.id)
    },
    [cards, readOn, speaker, recipe.video?.url],
  )

  const clearCheck = useCallback(() => {
    checkGen.current++
    setCheck((c) => {
      if (c.frameUrl) URL.revokeObjectURL(c.frameUrl)
      return { status: 'idle' }
    })
  }, [])

  useEffect(() => {
    clearCheck()
    void announce(i)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i])

  useEffect(() => {
    if (!cameraOn) clearCheck()
  }, [cameraOn, clearCheck])

  useEffect(
    () => () => {
      checkGen.current++
      speaker.cancel()
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const go = (delta: number) => {
    const next = Math.min(cards.length - 1, Math.max(0, i + delta))
    if (next === i) return
    stepGen.current++
    speaker.cancel()
    playerRef.current?.pause()
    setDir(delta)
    setI(next)
  }

  const runCheck = async () => {
    if (!cameraOn || cam.status !== 'live') {
      flash('Turn the camera on to check your pan.')
      return
    }
    if (check.status === 'comparing') return
    const gen = ++checkGen.current
    const frame = await cam.captureFrame()
    if (gen !== checkGen.current) return
    if (!frame) {
      setCheck({ status: 'error', error: 'Couldn’t read a frame from the camera.' })
      return
    }
    const frameUrl = URL.createObjectURL(frame)
    setCheck((prev) => {
      if (prev.frameUrl) URL.revokeObjectURL(prev.frameUrl)
      return { status: 'comparing', frameUrl }
    })
    try {
      const result = await api.check(recipe.id, card.id, frame)
      if (gen !== checkGen.current) return // the cook moved on; this verdict is for another step
      setCheck({ status: 'done', frameUrl, result })
      // Say the verdict first, then (if still on this step) show her reference moment.
      if (readOn) await speaker.speak(VERDICT_COPY[result.verdict].body)
      if (gen !== checkGen.current) return
      if (result.replay && recipe.video?.url) playerRef.current?.play(result.replay, card.id)
    } catch (e) {
      if (gen !== checkGen.current) return
      setCheck({ status: 'error', frameUrl, error: (e as Error).message })
    }
  }

  const onCommand = (c: Command, heard: string) => {
    haptic()
    flash(`Heard “${heard}”`)
    if (c === 'next') go(1)
    else if (c === 'back') go(-1)
    else if (c === 'repeat') void announce(i)
    else if (c === 'check') void runCheck()
    else if (c === 'play' && card.clip) playerRef.current?.play(card.clip, card.id)
    else if (c === 'stop') {
      stepGen.current++
      speaker.cancel()
      playerRef.current?.pause()
    }
  }

  const cmd = useCommandListener(voiceOn, speaker.speaking, lang, onCommand)

  // Keyboard: arrows, R, C, space.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Never steal Ctrl+C, Alt+←, typing, or keys meant for a focused control.
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.repeat) return
      if ((e.target as HTMLElement)?.closest('input,textarea,select,button,a,[role="slider"]')) return
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key.toLowerCase() === 'r') void announce(i)
      else if (e.key.toLowerCase() === 'c') void runCheck()
      else if (e.key === 'Escape') navigate(`/recipes/${recipe.id}`)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const q = quantityLabel(card.quantity)
  const qText = quantityText(card.quantity)
  const quote = card.quotes?.find((x) => x.speaker === 'Dadi') ?? card.quotes?.[0]
  const isCheckpoint = card.kind === 'checkpoint' || !!card.reference

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      {/* Top bar */}
      <header className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-6">
        <Link to={`/recipes/${recipe.id}`} className="grid size-11 place-items-center rounded-full hover:bg-surface-2" aria-label="Leave cook-along">
          <X size={20} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg leading-tight">{recipe.title}</p>
          <div className="mt-1 flex items-center gap-1" aria-label={`Step ${i + 1} of ${cards.length}`}>
            {cards.map((c, k) => (
              <button
                key={c.id}
                onClick={() => {
                  setDir(k > i ? 1 : -1)
                  setI(k)
                }}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{ width: k === i ? 28 : 12, background: k <= i ? 'var(--accent)' : 'var(--color-line-strong)' }}
                aria-label={`Go to step ${k + 1}: ${c.title}`}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {voiceOn && cmd.supported && (
            <span className={`chip hidden sm:inline-flex ${cmd.listening ? 'text-success' : 'text-ink-muted'}`} aria-live="polite">
              {cmd.listening ? <LevelBars active={cmd.listening} /> : <MicOff size={12} aria-hidden />}
              {cmd.error === 'denied' ? 'Mic off' : speaker.speaking ? 'Paused while speaking' : cmd.listening ? 'Listening' : 'Mic idle'}
            </span>
          )}
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="hidden rounded-full border border-line-strong bg-surface px-3 py-2 text-sm sm:block"
            aria-label="Command language"
          >
            {SPEECH_LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <button className="grid size-11 place-items-center rounded-full hover:bg-surface-2" onClick={() => setVoiceOn((v) => !v)} aria-pressed={voiceOn} aria-label="Voice commands">
            {voiceOn ? <Mic size={19} /> : <MicOff size={19} className="text-ink-muted" />}
          </button>
          <button className="grid size-11 place-items-center rounded-full hover:bg-surface-2" onClick={() => setReadOn((v) => !v)} aria-pressed={readOn} aria-label="Read steps aloud">
            {readOn ? <Volume2 size={19} /> : <VolumeX size={19} className="text-ink-muted" />}
          </button>
          <button className="grid size-11 place-items-center rounded-full hover:bg-surface-2" onClick={() => setCameraOn((v) => !v)} aria-pressed={cameraOn} aria-label={cameraOn ? 'Stop camera' : 'Start camera'}>
            {cameraOn ? <Camera size={19} /> : <CameraOff size={19} className="text-ink-muted" />}
          </button>
        </div>
      </header>

      {(cmd.error || (voiceOn && !cmd.supported)) && (
        <p role="alert" className="bg-warning/10 px-6 py-2 text-sm text-warning">
          {cmd.error === 'denied' ? 'Microphone access is off. Use the big buttons below, or the arrow keys.' : cmd.error ? VOICE_ERROR_COPY[cmd.error] : 'This browser can’t listen for commands. Use the big buttons below.'}
        </p>
      )}

      {/* Main */}
      <main className={`grid flex-1 gap-6 p-4 sm:p-6 ${cameraOn ? 'lg:grid-cols-[1.1fr_1fr]' : 'mx-auto w-full max-w-3xl'}`}>
        <section aria-live="polite" className="flex flex-col gap-5">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.article
              key={card.id}
              custom={dir}
              initial={{ opacity: 0, x: dir * 60, filter: 'blur(6px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)', transition: { duration: 0.42, ease: EASE.enter } }}
              exit={{ opacity: 0, x: dir * -60, transition: { duration: 0.18, ease: EASE.exit } }}
              className="card-surface grain relative overflow-hidden rounded-[2rem] p-7 sm:p-9"
            >
              <div className="flex items-baseline justify-between gap-4">
                <p className="eyebrow">
                  Step {i + 1} of {cards.length} · {KIND_LABEL[card.kind]}
                </p>
                {card.nativeTitle && (
                  <span lang="te" className="telugu text-xl text-ink-muted">
                    {card.nativeTitle}
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[1.02]">{card.title}</h2>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {qText && <span className="font-display text-5xl tabular">{qText}</span>}
                <span className={`chip ${q.tone === 'success' ? 'text-success' : q.tone === 'warning' ? 'text-warning' : 'text-ink-muted'}`}>
                  {q.mark} {q.label}
                </span>
              </div>
              <p className="mt-5 text-[1.35rem] leading-relaxed">{card.body}</p>
              {quote && (
                <blockquote className="mt-6 rounded-2xl bg-surface-2/70 p-5">
                  <p className="quote text-[1.35rem] leading-snug">“{quote.original}”</p>
                  {quote.translation && <p className="mt-1.5 text-lg text-ink-muted">{quote.translation}</p>}
                </blockquote>
              )}
              {card.why && (
                <p className="mt-5 text-lg">
                  <span className="font-semibold">Why · </span>
                  <span className="text-ink-muted">{card.why}</span>
                </p>
              )}
            </motion.article>
          </AnimatePresence>
          {card.clip && (
            <ClipPlayer
              ref={playerRef}
              video={recipe.video}
              cards={[card]}
              label={`${recipe.cookName ?? 'Her'} doing this step`}
              caption={undefined}
            />
          )}
        </section>

        {cameraOn && (
          <section aria-label="Your pan" className="flex flex-col gap-4">
            <div className="card-surface relative overflow-hidden rounded-[2rem] bg-black">
              <div className="relative aspect-[4/3]">
                <video ref={cam.videoRef} playsInline muted className="size-full object-cover" />
                {cam.status === 'live' && (
                  <>
                    {/* Framing guide: a pan outline on top of the live feed */}
                    <svg viewBox="0 0 400 300" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
                      <ellipse cx="200" cy="158" rx="128" ry="102" fill="none" stroke="white" strokeOpacity=".75" strokeWidth="2" strokeDasharray="8 8" />
                      <path d="M328 158 h56" stroke="white" strokeOpacity=".5" strokeWidth="2" strokeDasharray="6 6" />
                    </svg>
                    <p className="absolute inset-x-0 top-3 text-center text-sm font-semibold text-white drop-shadow">Fit your pan inside the outline</p>
                  </>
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
                    <Sun size={15} aria-hidden /> It’s a little dark. Move closer to the light.
                  </p>
                )}
              </div>
            </div>

            <AnimatePresence>
              {check.status !== 'idle' && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="card-surface rounded-[1.75rem] p-5"
                  role="status"
                >
                  <div className="flex gap-4">
                    {check.frameUrl && <img src={check.frameUrl} alt="The frame you sent" className="h-24 w-32 shrink-0 rounded-xl object-cover" />}
                    <div className="min-w-0">
                      {check.status === 'comparing' && (
                        <p className="flex items-center gap-2 font-semibold">
                          <Loader2 size={16} className="animate-spin" aria-hidden /> Comparing with {recipe.cookName ?? 'her'} moments…
                        </p>
                      )}
                      {check.status === 'error' && <p className="text-danger">{check.error}</p>}
                      {check.status === 'done' && check.result && (
                        <>
                          <p className="font-display text-3xl" style={{ color: VERDICT_COPY[check.result.verdict].tone }}>
                            {VERDICT_COPY[check.result.verdict].title}
                          </p>
                          <p className="mt-1 text-ink-muted">{check.result.reason || VERDICT_COPY[check.result.verdict].body}</p>
                          <p className="mt-1 text-xs text-ink-muted">“Now” means it looks similar, never that the food is safe.</p>
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {!isCheckpoint && <p className="text-center text-sm text-ink-muted">Checks work best on checkpoint steps, where her Wait and Now moments were saved.</p>}
          </section>
        )}
      </main>

      {/* Big controls */}
      <footer className="sticky bottom-0 z-30 border-t border-line bg-bg/90 px-4 py-4 backdrop-blur sm:px-6">
        <div className="mx-auto grid max-w-4xl grid-cols-4 gap-3">
          <button className="btn btn-ghost !min-h-16 flex-col !gap-0.5 !rounded-2xl text-sm" onClick={() => go(-1)} disabled={i === 0}>
            <ArrowLeft size={22} aria-hidden /> Back
          </button>
          <button className="btn btn-ghost !min-h-16 flex-col !gap-0.5 !rounded-2xl text-sm" onClick={() => void announce(i)}>
            <RotateCcw size={22} aria-hidden /> Repeat
          </button>
          <button className="btn btn-ghost !min-h-16 flex-col !gap-0.5 !rounded-2xl text-sm" onClick={() => void runCheck()} disabled={check.status === 'comparing'}>
            {check.status === 'comparing' ? <Loader2 size={22} className="animate-spin" aria-hidden /> : <ScanEye size={22} aria-hidden />} Check
          </button>
          <button className="btn btn-primary !min-h-16 flex-col !gap-0.5 !rounded-2xl text-sm" onClick={() => (i === cards.length - 1 ? navigate(`/recipes/${recipe.id}`) : go(1))}>
            <ArrowRight size={22} aria-hidden /> {i === cards.length - 1 ? 'Finish' : 'Next'}
          </button>
        </div>
        <p className="mt-2 text-center text-xs text-ink-muted">
          {awake ? 'Screen stays awake · ' : ''}Keys: ← → · R repeat · C check · Esc leave
        </p>
      </footer>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 10, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 10, x: '-50%' }}
            className="fixed bottom-32 left-1/2 z-50 rounded-full bg-ink px-4 py-2 text-sm text-bg shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function CookAlong() {
  const { id = '' } = useParams()
  const { api } = useApi()
  const state = useAsync((signal) => api.getRecipe(id, signal), [api, id])
  const [started, setStarted] = useState<{ camera: boolean; voice: boolean; read: boolean } | null>(null)

  if (state.status === 'loading')
    return (
      <div className="grid min-h-dvh place-items-center" aria-busy="true">
        <Loader2 className="animate-spin text-accent" />
      </div>
    )
  if (state.status === 'error')
    return (
      <div className="px-5 py-20">
        <ErrorState error={state.error} onRetry={state.reload} />
      </div>
    )
  if (state.data.cards.length === 0)
    return (
      <div className="px-5 py-20">
        <ErrorState error={new Error('This recipe has no steps yet.')} />
      </div>
    )
  return started ? <Kitchen recipe={state.data} initial={started} /> : <Setup recipe={state.data} onStart={setStarted} />
}
