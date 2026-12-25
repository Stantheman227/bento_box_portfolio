import type { Variants } from 'framer-motion'

const expoOut = [0.16, 1, 0.3, 1] as const

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: expoOut },
  },
}

// ─── Bento-specific animations ───

export const cellEntrance: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 8 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.6, ease: expoOut },
  },
}

export const gridStagger: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.2,
    },
  },
}

/**
 * The bubbles re-sort for a project. The matching fades stand at the end of index.css
 * and get their times from here.
 * swapMs must be at least fadeOutMs, or the old content is swapped while still visible.
 */
export const RESORT = {
  flightMs: 650,
  staggerMs: 55,
  swapMs: 240,
  fadeOutMs: 150,
  /** A leaving bubble fades and shrinks for this long, once its content has faded out. */
  leaveMs: 300,
  fadeInMs: 250,
  /** On the way home the projects tile waits, so the back button can be seen leaving. */
  backHoldMs: 240,
  /** The back button's way out. */
  backExitMs: 360,
  easing: 'cubic-bezier(0.3, 1.25, 0.45, 1)',
} as const

/** End of the entrance: 0.2s lead + 7 × 0.08s stagger + 0.6s. */
export const ENTRANCE_MS = 1400

// ─── Modal animations ───

export const modalBackdrop: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3, ease: expoOut } },
  exit: { opacity: 0, transition: { duration: 0.2, ease: 'easeIn' } },
}

export const modalWindow: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.3, ease: expoOut },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 5,
    transition: { duration: 0.2, ease: 'easeIn' },
  },
}
