import { motion } from 'motion/react'
import { ArrowUpRight, BookOpen, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState, ErrorState, SkeletonCard } from '../components/States'
import { Tilt } from '../components/Tilt'
import { useApi } from '../lib/api'
import type { RecipeSummary } from '../lib/api/types'
import { fmtDate, langName } from '../lib/format'
import { useAsync } from '../lib/hooks'
import { fadeUpQuick, stagger } from '../lib/motion'

function Cover({ r, i }: { r: RecipeSummary; i: number }) {
  const color = r.coverColor ?? ['var(--accent)', 'var(--accent-2)', 'var(--glow)'][i % 3]
  return (
    <Link to={`/recipes/${r.id}`} className="group block h-full rounded-[1.75rem]" aria-label={`${r.title}${r.cookName ? `, by ${r.cookName}` : ''}`}>
      <Tilt max={6} className="h-full rounded-[1.75rem]">
        <article className="card-surface grain relative flex h-full flex-col overflow-hidden rounded-[1.75rem]">
          {/* Notebook cover */}
          <div className="relative h-44 overflow-hidden" style={{ background: `linear-gradient(140deg, ${color}, color-mix(in oklab, ${color} 55%, black))` }}>
            <div aria-hidden className="absolute inset-y-0 left-6 w-3 bg-black/15" />
            <div aria-hidden className="absolute inset-y-0 left-[1.85rem] w-px bg-white/20" />
            <div aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-white/10 blur-2xl transition-transform duration-700 group-hover:scale-125" />
            <span aria-hidden className="font-display absolute -bottom-10 right-3 text-[9rem] italic leading-none text-white/10 transition-transform duration-700 group-hover:-translate-y-2">
              {(r.cookName ?? r.title).charAt(0)}
            </span>
            <div aria-hidden className="absolute inset-x-12 top-6 h-px bg-white/25" />
            <div aria-hidden className="absolute inset-x-12 top-7 h-px bg-white/15" />
            <p className="font-display absolute bottom-5 left-12 right-5 text-[1.7rem] leading-tight text-white drop-shadow">{r.title}</p>
            <ArrowUpRight className="absolute right-5 top-5 text-white/80 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" size={22} aria-hidden />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-sm text-ink-muted">
              {r.dish ?? 'Family recipe'}
              {r.cookName ? ` · by ${r.cookName}` : ''}
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4 text-xs text-ink-muted">
              <span className="chip !border-line-strong !py-0">{r.cardCount} cards</span>
              {r.languages?.map((l) => (
                <span key={l} className="chip !border-line-strong !py-0">
                  {langName(l)}
                </span>
              ))}
              <span className="ml-auto">{fmtDate(r.createdAt)}</span>
            </div>
          </div>
        </article>
      </Tilt>
    </Link>
  )
}

export default function Library() {
  const { api } = useApi()
  const state = useAsync((signal) => api.listRecipes(signal), [api])

  return (
    <div className="mx-auto max-w-6xl px-5">
      <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <motion.p variants={fadeUpQuick} className="eyebrow">
            Library
          </motion.p>
          <motion.h1 variants={fadeUpQuick} className="mt-2 text-[clamp(2.4rem,5vw,4rem)] leading-[1]">
            Recipes the family <em className="text-accent">kept</em>.
          </motion.h1>
        </div>
        <motion.div variants={fadeUpQuick}>
          <Link to="/create" className="btn btn-primary">
            <Plus size={17} aria-hidden /> New recipe
          </Link>
        </motion.div>
      </motion.div>

      {state.status === 'loading' && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}
      {state.status === 'error' && <ErrorState error={state.error} onRetry={state.reload} title="The library didn’t load" />}
      {state.status === 'success' && state.data.length === 0 && (
        <EmptyState
          icon={<BookOpen size={26} aria-hidden />}
          title="No recipes yet"
          action={
            <Link to="/create" className="btn btn-primary">
              <Plus size={17} aria-hidden /> Upload a cooking video
            </Link>
          }
        >
          The first one takes a single cooking session and a phone on a tripod.
        </EmptyState>
      )}
      {state.status === 'success' && state.data.length > 0 && (
        <motion.ul variants={stagger(0.07)} initial="hidden" animate="show" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {state.data.map((r, i) => (
            <motion.li key={r.id} variants={fadeUpQuick}>
              <Cover r={r} i={i} />
            </motion.li>
          ))}
        </motion.ul>
      )}
    </div>
  )
}
