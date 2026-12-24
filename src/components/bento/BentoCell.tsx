import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import {
  CELL_RADIUS,
  cellEntrance,
  cellHoverSpring,
  collapseTiming,
  contentInTiming,
  contentOutTiming,
  expandTiming,
  type WaapiOptions,
} from '../../lib/animations'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/utils'
import { useBentoExpand } from './expandContext'

/**
 * Depth layers for the decorative background icon (aerial perspective):
 * far  → huge, hairline, faint, slow drift on hover
 * mid  → medium, regular stroke, moderate lift
 * near → compact, bold, strongest tone, springy hover
 */
export type IconDepth = 'far' | 'mid' | 'near'

const iconDepthStyles: Record<
  IconDepth,
  { strokeWidth: number; className: string }
> = {
  far: {
    strokeWidth: 1,
    className: cn(
      'h-[115%] min-h-48 max-h-80 opacity-75',
      'duration-[1400ms] ease-out',
      'motion-safe:group-hover/cell:scale-[1.04] motion-safe:group-hover/cell:-translate-x-2',
    ),
  },
  mid: {
    strokeWidth: 1.25,
    className: cn(
      'h-[80%] min-h-36 max-h-60 opacity-80',
      'duration-700 ease-out',
      'motion-safe:group-hover/cell:scale-[1.08] motion-safe:group-hover/cell:-translate-x-3 motion-safe:group-hover/cell:-translate-y-3',
    ),
  },
  near: {
    strokeWidth: 2,
    className: cn(
      'h-[50%] min-h-24 max-h-44',
      'duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]',
      'motion-safe:group-hover/cell:rotate-0 motion-safe:group-hover/cell:scale-[1.15] motion-safe:group-hover/cell:-translate-y-4',
    ),
  },
}

/**
 * Expanded cells are 3–4× larger, so the small-cell placement (percent offsets that
 * deliberately crop the icon at the edge) would push most of it out of view.
 * Expanded: fully inside the cell, bottom-right, big — rotation and tone stay per cell.
 * Applied last so tailwind-merge overrides the cell's own placement/size classes.
 */
const expandedIconClass = cn(
  'inset-auto bottom-[6%] right-[4%] min-h-0 max-h-none',
  'h-[55%] max-lg:h-auto max-lg:w-[65%]',
)

interface BentoCellProps {
  area: string
  interactive?: boolean
  ariaLabel?: string
  className?: string
  children?: ReactNode
  as?: 'div' | 'section' | 'article'
  /** Decorative background icon, rendered tone-in-tone behind the content */
  icon?: LucideIcon
  /** Depth layer of the icon — controls size, stroke, tone and hover strength */
  iconDepth?: IconDepth
  /** Placement and base rotation for the icon (its colour is --tile-icon) */
  iconClassName?: string
  /**
   * Background brightness in light mode — picks a readable colour for the expand
   * icon. In the night version every cell is dark, so the icon is white there.
   */
  tone?: 'dark' | 'light'
  expandable?: boolean
}

interface Rect {
  left: number
  top: number
  width: number
  height: number
}

const FULL_GRID = '1 / 1 / -1 / -1'
const LG_QUERY = '(min-width: 1024px)'
const MOBILE_VERTICAL_INSET = 48 // keep in sync with max-lg:h-[calc(100dvh-3rem)] below
const fullClip = `inset(0px 0px 0px 0px round ${CELL_RADIUS}px)`

const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), max)
const toRect = ({ left, top, width, height }: DOMRect): Rect => ({
  left,
  top,
  width,
  height,
})
/** Resolves true when the animation finished, false when it was cancelled. */
const allDone = (anims: Animation[]) =>
  Promise.all(anims.map((a) => a.finished)).then(
    () => true,
    () => false,
  )

