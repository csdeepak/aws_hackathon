import { AnimatePresence, motion } from 'motion/react'
import { FileSearch, MessageCircleQuestion, Play, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { EASE } from '../lib/motion'

const KEY = 'andaaz.tryThis.dismissed'

/** A 90-second path for first-time visitors (and judges): hear her, ask, see the evidence. */
export function TryThis({ recipeId, onHear, onAsk, canPlay = true }: { recipeId: string; onHear: () => void; onAsk: () => void; canPlay?: boolean }) {
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(KEY) !== '1'
    } catch {
      return true
    }
  })
  const close = () => {
    setOpen(false)
    try {
      localStorage.setItem(KEY, '1')
    } catch {
      /* ignore */
    }
  }
  const steps = [
    {
      icon: Play,
      label: 'Hear her say the amount',
      action: (
        <button
          className="chip text-accent hover:bg-accent hover:text-accent-ink disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-accent"
          onClick={onHear}
          disabled={!canPlay}
          title={canPlay ? undefined : 'Attach or load the video first'}
        >
          Play
        </button>
      ),
    },
    { icon: MessageCircleQuestion, label: 'Ask about stronger chilli', action: <button className="chip text-accent hover:bg-accent hover:text-accent-ink" onClick={onAsk}>Ask</button> },
    {
      icon: FileSearch,
      label: 'See which seconds became which card',
      action: (
        <Link to={`/recipes/${recipeId}/evidence`} className="chip text-accent hover:bg-accent hover:text-accent-ink">
          Open
        </Link>
      ),
    },
  ]
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.aside
          aria-label="Try this in 90 seconds"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto', transition: { duration: 0.38, ease: EASE.enter } }}
          exit={{ opacity: 0, height: 0, transition: { duration: 0.2 } }}
          className="overflow-hidden"
        >
          <div className="relative mb-5 rounded-[1.5rem] border border-dashed border-accent/40 bg-accent/5 p-5">
            <button onClick={close} className="absolute right-3 top-3 grid size-8 place-items-center rounded-full hover:bg-surface-2" aria-label="Dismiss">
              <X size={15} />
            </button>
            <p className="eyebrow !text-accent">Try this in 90 seconds</p>
            <ol className="mt-3 space-y-2">
              {steps.map((s, i) => (
                <li key={i} className="flex items-center gap-3 text-[0.98rem]">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-ink">{i + 1}</span>
                  <s.icon size={16} className="shrink-0 text-ink-muted" aria-hidden />
                  <span className="flex-1">{s.label}</span>
                  {s.action}
                </li>
              ))}
            </ol>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
