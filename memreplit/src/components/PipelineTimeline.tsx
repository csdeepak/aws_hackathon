import { AnimatePresence, motion } from 'motion/react'
import { Check, Circle, Loader2, X, MinusCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { JobStage, StageKey } from '../lib/api/types'
import { KitchenScene, type KitchenAction } from './KitchenScene'

/** Each backend stage drawn as a kitchen action: the video goes in, her words simmer, steps get cut, cards get mixed, the recipe is jarred. */
const STAGE_ACTION: Record<StageKey, KitchenAction> = { upload: 'pour', transcribe: 'boil', understand: 'chop', cards: 'mix', save: 'rest' }

const STAGE_COPY: Record<StageKey, { running: string; done: string; pending: string }> = {
  upload: { pending: 'Upload the video', running: 'Uploading the video', done: 'Video stored' },
  transcribe: { pending: 'Transcribe her words', running: 'Transcribing her words and when she said them', done: 'Words and timings ready' },
  understand: { pending: 'Understand the steps', running: 'Linking what she said to each step', done: 'Steps understood' },
  cards: { pending: 'Build the cards', running: 'Building cards with her clips', done: 'Cards built' },
  save: { pending: 'Save the recipe', running: 'Saving the recipe', done: 'Recipe saved' },
}

/** Real durations only: running stages tick from startedAt; finished ones need both timestamps. */
function elapsed(s: JobStage, now: number) {
  if (!s.startedAt) return null
  if (s.status !== 'running' && !s.endedAt) return null
  const start = Date.parse(s.startedAt)
  const end = s.status === 'running' ? now : Date.parse(s.endedAt!)
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null
  const sec = Math.max(0, (end - start) / 1000)
  return sec < 60 ? `${sec.toFixed(1)}s` : `${Math.floor(sec / 60)}m ${Math.round(sec % 60)}s`
}

/** Shows only what the backend reports: each stage's real status, service, operation and timestamps. */
export function PipelineTimeline({ stages }: { stages: JobStage[] }) {
  const [now, setNow] = useState(() => Date.now())
  const running = stages.some((s) => s.status === 'running')
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [running])

  return (
    <ol className="relative space-y-1" aria-label="Processing stages">
      {stages.map((s, i) => {
        const copy = STAGE_COPY[s.key] ?? { pending: s.key, running: s.key, done: s.key }
        const label = s.status === 'done' ? copy.done : s.status === 'running' ? copy.running : copy.pending
        const t = elapsed(s, now)
        const last = i === stages.length - 1
        return (
          <li key={s.key} className="relative flex gap-4 pb-5">
            {!last && (
              <span aria-hidden className="absolute left-[17px] top-10 h-[calc(100%-2.25rem)] w-0.5 overflow-hidden rounded-full bg-line">
                <motion.span
                  className="absolute inset-x-0 top-0 bg-accent"
                  initial={false}
                  animate={{ height: s.status === 'done' ? '100%' : '0%' }}
                  transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
                />
              </span>
            )}
            <span
              className={`relative z-10 grid size-9 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300 ${
                s.status === 'done'
                  ? 'border-accent bg-accent text-accent-ink'
                  : s.status === 'running'
                    ? 'border-accent bg-surface text-accent'
                    : s.status === 'failed'
                      ? 'border-danger bg-danger text-white'
                      : 'border-line-strong bg-surface text-ink-muted'
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={s.status} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.18 }}>
                  {s.status === 'done' ? (
                    <Check size={16} strokeWidth={3} />
                  ) : s.status === 'running' ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : s.status === 'failed' ? (
                    <X size={16} strokeWidth={3} />
                  ) : s.status === 'skipped' ? (
                    <MinusCircle size={15} />
                  ) : (
                    <Circle size={9} fill="currentColor" />
                  )}
                </motion.span>
              </AnimatePresence>
              {s.status === 'running' && <span aria-hidden className="absolute inset-0 rounded-full border-2 border-accent" style={{ animation: 'pulse-ring 1.6s var(--ease-enter) infinite' }} />}
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className={`font-semibold ${s.status === 'pending' ? 'text-ink-muted' : ''}`}>{label}</p>
                {t && <span className="text-sm text-ink-muted tabular">{t}</span>}
              </div>
              {(s.service || s.operation) && (
                <p className="mt-0.5 font-mono text-xs text-ink-muted">
                  {s.service}
                  {s.operation ? ` · ${s.operation}` : ''}
                </p>
              )}
              {s.detail && <p className={`mt-1 text-sm ${s.status === 'failed' ? 'text-danger' : 'text-ink-muted'}`}>{s.detail}</p>}
            </div>
            {STAGE_ACTION[s.key] && (
              <div className={`hidden shrink-0 transition-opacity duration-500 sm:block ${s.status === 'running' ? 'opacity-100' : s.status === 'done' ? 'opacity-60' : 'opacity-25'}`}>
                <KitchenScene action={STAGE_ACTION[s.key]} size={s.status === 'running' ? 84 : 56} still={s.status !== 'running'} />
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
