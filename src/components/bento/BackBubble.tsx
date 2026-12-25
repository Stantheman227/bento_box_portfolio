import { motion, type Variants } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import type { CSSProperties, MouseEvent as ReactMouseEvent } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { RESORT } from '../../lib/animations'
import { cn } from '../../lib/utils'
import { useScene } from './sceneContext'
import { BACK_SLOT } from './scenes'

const [column, row, width, height] = BACK_SLOT

const LETTERS = Array.from('Zurück')
const SPRING = [0.3, 1.25, 0.45, 1] as const
const WIPE = [0.2, 0.8, 0.2, 1] as const
const EXIT_S = RESORT.backExitMs / 1000

// The way in: the colour wipes in from the right, the arrow flies to its place, the
// letters rise one by one. The way out leaves to the left, and `transitionEnd` parks
// every part where the next way in starts. A click in between turns a part around
// from where it is.
const ground: Variants = {
  on: {
    clipPath: 'inset(0% 0% 0% 0% round 16px)',
    transition: { duration: 0.34, delay: 0.14, ease: WIPE },
  },
  off: {
    clipPath: 'inset(0% 100% 0% 0% round 16px)',
    transition: { duration: EXIT_S - 0.1, delay: 0.1, ease: 'easeIn' },
    transitionEnd: { clipPath: 'inset(0% 0% 0% 100% round 16px)' },
  },
}

const arrow: Variants = {
  on: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.48, delay: 0.26, ease: SPRING },
  },
  off: {
    x: -150,
    opacity: 0,
    transition: { duration: 0.24, ease: 'easeIn' },
    transitionEnd: { x: 150 },
  },
}

const letter: Variants = {
  on: (index: number) => ({
    y: '0%',
    transition: { duration: 0.32, delay: 0.38 + index * 0.04, ease: SPRING },
  }),
  off: (index: number) => ({
    y: '-110%',
    transition: { duration: 0.18, delay: index * 0.02, ease: 'easeIn' },
    transitionEnd: { y: '110%' },
  }),
}

const atOnce: Variants = {
  on: { opacity: 1, transition: { duration: 0 } },
  off: { opacity: 1, transition: { duration: 0 } },
}

/**
 * A double click on the way back: the projects tile grows, and its first row comes
 * under the pointer before the second click lands. Pointer clicks on this spot are
 * dropped for as long as the tile needs on its way. A click anywhere else ends that early.
 */
function dropSecondClick(spot: DOMRect) {
  const end = () => document.removeEventListener('click', drop, true)
  const drop = (event: MouseEvent) => {
    const { clientX: x, clientY: y, detail } = event
    // Clicks from the keyboard have no count.
    if (detail === 0) return
    if (x < spot.left || x > spot.right || y < spot.top || y > spot.bottom)
      return end()
    event.stopPropagation()
    event.preventDefault()
  }
  // Capturing on the document comes before React's own listeners.
  document.addEventListener('click', drop, true)
  window.setTimeout(end, RESORT.backHoldMs + RESORT.flightMs)
}

/**
 * The way out of a project scene, a bubble of its own above the projects tile.
 * From 1024px on only: below, a project opens in a window.
 */
export default function BackBubble() {
  const { target, desktop, home } = useScene()
  const reduced = useReducedMotion()
  const off = target === null

  if (!desktop) return null

  const leave = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (off) return
    if (event.detail > 0) {
      dropSecondClick(event.currentTarget.getBoundingClientRect())
    }
    home()
  }

  // Reduced motion: every part stays in place, the button appears and goes as one.
  const part = (variants: Variants) => ({
    variants: reduced ? atOnce : variants,
    initial: reduced ? false : 'off',
    animate: off ? 'off' : 'on',
  })

  return (
    <button
      type="button"
      onClick={leave}
      data-back
      aria-label="Zurück zur Übersicht"
      tabIndex={off ? -1 : 0}
      style={
        {
          '--c': column,
          '--r': row,
          '--w': width,
          '--h': height,
        } as CSSProperties
      }
      className={cn(
        'bento-shell bento-back tile-back group rounded-2xl text-tile-accent',
        // Bebas Neue has no bold, so size alone has to make the label readable.
        'font-display text-2xl',
        // Outside the box: the layers inside would paint over an inset ring.
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
        off && 'is-off',
      )}
    >
      {/* Clips the arrow and the letters on their way, not the focus ring. The key:
          switching reduced motion on at runtime would leave parked parts where
          they are, so they are mounted anew. */}
      <span
        key={String(reduced)}
        className="absolute inset-0 overflow-hidden rounded-2xl"
      >
        <motion.span
          {...part(ground)}
          className="absolute inset-0 rounded-2xl bg-tile shadow-[inset_0_0_0_1px_var(--tile-line)]"
        />
        <span
          aria-hidden="true"
          className="relative flex h-full items-center justify-center gap-2"
        >
          <motion.span {...part(arrow)} className="flex">
            <ArrowLeft className="h-6 w-6 transition-transform duration-200 motion-safe:group-hover:-translate-x-1" />
          </motion.span>
          <span className="flex overflow-hidden">
            {LETTERS.map((character, index) => (
              <motion.span
                key={index}
                custom={index}
                {...part(letter)}
                className="inline-block"
              >
                {character}
              </motion.span>
            ))}
          </span>
        </span>
      </span>
    </button>
  )
}
