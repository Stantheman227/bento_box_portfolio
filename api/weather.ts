import {
  WEATHER_PLACE,
  type WeatherDay,
  type WeatherHour,
  type WeatherReport,
} from '../src/lib/weather'

export const config = { runtime: 'edge' }

// Open-Meteo: free, no API key. Called from here instead of the browser so visitors'
// IP addresses never reach a third party and the CDN can cache one answer for everyone.
const ENDPOINT = `https://api.open-meteo.com/v1/forecast?${new URLSearchParams({
  latitude: String(WEATHER_PLACE.latitude),
  longitude: String(WEATHER_PLACE.longitude),
  timezone: WEATHER_PLACE.timezone,
  current:
    'temperature_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,relative_humidity_2m',
  hourly: 'temperature_2m,weather_code,is_day,precipitation_probability',
  daily: 'weather_code,temperature_2m_max,temperature_2m_min',
  forecast_hours: '8',
  forecast_days: '5',
})}`

type Series = Record<string, unknown[] | undefined> | undefined

interface OpenMeteoResponse {
  current?: Record<string, unknown>
  hourly?: Series
  daily?: Series
}

const num = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null

/** Turns the provider's column-wise answer into the compact shape the UI needs. */
function toReport(raw: OpenMeteoResponse): WeatherReport | null {
  const c = raw.current
  const temperature = num(c?.temperature_2m)
  const code = num(c?.weather_code)
  if (!c || temperature === null || code === null) return null

  const hours: WeatherHour[] = []
  const hTime = raw.hourly?.time ?? []
  for (let i = 0; i < hTime.length; i++) {
    const t = num(raw.hourly?.temperature_2m?.[i])
    const hCode = num(raw.hourly?.weather_code?.[i])
    const time = hTime[i]
    if (typeof time !== 'string' || t === null || hCode === null) continue
    hours.push({
      time,
      temperature: t,
      code: hCode,
      isDay: raw.hourly?.is_day?.[i] === 1,
      precipitation: num(raw.hourly?.precipitation_probability?.[i]) ?? 0,
    })
  }

  const days: WeatherDay[] = []
  const dTime = raw.daily?.time ?? []
  for (let i = 0; i < dTime.length; i++) {
    const max = num(raw.daily?.temperature_2m_max?.[i])
    const min = num(raw.daily?.temperature_2m_min?.[i])
    const dCode = num(raw.daily?.weather_code?.[i])
    const date = dTime[i]
    if (
      typeof date !== 'string' ||
      max === null ||
      min === null ||
      dCode === null
    )
      continue
    days.push({ date, code: dCode, max, min })
  }

  return {
    now: {
      temperature,
      apparent: num(c.apparent_temperature) ?? temperature,
      code,
      isDay: c.is_day === 1,
      wind: num(c.wind_speed_10m) ?? 0,
      humidity: num(c.relative_humidity_2m) ?? 0,
    },
    hours,
    days,
  }
}

export default async function handler(req: Request) {
  if (req.method !== 'GET') {
    return new Response('Method not allowed', { status: 405 })
  }

  try {
    const res = await fetch(ENDPOINT, { signal: AbortSignal.timeout(8000) })
    if (!res.ok) {
      return new Response('Weather provider error', { status: 502 })
    }

    const report = toReport((await res.json()) as OpenMeteoResponse)
    if (!report) {
      return new Response('Weather provider sent no usable data', {
        status: 502,
      })
    }

    return new Response(JSON.stringify(report), {
      headers: {
        'Content-Type': 'application/json',
        // The provider updates every 15 minutes; one cached answer serves all visitors.
        'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1800',
      },
    })
  } catch {
    return new Response('Weather provider unreachable', { status: 502 })
  }
}
