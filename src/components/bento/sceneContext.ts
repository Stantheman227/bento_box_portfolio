import { createContext, useContext } from 'react'
import type { BubbleId } from './scenes'

export interface SceneState {
  /** Project the arrangement is heading for; `null` is the home page. */
  target: string | null
  /** Project whose content is on display; follows `target` after `RESORT.swapMs`. */
  shown: string | null
  /** `false` from the click until `shown` has caught up. */
  contentOn: boolean
  flying: boolean
  desktop: boolean
  /** Start delay of each bubble in ms; a missing entry means none. */
  delays: Partial<Record<BubbleId | 'projects', number>>
  /** The project that is already the `target` leads home. `from` is the clicked row. */
  open: (projectId: string, from?: Element | null) => void
  home: () => void
}

/** Provided by BentoGrid. The default is the home page at rest. */
export const SceneContext = createContext<SceneState>({
  target: null,
  shown: null,
  contentOn: true,
  flying: false,
  desktop: false,
  delays: {},
  open: () => {},
  home: () => {},
})

export function useScene(): SceneState {
  return useContext(SceneContext)
}
