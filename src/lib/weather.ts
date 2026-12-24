// Weather model shared by the UI and the Edge function (api/weather.ts).
// Keep it free of browser- and Vite-only imports so the Edge function can bundle it.

export const WEATHER_PLACE = {
  name: 'Hamburg',
  latitude: 53.55,
  longitude: 9.99,
  timezone: 'Europe/Berlin',
} as const

/** Coarse groups — one background scene per group. */
export type WeatherKind =
  | 'clear'
  | 'cloudy'
  | 'fog'
  | 'rain'
  | 'snow'
  | 'thunder'

export interface WeatherNow {
  temperature: number
  apparent: number
  /** WMO weather interpretation code, see weatherKind / weatherLabel. */
  code: number
  isDay: boolean
  /** km/h */
  wind: number
  /** percent */
  humidity: number
}

export interface WeatherHour {
  /** Local time in Hamburg, e.g. "2026-12-21T21:00". */
  time: string
  temperature: number
  code: number
  isDay: boolean
  /** Chance of precipitation in percent. */
  precipitation: number
}

export interface WeatherDay {
  /** Local date in Hamburg, e.g. "2026-12-21". */
  date: string
  code: number
  max: number
  min: number
}

export interface WeatherReport {
  now: WeatherNow
  hours: WeatherHour[]
  days: WeatherDay[]
}

/** Maps a WMO weather code to the scene group it belongs to. */
export function weatherKind(code: number): WeatherKind {
  if (code <= 1) return 'clear'
  if (code <= 3) return 'cloudy'
  if (code === 45 || code === 48) return 'fog'
  if (code >= 95) return 'thunder'
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow'
  return 'rain' // 51–67 drizzle and rain, 80–82 showers
}

const LABELS: Record<number, string> = {
  0: 'Klar',
  1: 'Meist klar',
  2: 'Teils bewölkt',
  3: 'Bedeckt',
  45: 'Nebel',
  48: 'Raureifnebel',
  51: 'Leichter Niesel',
  53: 'Niesel',
  55: 'Starker Niesel',
  56: 'Gefrierender Niesel',
  57: 'Gefrierender Niesel',
  61: 'Leichter Regen',
  63: 'Regen',
  65: 'Starker Regen',
  66: 'Eisregen',
  67: 'Eisregen',
  71: 'Leichter Schnee',
  73: 'Schnee',
  75: 'Starker Schnee',
  77: 'Schneegriesel',
  80: 'Leichte Schauer',
  81: 'Schauer',
  82: 'Starke Schauer',
  85: 'Schneeschauer',
  86: 'Starke Schneeschauer',
  95: 'Gewitter',
  96: 'Gewitter mit Hagel',
  99: 'Gewitter mit Hagel',
}

const KIND_LABELS: Record<WeatherKind, string> = {
  clear: 'Klar',
  cloudy: 'Bewölkt',
  fog: 'Nebel',
  rain: 'Regen',
  snow: 'Schnee',
  thunder: 'Gewitter',
}

/** German name of a WMO weather code. */
export function weatherLabel(code: number): string {
  return LABELS[code] ?? KIND_LABELS[weatherKind(code)]
}
