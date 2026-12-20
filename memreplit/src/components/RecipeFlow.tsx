import { motion } from 'motion/react'
import { Check } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Card } from '../lib/api/types'
import { ACTION_LABEL, KitchenScene, actionFor } from './KitchenScene'

/**
 * The recipe as a pipeline: one node per step, each drawn as its kitchen action.
 * Done steps are checked, the current one animates, the line fills as she cooks.
 */
export function RecipeFlow({ cards, index, onPick }: { cards: Card[]; index: number; onPick: (k: number) => void }) {
  const row = useRef<HTMLOListElement>(null)
  useEffect(() => {
    row.current?.querySelector<HTMLElement>(`[data-step="${index}"]`)?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [index])
  const pct = cards.length > 1 ? (index / (cards.length - 1)) * 100 : 100
  return (
    <nav aria-label="Recipe steps" className="border-b border-line bg-surface/60 px-4 py-3 sm:px-6">
      <ol ref={row} className="relative mx-auto flex max-w-5xl snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
        <span aria-hidden className="pointer-events-none absolute left-10 right-10 top-[38px] h-1 rounded-full bg-line">
          <motion.span className="flow-line absolute inset-y-0 left-0 rounded-full" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }} />
        </span>
        {cards.map((c, k) => {
          const action = actionFor(c)
          const state = k < index ? 'done' : k === index ? 'now' : 'next'
          return (
            <li key={c.id} data-step={k} className="relative z-10 flex w-[88px] shrink-0 snap-center flex-col items-center">
              <button
                onClick={() => onPick(k)}
                aria-current={state === 'now' ? 'step' : undefined}
                aria-label={`Step ${k + 1}: ${c.title} (${ACTION_LABEL[action]})`}
                className={`relative grid size-[76px] place-items-center rounded-full border-2 transition-all duration-300 ${state === 'now' ? 'scale-105 border-accent bg-surface shadow-lg' : state === 'done' ? 'border-accent/60 bg-surface-2' : 'border-line-strong bg-surface opacity-70 hover:opacity-100'}`}
              >
                <KitchenScene action={action} size={58} still={state !== 'now'} />
                {state === 'done' && (
                  <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-accent text-accent-ink">
                    <Check size={13} strokeWidth={3} aria-hidden />
                  </span>
                )}
                {state === 'now' && <span aria-hidden className="absolute inset-0 rounded-full border-2 border-accent" style={{ animation: 'pulse-ring 1.8s var(--ease-enter) infinite' }} />}
              </button>
              <span className={`mt-1.5 line-clamp-2 text-center text-[11px] leading-tight ${state === 'now' ? 'font-semibold text-ink' : 'text-ink-muted'}`}>{ACTION_LABEL[action]}</span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
