import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check, Copy, Search } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ClipPlayer, type ClipPlayerHandle } from '../components/ClipPlayer'
import { ErrorState } from '../components/States'
import { useApi } from '../lib/api'
import type { Evidence as EvidenceT, Recipe, TranscriptSegment } from '../lib/api/types'
import { fmtPrecise, langName } from '../lib/format'
import { useAsync, useCopy } from '../lib/hooks'
import { fadeUpQuick, stagger } from '../lib/motion'

const LANG_COLOR = ['var(--accent)', 'var(--accent-2)', 'var(--glow)', 'var(--success)']

function Highlight({ text, find }: { text: string; find: string }) {
  if (!find.trim()) return <>{text}</>
  const parts = text.split(new RegExp(`(${find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'))
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === find.toLowerCase() ? (
          <mark key={i} className="turmeric-underline rounded-sm bg-transparent font-semibold text-ink">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  )
}

function fmtStamp(iso?: string) {
  if (!iso) return undefined
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return `${d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'medium' })} (${iso})`
}

function Receipt({ ev }: { ev: EvidenceT }) {
  const { copied, copy } = useCopy()
  const rows: [string, string | undefined, boolean?][] = [
    ['Operation', ev.operation, true],
    ['Job name', ev.jobName, true],
    ['Input', ev.mediaUri, true],
    ['Region', ev.region],
    ['Status', ev.status],
    ['Created', fmtStamp(ev.createdAt)],
    ['Completed', fmtStamp(ev.completedAt)],
  ]
  return (
    <div className="card-surface grain relative overflow-hidden rounded-[2rem] p-7">
      <p className="eyebrow">Service</p>
      <p className="font-display mt-1 text-[clamp(2rem,4vw,3rem)] leading-none">{ev.service}</p>
      <dl className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-[9rem_1fr]">
        {rows
          .filter(([, v]) => v)
          .map(([k, v, mono]) => (
            <div key={k} className="contents">
              <dt className="text-sm text-ink-muted">{k}</dt>
              <dd className={`flex min-w-0 items-center gap-1.5 ${mono ? 'font-mono text-[0.85rem]' : ''}`}>
                <span className="break-all">{v}</span>
                {mono && (
                  <button onClick={() => void copy(v!)} className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-surface-2" aria-label={`Copy ${k}`}>
                    {copied === v ? <Check size={13} className="text-success" /> : <Copy size={13} />}
                  </button>
                )}
              </dd>
            </div>
          ))}
      </dl>
    </div>
  )
}

function Languages({ ev }: { ev: EvidenceT }) {
  const total = ev.languages.reduce((n, l) => n + (l.durationSec ?? 0), 0)
  // Only draw proportions Transcribe actually measured.
  const measured = ev.languages.length > 0 && ev.languages.every((l) => l.durationSec != null) && total > 0
  return (
    <div className="card-surface rounded-[2rem] p-7">
      <p className="eyebrow">Languages it heard</p>
      {measured && (
      <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-surface-2">
        {ev.languages.map((l, i) => (
          <motion.span
            key={l.code}
            initial={{ width: 0 }}
            animate={{ width: `${((l.durationSec ?? 0) / total) * 100}%` }}
            transition={{ duration: 0.9, delay: 0.2 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            style={{ background: LANG_COLOR[i % LANG_COLOR.length] }}
          />
        ))}
      </div>
      )}
      <ul className="mt-4 space-y-1.5">
        {ev.languages.map((l, i) => (
          <li key={l.code} className="flex items-center gap-2 text-sm">
            <span className="size-2.5 rounded-full" style={{ background: LANG_COLOR[i % LANG_COLOR.length] }} />
            <span className="font-semibold">{langName(l.code)}</span>
            <span className="font-mono text-xs text-ink-muted">{l.code}</span>
            <span className="ml-auto text-ink-muted tabular">{l.durationSec != null ? fmtPrecise(l.durationSec) : 'duration not reported'}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Transcript({
  ev,
  find,
  setFind,
  onPlay,
  canPlay,
}: {
  ev: EvidenceT
  find: string
  setFind: (s: string) => void
  onPlay: (s: TranscriptSegment) => void
  canPlay: boolean
}) {
  const [open, setOpen] = useState<number | null>(null)
  const needle = find.trim().toLowerCase()
  // A new search re-enables automatic expansion of matching rows.
  const [lastNeedle, setLastNeedle] = useState(needle)
  if (lastNeedle !== needle) {
    setLastNeedle(needle)
    setOpen(null)
  }
  const langIndex = useMemo(() => new Map(ev.languages.map((l, i) => [l.code, i])), [ev.languages])
  return (
    <section className="card-surface rounded-[2rem] p-6 sm:p-7" aria-labelledby="tx-title">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h2 id="tx-title" className="text-2xl">
          Her words, with the seconds she said them
        </h2>
        <label className="relative block">
          <span className="sr-only">Find words</span>
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input
            value={find}
            onChange={(e) => setFind(e.target.value)}
            placeholder="Find words, e.g. takkuva"
            className="w-full rounded-full border border-line-strong bg-bg/60 py-2 pl-9 pr-4 text-sm outline-none focus:border-accent sm:w-64"
          />
        </label>
      </div>
      <ol className="mt-5 divide-y divide-line">
        {ev.segments.map((s, i) => {
          const hit = !!needle && s.text.toLowerCase().includes(needle)
          // A search hit opens its word timings automatically.
          const expanded = open === i || (hit && open === null)
          const li = langIndex.get(s.lang ?? '') ?? 0
          return (
            <li key={i} className={`py-3 transition-colors ${hit ? 'bg-glow/10' : ''}`}>
              <div className="flex flex-wrap items-start gap-3">
                <button
                  onClick={() => onPlay(s)}
                  disabled={!canPlay}
                  title={canPlay ? undefined : 'The recording isn’t available to play here'}
                  className="chip shrink-0 font-mono text-accent hover:bg-accent hover:text-accent-ink disabled:opacity-60 disabled:hover:bg-transparent disabled:hover:text-accent"
                  aria-label={`Play ${fmtPrecise(s.startSec)} to ${fmtPrecise(s.endSec)}`}
                >
                  {fmtPrecise(s.startSec)}–{fmtPrecise(s.endSec)}
                </button>
                <span className="chip shrink-0 !py-0 text-xs" style={{ color: LANG_COLOR[li % LANG_COLOR.length] }}>
                  {s.lang ?? '—'}
                </span>
                <p className="min-w-0 flex-1 text-[1.02rem]">
                  <Highlight text={s.text} find={find} />
                </p>
                {s.words && s.words.length > 0 && (
                  <button className="text-xs font-semibold text-ink-muted underline-offset-2 hover:underline" onClick={() => setOpen(expanded ? -1 : i)} aria-expanded={expanded}>
                    {expanded ? 'Hide words' : `${s.words.length} word timings`}
                  </button>
                )}
              </div>
              {expanded && s.words && (
                <motion.ol initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 flex flex-wrap gap-1.5 overflow-hidden" aria-label="Word timings">
                  {s.words.map((w, k) => {
                    const match = needle && w.text.toLowerCase().includes(needle)
                    return (
                      <li key={k} className={`rounded-lg border px-2 py-1 text-xs ${match ? 'border-accent bg-glow/30' : 'border-line bg-surface'}`}>
                        <span className="font-semibold">{w.text}</span>{' '}
                        <span className="font-mono text-ink-muted tabular">
                          {w.startSec.toFixed(2)}–{w.endSec.toFixed(2)}s
                        </span>
                      </li>
                    )
                  })}
                </motion.ol>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function Mappings({ ev, recipeId }: { ev: EvidenceT; recipeId: string }) {
  return (
    <section className="card-surface rounded-[2rem] p-6 sm:p-7" aria-labelledby="map-title">
      <h2 id="map-title" className="text-2xl">
        Which seconds became which card
      </h2>
      <ul className="mt-5 space-y-2">
        {ev.mappings.map((m) => (
          <li key={m.cardId} className="grid items-center gap-3 rounded-2xl border border-line p-3 sm:grid-cols-[1fr_auto_auto]">
            <p className="quote min-w-0 text-ink-muted">“{m.text}”</p>
            <span className="flex items-center gap-2 font-mono text-xs tabular">
              {fmtPrecise(m.clip.startSec)}–{fmtPrecise(m.clip.endSec)} <ArrowRight size={14} className="text-accent" aria-hidden />
            </span>
            <Link to={`/recipes/${recipeId}?card=${m.cardId}`} className="chip justify-self-start text-accent hover:bg-accent hover:text-accent-ink">
              {m.cardTitle}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Body({ ev, recipe, recipeId }: { ev: EvidenceT; recipe: Recipe | null; recipeId: string }) {
  const { api } = useApi()
  const [params, setParams] = useSearchParams()
  const [find, setFindState] = useState(params.get('find') ?? '')
  const player = useRef<ClipPlayerHandle>(null)
  const setFind = (s: string) => {
    setFindState(s)
    setParams(s ? { find: s } : {}, { replace: true, preventScrollReset: true })
  }
  return (
    <motion.div variants={stagger(0.07)} initial="hidden" animate="show" className="space-y-6">
      {api.mode === 'demo' && (
        <motion.p variants={fadeUpQuick} role="note" className="rounded-2xl border border-warning/50 bg-warning/10 px-5 py-3 font-semibold text-warning">
          Sample evidence for layout only. This is not an AWS record. Connect the backend to see the real job.
        </motion.p>
      )}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <motion.div variants={fadeUpQuick}>
          <Receipt ev={ev} />
        </motion.div>
        <motion.div variants={fadeUpQuick} className="space-y-6">
          <Languages ev={ev} />
          {recipe?.video?.url && <ClipPlayer ref={player} video={recipe.video} cards={recipe.cards} label="Original recording" />}
        </motion.div>
      </div>
      <motion.div variants={fadeUpQuick}>
        <Transcript
          ev={ev}
          find={find}
          setFind={setFind}
          canPlay={!!recipe?.video?.url}
          onPlay={(s) => player.current?.play({ startSec: s.startSec, endSec: s.endSec })}
        />
      </motion.div>
      <motion.div variants={fadeUpQuick}>
        <Mappings ev={ev} recipeId={recipeId} />
      </motion.div>
      {ev.trace && ev.trace.length > 0 && (
        <motion.section variants={fadeUpQuick} className="card-surface rounded-[2rem] p-6 sm:p-7" aria-labelledby="trace-title">
          <h2 id="trace-title" className="text-2xl">
            AWS calls in this run
          </h2>
          <ol className="mt-5 space-y-2">
            {ev.trace.map((t, i) => (
              <li key={i} className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface-2/60 px-4 py-2.5">
                <span className="grid size-7 place-items-center rounded-full bg-accent text-xs font-bold text-accent-ink">{i + 1}</span>
                <span className="font-semibold">{t.service}</span>
                <span className="font-mono text-xs text-ink-muted">{t.operation}</span>
                {t.id && <span className="ml-auto font-mono text-xs text-ink-muted">{t.id}</span>}
                {t.ms != null && <span className="text-xs text-ink-muted tabular">{t.ms} ms</span>}
              </li>
            ))}
          </ol>
        </motion.section>
      )}
    </motion.div>
  )
}

export default function Evidence() {
  const { id = '' } = useParams()
  const { api } = useApi()
  const ev = useAsync((signal) => api.getEvidence(id, signal), [api, id])
  const recipe = useAsync((signal) => api.getRecipe(id, signal), [api, id])
  return (
    <div className="mx-auto max-w-6xl px-5">
      <Link to={`/recipes/${id}`} className="link-underline inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft size={15} aria-hidden /> Back to the recipe
      </Link>
      <p className="eyebrow mt-6">Evidence</p>
      <h1 className="mt-2 text-[clamp(2.4rem,5vw,4rem)] leading-[1]">
        How this recipe was <em className="text-accent">made</em>.
      </h1>
      <p className="mt-3 max-w-2xl text-[1.1rem] text-ink-muted">The transcription job, the language it heard, and the exact seconds each card plays.</p>
      <div className="mt-10">
        {ev.status === 'loading' && <div className="skeleton h-72 w-full" aria-busy="true" />}
        {ev.status === 'error' && <ErrorState error={ev.error} onRetry={ev.reload} title="No evidence for this recipe" />}
        {ev.status === 'success' && <Body ev={ev.data} recipe={recipe.status === 'success' ? recipe.data : null} recipeId={id} />}
      </div>
    </div>
  )
}
