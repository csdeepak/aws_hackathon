import { AnimatePresence, motion } from 'motion/react'
import { Check, Palette as PaletteIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useTheme } from '../lib/theme'
import { EASE } from '../lib/motion'

export function Swatches({ colors, size = 14 }: { colors: string[]; size?: number }) {
  return (
    <span className="inline-flex -space-x-1">
      {colors.map((c, i) => (
        <span key={i} className="rounded-full ring-2 ring-surface" style={{ width: size, height: size, background: c }} />
      ))}
    </span>
  )
}

export function PalettePicker() {
  const { palette, palettes, setPalette } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        className="btn btn-ghost !min-h-10 !px-2.5 sm:!px-3"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Colour palette: ${palette.name}`}
        onClick={() => setOpen((o) => !o)}
      >
        <PaletteIcon size={17} aria-hidden />
        <span className="hidden sm:inline-flex">
          <Swatches colors={[palette.bg, palette.accent, palette.accent2]} size={12} />
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label="Colour palettes"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.22, ease: EASE.enter } }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12 } }}
            className="card-surface absolute right-0 top-12 z-50 w-[19rem] origin-top-right rounded-2xl p-2"
          >
            <div className="max-h-[60vh] overflow-y-auto">
              {palettes.map((p) => {
                const active = p.id === palette.id
                return (
                  <button
                    key={p.id}
                    role="option"
                    aria-selected={active}
                    onClick={() => setPalette(p.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-surface-2 ${active ? 'bg-surface-2' : ''}`}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg" style={{ background: p.bg, border: `1px solid ${p.surface2}` }}>
                      <span className="size-4 rounded-full" style={{ background: p.accent, boxShadow: `6px 4px 0 -1px ${p.accent2}` }} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{p.name}</span>
                      <span className="block truncate text-xs text-ink-muted">
                        {p.scheme === 'dark' ? 'Dark' : 'Light'} · {p.source}
                      </span>
                    </span>
                    {active && <Check size={16} className="text-accent" aria-hidden />}
                  </button>
                )
              })}
            </div>
            <Link to="/design" onClick={() => setOpen(false)} className="mt-1 block rounded-xl px-3 py-2 text-center text-sm font-semibold text-accent hover:bg-surface-2">
              Compare all palettes →
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
