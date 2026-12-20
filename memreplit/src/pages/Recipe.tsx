import { AnimatePresence, motion } from 'motion/react'
import { AlertTriangle, ArrowLeft, ChefHat, FileSearch, MessageCircleQuestion, MessageSquareHeart, PencilLine, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { AskPanel } from '../components/AskPanel'
import { ClipPlayer, PlayerProvider, usePlayer, type ClipPlayerHandle } from '../components/ClipPlayer'
import { QCard } from '../components/QCard'
import { SenseSummary } from '../components/SenseCues'
import type { SaveAmount } from '../components/ConfirmAmount'
import { withAmount } from '../lib/confirmAmount'
import { ErrorState, SkeletonCard } from '../components/States'
import { useApi } from '../lib/api'
import { DemoApiClient } from '../lib/api/demo'
import { ApiError, type Card, type Recipe } from '../lib/api/types'
import { fmtDate, langName } from '../lib/format'
import { useAsync, useFocusTrap, useMediaQuery } from '../lib/hooks'
import { EASE, SPRING } from '../lib/motion'

export function fmtMin(sec?: number) {
  if (sec == null) return null
  if (sec < 60) return `${Math.max(1, Math.round(sec))} s`
  return `${Math.round(sec / 60)} min`
}

/** Her steps along her own clock: proportional bars, important steps marked. A guide, not a timer. */
export function Timeline({ cards, activeId, onJump }: { cards: Card[]; activeId?: string | null; onJump?: (id: string) => void }) {
  const total = cards.reduce((n, c) => n + (c.herTime?.durationSec ?? 0), 0)
  if (!total) return null
  return (
    <section aria-label="Her timeline" className="card-surface rounded-[1.5rem] p-5">
      <div className="flex items-baseline justify-between">
        <p className="eyebrow">Her timeline</p>
        <p className="text-sm text-ink-muted tabular">about {fmtMin(total)} in her recording</p>
      </div>
      <div className="mt-3 flex h-12 gap-1">
        {cards.map((c) => {
          const d = c.herTime?.durationSec ?? 0
          return (
            <button
              key={c.id}
              onClick={() => onJump?.(c.id)}
              title={`${c.title} · ${fmtMin(d) ?? '—'}`}
              aria-label={`${c.title}, about ${fmtMin(d) ?? 'unknown'}`}
              className={`relative min-w-3 rounded-lg transition-[transform,opacity] hover:-translate-y-0.5 ${activeId && activeId !== c.id ? 'opacity-55' : ''}`}
              style={{ flexGrow: Math.max(d, total * 0.03), background: c.important ? 'var(--accent)' : 'color-mix(in oklab, var(--ink) 16%, transparent)' }}
            >
              {c.checkpoint && <span aria-hidden className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full border-2 border-surface bg-success" />}
            </button>
          )
        })}
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
        {cards.some((c) => c.important) && (
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-accent" /> Important step
          </span>
        )}
        {cards.some((c) => c.checkpoint) && (
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-success" /> Camera checkpoint
          </span>
        )}
        <span>Lengths come from her recording (an edited video is shorter than real cooking); in your kitchen they’re only a guide.</span>
      </p>
    </section>
  )
}

type PlayerWiring = { playerRef: React.RefObject<ClipPlayerHandle | null>; onState: (s: never) => void }

function Body({ recipe, reload, setRecipe, wiring }: { recipe: Recipe; reload: () => void; setRecipe: (r: Recipe) => void; wiring: PlayerWiring }) {
  const { api } = useApi()
  const player = usePlayer()
  const [askOpen, setAskOpen] = useState(false)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const drawer = useRef<HTMLDivElement>(null)
  useFocusTrap(askOpen, drawer, 'ask-open')
  const cards = [...recipe.cards].sort((a, b) => a.order - b.order)
  // Tap to confirm: save one card's amount. If someone saved in between, apply it to their version once.
  const latest = useRef(recipe)
  latest.current = recipe
  const saveAmount = useCallback<SaveAmount>(
    async (card, quantity) => {
      try {
        setRecipe(await api.saveRecipe(withAmount(latest.current, card.id, quantity)))
      } catch (e) {
        if (!(e instanceof ApiError && e.code === 'conflict')) throw e
        const fresh = await api.getRecipe(recipe.id)
        setRecipe(await api.saveRecipe(withAmount(fresh, card.id, quantity)))
      }
    },
    [api, recipe.id, setRecipe],
  )
  const jump = useCallback((id: string) => document.getElementById(`card-${id}`)?.scrollIntoView({ behavior: 'smooth', block: isDesktop ? 'center' : 'start' }), [isDesktop])
  useEffect(() => {
    if (!askOpen) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setAskOpen(false)
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [askOpen])
  const progress = player.activeClip ? Math.min(1, Math.max(0, (player.currentTime - player.activeClip.startSec) / Math.max(0.01, player.activeClip.endSec - player.activeClip.startSec))) : 0

  return (
    <div className="mx-auto max-w-6xl px-5">
      <motion.header initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24, ease: EASE.enter }} className="mb-6">
        <Link to="/recipes" className="link-underline inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
          <ArrowLeft size={15} aria-hidden /> Recipes
        </Link>
        <div className="mt-4 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow">{recipe.dish ?? 'Family recipe'}</p>
            <h1 className="mt-2 text-[clamp(2.3rem,5vw,3.8rem)] leading-[1]">{recipe.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
              {recipe.cookName && <span>by {recipe.cookName}</span>}
              <span aria-hidden>·</span>
              <span>{fmtDate(recipe.createdAt)}</span>
              <span aria-hidden>·</span>
              <span>{cards.length} steps</span>
              {recipe.revision != null && <span className="chip !border-line-strong !py-0">revision {recipe.revision}</span>}
              {recipe.languages?.map((l) => (
                <span key={l} className="chip !border-line-strong !py-0">
                  {langName(l)}
                </span>
              ))}
              {api.mode === 'demo' && <span className="chip text-warning">Demo data</span>}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to={`/recipes/${recipe.id}/cook`} className="btn btn-primary !min-h-14 !px-6">
              <ChefHat size={18} aria-hidden /> Start cooking
            </Link>
            <Link to={`/recipes/${recipe.id}/review`} className="btn btn-ghost">
              <PencilLine size={16} aria-hidden /> Review
            </Link>
            {/* Attempts and replies are not built on the server yet, so only demo data shows this. */}
            {api.mode === 'demo' && (
              <Link to={`/recipes/${recipe.id}/show-amma`} className="btn btn-ghost">
                <MessageSquareHeart size={16} aria-hidden /> Show Amma
              </Link>
            )}
            <button id="ask-open" className="btn btn-ghost" onClick={() => setAskOpen(true)}>
              <MessageCircleQuestion size={16} aria-hidden /> Ask
            </button>
            <Link to={`/recipes/${recipe.id}/evidence`} className="btn btn-ghost !px-3.5" aria-label="Evidence" title="Evidence">
              <FileSearch size={16} />
            </Link>
          </div>
        </div>
      </motion.header>

      {recipe.gaps && recipe.gaps.length > 0 && (
        <div role="note" className="mb-6 flex gap-3 rounded-2xl border border-warning/50 bg-warning/10 p-4">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-warning" aria-hidden />
          <div className="text-sm">
            <p className="font-semibold">{recipe.gaps.length} things need the family’s check</p>
            <ul className="mt-1 list-disc pl-5 text-ink-muted">
              {recipe.gaps.slice(0, 4).map((g, i) => (
                <li key={i}>
                  {g.reason}
                  {g.detail ? `: ${g.detail}` : ''}
                </li>
              ))}
            </ul>
            <Link to={`/recipes/${recipe.id}/review`} className="mt-2 inline-block font-semibold text-accent underline-offset-2 hover:underline">
              Review now →
            </Link>
          </div>
        </div>
      )}

      <div className="mb-6">
        <Timeline cards={cards} activeId={player.activeCardId} onJump={jump} />
      </div>

      <SenseSummary cards={cards} onJump={jump} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[42%_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ClipPlayerSlot recipe={recipe} reload={reload} wiring={wiring} />
        </div>
        <ol className="space-y-5" aria-label="Steps, in her order">
          {cards.map((c, i) => (
            <li key={c.id}>
              <QCard
                card={c}
                index={i}
                active={player.activeCardId === c.id}
                playing={player.playing && player.activeCardId === c.id}
                progress={progress}
                onPlay={(clip, id) => player.playClip(clip, id)}
                onPause={player.pause}
                canPlay={player.hasVideo}
                ask={{ recipe: recipe.title, cook: recipe.cookName }}
                onAmount={saveAmount}
              />
            </li>
          ))}
        </ol>
      </div>

      <AnimatePresence>
        {askOpen && (
          <motion.aside
            ref={drawer}
            role="dialog"
            aria-label="Ask about the recipe"
            initial={isDesktop ? { x: 40, opacity: 0 } : { y: '100%' }}
            animate={isDesktop ? { x: 0, opacity: 1 } : { y: 0 }}
            exit={isDesktop ? { x: 40, opacity: 0 } : { y: '100%' }}
            transition={SPRING.card}
            className="fixed inset-x-2 bottom-2 z-[70] max-h-[85dvh] lg:inset-x-auto lg:bottom-6 lg:right-6 lg:top-24 lg:w-[27rem]"
          >
            <div className="relative flex h-full flex-col">
              <button className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-surface-2" onClick={() => setAskOpen(false)} aria-label="Close questions">
                <X size={16} />
              </button>
              <AskPanel
                recipeId={recipe.id}
                cards={recipe.cards}
                cookName={recipe.cookName ?? 'Dadi'}
                canPlay={player.hasVideo}
                onCite={(clip, id) => {
                  setAskOpen(false)
                  jump(id)
                  player.playClip(clip, id)
                }}
              />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

function ClipPlayerSlot({ recipe, reload, wiring }: { recipe: Recipe; reload: () => void; wiring: PlayerWiring }) {
  const { api } = useApi()
  const demo = api.mode === 'demo'
  return (
    <ClipPlayer
      ref={wiring.playerRef}
      video={recipe.video}
      cards={recipe.cards}
      onState={wiring.onState as never}
      label={demo ? 'Demo · local file' : 'Her recording'}
      onAttachLocal={
        demo
          ? async (f) => {
              await (api as DemoApiClient).attachVideo(recipe.id, f)
              reload()
            }
          : undefined
      }
      onRefresh={demo ? undefined : reload}
    />
  )
}

export default function RecipePage() {
  const { id = '' } = useParams()
  const { api } = useApi()
  const s = useAsync((signal) => api.getRecipe(id, signal), [api, id])
  if (s.status === 'loading')
    return (
      <div className="mx-auto max-w-6xl px-5" aria-busy="true">
        <div className="skeleton h-12 w-1/2" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[42%_1fr]">
          <div className="skeleton aspect-video" />
          <SkeletonCard />
        </div>
      </div>
    )
  if (s.status === 'error')
    return (
      <div className="px-5 py-10">
        <ErrorState error={s.error} onRetry={s.reload} title="This recipe didn’t open" />
      </div>
    )
  return (
    <PlayerProvider>
      {(ref, onState) => <Body recipe={s.data} reload={s.reload} setRecipe={s.set} wiring={{ playerRef: ref, onState: onState as never }} />}
    </PlayerProvider>
  )
}