/** clip-path that shows only `inner` inside `outer` (both in viewport coordinates). */
function clipTo(inner: Rect, outer: Rect) {
  const w = Math.min(inner.width, outer.width)
  const h = Math.min(inner.height, outer.height)
  const left = clamp(inner.left - outer.left, 0, outer.width - w)
  const top = clamp(inner.top - outer.top, 0, outer.height - h)
  return `inset(${top}px ${outer.width - w - left}px ${outer.height - h - top}px ${left}px round ${CELL_RADIUS}px)`
}

/** Where the expanded cell will end up, in viewport coordinates. */
function expandedRect(grid: HTMLElement): Rect {
  const r = grid.getBoundingClientRect()
  const cs = getComputedStyle(grid)
  const [pt, pr, pb, pl] = [
    cs.paddingTop,
    cs.paddingRight,
    cs.paddingBottom,
    cs.paddingLeft,
  ].map(parseFloat)
  const left = r.left + pl
  const width = r.width - pl - pr
  if (window.matchMedia(LG_QUERY).matches) {
    return { left, top: r.top + pt, width, height: r.height - pt - pb }
  }
  // Below lg the page jumps to the top and the expanded cell fills the viewport.
  return {
    left,
    top: r.top + window.scrollY + pt,
    width,
    height: window.innerHeight - MOBILE_VERTICAL_INSET,
  }
}

/**
 * Content-less copy of the cell's background that does the actual growing / shrinking.
 * Fixed + portalled to <body> so it can sit above the sibling cells but below the cell itself.
 */
function createGhost(cell: HTMLElement, rect: Rect, clip: string) {
  const bg = getComputedStyle(cell).backgroundColor
  const ghost = document.createElement('div')
  ghost.setAttribute('aria-hidden', 'true')
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    borderRadius: `${CELL_RADIUS}px`,
    background: bg && bg !== 'rgba(0, 0, 0, 0)' ? bg : '#09090B', // photo cell has no bg colour
    clipPath: clip,
    zIndex: '30',
    pointerEvents: 'none',
  })
  document.body.appendChild(ghost)
  return ghost
}

