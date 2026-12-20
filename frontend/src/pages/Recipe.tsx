import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Check, ChefHat, FileSearch, Link2, MessageCircleQuestion, Mic, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { AskPanel } from '../components/AskPanel'
import { ClipPlayer, PlayerProvider, usePlayer } from '../components/ClipPlayer'
import { QCard } from '../components/QCard'
import { ErrorState, SkeletonCard } from '../components/States'
import { TryThis } from '../components/TryThis'
import { useApi } from '../lib/api'
import { DemoApiClient } from '../lib/api/demo'
import type { Clip, Recipe } from '../lib/api/types'
import { KIND_LABEL, fmtDate, langName, quantityText } from '../lib/format'
import { useAsync, useCopy, useFocusTrap, useMediaQuery } from '../lib/hooks'
import { EASE, SPRING } from '../lib/motion'

function CardList({ recipe }: { recipe: Recipe }) {
  const player = usePlayer()
  const progress = player.activeClip
    ? Math.min(1, Math.max(0, (player.currentTime - player.activeClip.startSec) / Math.max(0.01, player.activeClip.endSec - player.activeClip.startSec)))
    : 0
  const cards = [...recipe.cards].sort((a, b) => a.order - b.order)
  return (
    <ol className="space-y-5" aria-label="Recipe cards, in Dadi’s order">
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
            // Playable only with working media, and only if the clip fits inside the real recording.
            canPlay={player.hasVideo && (!player.duration || !c.clip || c.clip.endSec <= player.duration + 0.5)}
          />
        </li>
      ))}
    </ol>
  )
}

