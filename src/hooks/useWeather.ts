import { useEffect, useState } from 'react'
import type { WeatherReport } from '../lib/weather'

export type WeatherState =
  | { status: 'loading' }
  | { status: 'ready'; report: WeatherReport }
  | { status: 'error' }

const REFRESH_MS = 15 * 60_000 // the provider publishes a new reading every 15 minutes
const RETRY_MS = 20_000 // after a failed first load; the provider occasionally hiccups

/** Current weather and short forecast for Hamburg, refreshed while the tab is visible. */
export function useWeather(): WeatherState {
  const [state, setState] = useState<WeatherState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    let retry: number | undefined
    let retriesLeft = 3

    const load = async () => {
      try {
        const res = await fetch('/api/weather')
        if (!res.ok) throw new Error(`Weather request failed: ${res.status}`)
        const report = (await res.json()) as WeatherReport
        if (!cancelled) setState({ status: 'ready', report })
      } catch {
        if (cancelled) return
        // A failed refresh keeps the last good reading on screen.
        setState((prev) =>
          prev.status === 'ready' ? prev : { status: 'error' },
        )
        if (retriesLeft > 0) {
          retriesLeft--
          window.clearTimeout(retry)
          retry = window.setTimeout(load, RETRY_MS)
        }
      }
    }

    load()
    const id = window.setInterval(() => {
      if (!document.hidden) load()
    }, REFRESH_MS)

    return () => {
      cancelled = true
      window.clearInterval(id)
      window.clearTimeout(retry)
    }
  }, [])

  return state
}
