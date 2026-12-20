import { motion } from 'motion/react'
import { ArrowRight, Check, Copy, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { PipelineTimeline } from '../components/PipelineTimeline'
import { ErrorState } from '../components/States'
import { useApi } from '../lib/api'
import { ApiError, type Job } from '../lib/api/types'
import { useCopy } from '../lib/hooks'
import { fadeUpQuick, stagger } from '../lib/motion'

export default function CreateProcessing() {
  const { jobId = '' } = useParams()
  const { api } = useApi()
  const [job, setJob] = useState<Job | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [fatal, setFatal] = useState(false)
  const [nonce, setNonce] = useState(0)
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
        if (e instanceof ApiError && (e.status === 404 || e.status === 400 || e.code === 'bad_response')) return setFatal(true)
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
      <div className="px-5 py-10">
        <ErrorState
          error={error}
          title="Can’t follow this recipe’s processing"
          onRetry={() => {
            setFatal(false)
            setNonce((n) => n + 1)
          }}
        />
      </div>
    )
  if (!job)
    return (
      <div className="mx-auto max-w-6xl px-5" aria-busy="true">
        <div className="skeleton h-12 w-1/2" />
        <div className="skeleton mt-6 h-64 w-full" />
      </div>
    )

  const ready = job.status === 'ready' && job.recipeId
  const failed = job.status === 'failed'

  return (
    <div className="mx-auto max-w-6xl px-5">
      <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <motion.p variants={fadeUpQuick} className="eyebrow">
            Part 1 · {ready ? 'Ready to review' : failed ? 'Stopped' : 'Understanding her cooking'}
          </motion.p>
          <motion.h1 variants={fadeUpQuick} className="mt-2 text-[clamp(2.2rem,4.5vw,3.4rem)] leading-[1.02]">
            {ready ? (
              <>
                Her recipe is <em className="text-accent">drafted</em>.
              </>
            ) : failed ? (
              'Something went wrong.'
            ) : (
              <>
                Listening to her, <em className="text-accent">step by step</em>.
              </>
            )}
          </motion.h1>
          <motion.p variants={fadeUpQuick} className="mt-3 text-ink-muted">
            {ready
              ? 'Check what was heard, confirm any amounts and pick her Wait and Now moments before anyone cooks from it.'
              : failed
                ? job.error?.message
                : 'This page updates by itself. You can leave and come back.'}
          </motion.p>
          <motion.dl variants={fadeUpQuick} className="mt-6 space-y-2 text-sm">
            {(
              [
                ['Recipe', job.title],
                ['File', job.filename],
                ['Transcription job', job.transcribeJobName],
              ] as const
            )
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
          </motion.dl>
          {api.mode === 'demo' && <p className="chip mt-5 text-warning">Demo mode · simulated stages, no AWS calls</p>}
          <motion.div variants={fadeUpQuick} className="mt-8 flex flex-wrap gap-3">
            {ready && (
              <>
                <Link to={`/recipes/${job.recipeId}/review`} className="btn btn-primary !min-h-14 !px-7">
                  Review the cards <ArrowRight size={18} aria-hidden />
                </Link>
                <Link to={`/recipes/${job.recipeId}`} className="btn btn-ghost !min-h-14">
                  Open recipe
                </Link>
              </>
            )}
            {failed && (
              <Link to="/create" className="btn btn-primary">
                <RotateCcw size={16} aria-hidden /> Record again
              </Link>
            )}
            {error && !ready && !failed && <p className="text-sm text-warning">Lost contact with the server, retrying… ({error.message})</p>}
          </motion.div>
        </div>
        <motion.div variants={fadeUpQuick} className="card-surface rounded-[2rem] p-6 sm:p-8">
          <PipelineTimeline stages={job.stages} />
        </motion.div>
      </motion.div>
    </div>
  )
}
