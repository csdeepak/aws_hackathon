import { motion } from 'motion/react'

/** Jar mark: a jaadi with a cloth tie. Draws itself in on first paint. */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="lm-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--glow)" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
      </defs>
      <motion.path
        d="M13 11h14l-1.6 4.2C30 17.4 32 21 32 25.5 32 31.6 26.8 36 20 36S8 31.6 8 25.5c0-4.5 2-8.1 6.6-10.3z"
        fill="url(#lm-fill)"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: '20px 24px' }}
      />
      <motion.path
        d="M11.5 11.5c2.5-3.6 14.5-3.6 17 0"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="2.2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.65, 0, 0.35, 1] }}
      />
      <path d="M14 22.5c3.8 1.4 8.2 1.4 12 0" fill="none" stroke="var(--bg)" strokeOpacity=".55" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark />
      <span className="font-display text-[1.28rem] leading-none tracking-tight">
        Andaaz <em className="text-accent">Se</em>
      </span>
    </span>
  )
}