function Overview({ recipe, onJump }: { recipe: Recipe; onJump: (id: string) => void }) {
  const player = usePlayer()
  return (
    <nav aria-label="Steps" className="card-surface rounded-[1.5rem] p-4">
      <p className="eyebrow px-2 pb-2">In her order</p>
      <ol className="space-y-0.5">
        {[...recipe.cards]
          .sort((a, b) => a.order - b.order)
          .map((c, i) => {
            const q = quantityText(c.quantity)
            const active = player.activeCardId === c.id
            return (
              <li key={c.id}>
                <button
                  onClick={() => onJump(c.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-[0.95rem] transition-colors hover:bg-surface-2 ${active ? 'bg-surface-2' : ''}`}
                >
                  <span className="w-5 text-xs text-ink-muted tabular">{i + 1}</span>
                  <span className="flex-1 truncate font-medium">{c.title}</span>
                  <span className="text-xs text-ink-muted">{q ?? KIND_LABEL[c.kind]}</span>
                </button>
              </li>
            )
          })}
      </ol>
    </nav>
  )
}

function RecipeBody({ recipe, reload }: { recipe: Recipe; reload: () => void }) {
  const { api } = useApi()
  const [params] = useSearchParams()
  const [askOpen, setAskOpen] = useState(false)
  const { copied, copy } = useCopy()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const drawerRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  useFocusTrap(askOpen, drawerRef, 'ask-open')

  // Cards scroll to just below the pinned player: measure it, never guess.
  useEffect(() => {
    const el = stickyRef.current
    if (!el) return
    const root = document.documentElement
    const update = () => {
      const pinned = getComputedStyle(el).position === 'sticky' && !isDesktop
      root.style.setProperty('--sticky-offset', pinned ? `${Math.ceil(el.getBoundingClientRect().height + 72)}px` : '0px')
    }
    const ro = new ResizeObserver(update)
    ro.observe(el)
    update()
    return () => {
      ro.disconnect()
      root.style.removeProperty('--sticky-offset')
    }
  }, [isDesktop])

  const jump = useCallback(
    (id: string) => {
      // Desktop: centre the card beside the sticky player. Phone: land just under the pinned player.
      document.getElementById(`card-${id}`)?.scrollIntoView({ behavior: 'smooth', block: isDesktop ? 'center' : 'start' })
    },
    [isDesktop],
  )

  const openAsk = () => setAskOpen(true)
  const closeAsk = useCallback(() => setAskOpen(false), [])

  useEffect(() => {
    if (!askOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeAsk()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [askOpen, closeAsk])

  useEffect(() => {
    const c = params.get('card')
    if (!c) return
    const t = setTimeout(() => jump(c), 400)
    return () => clearTimeout(t)
  }, [params, jump])

  const demo = api.mode === 'demo'
  const attach = demo
    ? (file: File) => {
        ;(api as DemoApiClient).attachLocalVideo(recipe.id, file)
        reload()
      }
    : undefined

  return (
    <PlayerProvider>
      {(ref, onState) => (
        <PlayerConsumer>
          {(player) => {
            const active = recipe.cards.find((c) => c.id === player.activeCardId)
            // Subtitle only the quote being spoken now (quote-level timings), never someone else's line.
            const timed = active?.quotes?.filter((x) => x.clip)
            const q = timed?.length
              ? timed.find((x) => player.currentTime >= x.clip!.startSec && player.currentTime <= x.clip!.endSec)
              : (active?.quotes?.find((x) => x.speaker === 'Dadi') ?? active?.quotes?.[0])
            const cite = (clip: Clip, cardId: string) => {
              // Close the drawer so nothing covers the card, then one scroll, then her clip.
              setAskOpen(false)
              jump(cardId)
              player.playClip(clip, cardId)
            }
            return (
              <div className="mx-auto max-w-6xl px-5">
                {/* Header */}
                <motion.header initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24, ease: EASE.enter }} className="mb-8">
                  <Link to="/library" className="link-underline inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
                    <ArrowLeft size={15} aria-hidden /> Library
                  </Link>
                  <div className="mt-4 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div>
                      <p className="eyebrow">{recipe.dish ?? 'Family recipe'}</p>
                      <h1 className="mt-2 text-[clamp(2.4rem,5vw,4rem)] leading-[1]">{recipe.title}</h1>
                      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
                        {recipe.cookName && <span>by {recipe.cookName}</span>}
                        <span aria-hidden>·</span>
                        <span>{fmtDate(recipe.createdAt)}</span>
                        <span aria-hidden>·</span>
                        <span>{recipe.cards.length} cards</span>
                        {recipe.languages?.map((l) => (
                          <span key={l} className="chip !border-line-strong !py-0">
                            {langName(l)}
                          </span>
                        ))}
                        {demo && <span className="chip text-warning">Demo data</span>}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 md:flex-nowrap md:shrink-0">
                      <button id="ask-open" className="btn btn-primary" onClick={openAsk}>
                        <Mic size={16} aria-hidden /> Ask {recipe.cookName ?? ''}
                      </button>
                      <Link to={`/recipes/${recipe.id}/cook`} className="btn btn-ghost">
                        <ChefHat size={17} aria-hidden /> Cook along
                      </Link>
                      <Link to={`/recipes/${recipe.id}/evidence`} className="btn btn-ghost">
                        <FileSearch size={16} aria-hidden /> Evidence
                      </Link>
                      <button className="btn btn-ghost !px-3.5" onClick={() => void copy(location.href.split('?')[0])} aria-label="Copy link to this recipe" title="Copy link">
                        <AnimatePresence mode="wait" initial={false}>
                          {copied ? (
                            <motion.span key="ok" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
                              <Check size={16} className="text-success" />
                            </motion.span>
                          ) : (
                            <motion.span key="link" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
                              <Link2 size={16} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                        <span className="sr-only" aria-live="polite">
                          {copied ? 'Link copied' : ''}
                        </span>
                      </button>
                    </div>
                  </div>
                  {recipe.description && <p className="mt-4 max-w-2xl text-ink-muted">{recipe.description}</p>}
                </motion.header>

                <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[42%_minmax(0,1fr)]">
                  <div
                    ref={stickyRef}
                    className="sticky top-[4.4rem] z-20 -mx-5 bg-bg/90 px-5 pb-3 pt-1 backdrop-blur md:static md:mx-0 md:bg-transparent md:p-0 md:backdrop-blur-none lg:sticky lg:top-24 lg:self-start"
                  >
                    <div className="space-y-4">
                      <ClipPlayer
                        ref={ref}
                        video={recipe.video}
                        cards={recipe.cards}
                        onState={onState}
                        onAttachLocal={attach}
                        onRefresh={demo ? undefined : reload}
                        label={demo ? 'Demo · your local file' : 'Original recording'}
                        caption={player.playing && q ? (q.translation ?? q.original) : null}
                      />
                      <div className="hidden lg:block">
                        <Overview recipe={recipe} onJump={jump} />
                      </div>
                    </div>
                  </div>
                  <div>
                    {/* Phones: her order as a swipeable strip (the full list sits beside the player on desktop). */}
                    <nav aria-label="Steps" className="-mx-5 mb-4 flex gap-2 overflow-x-auto px-5 pb-1 lg:hidden">
                      {[...recipe.cards]
                        .sort((a, b) => a.order - b.order)
                        .map((c, i) => (
                          <button
                            key={c.id}
                            onClick={() => jump(c.id)}
                            className={`chip shrink-0 !py-1.5 ${player.activeCardId === c.id ? 'bg-accent !border-accent text-accent-ink' : '!border-line-strong text-ink'}`}
                          >
                            <span className="tabular opacity-70">{i + 1}</span> {c.title}
                          </button>
                        ))}
                    </nav>
                    <TryThis
                      canPlay={player.hasVideo}
                      recipeId={recipe.id}
                      onHear={() => {
                        const first = [...recipe.cards].sort((a, b) => a.order - b.order).find((c) => c.quantity?.value && c.clip)
                        if (first?.clip) {
                          jump(first.id)
                          player.playClip(first.clip, first.id)
                        }
                      }}
                      onAsk={openAsk}
                    />
                    <CardList recipe={recipe} />
                  </div>
                </div>

                {/* Ask launcher */}
                {!askOpen && (
                  <motion.button
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1, transition: { delay: 0.6, ...SPRING.card } }}
                    onClick={openAsk}
                    className="btn btn-primary fixed bottom-[5.6rem] right-4 z-40 !min-h-12 shadow-2xl md:bottom-8 md:right-5 md:!min-h-14"
                  >
                    <MessageCircleQuestion size={18} aria-hidden /> Ask about {recipe.cookName ? `${recipe.cookName}’s` : 'the'} recipe
                  </motion.button>
                )}

                <AnimatePresence>
                  {askOpen && (
                    <>
                      <motion.div
                        className="fixed inset-0 z-[60] bg-black/25 backdrop-blur-[2px] lg:hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={closeAsk}
                        aria-hidden
                      />
                      <motion.aside
                        initial={isDesktop ? { x: 40, opacity: 0 } : { y: '100%' }}
                        animate={isDesktop ? { x: 0, opacity: 1 } : { y: 0 }}
                        exit={isDesktop ? { x: 40, opacity: 0 } : { y: '100%' }}
                        transition={SPRING.card}
                        className="fixed inset-x-2 bottom-2 z-[70] max-h-[85dvh] lg:inset-x-auto lg:bottom-6 lg:right-6 lg:top-24 lg:w-[27rem]"
                        aria-label="Ask about the recipe"
                        role="dialog"
                        aria-modal={isDesktop ? undefined : true}
                        ref={drawerRef}
                      >
                        <div className="relative flex h-full flex-col">
                          <button
                            className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-surface-2 hover:bg-line"
                            onClick={closeAsk}
                            aria-label="Close questions"
                          >
                            <X size={16} />
                          </button>
                          <AskPanel recipeId={recipe.id} cards={recipe.cards} onCite={cite} cookName={recipe.cookName ?? 'Dadi'} canPlay={player.hasVideo} />
                        </div>
                      </motion.aside>
                    </>
                  )}
                </AnimatePresence>
              </div>
            )
          }}
        </PlayerConsumer>
      )}
    </PlayerProvider>
  )
}

function PlayerConsumer({ children }: { children: (p: ReturnType<typeof usePlayer>) => React.ReactNode }) {
  return <>{children(usePlayer())}</>
}

export default function RecipePage() {
  const { id = '' } = useParams()
  const { api } = useApi()
  const state = useAsync((signal) => api.getRecipe(id, signal), [api, id])

  if (state.status === 'loading') {
    return (
      <div className="mx-auto max-w-6xl px-5" aria-busy="true">
        <div className="skeleton h-12 w-1/2" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[42%_1fr]">
          <div className="skeleton aspect-video" />
          <div className="space-y-5">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      </div>
    )
  }
  if (state.status === 'error') {
    return (
      <div className="px-5 py-10">
        <ErrorState error={state.error} onRetry={state.reload} title="This recipe didn’t open" />
      </div>
    )
  }
  return <RecipeBody recipe={state.data} reload={state.reload} />
}
