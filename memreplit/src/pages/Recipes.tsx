import { motion } from 'motion/react'
import { ArrowUpRight, BookOpen, ChefHat, Video } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState, ErrorState, SkeletonCard } from '../components/States'
import { Tilt } from '../components/Tilt'
import { useApi } from '../lib/api'
import { pendingJobs } from '../lib/api/client'
import { fmtDate, langName } from '../lib/format'
import { useAsync } from '../lib/hooks'
import { fadeUpQuick, stagger } from '../lib/motion'

export default function Recipes({ intent }: { intent?: 'replicate' }) {
  const { api } = useApi()
  const s = useAsync((signal) => api.listRecipes(signal), [api])
  const replicate = intent === 'replicate'
  return (
    <div className="mx-auto max-w-6xl px-5">
      <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <motion.p variants={fadeUpQuick} className="eyebrow">
            {replicate ? 'Part 2 · Replicate a recipe' : 'Recipes'}
          </motion.p>
          <motion.h1 variants={fadeUpQuick} className="mt-2 text-[clamp(2.3rem,5vw,3.8rem)] leading-[1]">
            {replicate ? (
              <>
                Which dish, <em className="text-accent">today</em>?
              </>
            ) : (
              <>
                Recipes the family <em className="text-accent">kept</em>.
              </>
            )}
          </motion.h1>
          {replicate && <motion.p variants={fadeUpQuick} className="mt-3 max-w-xl text-ink-muted">Pick one, set up your tripod, and she’ll guide you through it.</motion.p>}
        </div>
        <motion.div variants={fadeUpQuick}>
          <Link to="/create" className="btn btn-ghost">
            <Video size={16} aria-hidden /> Record a new one
          </Link>
        </motion.div>
      </motion.div>

      {api.mode === 'live' && pendingJobs().length > 0 && (
        <div className="mb-6 rounded-2xl border border-accent/40 bg-accent/5 p-4 text-sm">
          <p className="font-semibold">Still being made</p>
          <ul className="mt-1 space-y-1">
            {pendingJobs().map((j) => (
              <li key={j.jobId}>
                <Link to={`/create/${encodeURIComponent(j.jobId)}`} className="text-accent underline-offset-2 hover:underline">
                  {j.title ?? 'Untitled recipe'} →
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {s.status === 'loading' && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}
      {s.status === 'error' && <ErrorState error={s.error} onRetry={s.reload} title="Recipes didn’t load" />}
      {s.status === 'success' && s.data.length === 0 && (
        <EmptyState icon={<BookOpen size={26} aria-hidden />} title="No recipes yet" action={<Link to="/create" className="btn btn-primary"><Video size={17} aria-hidden /> Record the first one</Link>}>
          The first one takes a single cooking session and a phone on a tripod.
        </EmptyState>
      )}
      {s.status === 'success' && s.data.length > 0 && (
        <motion.ul variants={stagger(0.06)} initial="hidden" animate="show" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {s.data.map((r, i) => {
            const color = ['var(--accent)', 'var(--accent-2)', 'var(--glow)'][i % 3]
            return (
              <motion.li key={r.id} variants={fadeUpQuick}>
                <Tilt max={5} className="h-full rounded-[1.75rem]">
                  <article className="card-surface grain relative flex h-full flex-col overflow-hidden rounded-[1.75rem]">
                    <Link to={`/recipes/${r.id}`} className="group relative block h-40 overflow-hidden" style={{ background: `linear-gradient(140deg, ${color}, color-mix(in oklab, ${color} 55%, black))` }}>
                      <span aria-hidden className="font-display absolute -bottom-10 right-3 text-[9rem] italic leading-none text-white/15">
                        {(r.cookName ?? r.title).charAt(0)}
                      </span>
                      <p className="font-display absolute bottom-5 left-6 right-5 text-[1.7rem] leading-tight text-white drop-shadow">{r.title}</p>
                      <ArrowUpRight className="absolute right-5 top-5 text-white/80" size={22} aria-hidden />
                    </Link>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-sm text-ink-muted">
                        {r.dish ?? 'Family recipe'}
                        {r.cookName ? ` · by ${r.cookName}` : ''} · {fmtDate(r.createdAt)}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5 text-xs text-ink-muted">
                        <span className="chip !border-line-strong !py-0">{r.cardCount} steps</span>
                        {r.languages?.map((l) => (
                          <span key={l} className="chip !border-line-strong !py-0">
                            {langName(l)}
                          </span>
                        ))}
                      </div>
                      <Link to={`/recipes/${r.id}/cook`} className={`btn mt-5 ${replicate ? 'btn-primary' : 'btn-ghost'}`}>
                        <ChefHat size={17} aria-hidden /> Start cooking
                      </Link>
                    </div>
                  </article>
                </Tilt>
              </motion.li>
            )
          })}
        </motion.ul>
      )}
    </div>
  )
}
