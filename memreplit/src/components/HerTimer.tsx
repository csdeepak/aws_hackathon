import { motion, useReducedMotion } from 'motion/react'
import { BellRing, Minus, Pause, Play, Plus, Timer, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Card } from '../lib/api/types'
import { fmtTime } from '../lib/format'
import { clampSec, fmtLeft, stepFor, suggestSec, type useStepTimer } from '../lib/herTimer'

type TimerCtl = ReturnType<typeof useStepTimer>

function Ring({ value, over }: { value: number; over: boolean }) {
  const r = 34
  const c = 2 * Math.PI * r
  return (
    <svg width="84" height="84" viewBox="0 0 84 84" className="-rotate-90" aria-hidden>
      <circle cx="42" cy="42" r={r} fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="6" />
      <circle
        cx="42"
        cy="42"
        r={r}
        fill="none"
        stroke={over ? 'var(--warning)' : 'var(--accent)'}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))}
        style={{ transition: 'stroke-dashoffset .25s linear' }}
      />
    </svg>
  )
}

/**
 * Timer from her time: set from how long she took on this step in her recording. The cook can
 * change it, because an edited video is often shorter than real cooking. At the end it chimes and
 * points back to her sign. It never moves on by itself.
 */
export function HerTimer({ card, cook, ctl }: { card: Card; cook?: string; ctl: TimerCtl }) {
  const reduce = useReducedMotion()
  const her = suggestSec(card)
  const [target, setTarget] = useState(her ?? 60)
  useEffect(() => setTarget(her ?? 60), [card.id, her])
  if (her == null) return null

  const who = cook?.trim() || 'She'
  const herSec = card.herTime?.durationSec ?? her
  const t = ctl.timer?.cardId === card.id ? ctl.timer : null

  if (!t)
    return (
      <section aria-label="Timer from her time" className="mt-5 rounded-2xl border border-line-strong p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-surface-2 text-accent" aria-hidden>
            <Timer size={20} />
          </span>
          <div className="mr-auto">
            <p className="font-semibold">Timer from her time</p>
            <p className="text-sm text-ink-muted">
              {who} took about {fmtTime(herSec)} in her video
            </p>
          </div>
          <div className="flex items-center gap-1" role="group" aria-label="Timer length">
            <button className="btn btn-ghost !min-h-10 !px-2.5" onClick={() => setTarget((s) => clampSec(s - stepFor(s - 1)))} aria-label={`Shorter, ${stepFor(target - 1)} seconds less`}>
              <Minus size={16} aria-hidden />
            </button>
            <output className="min-w-16 text-center font-display text-2xl tabular" aria-live="polite">
              {fmtTime(target)}
            </output>
            <button className="btn btn-ghost !min-h-10 !px-2.5" onClick={() => setTarget((s) => clampSec(s + stepFor(s)))} aria-label={`Longer, ${stepFor(target)} seconds more`}>
              <Plus size={16} aria-hidden />
            </button>
          </div>
          <button className="btn btn-primary" onClick={() => ctl.start(card.id, target)}>
            <Play size={16} aria-hidden /> Start timer
          </button>
        </div>
        <p className="mt-2 text-xs text-ink-muted">Her video may be cut shorter than real cooking, so change the time if you need to. Her sign decides, not the clock.</p>
      </section>
    )

  const over = t.fired || ctl.left <= 0
  const running = t.endAt != null
  return (
    <motion.section
      aria-label="Timer from her time"
      initial={reduce ? false : { scale: 0.97, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`mt-5 rounded-2xl border p-4 ${over ? 'border-warning/60 bg-warning/10' : 'border-accent/40 bg-accent/5'}`}
    >
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative grid place-items-center text-ink">
          <Ring value={over ? 1 : 1 - ctl.left / (t.totalSec * 1000)} over={over} />
          <span className={`absolute font-display text-xl tabular ${over ? 'text-warning' : ''}`} role="timer" aria-live="off">
            {fmtLeft(ctl.left)}
          </span>
        </div>
        <div className="mr-auto min-w-40">
          <p className="font-semibold" aria-live="polite">
            {over ? (
              <span className="flex items-center gap-1.5">
                <BellRing size={16} className={reduce ? '' : 'animate-bounce'} aria-hidden /> Time. Now check her sign
              </span>
            ) : running ? (
              'Timer running'
            ) : (
              'Timer paused'
            )}
          </p>
          <p className="text-sm text-ink-muted">{over ? 'Not there yet? Add a little more time.' : `Set to ${fmtTime(t.totalSec)} from her ${fmtTime(herSec)}`}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!over &&
            (running ? (
              <button className="btn btn-ghost" onClick={ctl.pause}>
                <Pause size={16} aria-hidden /> Pause
              </button>
            ) : (
              <button className="btn btn-ghost" onClick={ctl.resume}>
                <Play size={16} aria-hidden /> Resume
              </button>
            ))}
          <button className="btn btn-ghost" onClick={() => ctl.add(30)}>
            <Plus size={16} aria-hidden /> 30 s
          </button>
          <button className="btn btn-ghost !px-3" onClick={ctl.cancel} aria-label={over ? 'Done, close the timer' : 'Cancel the timer'}>
            <X size={16} aria-hidden /> {over ? 'Done' : ''}
          </button>
        </div>
      </div>
    </motion.section>
  )
}

/** While you read another step, the running timer stays in view: tap it to go back to its step. */
export function TimerPill({ cards, ctl, onJump }: { cards: Card[]; ctl: TimerCtl; onJump: (index: number) => void }) {
  const t = ctl.timer
  const k = t ? cards.findIndex((c) => c.id === t.cardId) : -1
  if (!t || k < 0) return null
  const over = t.fired || ctl.left <= 0
  return (
    <button
      onClick={() => onJump(k)}
      className={`fixed right-4 top-20 z-30 flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold shadow-lg backdrop-blur ${over ? 'border-warning/60 bg-warning/20 text-ink' : 'border-line-strong bg-surface/90'}`}
      aria-label={`Timer for step ${k + 1}, ${cards[k].title}: ${fmtLeft(ctl.left)}${over ? ', time is up' : ''}. Go to that step.`}
    >
      {over ? <BellRing size={15} aria-hidden /> : <Timer size={15} aria-hidden />}
      <span className="max-w-40 truncate">{cards[k].title}</span>
      <span className="tabular">{fmtLeft(ctl.left)}</span>
    </button>
  )
}
