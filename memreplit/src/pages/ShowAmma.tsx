import { motion } from 'motion/react'
import { ArrowLeft, Check, Eye, Hourglass, Loader2, Mic, Play, RotateCcw, Send, Square, UploadCloud, Video } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ErrorState } from '../components/States'
import { useApi } from '../lib/api'
import type { Attempt, Recipe, Reply } from '../lib/api/types'
import { fmtDate, fmtTime } from '../lib/format'
import { useAsync } from '../lib/hooks'
import { fadeUpQuick, stagger } from '../lib/motion'
import { RECORDER_COPY, useRecorder } from '../lib/recorder'

function MediaPlayer({ recipeId, mediaId, kind }: { recipeId: string; mediaId?: string; kind: 'video' | 'audio' }) {
  const { api } = useApi()
  const [url, setUrl] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  if (!mediaId) return <p className="text-sm text-ink-muted">No recording attached.</p>
  if (!url)
    return (
      <button
        className="btn btn-ghost !min-h-10 text-sm"
        onClick={() =>
          api
            .mediaUrl(recipeId, mediaId)
            .then(setUrl)
            .catch((e: Error) => setErr(e.message))
        }
      >
        <Play size={14} aria-hidden /> {kind === 'video' ? 'Watch' : 'Listen'}
        {err && <span className="text-danger"> · {err}</span>}
      </button>
    )
  return kind === 'video' ? <video src={url} controls autoPlay playsInline className="aspect-video w-full rounded-2xl bg-black" /> : <audio src={url} controls autoPlay className="w-full" />
}

