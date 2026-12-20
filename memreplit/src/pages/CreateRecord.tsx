import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Check, Circle, Eye, FileVideo, Flag, Hourglass, Loader2, Mic, RotateCcw, Square, Sun, Undo2, UploadCloud, Video, X, MonitorPlay as Youtube, Link as LinkIcon } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useApi } from '../lib/api'
import type { Marker, YoutubePreview } from '../lib/api/types'
import { fmtBytes, fmtTime } from '../lib/format'
import { useWakeLock } from '../lib/hooks'
import { EASE, fadeUpQuick, stagger } from '../lib/motion'
import { RECORDER_COPY, useRecorder, type Take } from '../lib/recorder'

const MAX_SEC = 30 * 60
const MAX_BYTES = 480 * 1024 ** 2
const LANGS = [
  { code: 'te-IN', label: 'Telugu' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'kn-IN', label: 'Kannada' },
]

const MARK_META: Record<Marker['kind'], { label: string; icon: typeof Flag; tone: string; help: string }> = {
  step: { label: 'Mark step', icon: Flag, tone: 'var(--accent-2)', help: 'A new step starts' },
  wait: { label: 'Mark Wait', icon: Hourglass, tone: 'var(--warning)', help: 'This is “not yet”' },
  now: { label: 'Mark Now', icon: Eye, tone: 'var(--success)', help: 'This is “ready”' },
}

/** Brightness (0–1) of the live preview, from real pixels, once a second. */
function usePreviewBrightness(video: React.RefObject<HTMLVideoElement | null>, on: boolean) {
  const [b, setB] = useState<number | null>(null)
  useEffect(() => {
    if (!on) return
    const c = document.createElement('canvas')
    c.width = 32
    c.height = 18
    const ctx = c.getContext('2d', { willReadFrequently: true })
    const t = setInterval(() => {
      const v = video.current
      if (!ctx || !v || v.readyState < 2) return
      ctx.drawImage(v, 0, 0, c.width, c.height)
      const d = ctx.getImageData(0, 0, c.width, c.height).data
      let sum = 0
      for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
      setB(sum / (d.length / 4) / 255)
    }, 1000)
    return () => clearInterval(t)
  }, [video, on])
  return b
}

function PanOutline({ label }: { label?: string }) {
  return (
    <>
      <svg viewBox="0 0 400 225" className="pointer-events-none absolute inset-0 size-full" aria-hidden preserveAspectRatio="xMidYMid meet">
        <ellipse cx="200" cy="118" rx="118" ry="80" fill="none" stroke="white" strokeOpacity=".8" strokeWidth="1.6" strokeDasharray="7 7" />
        <path d="M318 118 h60" stroke="white" strokeOpacity=".55" strokeWidth="1.6" strokeDasharray="5 6" />
      </svg>
      {label && <p className="absolute inset-x-0 top-3 text-center text-sm font-semibold text-white drop-shadow">{label}</p>}
    </>
  )
}

