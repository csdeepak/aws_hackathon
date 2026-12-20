import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'motion/react'
import { BookOpen, Home, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { NavLink, ScrollRestoration, useLocation, useOutlet } from 'react-router'
import { useApi } from '../lib/api'
import { pageTransition } from '../lib/motion'
import { ConnectionBadge, ConnectionDialog } from './ConnectionDialog'
import { Wordmark } from './Logo'
import { PalettePicker } from './PalettePicker'

const NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/create', label: 'Create', icon: Plus, end: false },
  { to: '/library', label: 'Library', icon: BookOpen, end: false },
]

export function Shell() {
  const location = useLocation()
  const { api } = useApi()
  const [connOpen, setConnOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 12))
  // Cook-along is a focused kitchen mode: no chrome.
  const kitchen = location.pathname.endsWith('/cook')

  return (
    <div className="relative min-h-dvh">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {!kitchen && (
        <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
          <nav
            aria-label="Main"
            className={`pointer-events-auto mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full border px-3 py-2 pl-4 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 sm:px-4 ${
              scrolled
                ? 'border-line bg-surface/80 shadow-[0_10px_30px_-18px_rgba(0,0,0,.35)] backdrop-blur-xl backdrop-saturate-150'
                : 'border-transparent bg-transparent'
            }`}
          >
            <NavLink to="/" aria-label="Andaaz Se home" className="shrink-0">
              <Wordmark />
            </NavLink>
            <ul className="hidden items-center gap-1 md:flex">
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.end} className="relative block rounded-full px-4 py-2 text-[0.95rem] font-semibold">
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-surface-2" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                        )}
                        <span className={`relative ${isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'}`}>{n.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2">
              <ConnectionBadge onClick={() => setConnOpen(true)} />
              <PalettePicker />
            </div>
          </nav>
        </header>
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.main id="main" key={location.pathname} {...pageTransition} className={kitchen ? '' : 'pb-24 pt-24 md:pb-10'}>
          <FrozenOutlet />
        </motion.main>
      </AnimatePresence>

      {!kitchen && (
        <nav aria-label="Main (mobile)" className="fixed inset-x-3 bottom-3 z-50 md:hidden">
          <ul className="card-surface mx-auto flex max-w-sm items-center justify-around rounded-full p-1.5" style={{ backdropFilter: 'blur(14px)' }}>
            {NAV.map((n) => (
              <li key={n.to} className="flex-1">
                <NavLink to={n.to} end={n.end} className="relative flex flex-col items-center gap-0.5 rounded-full py-1.5 text-[0.7rem] font-semibold">
                  {({ isActive }) => (
                    <>
                      {isActive && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-surface-2" />}
                      <n.icon size={19} className={`relative ${isActive ? 'text-accent' : 'text-ink-muted'}`} aria-hidden />
                      <span className={`relative ${isActive ? 'text-ink' : 'text-ink-muted'}`}>{n.label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {!kitchen && api.mode === 'demo' && location.pathname !== '/' && (
        <div className="pointer-events-none fixed bottom-5 left-5 z-40 hidden md:block">
          <button
            onClick={() => setConnOpen(true)}
            className="pointer-events-auto rounded-full border border-warning/40 bg-surface/90 px-4 py-1.5 text-xs font-semibold text-warning shadow-lg backdrop-blur"
          >
            Demo data · not from the backend · connect →
          </button>
        </div>
      )}

      <ConnectionDialog open={connOpen} onClose={() => setConnOpen(false)} />
      <ScrollRestoration />
    </div>
  )
}

/** Keeps the outgoing page's content while it animates out (AnimatePresence + router). */
function FrozenOutlet() {
  const outlet = useOutlet()
  const [frozen] = useState<ReactNode>(outlet)
  return <>{frozen}</>
}

export function Footer() {
  return (
    <footer className="mx-auto mt-24 max-w-6xl px-5 pb-10">
      <div className="flex flex-col items-start justify-between gap-6 border-t border-line pt-8 md:flex-row md:items-end">
        <div>
          <Wordmark />
          <p className="font-display mt-3 text-2xl italic text-ink-muted">Generations apart. One taste of home.</p>
        </div>
        <p className="max-w-md text-sm text-ink-muted">
          Built for WeMakeDevs Winter Hacks on AWS. Quantities are shown only when someone said them; everything else is marked
          <span className="whitespace-nowrap"> ◇ Not specified</span>.
        </p>
      </div>
    </footer>
  )
}