export default function BentoCell({
  area,
  interactive = false,
  ariaLabel,
  className,
  children,
  as: Component = 'div',
  icon: Icon,
  iconDepth = 'mid',
  iconClassName,
  tone = 'dark',
  expandable = true,
}: BentoCellProps) {
  const MotionComponent = motion[Component] as typeof motion.div
  const depth = iconDepthStyles[iconDepth]
  const reduced = useReducedMotion()
  const { activeArea, lockArea, setActiveArea, setLockArea } = useBentoExpand()

  const isActive = activeArea === area
  const isBehind = activeArea !== null && !isActive
  /** Lifts the cell above the growing/shrinking ghost bubble. */
  const [raised, setRaised] = useState(false)
  /** True from the start of an animated collapse until the bubble has landed. */
  const [closing, setClosing] = useState(false)

  const ref = useRef<HTMLDivElement>(null)
  const ghost = useRef<HTMLDivElement | null>(null)
  const ghostRect = useRef<Rect | null>(null)
  const savedScroll = useRef(0)
  const busy = useRef(false)
  const wasActive = useRef(false)
  const contentAnims = useRef<Animation[]>([])

  const removeGhost = () => {
    ghost.current?.remove()
    ghost.current = null
  }
  const stopContent = () => {
    contentAnims.current.forEach((a) => a.cancel())
    contentAnims.current = []
  }
  const fadeContent = (from: number, to: number, timing: WaapiOptions) => {
    const anims = Array.from(ref.current?.children ?? []).map((child) =>
      child.animate([{ opacity: from }, { opacity: to }], timing),
    )
    contentAnims.current.push(...anims)
    return anims
  }

  // 1. line out, bubble grows (old content stays put)  2. old content out
  // 3. expanded layout and line in
  const expand = async () => {
    const el = ref.current
    const grid = el?.parentElement
    if (!el || !grid || lockArea || busy.current) return
    busy.current = true
    savedScroll.current = window.scrollY
    setLockArea(area)
    if (reduced) {
      setActiveArea(area)
      return
    }

    setRaised(true)
    const target = expandedRect(grid)
    const startClip = clipTo(toRect(el.getBoundingClientRect()), target)
    ghost.current = createGhost(el, target, startClip)
    ghostRect.current = target

    const grow = ghost.current.animate(
      [{ clipPath: startClip }, { clipPath: fullClip }],
      expandTiming,
    )
    if (!(await allDone([grow]))) return
    if (!(await allDone(fadeContent(1, 0, contentOutTiming)))) return
    setActiveArea(area) // layout effect swaps the cell into the full grid
  }

  // 1. expanded content and line out  2. cell back in its slot, bubble shrinks
  // 3. content and line in
  const collapse = async () => {
    const el = ref.current
    if (!el || busy.current) return
    busy.current = true
    if (reduced) {
      setActiveArea(null)
      return
    }

    setClosing(true)
    if (!(await allDone(fadeContent(1, 0, contentOutTiming)))) {
      setClosing(false)
      return
    }
    const outer = toRect(el.getBoundingClientRect())
    ghost.current = createGhost(el, outer, fullClip)
    ghostRect.current = outer
    setActiveArea(null) // layout effect starts the shrink
  }

  // Runs after React moved the cell, before the browser paints — no flash between layouts.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return

    if (isActive && !wasActive.current) {
      wasActive.current = true
      // Mobile/tablet: siblings are hidden now, the cell lives at the top of the page.
      if (window.scrollY > 0) window.scrollTo(0, 0)
      stopContent()
      removeGhost() // the cell itself now covers exactly the ghost's area
      if (!reduced) fadeContent(0, 1, contentInTiming)
      busy.current = false
    } else if (!isActive && wasActive.current) {
      wasActive.current = false
      stopContent()
      if (savedScroll.current > 0) window.scrollTo(0, savedScroll.current)

      const g = ghost.current
      const outer = ghostRect.current
      const finish = () => {
        removeGhost()
        setRaised(false)
        setClosing(false)
        setLockArea(null)
        busy.current = false
      }
      if (reduced || !g || !outer) {
        finish()
        return
      }

      const shrink = g.animate(
        [
          { clipPath: fullClip },
          { clipPath: clipTo(toRect(el.getBoundingClientRect()), outer) },
        ],
        collapseTiming,
      )
      // Small content only returns once the bubble has landed.
      fadeContent(0, 1, {
        ...contentInTiming,
        delay: Number(collapseTiming.duration) + 50,
      })
      allDone([shrink]).then(finish)
    }
  }, [isActive, reduced, setLockArea])

  // Never leave a ghost behind if the cell unmounts mid-animation.
  useEffect(() => {
    const g = ghost
    return () => g.current?.remove()
  }, [])

  // Escape closes the expanded cell.
  const collapseRef = useRef(collapse)
  collapseRef.current = collapse
  useEffect(() => {
    if (!isActive) return
    const onKey = (e: KeyboardEvent) => {
      // Skip if an overlay above the cell (e.g. the project modal) handled it.
      if (e.key === 'Escape' && !e.defaultPrevented) collapseRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isActive])

  // Cells hidden behind the expanded one must not be reachable by keyboard or screen reader.
  useEffect(() => {
    if (ref.current) ref.current.inert = isBehind
  }, [isBehind])

  /** Growing, shrinking or about to shrink: the cell shows no line then. */
  const inTransit = (raised && !isActive) || closing

  return (
    <MotionComponent
      ref={ref}
      variants={cellEntrance}
      whileHover={
        interactive && !lockArea
          ? { scale: 1.01, transition: cellHoverSpring }
          : undefined
      }
      aria-label={ariaLabel}
      style={{ gridArea: isActive ? FULL_GRID : area }}
      className={cn(
        // `isolate` creates a stacking context so the background icon (-z-10) sits
        // above the cell background but below all in-flow content
        'group/cell relative isolate min-w-0 overflow-hidden rounded-2xl p-5 lg:p-4 xl:p-6',
        // Ground and line come from the cell's colour roles. The line is an inset
        // shadow, not a border: no size change, follows the radius, doesn't scroll.
        'bg-tile shadow-[inset_0_0_0_1px_var(--tile-line)]',
        'transition-shadow duration-300 motion-reduce:transition-none',
        interactive && 'cursor-pointer',
        className,
        (raised || isActive) && 'z-40',
        // The line belongs to the content, not to the moving surface (the ghost has
        // none), so it is off whenever the cell is in transit: on expand it fades
        // out as the growth starts and returns with the content after the swap; on
        // collapse it returns after landing. 150ms out, 300ms in.
        // Hidden is a transparent inset layer — a shadow can't fade to shadow-none.
        inTransit && 'shadow-[inset_0_0_0_1px_transparent] duration-150',
        // Expanded below lg: fill the viewport instead of the (scrolling) grid.
        isActive && 'max-lg:!h-[calc(100dvh-3rem)] max-lg:overflow-y-auto',
        // Behind an expanded cell: invisible on desktop (avoids anti-aliased edges bleeding
        // through the expanded cell's border), removed from the flow on mobile.
        isBehind && 'invisible max-lg:hidden',
      )}
    >
      {Icon && (
        <Icon
          aria-hidden="true"
          focusable="false"
          strokeWidth={depth.strokeWidth}
          className={cn(
            'pointer-events-none absolute -z-10 aspect-square w-auto',
            'text-tile-icon transition-transform',
            depth.className,
            // Default placement only when the cell doesn't define its own
            iconClassName ?? '-bottom-[6%] -right-[4%]',
            isActive && expandedIconClass,
          )}
        />
      )}
      {children}
      {expandable && (
        <ExpandButton
          expanded={isActive}
          tone={tone}
          label={ariaLabel ?? 'Kachel'}
          onClick={isActive ? collapse : expand}
        />
      )}
    </MotionComponent>
  )
}