function AttemptRecorder({ recipe, onSaved }: { recipe: Recipe; onSaved: (a: Attempt) => void }) {
  const { api } = useApi()
  const steps = [...recipe.cards].sort((a, b) => a.order - b.order)
  const [cardId, setCardId] = useState(() => steps.find((c) => c.checkpoint)?.id ?? steps[0]?.id ?? '')
  const rec = useRecorder({ video: true, maxSec: 30, filenameBase: 'attempt' })
  const [file, setFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const blob = rec.take?.blob ?? file
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview])

  const send = async () => {
    if (!blob) return
    setSaving(true)
    setError(null)
    try {
      const a = await api.addAttempt(recipe.id, cardId, blob, rec.take?.filename ?? file?.name ?? 'attempt.webm')
      onSaved(a)
      rec.discard()
      setFile(null)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const live = rec.status === 'ready' || rec.status === 'recording'
  return (
    <div className="card-surface rounded-[2rem] p-6">
      <p className="eyebrow">1 · Your attempt</p>
      <h2 className="mt-1 text-2xl">Show her where it went wrong</h2>
      <label className="mt-4 block text-sm font-semibold">
        Which step?
        <select value={cardId} onChange={(e) => setCardId(e.target.value)} className="mt-1.5 w-full rounded-xl border border-line-strong bg-bg/60 px-3 py-2.5">
          {steps.map((c, i) => (
            <option key={c.id} value={c.id}>
              {i + 1}. {c.title}
            </option>
          ))}
        </select>
      </label>
      <div className="relative mt-4 overflow-hidden rounded-2xl bg-black">
        {rec.take ? (
          <video src={rec.take.url} controls playsInline className="aspect-video w-full" />
        ) : preview ? (
          <video src={preview} controls playsInline className="aspect-video w-full" />
        ) : (
          <div className="relative aspect-video">
            <video ref={rec.previewRef} playsInline muted className="size-full object-cover" />
            {!live && (
              <div className="absolute inset-0 grid place-items-center p-4 text-center text-white/85">
                <p className="text-sm">{rec.status === 'denied' || rec.status === 'unavailable' || rec.status === 'unsupported' || rec.status === 'error' ? RECORDER_COPY[rec.status] : 'Up to 30 seconds of your pan, from the same angle as hers.'}</p>
              </div>
            )}
            {rec.status === 'recording' && (
              <p className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-sm text-white tabular">
                <span className="size-2.5 animate-pulse rounded-full bg-red-500" /> {fmtTime(rec.elapsed)} / 0:30
              </p>
            )}
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {!blob && rec.status !== 'recording' && (
          <>
            <button className="btn btn-ghost" onClick={() => (live ? rec.start() : void rec.open())}>
              <Video size={16} aria-hidden /> {live ? 'Record' : 'Turn on camera'}
            </button>
            <label className="btn btn-ghost cursor-pointer">
              <UploadCloud size={16} aria-hidden /> Upload a clip
              <input
                type="file"
                accept="video/*"
                className="sr-only"
                onChange={(e) => {
                  if (!e.target.files?.[0]) return
                  rec.release() // switching to an upload turns the camera off
                  setFile(e.target.files[0])
                }}
              />
            </label>
          </>
        )}
        {rec.status === 'recording' && (
          <button className="btn bg-red-600 text-white" onClick={rec.stop}>
            <Square size={15} fill="currentColor" aria-hidden /> Stop
          </button>
        )}
        {blob && (
          <>
            <button className="btn btn-primary" onClick={() => void send()} disabled={saving || !cardId}>
              {saving ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Send size={16} aria-hidden />} Send to {recipe.cookName ?? 'Amma'}
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => {
                rec.discard()
                setFile(null)
              }}
            >
              <RotateCcw size={16} aria-hidden /> Redo
            </button>
          </>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

function ReplyRecorder({ recipe, attempt, onSaved }: { recipe: Recipe; attempt: Attempt; onSaved: (r: Reply) => void }) {
  const { api } = useApi()
  const rec = useRecorder({ video: false, maxSec: 60, filenameBase: 'reply' })
  const [when, setWhen] = useState<'wait' | 'now'>('wait')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const card = recipe.cards.find((c) => c.id === attempt.cardId)
  const save = async () => {
    if (!rec.take) return
    setSaving(true)
    setError(null)
    try {
      const r = await api.addReply(recipe.id, { cardId: attempt.cardId, when, attemptId: attempt.id, audio: rec.take.blob, filename: rec.take.filename, version: card?.checkpoint?.version })
      onSaved(r)
      rec.discard()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }
  return (
    <div className="mt-3 rounded-2xl bg-surface-2/60 p-4">
      <p className="text-sm font-semibold">{recipe.cookName ?? 'Amma'}’s reply</p>
      {rec.take ? (
        <audio src={rec.take.url} controls className="mt-2 w-full" />
      ) : rec.status === 'recording' ? (
        <p className="mt-2 flex items-center gap-3 text-sm tabular">
          <span className="size-2.5 animate-pulse rounded-full bg-red-500" /> Recording {fmtTime(rec.elapsed)} / 1:00
          <span className="h-2 w-24 overflow-hidden rounded-full bg-surface">
            <span className="block h-full bg-success" style={{ width: `${Math.min(100, rec.level * 160)}%` }} />
          </span>
        </p>
      ) : (
        <p className="mt-1 text-sm text-ink-muted">{rec.status === 'denied' || rec.status === 'unavailable' ? RECORDER_COPY[rec.status] : 'Talk to her about her pan, in your own words.'}</p>
      )}
      <fieldset className="mt-3">
        <legend className="text-sm text-ink-muted">Play this when her pan looks like:</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {(['wait', 'now'] as const).map((w) => (
            <button key={w} type="button" aria-pressed={when === w} onClick={() => setWhen(w)} className={`chip !py-1.5 ${when === w ? 'bg-accent !border-accent text-accent-ink' : 'text-ink-muted'}`}>
              {w === 'wait' ? <Hourglass size={12} aria-hidden /> : <Eye size={12} aria-hidden />} {w === 'wait' ? 'This mistake (Wait)' : 'Ready (Now)'}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="mt-3 flex flex-wrap gap-2">
        {!rec.take && rec.status !== 'recording' && (
          <button className="btn btn-ghost !min-h-10 text-sm" onClick={() => (rec.status === 'ready' ? rec.start() : void rec.open().then(() => undefined))}>
            <Mic size={15} aria-hidden /> {rec.status === 'ready' ? 'Start recording' : 'Turn on microphone'}
          </button>
        )}
        {rec.status === 'recording' && (
          <button className="btn !min-h-10 bg-red-600 text-sm text-white" onClick={rec.stop}>
            <Square size={13} fill="currentColor" aria-hidden /> Stop
          </button>
        )}
        {rec.take && (
          <>
            <button className="btn btn-primary !min-h-10 text-sm" onClick={() => void save()} disabled={saving}>
              {saving ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Check size={15} aria-hidden />} Pin to this step
            </button>
            <button className="btn btn-ghost !min-h-10 text-sm" onClick={rec.discard}>
              <RotateCcw size={14} aria-hidden /> Redo
            </button>
          </>
        )}
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  )
}

function Body({ recipe }: { recipe: Recipe }) {
  const [attempts, setAttempts] = useState<Attempt[]>(recipe.attempts ?? [])
  const [replies, setReplies] = useState<Reply[]>(recipe.replies ?? [])
  const title = (id: string) => recipe.cards.find((c) => c.id === id)?.title ?? id
  return (
    <div className="mx-auto max-w-6xl px-5">
      <Link to={`/recipes/${recipe.id}`} className="link-underline inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft size={15} aria-hidden /> Back to the recipe
      </Link>
      <motion.div variants={stagger(0.06)} initial="hidden" animate="show">
        <motion.p variants={fadeUpQuick} className="eyebrow mt-5">
          Show {recipe.cookName ?? 'Amma'}
        </motion.p>
        <motion.h1 variants={fadeUpQuick} className="mt-2 text-[clamp(2.2rem,4.5vw,3.4rem)] leading-[1.02]">
          A reply that <em className="text-accent">waits for your pan</em>.
        </motion.h1>
        <motion.p variants={fadeUpQuick} className="mt-3 max-w-2xl text-ink-muted">
          Not a voice note you hear at breakfast and forget by the stove. Her reply stays inside the recipe and plays when your pan looks like that mistake again.
        </motion.p>
      </motion.div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <AttemptRecorder recipe={recipe} onSaved={(a) => setAttempts((cur) => [a, ...cur])} />
        <div className="card-surface rounded-[2rem] p-6">
          <p className="eyebrow">2 · {recipe.cookName ?? 'Amma'} watches and replies</p>
          <h2 className="mt-1 text-2xl">Attempts ({attempts.length})</h2>
          {attempts.length === 0 && <p className="mt-3 text-ink-muted">When an attempt is sent, it appears here for her to watch.</p>}
          <ul className="mt-4 space-y-5">
            {[...attempts]
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
              .map((a) => {
                const rs = replies.filter((r) => r.attemptId === a.id)
                return (
                  <li key={a.id} className="rounded-2xl border border-line p-4">
                    <p className="font-semibold">{title(a.cardId)}</p>
                    <p className="text-xs text-ink-muted">{a.createdAt ? fmtDate(a.createdAt) : ''}</p>
                    <div className="mt-2">
                      <MediaPlayer recipeId={recipe.id} mediaId={a.mediaId} kind="video" />
                    </div>
                    {rs.map((r) => (
                      <div key={r.id} className="mt-3 rounded-xl bg-success/10 p-3 text-sm">
                        <p className="font-semibold text-success">
                          Reply pinned · plays on {r.when === 'wait' ? 'a matching Wait' : 'Now'}
                        </p>
                        <div className="mt-1">
                          <MediaPlayer recipeId={recipe.id} mediaId={r.mediaId} kind="audio" />
                        </div>
                      </div>
                    ))}
                    <ReplyRecorder recipe={recipe} attempt={a} onSaved={(r) => setReplies((cur) => [...cur, r])} />
                  </li>
                )
              })}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default function ShowAmma() {
  const { id = '' } = useParams()
  const { api } = useApi()
  const s = useAsync((signal) => api.getRecipe(id, signal), [api, id])
  if (s.status === 'loading') return <div className="mx-auto max-w-6xl px-5"><div className="skeleton h-64 w-full" aria-busy="true" /></div>
  if (s.status === 'error') return <div className="px-5 py-10"><ErrorState error={s.error} onRetry={s.reload} /></div>
  return <Body recipe={s.data} />
}
