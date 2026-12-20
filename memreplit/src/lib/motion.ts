import type { Transition, Variants } from 'motion/react'

/** Motion tokens from the Codex design review (docs/design/codex-design-opinion.md). */
export const DUR = { touch: 0.1, quick: 0.16, settle: 0.24, travel: 0.38, story: 0.65 } as const

export const EASE = {
  enter: [0.16, 1, 0.3, 1] as [number, number, number, number],
  exit: [0.4, 0, 1, 1] as [number, number, number, number],
  move: [0.65, 0, 0.35, 1] as [number, number, number, number],
}

export const SPRING = {
  tactile: { type: 'spring', stiffness: 480, damping: 32, mass: 0.7 } satisfies Transition,
  card: { type: 'spring', stiffness: 260, damping: 30, mass: 1 } satisfies Transition,
  notebook: { type: 'spring', stiffness: 140, damping: 24, mass: 1.2 } satisfies Transition,
}

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: DUR.story, ease: EASE.enter } },
}

/** Working screens: short and blur-free. The 650 ms story timing is kept for Home. */
export const fadeUpQuick: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: DUR.settle, ease: EASE.enter } },
}

export const stagger = (gap = 0.055, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
})

export const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: DUR.travel, ease: EASE.enter } },
  exit: { opacity: 0, y: -8, transition: { duration: DUR.quick, ease: EASE.exit } },
}
