import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { motion, type MotionStyle } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { RESORT, cellEntrance } from '../../lib/animations'
import { projects } from '../../data/portfolio'
import { cn } from '../../lib/utils'
import RoleLayer from './roles/RoleLayer'
import { ROLE_SURFACE, TONE_CLASS } from './roles/roleColors'
import { useScene } from './sceneContext'
import {
  HOME,
  PROJECTS_OPEN_SLOT,
  PROJECTS_SLOT,
  ROLE_OF,
  hasRole,
  slotFor,
  type BubbleId,
  type Slot,
} from './scenes'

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

/** A bubble that leaves is invisible after this time (.is-away in index.css), plus a margin. */
const GONE_MS = RESORT.fadeOutMs + RESORT.leaveMs + 50

interface Placement {
  slot: Slot
  /** No slot in the target scene: the bubble stays where it was last and fades out. */
  away: boolean
  /** Back from being gone: takes its new place without a transition. */
  placing: boolean
  /** On its way to another place. */
  moving: boolean
  shellRef: RefObject<HTMLDivElement>
}

/** Follows the target scene. The projects tile keeps its column in every one. */
function usePlacement(area: BentoCellProps['area']): Placement {
  const { target, flying } = useScene()
  const wanted =
    area !== 'projects'
      ? slotFor(area, target)
      : target === null
        ? PROJECTS_SLOT
        : PROJECTS_OPEN_SLOT
  const away = wanted === null
  const shellRef = useRef<HTMLDivElement>(null)

  const [last, setLast] = useState<Slot>(wanted ?? PROJECTS_SLOT)
  const [gone, setGone] = useState(false)
  const [moving, setMoving] = useState(false)
  const slot = wanted ?? last
  const placing = gone && !away

  if (slot !== last) {
    setLast(slot)
    setMoving(!placing)
  } else if (moving && !flying) {
    setMoving(false)
  }

  // Not before the bubble has faded out: one that is called back earlier is still
  // visible and must turn around in the air instead of jumping.
  useEffect(() => {
    if (!away) return
    const timer = window.setTimeout(() => setGone(true), GONE_MS)
    return () => window.clearTimeout(timer)
  }, [away])

  useLayoutEffect(() => {
    if (!placing) return
    // Makes the browser adopt the new place while transitions are still off.
    shellRef.current?.getBoundingClientRect()
    const frame = requestAnimationFrame(() => setGone(false))
    return () => cancelAnimationFrame(frame)
  }, [placing])

  return { slot, away, placing, moving, shellRef }
}

/** Project and place of a bubble in a project scene; `null` if it has no part in it. */
function partIn(area: BentoCellProps['area'], sceneId: string | null) {
  if (area === 'projects' || sceneId === null) return null
  const slot = slotFor(area, sceneId)
  const project = projects.find(({ id }) => id === sceneId)
  return slot && project ? { slot, project } : null
}

interface BentoCellProps {
  area: BubbleId | 'projects'
  ariaLabel?: string
  /** Colour role of the cell, e.g. 'tile-stats'. Set on the surface and the home layer. */
  tile: string
  /** Padding exceptions and flex classes of the content. Set on the home layer. */
  className?: string
  /** Size limits of the cell in the grid below 1024px. Set on the shell. */
  shellClassName?: string
  children?: ReactNode
  as?: 'div' | 'section' | 'article'
  /** Decorative background icon, rendered tone-in-tone behind the content */
  icon?: LucideIcon
  /** Depth layer of the icon — controls size, stroke, tone and hover strength */
  iconDepth?: IconDepth
  /** Placement and base rotation for the icon (its colour is --tile-icon) */
  iconClassName?: string
}

/**
 * Nested boxes: the shell takes the cell's place, the surface paints ground and line
 * and clips. In it lie the home layer, which holds the content at its home-page size (the projects tile's follows the shell's height),
 * and the role layer with the project content.
 * Position and size of shell and layers from 1024px on: end of index.css.
 */
export default function BentoCell({
  area,
  ariaLabel,
  tile,
  className,
  shellClassName,
  children,
  as: Component = 'div',
  icon: Icon,
  iconDepth = 'mid',
  iconClassName,
}: BentoCellProps) {
  const MotionComponent = motion[Component] as typeof motion.div
  const depth = iconDepthStyles[iconDepth]
  const { target, shown, contentOn, flying, delays } = useScene()
  const { slot, away, placing, moving, shellRef } = usePlacement(area)
  const homeRef = useRef<HTMLDivElement>(null)
  const isProjects = area === 'projects'
  const [column, row, width, height] = slot
  const [, , homeWidth, homeHeight] = isProjects ? PROJECTS_SLOT : HOME[area]

  // The home layer never unmounts, it only steps aside for the project content.
  const covered = !isProjects && shown !== null
  const homeVisible = isProjects || (shown === null && contentOn)
  // Not before the flight has ended: until then the shell is larger than its content.
  const resting = target === null && homeVisible && !flying

  // The colour changes with the content. A bubble that is absent from the shown scene
  // has none; it takes the colour it needs next while it is still out of sight.
  const role = isProjects ? undefined : ROLE_OF[area]
  const part = partIn(area, shown)
  const painted = part ?? (covered ? partIn(area, target) : null)
  // For screen readers a project scene has two bubbles: the projects tile, which
  // holds the project's content in one piece, and the links.
  const isLink = role === 'link' && part !== null
  const silent = covered && !isLink

  // React 18 does not know `inert` as an attribute.
  useEffect(() => {
    if (shellRef.current) shellRef.current.inert = away
  }, [away, shellRef])
  useEffect(() => {
    if (homeRef.current) homeRef.current.inert = covered
  }, [covered])

  return (
    <MotionComponent
      ref={shellRef}
      variants={cellEntrance}
      aria-label={isLink ? 'Links zum Projekt' : ariaLabel}
      aria-hidden={silent || undefined}
      data-bubble={area}
      style={
        {
          gridArea: area,
          '--c': column,
          '--r': row,
          '--w': width,
          '--h': height,
          '--hw': homeWidth,
          '--hh': homeHeight,
          transitionDelay: `${delays[area] || 0}ms`,
        } as MotionStyle
      }
      className={cn(
        'bento-shell group/cell min-w-0',
        // Overshooting bubbles disappear below the projects tile
        isProjects ? 'z-20' : moving && 'z-10',
        placing && 'is-placing',
        shellClassName,
      )}
    >
      <div
        className={cn(
          'bento-surface relative isolate h-full overflow-hidden rounded-2xl',
          // Ground and line come from the cell's colour roles. The line is an inset
          // shadow, not a border: no size change, follows the radius, doesn't scroll.
          'bg-tile shadow-[inset_0_0_0_1px_var(--tile-line)]',
          // Swapped, never added: one colour role at a time
          role && painted
            ? [ROLE_SURFACE[role], TONE_CLASS[painted.project.tone]]
            : tile,
          resting && 'is-resting',
          away && 'is-away',
        )}
      >
        <div
          ref={homeRef}
          className={cn(
            // `isolate` creates a stacking context so the background icon (-z-10)
            // sits above the surface but below all in-flow content
            'bento-home relative isolate h-full p-5 lg:p-4 xl:p-6',
            tile,
            !homeVisible && 'opacity-0',
            covered && 'invisible',
            className,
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
              )}
            />
          )}
          {children}
        </div>
        {role && (
          <RoleLayer
            role={role}
            project={part?.project ?? null}
            slot={part?.slot ?? null}
            hasStack={hasRole('stack', shown)}
            visible={contentOn && part !== null}
          />
        )}
      </div>
    </MotionComponent>
  )
}
