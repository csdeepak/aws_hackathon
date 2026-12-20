import { motion } from 'motion/react'
import { Check, Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { QCard } from '../components/QCard'
import { SAMPLE_CARDS } from '../lib/api/demo'
import { DUR, EASE } from '../lib/motion'
import { contrast, paletteVars, type Palette } from '../lib/palettes'
import { useTheme } from '../lib/theme'
import { fadeUpQuick, stagger } from '../lib/motion'

function Ratio({ label, a, b, min = 4.5 }: { label: string; a: string; b: string; min?: number }) {
  const r = contrast(a, b)
  const pass = r >= min
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="text-ink-muted">{label}</span>
      <span className={`font-mono font-semibold ${pass ? 'text-success' : 'text-danger'}`}>
        {r.toFixed(2)} {pass ? 'AA' : 'fail'}
      </span>
    </div>
  )
}

function PaletteCard({ p, active, onApply }: { p: Palette; active: boolean; onApply: () => void }) {
  const swatches: [string, string][] = [
    ['bg', p.bg],
    ['surface', p.surface],
    ['surface-2', p.surface2],
    ['ink', p.ink],
    ['muted', p.inkMuted],
    ['accent', p.accent],
    ['accent-2', p.accent2],
    ['success', p.success],
    ['warning', p.warning],
    ['danger', p.danger],
  ]
  return (
    <motion.article
      variants={fadeUpQuick}
      style={{ ...paletteVars(p), background: p.bg, color: p.ink, fontFamily: p.fonts.body, borderColor: `color-mix(in oklab, ${p.ink} 14%, transparent)` } as React.CSSProperties}
      className={`relative overflow-hidden rounded-[2rem] border p-6 ${active ? 'ring-2 ring-accent ring-offset-4 ring-offset-bg' : ''}`}
      data-scheme={p.scheme}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 style={{ fontFamily: p.fonts.display }} className="text-[1.9rem] leading-tight">
            {p.name}
          </h3>
          <p className="mt-1 text-sm" style={{ color: p.inkMuted }}>
            {p.mood}
          </p>
        </div>
        <span className="chip shrink-0" style={{ color: p.inkMuted }}>
          {p.scheme === 'dark' ? <Moon size={12} aria-hidden /> : <Sun size={12} aria-hidden />}
          {p.source}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-5 gap-1.5">
        {swatches.map(([name, hex]) => (
          <div key={name} className="text-center">
            <div className="h-10 rounded-lg border" style={{ background: hex, borderColor: `color-mix(in oklab, ${p.ink} 14%, transparent)` }} />
            <p className="mt-1 truncate text-[0.62rem]" style={{ color: p.inkMuted }}>
              {name}
            </p>
            <p className="font-mono text-[0.6rem]">{hex}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 space-y-1 rounded-xl p-3" style={{ background: p.surface }}>
        <Ratio label="Body text on background" a={p.ink} b={p.bg} />
        <Ratio label="Muted text on card" a={p.inkMuted} b={p.surface} />
        <Ratio label="Button text on accent" a={p.accentInk} b={p.accent} />
        <Ratio label="Muted text on surface-2" a={p.inkMuted} b={p.surface2} />
      </div>

      <div className="mt-5">
        <QCard card={SAMPLE_CARDS[2]} index={2} compact />
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-xs" style={{ color: p.inkMuted }}>
          {p.fonts.display.split(',')[0].replace(/'/g, '').replace(' Variable', '')} / {p.fonts.body.split(',')[0].replace(/'/g, '').replace(' Variable', '')}
        </p>
        <button onClick={onApply} className="btn btn-primary !min-h-11" aria-pressed={active}>
          {active ? (
            <>
              <Check size={16} aria-hidden /> Applied
            </>
          ) : (
            'Apply'
          )}
        </button>
      </div>
    </motion.article>
  )
}

function EasingDemo() {
  const [go, setGo] = useState(false)
  const rows: [string, number[]][] = [
    ['Enter · cubic-bezier(.16,1,.3,1)', EASE.enter],
    ['Exit · cubic-bezier(.4,0,1,1)', EASE.exit],
    ['Move · cubic-bezier(.65,0,.35,1)', EASE.move],
  ]
  return (
    <div className="card-surface rounded-[2rem] p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl">Easing</h3>
        <button className="btn btn-ghost !min-h-10" onClick={() => setGo((g) => !g)}>
          Play
        </button>
      </div>
      <div className="mt-5 space-y-4">
        {rows.map(([label, ease]) => (
          <div key={label}>
            <p className="font-mono text-xs text-ink-muted">{label}</p>
            <div className="relative mt-2 h-3 rounded-full bg-surface-2">
              <motion.span
                className="absolute top-1/2 size-5 -translate-y-1/2 rounded-full bg-accent shadow"
                animate={{ left: go ? 'calc(100% - 1.25rem)' : '0%' }}
                transition={{ duration: 0.9, ease: ease as [number, number, number, number] }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function DurationScale() {
  return (
    <div className="card-surface rounded-[2rem] p-6">
      <h3 className="text-2xl">Durations</h3>
      <ul className="mt-5 space-y-3">
        {Object.entries(DUR).map(([k, v]) => (
          <li key={k} className="flex items-center gap-3">
            <span className="w-16 text-sm font-semibold capitalize">{k}</span>
            <span className="h-2 rounded-full bg-accent" style={{ width: `${(v / DUR.story) * 100}%` }} />
            <span className="ml-auto font-mono text-xs text-ink-muted">{Math.round(v * 1000)} ms</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function DesignLab() {
  const { palette, palettes, setPalette } = useTheme()
  const [filter, setFilter] = useState<'all' | 'light' | 'dark'>('all')
  const list = palettes.filter((p) => filter === 'all' || p.scheme === filter)
  return (
    <div className="mx-auto max-w-6xl px-5">
      <motion.div variants={stagger(0.06)} initial="hidden" animate="show">
        <motion.p variants={fadeUpQuick} className="eyebrow">
          Design lab
        </motion.p>
        <motion.h1 variants={fadeUpQuick} className="mt-2 text-[clamp(2.4rem,5vw,4rem)] leading-[1]">
          Twelve palettes, <em className="text-accent">one taste</em>.
        </motion.h1>
        <motion.p variants={fadeUpQuick} className="mt-4 max-w-2xl text-[1.1rem] text-ink-muted">
          Eight from the Codex design review, four from Claude. Each card renders in its own palette, with live WCAG contrast checks. Apply one to switch the
          whole app; the choice is remembered.
        </motion.p>
        <motion.div variants={fadeUpQuick} className="mt-6 flex gap-2" role="radiogroup" aria-label="Filter palettes">
          {(['all', 'light', 'dark'] as const).map((f) => (
            <button
              key={f}
              role="radio"
              aria-checked={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition-colors ${filter === f ? 'bg-ink text-bg' : 'bg-surface-2 text-ink-muted hover:text-ink'}`}
            >
              {f}
            </button>
          ))}
        </motion.div>
      </motion.div>

      <motion.div key={filter} variants={stagger(0.05)} initial="hidden" animate="show" className="mt-10 grid gap-6 md:grid-cols-2">
        {list.map((p) => (
          <PaletteCard key={p.id} p={p} active={p.id === palette.id} onApply={() => setPalette(p.id)} />
        ))}
      </motion.div>

      <h2 className="mt-20 text-[clamp(2rem,4vw,3rem)]">Motion system</h2>
      <p className="mt-2 max-w-2xl text-ink-muted">Every animation reflects real state or is decorative. Reduced-motion users get instant changes or short fades.</p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <EasingDemo />
        <DurationScale />
      </div>
    </div>
  )
}
