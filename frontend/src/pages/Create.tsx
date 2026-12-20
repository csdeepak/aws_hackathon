import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Check, Copy, FileVideo, Loader2, RotateCcw, UploadCloud, X } from 'lucide-react'
import { useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { PipelineTimeline } from '../components/PipelineTimeline'
import { QCard } from '../components/QCard'
import { ErrorState } from '../components/States'
import { useApi } from '../lib/api'
import { ApiError } from '../lib/api/types'
import type { Job, Recipe } from '../lib/api/types'
import { fmtBytes, fmtTime } from '../lib/format'
import { useCopy } from '../lib/hooks'
import { EASE, SPRING, fadeUpQuick, stagger } from '../lib/motion'

const LANGS = [
  { code: 'te-IN', label: 'Telugu' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'kn-IN', label: 'Kannada' },
]

const MAX_BYTES = 2 * 1024 ** 3

function titleFromFile(name: string) {
  const base = name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim()
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : 'Family recipe'
}

/* ───────── Pick + upload ───────── */

function UploadForm() {
  const { api } = useApi()
  const navigate = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [duration, setDuration] = useState<number | null>(null)
  const [drag, setDrag] = useState(false)
  const [title, setTitle] = useState('')
  const [cook, setCook] = useState('Dadi')
  const [langs, setLangs] = useState<string[]>(['te-IN', 'en-IN'])
  const [phase, setPhase] = useState<'idle' | 'uploading' | 'starting'>('idle')
  const [progress, setProgress] = useState({ loaded: 0, total: 0, rate: 0 })
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  // Leaving the page mid-upload cancels it: nothing keeps sending in the background.
  useEffect(() => () => abortRef.current?.abort(), [])

  const choose = (f: File | undefined) => {
    if (!f) return
    setError(null)
    if (!f.type.startsWith('video/') && !f.type.startsWith('audio/')) {
      setError('Choose a video (or audio) file of the cooking session.')
      return
    }
    if (f.type && f.type !== 'video/mp4' && f.type.startsWith('video/')) {
      setError(`${f.type.replace('video/', '').toUpperCase()} may not play in every browser or transcribe. If processing fails, export it as MP4 (H.264 + AAC).`)
    }
    if (f.size > MAX_BYTES) {
      setError(`That file is ${fmtBytes(f.size)}. The limit is ${fmtBytes(MAX_BYTES)}.`)
      return
    }
    if (preview) URL.revokeObjectURL(preview)
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setDuration(null)
    setTitle((t) => t || titleFromFile(f.name))
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDrag(false)
    choose(e.dataTransfer.files?.[0])
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!file) return
    setError(null)
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setProgress({ loaded: 0, total: file.size, rate: 0 })
    try {
      setPhase('uploading')
      const upload = await api.createUpload({ filename: file.name, contentType: file.type || 'video/mp4', sizeBytes: file.size }, ctrl.signal)
      ctrl.signal.throwIfAborted()
      const started = performance.now()
      await api.putFile(
        upload,
        file,
        (p) => {
          const secs = (performance.now() - started) / 1000
          setProgress({ loaded: p.loaded, total: p.total, rate: secs > 0 ? p.loaded / secs : 0 })
        },
        ctrl.signal,
      )
      ctrl.signal.throwIfAborted()
      setPhase('starting')
      const job = await api.createJob(
        { uploadId: upload.uploadId, title: title.trim() || undefined, cookName: cook.trim() || undefined, languageHints: langs },
        ctrl.signal,
      )
      ctrl.signal.throwIfAborted()
      // Hand-off: the job owns the upload now; leaving this page must not cancel it.
      abortRef.current = null
      navigate(`/create/${job.jobId}`, { replace: false })
    } catch (err) {
      if ((err as Error).name === 'AbortError') setError('Upload cancelled. Nothing was processed.')
      else setError((err as Error).message)
      setPhase('idle')
      setProgress({ loaded: 0, total: 0, rate: 0 })
    }
  }

  const pct = progress.total ? Math.round((progress.loaded / progress.total) * 100) : 0
  const busy = phase !== 'idle'

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <AnimatePresence mode="wait">
          {!file ? (
            <motion.label
              key="drop"
              htmlFor="file"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              onDragOver={(e) => {
                e.preventDefault()
                setDrag(true)
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={onDrop}
              className={`group relative flex aspect-[4/3] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[2rem] border-2 border-dashed p-8 text-center transition-colors ${
                drag ? 'border-accent bg-accent/5' : 'border-line-strong bg-surface hover:border-accent/60'
              }`}
            >
              <motion.span animate={drag ? { y: -6, scale: 1.08 } : { y: 0, scale: 1 }} transition={SPRING.tactile} className="grid size-20 place-items-center rounded-3xl bg-surface-2 text-accent">
                <UploadCloud size={34} aria-hidden />
              </motion.span>
              <p className="font-display mt-6 text-3xl">{drag ? 'Drop it here' : 'Drop the cooking video'}</p>
              <p className="mt-2 max-w-sm text-ink-muted">One session, phone on a tripod beside the stove, her voice included. MP4 (H.264 + AAC), up to {fmtBytes(MAX_BYTES)}.</p>
              <span className="btn btn-ghost mt-6">Choose a file</span>
              <input ref={inputRef} id="file" type="file" accept="video/*,audio/*" className="sr-only" onChange={(e) => choose(e.target.files?.[0])} />
            </motion.label>
          ) : (
            <motion.div key="preview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card-surface overflow-hidden rounded-[2rem]">
              <div className="relative aspect-video bg-black">
                {preview && file.type.startsWith('video/') ? (
                  <video src={preview} controls playsInline className="size-full object-contain" onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)} />
                ) : (
                  <div className="grid size-full place-items-center text-white/70">
                    <FileVideo size={40} aria-hidden />
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3 px-5 py-4">
                <FileVideo size={20} className="shrink-0 text-accent" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold" title={file.name}>
                    {file.name}
                  </p>
                  <p className="text-sm text-ink-muted tabular">
                    {fmtBytes(file.size)}
                    {duration ? ` · ${fmtTime(duration)}` : ''} · {file.type || 'unknown type'}
                  </p>
                </div>
                {!busy && (
                  <button
                    type="button"
                    className="grid size-10 place-items-center rounded-full hover:bg-surface-2"
                    onClick={() => {
                      setFile(null)
                      setTitle('')
                    }}
                    aria-label="Remove file"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
              {phase === 'uploading' && (
                <div className="px-5 pb-5" aria-live="polite">
                  <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                    <motion.div className="h-full rounded-full bg-accent" animate={{ width: `${pct}%` }} transition={{ ease: 'linear', duration: 0.2 }} />
                  </div>
                  <p className="mt-2 flex justify-between text-sm text-ink-muted tabular">
                    <span>
                      {fmtBytes(progress.loaded)} of {fmtBytes(progress.total || file.size)}
                      {progress.rate ? ` · ${fmtBytes(progress.rate)}/s` : ''}
                    </span>
                    <span className="font-semibold text-ink">{pct}%</span>
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        {error && (
          <p role="alert" className="mt-4 rounded-2xl border border-danger/40 bg-danger/5 px-4 py-3 text-danger">
            {error}
          </p>
        )}
      </div>

      <div className="space-y-6">
        <div>
          <label htmlFor="title" className="text-sm font-semibold">
            Recipe name
          </label>
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Dadi’s Avakaya"
            disabled={busy}
            className="mt-2 w-full rounded-2xl border border-line-strong bg-surface px-4 py-3.5 text-lg outline-none transition-colors focus:border-accent"
          />
        </div>
        <div>
          <label htmlFor="cook" className="text-sm font-semibold">
            Whose recipe is it?
          </label>
          <input
            id="cook"
            value={cook}
            onChange={(e) => setCook(e.target.value)}
            placeholder="Dadi, Amma, Nani…"
            disabled={busy}
            className="mt-2 w-full rounded-2xl border border-line-strong bg-surface px-4 py-3.5 text-lg outline-none transition-colors focus:border-accent"
          />
        </div>
        <fieldset>
          <legend className="text-sm font-semibold">Languages she speaks in the video</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {LANGS.map((l) => {
              const on = langs.includes(l.code)
              return (
                <button
                  key={l.code}
                  type="button"
                  disabled={busy}
                  aria-pressed={on}
                  onClick={() =>
                    setLangs((cur) => {
                      if (on) return cur.filter((c) => c !== l.code)
                      // Kannada isn't in Transcribe's multi-language identification: it can only run on its own.
                      if (l.code === 'kn-IN') return ['kn-IN']
                      return [...cur.filter((c) => c !== 'kn-IN'), l.code]
                    })
                  }
                  className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                    on ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong hover:border-accent'
                  }`}
                >
                  {on && <Check size={14} aria-hidden />} {l.label}
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-sm text-ink-muted">
            Switching between Telugu and English mid-sentence is supported (works best with 30 s or more of speech). Kannada is transcribed only on its own,
            and numbers spoken in Telugu may not be written as digits.
          </p>
        </fieldset>
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" className="btn btn-primary !min-h-14 !px-7" disabled={!file || busy || langs.length === 0}>
            {busy ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <ArrowRight size={18} aria-hidden />}
            {phase === 'uploading' ? `Uploading ${pct}%` : phase === 'starting' ? 'Starting…' : 'Make the recipe'}
          </button>
          {phase === 'uploading' && (
            <button type="button" className="btn btn-ghost" onClick={() => abortRef.current?.abort()}>
              Cancel
            </button>
          )}
        </div>
        <p className="text-sm text-ink-muted">
          The video goes to private storage. Quantities appear only when someone says them; anything else is marked “not specified” for the family to fill
          in.
        </p>
      </div>
    </form>
  )
}

/* ───────── Processing ───────── */

function ReadyReveal({ recipeId }: { recipeId: string }) {
  const { api } = useApi()
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  useEffect(() => {
    const ctrl = new AbortController()
    api.getRecipe(recipeId, ctrl.signal).then(setRecipe).catch(() => undefined)
    return () => ctrl.abort()
  }, [api, recipeId])
  if (!recipe) return null
  const first = [...recipe.cards].sort((a, b) => a.order - b.order).slice(0, 3)
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.4, ease: EASE.enter } }} className="mt-10">
      <p className="eyebrow">Saved as</p>
      <p className="font-display mt-1 text-3xl">{recipe.title}</p>
      <p className="mb-5 mt-1 text-sm text-ink-muted">
        {recipe.cards.length} cards · reopen it any time from the{' '}
        <Link to="/library" className="font-semibold text-accent underline-offset-2 hover:underline">
          Library
        </Link>
      </p>
      <motion.div variants={stagger(0.055)} initial="hidden" animate="show" className="grid gap-4 md:grid-cols-3">
        {first.map((c, i) => (
          <motion.div key={c.id} variants={{ hidden: { opacity: 0, y: 30, rotate: -4 + i * 3 }, show: { opacity: 1, y: 0, rotate: 0, transition: SPRING.notebook } }}>
            <QCard card={c} index={i} compact />
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  )
}

function JobView({ jobId }: { jobId: string }) {
  const { api } = useApi()
  const [job, setJob] = useState<Job | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [nonce, setNonce] = useState(0)
  const [fatal, setFatal] = useState(false)
  const { copied, copy } = useCopy()

  useEffect(() => {
    let alive = true
    let timer: ReturnType<typeof setTimeout>
    let delay = 1500
    const ctrl = new AbortController()
    const tick = async () => {
      try {
        const j = await api.getJob(jobId, ctrl.signal)
        if (!alive) return
        setJob(j)
        setError(null)
        if (j.status === 'ready' || j.status === 'failed') return
        delay = Math.min(5000, delay * 1.15)
      } catch (e) {
        if (!alive || (e as Error).name === 'AbortError') return
        setError(e as Error)
        // Not found or a malformed reply won't fix itself by asking again: stop polling.
        if (e instanceof ApiError && (e.status === 404 || e.status === 400 || e.code === 'bad_response')) {
          setFatal(true)
          return
        }
        delay = Math.min(10000, delay * 2)
      }
      timer = setTimeout(tick, delay)
    }
    void tick()
    return () => {
      alive = false
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [api, jobId, nonce])

  if ((!job || fatal) && error)
    return (
      <ErrorState
        error={error}
        onRetry={() => {
          setFatal(false)
          setNonce((n) => n + 1)
        }}
        title="Can’t follow that job"
      />
    )
  if (!job) {
    return (
      <div className="card-surface rounded-[2rem] p-8" aria-busy="true">
        <div className="skeleton h-6 w-1/3" />
        <div className="skeleton mt-6 h-40 w-full" />
      </div>
    )
  }

  const ready = job.status === 'ready' && job.recipeId
  const failed = job.status === 'failed'

  return (
    <div>
      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="eyebrow">{ready ? 'Ready' : failed ? 'Stopped' : 'Working on it'}</p>
          <h2 className="mt-2 text-[clamp(2rem,4vw,3rem)] leading-tight">
            {ready ? (
              <>
                Her recipe is <em className="text-accent">ready</em>.
              </>
            ) : failed ? (
              'Something went wrong.'
            ) : (
              <>
                Listening to her, <em className="text-accent">step by step</em>.
              </>
            )}
          </h2>
          <p className="mt-3 text-ink-muted">
            {ready
              ? 'Open it to see each card with her own clip.'
              : failed
                ? (job.error?.message ?? 'Processing failed.')
                : 'This page updates by itself. You can leave and come back; the job keeps running.'}
          </p>
          <dl className="mt-6 space-y-2 text-sm">
            {[
              ['File', job.filename],
              ['Job', job.jobId],
              ['Transcription job', job.transcribeJobName],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="flex items-center gap-2">
                  <dt className="w-36 shrink-0 text-ink-muted">{k}</dt>
                  <dd className="flex min-w-0 items-center gap-1.5 font-mono text-xs">
                    <span className="truncate">{v}</span>
                    <button onClick={() => void copy(v!)} className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-surface-2" aria-label={`Copy ${k}`}>
                      {copied === v ? <Check size={13} className="text-success" /> : <Copy size={13} />}
                    </button>
                  </dd>
                </div>
              ))}
          </dl>
          {api.mode === 'demo' && <p className="chip mt-5 text-warning">Demo mode · simulated stages, no AWS calls</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            {ready && (
              <Link to={`/recipes/${job.recipeId}`} className="btn btn-primary !min-h-14 !px-7">
                Open the recipe <ArrowRight size={18} aria-hidden />
              </Link>
            )}
            {failed && (
              <Link to="/create" className="btn btn-primary">
                <RotateCcw size={16} aria-hidden /> Try another upload
              </Link>
            )}
            {error && !ready && !failed && (
              <p role="status" className="text-sm text-warning">
                Lost contact with the server, retrying… ({error.message})
              </p>
            )}
          </div>
        </div>
        <div className="card-surface rounded-[2rem] p-6 sm:p-8">
          <PipelineTimeline stages={job.stages} />
        </div>
      </div>
      {ready && <ReadyReveal recipeId={job.recipeId!} />}
    </div>
  )
}

export default function Create() {
  const { jobId } = useParams()
  // Remount on backend change so results from one connection never show under another.
  const { api } = useApi()
  return (
    <div className="mx-auto max-w-6xl px-5">
      <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="mb-10">
        <motion.p variants={fadeUpQuick} className="eyebrow">
          {jobId ? 'Processing' : 'New recipe'}
        </motion.p>
        <motion.h1 variants={fadeUpQuick} className="mt-2 text-[clamp(2.4rem,5vw,4rem)] leading-[1]">
          {jobId ? (
            <>One session, becoming a recipe.</>
          ) : (
            <>
              Keep talking, <em className="text-accent">Dadi</em>.
            </>
          )}
        </motion.h1>
        {!jobId && (
          <motion.p variants={fadeUpQuick} className="mt-4 max-w-2xl text-[1.1rem] text-ink-muted">
            Upload one cooking session. Andaaz Se finds what she said, when she said it, and turns each step into a card with her own clip.
          </motion.p>
        )}
      </motion.div>
      {jobId ? <JobView key={`${api.baseUrl}|${jobId}`} jobId={jobId} /> : <UploadForm key={api.baseUrl} />}
    </div>
  )
}
