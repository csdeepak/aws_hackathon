import { AudioLines, Eye, Hand, Utensils, Wind, type LucideIcon } from 'lucide-react'
import type { Card } from '../lib/api/types'
import { SENSE_ORDER, SENSE_PROMPT, key, senseCues, type Sense, type SenseCue } from '../lib/senses'
import './senses.css'

export const SENSE_ICON: Record<Sense, LucideIcon> = { smell: Wind, sound: AudioLines, look: Eye, touch: Hand, taste: Utensils }
export const SENSE_NAME: Record<Sense, string> = { smell: 'Smell', sound: 'Sound', look: 'Look', touch: 'Touch', taste: 'Taste' }
/** Each sense keeps one palette colour, so a cook learns them at a glance. */
const SENSE_COLOR: Record<Sense, string> = {
  smell: 'var(--accent-2)',
  sound: 'var(--accent)',
  look: 'var(--success)',
  touch: 'var(--warning)',
  taste: 'var(--warning)',
}

/**
 * Her signs by sense: smell, sound, look, touch, taste. Taken from her words only; what the
 * video shows is marked "seen in the video". `large` is the cook-along version ("Listen for…").
 */
export function SenseCues({ card, large, className = '' }: { card: Card; large?: boolean; className?: string }) {
  const cues = senseCues(card)
  if (!cues.length) return null
  // The sign is already printed above: a cue that only repeats it shows just its sense.
  const shown = card.andaaz ? key(card.andaaz.cue).replace(/^(readywhen|stopwhen|looksliketh(is|at))/, '') : ''
  return (
    <ul aria-label="Her signs, by sense" className={`${large ? 'grid gap-2 sm:grid-cols-2' : 'flex flex-wrap gap-x-4 gap-y-1.5'} ${className}`}>
      {cues.map((c) => (
        <CueRow key={`${c.sense}-${c.text}`} cue={c} large={large} repeat={!large && !!shown && shown === key(c.text)} />
      ))}
    </ul>
  )
}

function CueRow({ cue, large, repeat }: { cue: SenseCue; large?: boolean; repeat?: boolean }) {
  const Icon = SENSE_ICON[cue.sense]
  const color = SENSE_COLOR[cue.sense]
  return (
    <li className={`sense-${cue.sense} flex items-start gap-2.5 ${large ? 'rounded-2xl border border-line bg-surface/70 p-3' : 'text-[0.95rem]'}`}>
      <span className={`sense-icon ${large ? 'size-9' : 'size-7'}`} style={{ color, background: `color-mix(in oklab, ${color} 14%, transparent)` }} aria-hidden>
        <Icon size={large ? 18 : 15} />
      </span>
      <span className={`min-w-0 leading-snug ${large ? 'pt-1.5' : 'pt-1'}`}>
        <span className="font-semibold" style={{ color }}>
          {large ? SENSE_PROMPT[cue.sense] : SENSE_NAME[cue.sense]}
        </span>
        {!repeat && (
          <>
            <span className="text-ink-muted"> · </span>
            <span className={large ? 'text-[1.05rem]' : ''}>{cue.text}</span>
          </>
        )}
        {cue.from === 'seen' && <span className="ml-1.5 text-xs text-ink-muted">{repeat ? 'seen in the video' : '(seen in the video)'}</span>}
      </span>
    </li>
  )
}

/** "She cooks by: Smell 2 · Sound 1 · Look 9": tap a sense to jump to its first step. Her words only. */
export function SenseSummary({ cards, onJump }: { cards: Card[]; onJump: (id: string) => void }) {
  const counts = SENSE_ORDER.map((sense) => {
    const hits = cards.filter((c) => senseCues(c).some((x) => x.sense === sense && x.from === 'said'))
    return { sense, count: hits.length, first: hits[0]?.id }
  }).filter((x) => x.count > 0)
  if (!counts.length) return null
  return (
    <nav aria-label="Her signs, by sense" className="mb-6 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-ink-muted">She cooks by</span>
      {counts.map(({ sense, count, first }) => {
        const Icon = SENSE_ICON[sense]
        return (
          <button
            key={sense}
            className={`sense-${sense} chip !border-line-strong hover:!bg-surface-2`}
            onClick={() => first && onJump(first)}
            aria-label={`${SENSE_NAME[sense]}: ${count} ${count === 1 ? 'step' : 'steps'} in her words. Jump to the first.`}
          >
            <span className="sense-icon size-5" style={{ color: SENSE_COLOR[sense] }} aria-hidden>
              <Icon size={13} />
            </span>
            {SENSE_NAME[sense]} <span className="tabular text-ink-muted">{count}</span>
          </button>
        )
      })}
    </nav>
  )
}
