import { motion, useReducedMotion } from 'motion/react'
import { Eye, Hand, Hourglass, Pause, Play, Sparkles } from 'lucide-react'
import { forwardRef } from 'react'
import type { Card, Clip } from '../lib/api/types'
import { KIND_LABEL, fmtClip, langName, quantityLabel, quantityText } from '../lib/format'
import { EASE } from '../lib/motion'
import { AndaazPanel } from './AndaazPanel'
import { AskDadiButton } from './AskDadiButton'
import { ConfirmAmount, type SaveAmount } from './ConfirmAmount'
import { SenseCues } from './SenseCues'

/** Decorative ribbon colour per kind. */
const KIND_TONE: Record<Card['kind'], string> = {
  ingredient: 'var(--accent-2)',
  term: 'var(--glow)',
  condition: 'var(--accent)',
  secret: 'var(--warning)',
  step: 'var(--ink-muted)',
  checkpoint: 'var(--success)',
}

/** Text colour per kind: every one passes AA on the card surface (glow does not, so terms use warning). */
const KIND_TEXT: Record<Card['kind'], string> = {
  ingredient: 'var(--accent-2)',
  term: 'var(--warning)',
  condition: 'var(--accent)',
  secret: 'var(--warning)',
  step: 'var(--ink-muted)',
  checkpoint: 'var(--success)',
}

interface QCardProps {
  card: Card
  index: number
  active?: boolean
  playing?: boolean
  progress?: number
  onPlay?: (clip: Clip, cardId: string) => void
  onPause?: () => void
  compact?: boolean
  /** Hero/preview: title, quantity, condition and her translated words only. */
  mini?: boolean
  /** False when there is no playable video yet: replay buttons are disabled, not broken. */
  canPlay?: boolean
  /** Recipe title and cook, for the Ask on WhatsApp button. Without it the button is hidden. */
  ask?: { recipe: string; cook?: string }
  /** Saves a tapped-to-confirm or typed amount. Without it the amount can't be changed here. */
  onAmount?: SaveAmount
}

function ProgressRing({ value }: { value: number }) {
  const r = 9
  const c = 2 * Math.PI * r
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" className="-rotate-90" aria-hidden>
      <circle cx="11" cy="11" r={r} fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
      <circle cx="11" cy="11" r={r} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray={c} strokeDashoffset={c * (1 - value)} strokeLinecap="round" />
    </svg>
  )
}

