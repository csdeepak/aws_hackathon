import { useInView, useReducedMotion } from 'motion/react'
import { Component, lazy, Suspense, useRef, type ReactNode } from 'react'
import { useTheme } from '../../lib/theme'

const JarScene = lazy(() => import('./JarScene'))

/** If WebGL fails (old GPU, blocked context), keep the page and show the glow only. */
class GLBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export function JarStage({ className = '' }: { className?: string }) {
  const { palette } = useTheme()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' })
  const glow = (
    <div
      aria-hidden
      className="absolute inset-[8%] rounded-full blur-3xl"
      style={{ background: `radial-gradient(circle at 50% 55%, color-mix(in oklab, var(--glow) 55%, transparent), transparent 65%)` }}
    />
  )
  const canRender = typeof window !== 'undefined' && webglAvailable()
  return (
    <div ref={ref} className={`relative ${className}`}>
      {glow}
      {canRender && (
        <GLBoundary fallback={null}>
          <Suspense fallback={null}>
            <div className="absolute inset-0">
              <JarScene accent={palette.accent} accent2={palette.accent2} glow={palette.glow} dark={palette.scheme === 'dark'} animate={inView && !reduce} />
            </div>
          </Suspense>
        </GLBoundary>
      )}
    </div>
  )
}
