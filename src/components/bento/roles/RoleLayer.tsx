import type { CSSProperties } from 'react'
import type { Project } from '../../../data/portfolio'
import { cn } from '../../../lib/utils'
import type { Role, Slot } from '../scenes'
import { RoleContent } from './roleContent'

interface RoleLayerProps {
  role: Role
  /** `null` while the bubble has no part in the shown scene: the layer is empty. */
  project: Project | null
  /** The bubble's place in the shown scene, not in the one it is flying to. */
  slot: Slot | null
  hasStack: boolean
  visible: boolean
}

/**
 * The project content of a bubble, on top of its home layer. Always mounted, so that
 * the first fade has a value to start from. Size and fades: end of index.css.
 */
export default function RoleLayer({
  role,
  project,
  slot,
  hasStack,
  visible,
}: RoleLayerProps) {
  const [cols, rows] = slot ? [slot[2], slot[3]] : [1, 1]

  return (
    <div
      className={cn('bento-role', !visible && 'is-off')}
      style={{ '--rw': cols, '--rh': rows } as CSSProperties}
    >
      {project && slot && (
        // Keyed: a slow image must not leave the last project's picture standing.
        <RoleContent
          key={project.id}
          role={role}
          project={project}
          cols={cols}
          rows={rows}
          hasStack={hasStack}
        />
      )}
    </div>
  )
}