export const QCard = forwardRef<HTMLElement, QCardProps>(function QCard({ card, index, active, playing, progress = 0, onPlay, onPause, compact, mini, canPlay = true, ask, onAmount }, ref) {
  const reduce = useReducedMotion()
  const q = quantityLabel(card.quantity)
  const qText = quantityText(card.quantity)
  const tone = KIND_TONE[card.kind]
  const isSecret = card.kind === 'secret'
  // The ingredients card lists things; her long sentence about them would only repeat the list.
  const isList = card.kind === 'ingredient' && (card.ingredients?.length ?? 0) > 1
  const dadiQuote = card.quotes?.find((x) => x.speaker === 'Dadi') ?? card.quotes?.[0]
  const otherQuotes = card.quotes?.filter((x) => x !== dadiQuote) ?? []
  // Credit a speaker only when the card has exactly one quote, so it's unambiguous who said the amount.
  const spokenBy = card.quotes?.length === 1 ? card.quotes[0].speaker : undefined

  return (
    <motion.article
      ref={ref}
      layout="position"
      id={`card-${card.id}`}
      aria-labelledby={`card-${card.id}-title`}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.24, ease: EASE.enter }}
      className={`card-surface grain group relative scroll-mt-[calc(var(--sticky-offset,0px)+1.5rem)] overflow-hidden md:scroll-mt-28 rounded-[1.75rem] transition-[box-shadow,transform] duration-300 ${
        active ? 'ring-2 ring-accent ring-offset-2 ring-offset-bg' : ''
      } ${mini ? 'p-5' : compact ? 'p-5' : 'p-6 sm:p-7'}`}
    >
      {/* Kind ribbon */}
      <span aria-hidden className="absolute inset-y-6 left-0 w-1 rounded-r-full" style={{ background: tone }} />

      {/* Secret: folded corner */}
      {isSecret && (
        <motion.span
          aria-hidden
          className="absolute right-0 top-0 size-16 origin-top-right"
          initial={reduce ? false : { scale: 0.4, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 140, damping: 18, delay: 0.25 }}
          style={{
            background: `linear-gradient(225deg, var(--bg) 50%, color-mix(in oklab, var(--warning) 35%, var(--surface-2)) 50%)`,
            boxShadow: '-4px 4px 10px -4px rgba(0,0,0,.25)',
            borderBottomLeftRadius: '14px',
          }}
        />
      )}

      <header className="flex items-start justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-3xl leading-none text-ink-muted/70 tabular" aria-hidden>
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="eyebrow" style={{ color: KIND_TEXT[card.kind] }}>
            {isSecret && <Sparkles size={12} className="-mt-0.5 mr-1 inline" aria-hidden />}
            {KIND_LABEL[card.kind]}
          </span>
        </div>
        {card.nativeTitle && (
          <span lang="te" className="telugu pr-6 text-lg text-ink-muted">
            {card.nativeTitle}
          </span>
        )}
      </header>

      <h3 id={`card-${card.id}-title`} className={`mt-3 ${mini ? 'text-[1.6rem]' : compact ? 'text-2xl' : 'text-[1.9rem]'} leading-tight`}>
        {card.title}
      </h3>

      {/* Quantity: only when the card is about an amount. Steps without one show nothing. */}
      {card.quantity && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {qText && <span className="font-display text-4xl leading-none tabular">{qText}</span>}
          <motion.span
            key={q.label}
            initial={reduce ? false : { scale: 0.85, opacity: 0.4 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 380, damping: 18 }}
            className={`chip ${q.tone === 'success' ? 'text-success' : q.tone === 'warning' ? 'text-warning' : 'text-ink-muted'}`}
            title={card.quantity.note}
          >
            <span aria-hidden>{q.mark}</span> {q.label}
            {card.quantity.source === 'spoken' && q.tone === 'success' ? ` · said aloud${spokenBy ? ` by ${spokenBy}` : ''}` : ''}
            {card.quantity.source === 'family' && q.tone === 'success' ? ' by the family' : ''}
          </motion.span>
          {!mini && ask && !card.andaaz && <AskDadiButton card={card} recipe={ask.recipe} cook={ask.cook} className="!min-h-9 !px-3 !py-1.5 text-sm" />}
          {/* Cards with a sign keep the control in the sign panel, so it stays put (and can undo) after saving. */}
          {!mini && onAmount && !card.andaaz && <ConfirmAmount card={card} onSave={onAmount} />}
        </div>
      )}

      {card.kind === 'condition' && !mini ? (
        // The chilli rule is the climax of the recipe: set it large, on a fine accent rule.
        <p className="font-display mt-4 border-l-2 border-accent pl-4 text-[1.55rem] leading-snug">{card.body}</p>
      ) : (
        card.body && <p className={`mt-3 leading-relaxed text-ink ${mini ? 'text-[0.98rem]' : 'text-[1.05rem]'}`}>{card.body}</p>
      )}

      {/* Cards with a sign show their senses in the sign panel; others (like a taste rule) show them here. */}
      {!mini && !card.andaaz && <SenseCues card={card} className="mt-3" />}

      {!mini && card.ingredients && card.ingredients.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Ingredients">
          {card.ingredients.map((x) => (
            <li key={x.name} className="chip !border-line-strong text-ink">
              {x.name}
              {x.native && (
                <span lang="te" className="telugu ml-1 text-ink-muted">
                  {x.native}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {!mini && card.andaaz && (
        <AndaazPanel card={card} action={(card.andaaz.clip && onPlay) || ask || onAmount ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {card.andaaz.clip && onPlay && (
              <button className="btn btn-ghost" disabled={!canPlay} onClick={() => onPlay(card.andaaz!.clip!, card.id)} aria-label={`See the sign for ${card.title}, ${fmtClip(card.andaaz.clip)}`}>
                <Hand size={16} aria-hidden /> See the sign <span className="text-xs opacity-70 tabular">{fmtClip(card.andaaz.clip)}</span>
              </button>
            )}
            {ask && <AskDadiButton card={card} recipe={ask.recipe} cook={ask.cook} />}
            {onAmount && <ConfirmAmount card={card} onSave={onAmount} />}
          </div>
        ) : undefined} />
      )}

      {/* Her words */}
      {mini && dadiQuote && (
        <p className="quote mt-4 border-l-2 border-accent/50 pl-3 text-[1.1rem] leading-snug text-ink">
          “{dadiQuote.translation ?? dadiQuote.original}”<span className="not-italic text-sm text-ink-muted"> · {dadiQuote.speaker}</span>
        </p>
      )}
      {!mini && !isList && dadiQuote && (
        <figure className="mt-5 rounded-2xl bg-surface-2/70 p-4">
          <blockquote>
            <p className="quote text-[1.15rem] leading-snug">
              <span className={`transition-[background-size] duration-500 [box-decoration-break:clone] ${active && playing ? 'turmeric-underline' : ''}`}>“{dadiQuote.original}”</span>
            </p>
            {dadiQuote.translation && <p className="mt-1.5 text-[0.95rem] text-ink-muted">{dadiQuote.translation}</p>}
          </blockquote>
          <figcaption className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            {dadiQuote.speaker && <span className="font-semibold text-ink">{dadiQuote.speaker}</span>}
            {dadiQuote.lang && <span className="chip !border-line-strong !py-0">{langName(dadiQuote.lang)}</span>}
          </figcaption>
        </figure>
      )}
      {otherQuotes.length > 0 && !compact && !mini && (
        <ul className="mt-3 space-y-1 text-sm text-ink-muted">
          {otherQuotes.map((x, i) => (
            <li key={i}>
              <span className="font-semibold text-ink">{x.speaker}:</span> “{x.original}”
            </li>
          ))}
        </ul>
      )}

      {card.why && !mini && (
        <p className="mt-4 text-[0.95rem]">
          <span className="font-semibold">Why · </span>
          <span className="text-ink-muted">{card.why}</span>
        </p>
      )}

      {!mini && card.aliases && card.aliases.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Also called">
          {card.aliases.map((a) => (
            <span key={a} className="chip !border-line-strong text-ink-muted">
              {a}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      {(card.clip || card.reference) && onPlay && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {card.clip && (
            <button
              className={`btn ${active && playing ? 'btn-primary' : 'btn-ghost'}`}
              disabled={!canPlay}
              title={canPlay ? undefined : 'Attach the video to hear this clip'}
              onClick={() => (active && playing ? onPause?.() : onPlay(card.clip!, card.id))}
              aria-label={`${active && playing ? 'Pause' : 'Play'} ${card.quotes?.length ? 'her words' : 'the clip'} for ${card.title}, ${fmtClip(card.clip)}`}
            >
              {active && playing ? <ProgressRing value={progress} /> : <Play size={16} aria-hidden />}
              {active && playing ? 'Playing' : card.ingredients ? 'Watch this step' : card.quotes?.length ? `Hear ${dadiQuote?.speaker ?? 'her'}` : 'Watch'}
              {!(active && playing) && <span className="text-xs opacity-70 tabular">{fmtClip(card.clip)}</span>}
              {active && playing && <Pause size={14} aria-hidden className="opacity-70" />}
            </button>
          )}
          {card.reference?.wait && (
            <button className="btn btn-ghost" disabled={!canPlay} onClick={() => onPlay(card.reference!.wait!, card.id)}>
              <Hourglass size={16} aria-hidden /> Wait moment
            </button>
          )}
          {card.reference?.now && (
            <button className="btn btn-ghost" disabled={!canPlay} onClick={() => onPlay(card.reference!.now!, card.id)}>
              <Eye size={16} aria-hidden /> Now moment
            </button>
          )}
        </div>
      )}
    </motion.article>
  )
})
