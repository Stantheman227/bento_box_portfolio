import {
  createContext,
  useContext,
  type Dispatch,
  type SetStateAction,
} from 'react'

export interface BentoExpandState {
  /** Cell that currently occupies the whole grid (content shown in its expanded layout). */
  activeArea: string | null
  /** Cell that owns the expand cycle — set from the first click until the shrink animation ends. */
  lockArea: string | null
  setActiveArea: Dispatch<SetStateAction<string | null>>
  setLockArea: Dispatch<SetStateAction<string | null>>
}

export const BentoExpandContext = createContext<BentoExpandState>({
  activeArea: null,
  lockArea: null,
  setActiveArea: () => {},
  setLockArea: () => {},
})

export function useBentoExpand() {
  return useContext(BentoExpandContext)
}
