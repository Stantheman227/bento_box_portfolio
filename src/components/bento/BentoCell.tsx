import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { cellEntrance } from '../../lib/animations'
import { cn } from '../../lib/utils'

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

interface BentoCellProps {
  area: string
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
}

export default function BentoCell({
  area,
  ariaLabel,
  className,
  children,
  as: Component = 'div',
  icon: Icon,
  iconDepth = 'mid',
  iconClassName,
}: BentoCellProps) {
  const MotionComponent = motion[Component] as typeof motion.div
  const depth = iconDepthStyles[iconDepth]

  return (
    <MotionComponent
      variants={cellEntrance}
      aria-label={ariaLabel}
      style={{ gridArea: area }}
      className={cn(
        // `isolate` creates a stacking context so the background icon (-z-10) sits
        // above the cell background but below all in-flow content
        'group/cell relative isolate min-w-0 overflow-hidden rounded-2xl p-5 lg:p-4 xl:p-6',
        // Ground and line come from the cell's colour roles. The line is an inset
        // shadow, not a border: no size change, follows the radius, doesn't scroll.
        'bg-tile shadow-[inset_0_0_0_1px_var(--tile-line)]',
        'transition-shadow duration-300 motion-reduce:transition-none',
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
    </MotionComponent>
  )
}
