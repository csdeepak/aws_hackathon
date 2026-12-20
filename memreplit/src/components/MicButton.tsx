import { motion } from 'motion/react'
import { Mic, MicOff, Square } from 'lucide-react'
import { useMicLevel, type VoiceStatus } from '../lib/voice'

/** Mic button whose rings follow the real microphone level (AnalyserNode), never a loop. */
export function MicButton({ status, onStart, onStop, size = 52, disabled }: { status: VoiceStatus; onStart: () => void; onStop: () => void; size?: number; disabled?: boolean }) {
  const listening = status === 'listening' || status === 'starting'
  const level = useMicLevel(listening)
  const unsupported = status === 'unsupported'
  return (
    <button
      type="button"
      disabled={disabled || unsupported}
      onClick={listening ? onStop : onStart}
      aria-pressed={listening}
      aria-label={unsupported ? 'Voice input not supported in this browser' : listening ? 'Stop listening' : 'Ask by voice'}
      className={`relative grid shrink-0 place-items-center rounded-full transition-colors disabled:opacity-40 ${
        listening ? 'bg-accent text-accent-ink' : 'bg-surface-2 text-ink hover:bg-accent hover:text-accent-ink'
      }`}
      style={{ width: size, height: size }}
    >
      {listening && (
        <>
          <motion.span aria-hidden className="absolute inset-0 rounded-full bg-accent" animate={{ scale: 1 + level * 0.9, opacity: 0.18 + level * 0.25 }} transition={{ duration: 0.08 }} />
          <motion.span aria-hidden className="absolute inset-0 rounded-full border-2 border-accent" animate={{ scale: 1 + level * 1.5, opacity: Math.max(0, 0.5 - level * 0.2) }} transition={{ duration: 0.1 }} />
        </>
      )}
      <span className="relative">{unsupported ? <MicOff size={20} /> : listening ? <Square size={16} fill="currentColor" /> : <Mic size={20} />}</span>
    </button>
  )
}

/** Five bars driven by the real mic level, for the cook-along header. */
export function LevelBars({ active }: { active: boolean }) {
  const level = useMicLevel(active)
  return (
    <span className="inline-flex h-4 items-end gap-[3px]" aria-hidden>
      {[0.55, 0.85, 1, 0.75, 0.5].map((k, i) => (
        <span key={i} className="w-[3px] rounded-full bg-current transition-[height] duration-75" style={{ height: `${Math.max(18, Math.min(100, level * k * 260))}%` }} />
      ))}
    </span>
  )
}
