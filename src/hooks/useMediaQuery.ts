import { useEffect, useState } from 'react'

/** From here on the bento grid is a stage and projects open as a re-sort. */
export const DESKTOP_QUERY = '(min-width: 1024px)'

/** Right on the first render already, so nothing flashes at load. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const mq = window.matchMedia(query)
    const sync = () => setMatches(mq.matches)
    // It may have changed between the first render and this effect.
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [query])

  return matches
}