function Details({ take, file, onBack }: { take: Take | null; file: File | null; onBack: () => void }) {
  const { api } = useApi()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [cook, setCook] = useState('Dadi')
  const [langs, setLangs] = useState(['te-IN', 'en-IN'])
  const [phase, setPhase] = useState<'idle' | 'uploading' | 'starting'>('idle')
  const [progress, setProgress] = useState({ loaded: 0, total: 0 })
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  useEffect(() => () => abortRef.current?.abort(), [])

  const blob = take?.blob ?? file
  const filename = take?.filename ?? file?.name ?? 'recording.webm'
  const size = blob?.size ?? 0

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!blob || !title.trim()) return
    setError(null)
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setPhase('uploading')
    try {
      const { jobId } = await api.uploadRecording(
        { file: blob, filename, title: title.trim(), cookName: cook.trim() || undefined, languageHints: langs, markers: take?.markers ?? [] },
        (p) => setProgress(p),
        ctrl.signal,
      )
      abortRef.current = null
      navigate(`/create/${encodeURIComponent(jobId)}`)
    } catch (err) {
      // The recording stays in this page, so a retry doesn't need a re-cook.
      setError((err as Error).name === 'AbortError' ? 'Upload cancelled. Your recording is still here.' : `${(err as Error).message} Your recording is still here; try again.`)
      setPhase('idle')
    }
  }
  const pct = progress.total ? Math.round((progress.loaded / progress.total) * 100) : 0

  return (
    <form onSubmit={submit} className="card-surface space-y-5 rounded-[2rem] p-6 sm:p-7">
      <div className="flex items-center gap-3">
        <FileVideo size={20} className="text-accent" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{filename}</p>
          <p className="text-sm text-ink-muted tabular">
            {fmtBytes(size)}
            {take ? ` · ${fmtTime(take.durationSec)} · ${take.markers.length} marks` : ''}
          </p>
        </div>
        {phase === 'idle' && (
          <button type="button" onClick={onBack} className="btn btn-ghost !min-h-10 !px-3 text-sm">
            <RotateCcw size={14} aria-hidden /> Change
          </button>
        )}
      </div>
      <div>
        <label htmlFor="title" className="text-sm font-semibold">
          Recipe name
        </label>
        <input id="title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Dadi’s Avakaya" disabled={phase !== 'idle'} className="mt-2 w-full rounded-2xl border border-line-strong bg-bg/60 px-4 py-3.5 text-lg outline-none focus:border-accent" />
      </div>
      <div>
        <label htmlFor="cook" className="text-sm font-semibold">
          Whose recipe is it?
        </label>
        <input id="cook" value={cook} onChange={(e) => setCook(e.target.value)} disabled={phase !== 'idle'} className="mt-2 w-full rounded-2xl border border-line-strong bg-bg/60 px-4 py-3.5 text-lg outline-none focus:border-accent" />
      </div>
      <fieldset>
        <legend className="text-sm font-semibold">Languages she speaks</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {LANGS.map((l) => {
            const on = langs.includes(l.code)
            return (
              <button
                key={l.code}
                type="button"
                aria-pressed={on}
                disabled={phase !== 'idle'}
                onClick={() => setLangs((cur) => (on ? cur.filter((c) => c !== l.code) : l.code === 'kn-IN' ? ['kn-IN'] : [...cur.filter((c) => c !== 'kn-IN'), l.code]))}
                className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${on ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong hover:border-accent'}`}
              >
                {on && <Check size={14} aria-hidden />} {l.label}
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-sm text-ink-muted">Telugu and English can switch mid-sentence. Kannada runs on its own.</p>
      </fieldset>
      {phase === 'uploading' && (
        <div aria-live="polite">
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <motion.div className="h-full bg-accent" animate={{ width: `${pct}%` }} transition={{ ease: 'linear', duration: 0.2 }} />
          </div>
          <p className="mt-1 text-sm text-ink-muted tabular">
            {fmtBytes(progress.loaded)} of {fmtBytes(progress.total || size)} · {pct}%
          </p>
        </div>
      )}
      {error && (
        <p role="alert" className="rounded-2xl border border-danger/40 bg-danger/5 px-4 py-3 text-danger">
          {error}{' '}
          {take && (
            <a className="font-semibold underline" href={take.url} download={take.filename}>
              Download the recording
            </a>
          )}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn btn-primary !min-h-14 !px-7" disabled={!blob || !title.trim() || phase !== 'idle' || langs.length === 0}>
          {phase !== 'idle' ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <ArrowRight size={18} aria-hidden />}
          {phase === 'uploading' ? `Uploading ${pct}%` : 'Make the recipe'}
        </button>
        {phase === 'uploading' && (
          <button type="button" className="btn btn-ghost" onClick={() => abortRef.current?.abort()}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

function Recorder({ onTake }: { onTake: (t: Take) => void }) {
  const rec = useRecorder({ video: true, maxSec: MAX_SEC, maxBytes: MAX_BYTES, filenameBase: 'memreplit-cook', revokeOnUnmount: false })
  const live = rec.status === 'ready' || rec.status === 'recording'
  const brightness = usePreviewBrightness(rec.previewRef, live)
  const [heard, setHeard] = useState(false)
  const [toast, setToast] = useState<{ i: number; m: Marker } | null>(null)
  useWakeLock(rec.status === 'recording')

  useEffect(() => {
    if (rec.level > 0.04) setHeard(true)
  }, [rec.level])
  useEffect(() => {
    if (rec.take) onTake(rec.take)
  }, [rec.take, onTake])

  const lowLight = brightness != null && brightness < 0.18
  const checks = [
    { ok: live, label: 'Camera and microphone on' },
    { ok: live && !lowLight && brightness != null, label: lowLight ? 'Too dark: move the pan towards the light' : 'Enough light on the pan' },
    { ok: heard, label: heard ? 'We can hear her' : 'Say one sentence to test the sound' },
    { ok: null, label: 'Tripod steady, beside the stove, away from flame and steam' },
    { ok: null, label: 'The whole pan inside the outline' },
  ]
  const mark = (kind: Marker['kind']) => {
    rec.mark(kind)
    setToast({ i: rec.markers.length, m: { kind, atSec: rec.elapsed } })
    setTimeout(() => setToast((t) => (t && t.i === rec.markers.length ? null : t)), 3000)
  }

  const blocked = rec.status === 'denied' || rec.status === 'unavailable' || rec.status === 'unsupported' || rec.status === 'error'

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
      <div className="card-surface relative overflow-hidden rounded-[2rem] bg-black">
        <div className="relative aspect-video">
          <video ref={rec.previewRef} playsInline muted className="size-full object-cover" />
          {live && <PanOutline label="Keep the whole pan inside the outline" />}
          {!live && (
            <div className="absolute inset-0 grid place-items-center p-6 text-center text-white">
              <div>
                {rec.status === 'requesting' ? <Loader2 className="mx-auto mb-3 animate-spin" aria-hidden /> : <Video className="mx-auto mb-3 opacity-80" size={34} aria-hidden />}
                <p className="font-display text-2xl">{blocked ? 'Camera unavailable' : 'Set up beside her stove'}</p>
                <p className="mx-auto mt-2 max-w-sm text-sm text-white/70">{blocked ? RECORDER_COPY[rec.status as keyof typeof RECORDER_COPY] : 'The phone on a tripod, angled down at the pan, not over the flame.'}</p>
                {!blocked && rec.status !== 'requesting' && (
                  <button className="btn btn-primary mt-5" onClick={() => void rec.open()}>
                    <Video size={17} aria-hidden /> Turn on camera and microphone
                  </button>
                )}
              </div>
            </div>
          )}
          {lowLight && live && (
            <p className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-xl bg-black/65 px-3 py-2 text-sm text-white">
              <Sun size={15} aria-hidden /> It’s a little dark. Move the pan towards the light.
            </p>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="card-surface rounded-[1.75rem] p-6">
          <p className="eyebrow">Before you record</p>
          <ul className="mt-3 space-y-2.5">
            {checks.map((c) => (
              <li key={c.label} className="flex items-start gap-3 text-[0.98rem]">
                <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${c.ok ? 'bg-success text-white' : c.ok === false ? 'bg-surface-2 text-ink-muted' : 'border border-line-strong text-ink-muted'}`}>
                  {c.ok ? <Check size={14} strokeWidth={3} /> : <Circle size={6} fill="currentColor" />}
                </span>
                <span className={c.ok ? '' : 'text-ink-muted'}>{c.label}</span>
              </li>
            ))}
          </ul>
          {live && (
            <div className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
              <Mic size={15} aria-hidden />
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                <span className="block h-full rounded-full bg-success transition-[width] duration-75" style={{ width: `${Math.min(100, rec.level * 160)}%` }} />
              </span>
            </div>
          )}
        </div>
        <div className="rounded-[1.75rem] border border-dashed border-accent/40 bg-accent/5 p-5 text-[0.98rem]">
          <p className="font-semibold">Ask her to say three things as she cooks</p>
          <p className="mt-1 text-ink-muted">What she adds · why she adds it · how she knows it’s time. Tap Wait when she shows “not yet”, and Now when she shows “ready”.</p>
        </div>
        <button className="btn btn-primary !min-h-16 w-full text-lg" disabled={!live} onClick={rec.start}>
          <span className="size-3.5 rounded-full bg-current" aria-hidden /> Start recording
        </button>
      </div>

      {/* Full-screen recording mode */}
      <AnimatePresence>
        {rec.status === 'recording' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] flex flex-col bg-black text-white" role="dialog" aria-label="Recording">
            <div className="relative min-h-0 flex-1">
              <video
                ref={(el) => {
                  if (el && rec.previewRef.current?.srcObject && el.srcObject !== rec.previewRef.current.srcObject) {
                    el.srcObject = rec.previewRef.current.srcObject
                    void el.play().catch(() => undefined)
                  }
                }}
                playsInline
                muted
                className="size-full object-contain"
              />
              <PanOutline />
              <div className="absolute left-4 top-4 flex items-center gap-3 rounded-full bg-black/60 px-4 py-2 backdrop-blur">
                <span className="size-3 animate-pulse rounded-full bg-red-500" aria-hidden />
                <span className="font-semibold tabular" aria-live="off">
                  {fmtTime(rec.elapsed)}
                </span>
                <span className="text-xs text-white/60 tabular">
                  of {fmtTime(MAX_SEC)} · {fmtBytes(rec.bytes)} of {fmtBytes(MAX_BYTES)}
                </span>
                <span className="ml-1 inline-flex h-4 items-end gap-[3px]" aria-hidden>
                  {[0.6, 1, 0.8].map((k, i) => (
                    <span key={i} className="w-[3px] rounded-full bg-white" style={{ height: `${Math.max(20, Math.min(100, rec.level * k * 260))}%` }} />
                  ))}
                </span>
              </div>
              {rec.markers.length > 0 && (
                <p className="absolute right-4 top-4 rounded-full bg-black/60 px-3 py-1.5 text-sm backdrop-blur">{rec.markers.length} marks</p>
              )}
              <AnimatePresence>
                {toast && (
                  <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black shadow-xl">
                    {MARK_META[toast.m.kind].label.replace('Mark ', '')} marked at {fmtTime(toast.m.atSec)}
                    <button
                      className="flex items-center gap-1 text-black/70 underline"
                      onClick={() => {
                        rec.removeMarker(toast.i)
                        setToast(null)
                      }}
                    >
                      <Undo2 size={13} aria-hidden /> Undo
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="grid grid-cols-4 gap-3 border-t border-white/15 bg-black p-4">
              {(Object.keys(MARK_META) as Marker['kind'][]).map((k) => {
                const M = MARK_META[k]
                return (
                  <button key={k} onClick={() => mark(k)} className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border border-white/20 bg-white/5 text-sm font-semibold active:scale-[.98]">
                    <M.icon size={22} style={{ color: M.tone }} aria-hidden />
                    {M.label}
                    <span className="text-[0.7rem] font-normal text-white/60">{M.help}</span>
                  </button>
                )
              })}
              <button onClick={rec.stop} className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl bg-red-600 text-sm font-bold active:scale-[.98]">
                <Square size={22} fill="currentColor" aria-hidden /> Stop
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function TakeReview({ take, onRedo, onUse }: { take: Take; onRedo: () => void; onUse: () => void }) {
  const [markers, setMarkers] = useState(take.markers)
  const tooBig = take.blob.size > MAX_BYTES
  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
      <div className="card-surface overflow-hidden rounded-[2rem]">
        <video src={take.url} controls playsInline className="aspect-video w-full bg-black" />
      </div>
      <div className="card-surface rounded-[1.75rem] p-6">
        <p className="eyebrow">Her recording</p>
        <p className="font-display mt-1 text-3xl tabular">{fmtTime(take.durationSec)}</p>
        <p className="text-sm text-ink-muted">
          {fmtBytes(take.blob.size)} · {take.mimeType.split(';')[0]}
        </p>
        {tooBig && <p className="mt-2 text-sm text-danger">Over {fmtBytes(MAX_BYTES)}. Record a shorter session.</p>}
        <p className="eyebrow mt-6">Your marks ({markers.length})</p>
        {markers.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">No marks. You can still pick her Wait and Now moments in Review.</p>
        ) : (
          <ul className="mt-2 max-h-48 space-y-1.5 overflow-y-auto">
            {markers.map((m, i) => (
              <li key={i} className="flex items-center gap-3 rounded-xl bg-surface-2/60 px-3 py-1.5 text-sm">
                <span className="font-mono tabular">{fmtTime(m.atSec)}</span>
                <span className="font-semibold" style={{ color: MARK_META[m.kind].tone }}>
                  {MARK_META[m.kind].label.replace('Mark ', '')}
                </span>
                <button
                  className="ml-auto grid size-7 place-items-center rounded-full hover:bg-surface"
                  aria-label="Remove this mark"
                  onClick={() => {
                    const next = markers.filter((_, j) => j !== i)
                    setMarkers(next)
                    take.markers = next
                  }}
                >
                  <X size={13} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          <a className="btn btn-ghost" href={take.url} download={take.filename}>
            Download a copy
          </a>
          <button className="btn btn-primary" onClick={onUse} disabled={tooBig}>
            <Check size={17} aria-hidden /> Use this recording
          </button>
          <button className="btn btn-ghost" onClick={onRedo}>
            <RotateCcw size={16} aria-hidden /> Record again
          </button>
        </div>
      </div>
    </div>
  )
}

function UploadPicker({ onFile }: { onFile: (f: File) => void }) {
  const [drag, setDrag] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const choose = (f?: File) => {
    if (!f) return
    if (!/^(video|audio)\//.test(f.type)) return setError('Choose a video (MP4, MOV or WebM).')
    if (f.size > 500 * 1024 ** 2) return setError('That file is over 500 MB.')
    onFile(f)
  }
  return (
    <label
      onDragOver={(e: DragEvent) => {
        e.preventDefault()
        setDrag(true)
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e: DragEvent) => {
        e.preventDefault()
        setDrag(false)
        choose(e.dataTransfer.files?.[0])
      }}
      className={`flex aspect-[16/8] cursor-pointer flex-col items-center justify-center rounded-[2rem] border-2 border-dashed p-8 text-center transition-colors ${drag ? 'border-accent bg-accent/5' : 'border-line-strong bg-surface hover:border-accent/60'}`}
    >
      <UploadCloud size={34} className="text-accent" aria-hidden />
      <p className="font-display mt-4 text-3xl">{drag ? 'Drop it here' : 'Drop a cooking video'}</p>
      <p className="mt-2 text-ink-muted">Already recorded on a phone? MP4, MOV or WebM, up to 500 MB.</p>
      <span className="btn btn-ghost mt-5">Choose a file</span>
      <input type="file" accept="video/*" className="sr-only" onChange={(e) => choose(e.target.files?.[0])} />
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
    </label>
  )
}

const YT_STEPS = ['Fetching the video from YouTube', 'Saving it to Amazon S3', 'Starting Amazon Transcribe']

function YoutubePicker() {
  const { api } = useApi()
  const navigate = useNavigate()
  const [url, setUrl] = useState('')
  const [preview, setPreview] = useState<YoutubePreview | null>(null)
  const [title, setTitle] = useState('')
  const [cook, setCook] = useState('Dadi')
  const [rights, setRights] = useState(false)
  const [phase, setPhase] = useState<'idle' | 'looking' | 'importing'>('idle')
  const [tick, setTick] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  useEffect(() => () => abortRef.current?.abort(), [])
  useEffect(() => {
    if (phase !== 'importing') return
    const t = setInterval(() => setTick((n) => Math.min(n + 1, YT_STEPS.length - 1)), 6000)
    return () => clearInterval(t)
  }, [phase])

  const lookUp = async (e: FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return
    setError(null)
    setPreview(null)
    setPhase('looking')
    const ctrl = new AbortController()
    abortRef.current = ctrl
    try {
      const p = await api.previewYoutube(url.trim(), ctrl.signal)
      setPreview(p)
      setTitle((t) => t || p.title.slice(0, 80))
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setError((err as Error).message)
    } finally {
      setPhase('idle')
    }
  }

  const make = async () => {
    if (!preview || !rights || !title.trim()) return
    setError(null)
    setTick(0)
    setPhase('importing')
    const ctrl = new AbortController()
    abortRef.current = ctrl
    try {
      const { jobId } = await api.importYoutube({ url: url.trim(), title: title.trim(), cookName: cook.trim() || undefined, rights }, ctrl.signal)
      abortRef.current = null
      navigate(`/create/${encodeURIComponent(jobId)}`)
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setError((err as Error).message)
      setPhase('idle')
    }
  }

  const tooLong = !!preview?.durationSec && preview.durationSec > preview.maxSec
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div className="card-surface relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-[2rem] bg-surface-2">
        {preview ? (
          <>
            <img src={preview.thumbnail} alt="" className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 text-white">
              <p className="font-display text-2xl leading-tight">{preview.title}</p>
              <p className="mt-1 text-sm opacity-85">
                {preview.channel}
                {preview.durationSec ? ` · ${fmtTime(preview.durationSec)}` : ''}
              </p>
            </div>
          </>
        ) : (
          <>
            <Youtube size={44} className="text-accent" aria-hidden />
            <p className="font-display mt-3 text-3xl">Paste her YouTube video</p>
            <p className="mt-2 max-w-sm text-center text-ink-muted">A family channel, an unlisted upload, a Short. We fetch it and make the same cards as an upload.</p>
          </>
        )}
        {phase === 'importing' && (
          <div className="absolute inset-0 grid place-items-center bg-bg/85 backdrop-blur-sm">
            <div className="text-center">
              <Loader2 size={30} className="mx-auto animate-spin text-accent" aria-hidden />
              <ol className="mt-4 space-y-1.5 text-left text-sm">
                {YT_STEPS.map((s, k) => (
                  <li key={s} className={`flex items-center gap-2 ${k < tick ? 'text-success' : k === tick ? 'font-semibold' : 'text-ink-muted'}`}>
                    {k < tick ? <Check size={14} aria-hidden /> : <Circle size={10} aria-hidden />} {s}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>

      <div className="card-surface rounded-[2rem] p-6 sm:p-8">
        <form onSubmit={lookUp}>
          <label className="text-sm font-semibold" htmlFor="yt-url">
            YouTube link
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="yt-url"
              type="url"
              inputMode="url"
              value={url}
              onChange={(e) => (setUrl(e.target.value), setPreview(null))}
              placeholder="https://youtu.be/…"
              className="min-w-0 flex-1 rounded-2xl border border-line-strong bg-surface px-4 py-3"
              disabled={phase !== 'idle'}
              required
            />
            <button className="btn btn-ghost" disabled={phase !== 'idle' || !url.trim()}>
              {phase === 'looking' ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <LinkIcon size={16} aria-hidden />} Look up
            </button>
          </div>
        </form>

        {preview && (
          <div className="mt-6 space-y-4">
            {tooLong && (
              <p role="alert" className="rounded-2xl bg-warning/10 p-3 text-sm text-warning">
                This video is {fmtTime(preview.durationSec ?? 0)} long. The limit is {Math.round(preview.maxSec / 60)} minutes.
              </p>
            )}
            <div>
              <label className="text-sm font-semibold" htmlFor="yt-title">
                Recipe name
              </label>
              <input id="yt-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} className="mt-2 w-full rounded-2xl border border-line-strong bg-surface px-4 py-3" required />
            </div>
            <div>
              <label className="text-sm font-semibold" htmlFor="yt-cook">
                Whose recipe is it?
              </label>
              <input id="yt-cook" value={cook} onChange={(e) => setCook(e.target.value)} maxLength={80} className="mt-2 w-full rounded-2xl border border-line-strong bg-surface px-4 py-3" />
            </div>
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} className="mt-1 size-4 accent-[var(--accent)]" />
              <span>This is our family’s video, or I have permission to use it. MemReplit keeps a private copy to make the cards.</span>
            </label>
            <button type="button" onClick={make} className="btn btn-primary w-full" disabled={phase !== 'idle' || !rights || !title.trim() || tooLong}>
              {phase === 'importing' ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <ArrowRight size={16} aria-hidden />} Make the recipe
            </button>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-4 text-sm text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}

export default function CreateRecord() {
  const [mode, setMode] = useState<'record' | 'upload' | 'youtube'>('record')
  const [take, setTake] = useState<Take | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [stage, setStage] = useState<'capture' | 'review' | 'details'>('capture')
  const [recKey, setRecKey] = useState(0)
  const fileUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  // The page owns the take once recording stops: release it when the page goes away.
  const takeUrl = useRef<string | null>(null)
  takeUrl.current = take?.url ?? null
  useEffect(() => () => void (takeUrl.current && URL.revokeObjectURL(takeUrl.current)), [])
  useEffect(() => () => void (fileUrl && URL.revokeObjectURL(fileUrl)), [fileUrl])

  return (
    <div className="mx-auto max-w-6xl px-5">
      <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <motion.p variants={fadeUpQuick} className="eyebrow">
            Part 1 · Create a recipe
          </motion.p>
          <motion.h1 variants={fadeUpQuick} className="mt-2 text-[clamp(2.3rem,5vw,3.8rem)] leading-[1]">
            {stage === 'details' ? 'Name her recipe.' : stage === 'review' ? 'Check the recording.' : (
              <>
                Keep talking, <em className="text-accent">Dadi</em>.
              </>
            )}
          </motion.h1>
        </div>
        {stage === 'capture' && (
          <motion.div variants={fadeUpQuick} role="tablist" aria-label="How to add the cook" className="flex gap-1 rounded-full bg-surface-2 p-1">
            {(['record', 'upload', 'youtube'] as const).map((m) => (
              <button
                key={m}
                role="tab"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${mode === m ? 'bg-surface text-ink shadow' : 'text-ink-muted hover:text-ink'}`}
              >
                {m === 'record' ? 'Record with camera' : m === 'upload' ? 'Upload a video' : 'YouTube link'}
              </button>
            ))}
          </motion.div>
        )}
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div key={`${stage}-${mode}-${recKey}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: EASE.enter } }} exit={{ opacity: 0 }}>
          {stage === 'capture' && mode === 'record' && (
            <Recorder
              onTake={(t) => {
                setTake(t)
                setStage('review')
              }}
            />
          )}
          {stage === 'capture' && mode === 'youtube' && <YoutubePicker />}
          {stage === 'capture' && mode === 'upload' && (
            <UploadPicker
              onFile={(f) => {
                setFile(f)
                setTake(null)
                setStage('details')
              }}
            />
          )}
          {stage === 'review' && take && (
            <TakeReview
              take={take}
              onRedo={() => {
                URL.revokeObjectURL(take.url)
                setTake(null)
                setRecKey((k) => k + 1)
                setStage('capture')
              }}
              onUse={() => setStage('details')}
            />
          )}
          {stage === 'details' && (
            <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
              {take ? <video src={take.url} controls playsInline className="card-surface aspect-video w-full rounded-[2rem] bg-black" /> : fileUrl && <video src={fileUrl} controls playsInline className="card-surface aspect-video w-full rounded-[2rem] bg-black" />}
              <Details
                take={take}
                file={file}
                onBack={() => {
                  setStage(take ? 'review' : 'capture')
                  if (!take) setFile(null)
                }}
              />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