interface ExpandButtonProps {
  expanded: boolean
  tone: 'dark' | 'light'
  label: string
  onClick: () => void
}

function ExpandButton({ expanded, tone, label, onClick }: ExpandButtonProps) {
  const action = expanded ? 'verkleinern' : 'vergrößern'

  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      aria-label={`${label} ${action}`}
      title={expanded ? 'Verkleinern (Esc)' : 'Vergrößern'}
      className={cn(
        // Icon only: no background, no border. Outline appears for keyboard focus only.
        'absolute right-2 top-2 z-30 flex h-10 w-10 items-center justify-center rounded-md lg:h-8 lg:w-8',
        'opacity-70 transition-[opacity,transform] duration-200 hover:scale-110 hover:opacity-100 active:scale-95',
        'focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2',
        tone === 'dark'
          ? 'text-white focus-visible:outline-white'
          : 'text-neutral-black focus-visible:outline-neutral-black dark:text-white dark:focus-visible:outline-white',
      )}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="h-[18px] w-[18px] lg:h-4 lg:w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {expanded ? (
          // Arrows pointing inward
          <>
            <polyline points="4 14 10 14 10 20" />
            <polyline points="20 10 14 10 14 4" />
            <line x1="14" y1="10" x2="21" y2="3" />
            <line x1="3" y1="21" x2="10" y2="14" />
          </>
        ) : (
          // Arrows pointing outward
          <>
            <polyline points="15 3 21 3 21 9" />
            <polyline points="9 21 3 21 3 15" />
            <line x1="21" y1="3" x2="14" y2="10" />
            <line x1="3" y1="21" x2="10" y2="14" />
          </>
        )}
      </svg>
    </button>
  )
}
