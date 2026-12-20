import type { ReactNode } from 'react'
import type { Card } from '../lib/api/types'
import { SenseCues } from './SenseCues'

/** Andaaz: how she knows it is enough. A sign, where a cookbook would have a measurement. */
export function AndaazPanel({ card, action, large }: { card: Card; action?: ReactNode; large?: boolean }) {
  const a = card.andaaz
  if (!a) return null
  return (
    <section aria-label="Andaaz, her sign" className="mt-4 rounded-2xl border border-accent/40 bg-accent/5 p-4">
      <p className="flex flex-wrap items-center justify-between gap-2">
        <span className="eyebrow text-accent">Andaaz · {a.from === 'said' ? 'her words' : 'seen in the video'}</span>
        {!card.quantity && <span className="chip !border-line-strong text-ink-muted">Not measured</span>}
      </p>
      <p className={`font-display mt-2 leading-snug ${large ? 'text-[1.6rem]' : 'text-[1.3rem]'}`}>{a.from === 'seen' ? `Looks like this: ${a.cue}` : a.cue}</p>
      {a.words && (
        <p className="mt-2 text-sm text-ink-muted">
          <span lang="te" className="telugu">“{a.words}”</span>
          {a.wordsMeaning && !a.cue.includes(a.wordsMeaning) && <span className="block">“{a.wordsMeaning}”</span>}
        </p>
      )}
      <SenseCues card={card} large={large} className="mt-3" />
      {action}
    </section>
  )
}
