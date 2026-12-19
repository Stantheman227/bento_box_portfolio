import type { Variants, Transition } from 'framer-motion'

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

// ─── Expand / collapse of a single bento cell ───

export const CELL_RADIUS = 16 // matches rounded-2xl

// Plain WAAPI timings (Element.animate) for the bubble growing / shrinking.
// (Derived type instead of the DOM global `KeyframeAnimationOptions`, which this ESLint setup flags as undefined.)
export type WaapiOptions = Exclude<
  Parameters<Element['animate']>[1],
  number | undefined
>

export const expandTiming: WaapiOptions = {
  duration: 600,
  easing: 'cubic-bezier(0.65, 0, 0.35, 1)', // easeInOutCubic: calm start, calm landing
  fill: 'both',
}
export const collapseTiming: WaapiOptions = {
  duration: 500,
  easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
  fill: 'both',
}

/** Content swap once the bubble has reached its final size (total stays well under 1s). */
export const contentOutTiming: WaapiOptions = {
  duration: 150,
  easing: 'ease-in',
  fill: 'forwards',
}
export const contentInTiming: WaapiOptions = {
  duration: 350,
  delay: 100,
  easing: 'ease-out',
  fill: 'backwards',
}

export const cellHoverSpring: Transition = {
  type: 'spring',
  stiffness: 400,
  damping: 25,
}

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
