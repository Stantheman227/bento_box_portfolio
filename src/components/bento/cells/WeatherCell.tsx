import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Moon,
  Sun,
  type LucideIcon,
} from 'lucide-react'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { useWeather } from '../../../hooks/useWeather'
import { cn } from '../../../lib/utils'
import {
  WEATHER_PLACE,
  weatherKind,
  weatherLabel,
  type WeatherDay,
  type WeatherHour,
  type WeatherKind,
} from '../../../lib/weather'
import { useBentoExpand } from '../expandContext'

/** Grid area of this cell — must match the `area` prop in App.tsx and index.css. */
export const WEATHER_AREA = 'weather'

/**
 * Background loops in public/weather/<scene>.mp4, each with a still <scene>.jpg.
 * All of them show the same view: from the Stintfang over the Landungsbrücken to the harbour.
 */
type Scene =
  | 'clear-day'
  | 'clear-night'
  | 'cloudy-day'
  | 'cloudy-night'
  | 'rain-day'
  | 'rain-night'
  | 'snow-day'
  | 'snow-night'
  | 'thunder'

function sceneFor(kind: WeatherKind, isDay: boolean): Scene {
  if (kind === 'thunder') return 'thunder' // dark enough to pass for day and night
  const sky = kind === 'fog' ? 'cloudy' : kind // fog has no loop of its own
  return `${sky}-${isDay ? 'day' : 'night'}`
}

/** Every scene with its `?wetter=` name and the label on its test button. */
const SCENES: { scene: Scene; slug: string; label: string }[] = [
  { scene: 'clear-day', slug: 'klar', label: 'Klar' },
  { scene: 'clear-night', slug: 'klar-nacht', label: 'Klar Nacht' },
  { scene: 'cloudy-day', slug: 'wolken', label: 'Wolken' },
  { scene: 'cloudy-night', slug: 'wolken-nacht', label: 'Wolken Nacht' },
  { scene: 'rain-day', slug: 'regen', label: 'Regen' },
  { scene: 'rain-night', slug: 'regen-nacht', label: 'Regen Nacht' },
  { scene: 'snow-day', slug: 'schnee', label: 'Schnee' },
  { scene: 'snow-night', slug: 'schnee-nacht', label: 'Schnee Nacht' },
  { scene: 'thunder', slug: 'gewitter', label: 'Gewitter' },
]

/** `?wetter=regen-nacht` shows a scene regardless of the real weather (for checking the loops). */
function previewScene(): Scene | null {
  if (typeof window === 'undefined') return null
  const value = new URLSearchParams(window.location.search).get('wetter')
  return SCENES.find((s) => s.slug === value?.toLowerCase())?.scene ?? null
}

const KIND_ICON: Record<WeatherKind, LucideIcon> = {
  clear: Sun,
  cloudy: Cloud,
  fog: CloudFog,
  rain: CloudRain,
  snow: CloudSnow,
  thunder: CloudLightning,
}
function iconFor(code: number, isDay: boolean): LucideIcon {
  const kind = weatherKind(code)
  return kind === 'clear' && !isDay ? Moon : KIND_ICON[kind]
}

/**
 * From lg up the grid fills the viewport, so a small cell is roughly 28vh tall while its
 * width follows the viewport width. Type sized by breakpoint alone overflows in a wide but
 * short window — these sizes shrink with the viewport height instead (upper bound = the
 * size the breakpoint would have picked).
 */
const fitTemperature =
  'lg:text-[length:clamp(2.5rem,calc(36vh_-_145px),3.75rem)] xl:text-[length:clamp(3rem,calc(25vh_-_113px),6rem)]'
const fitCondition =
  'xl:text-[length:clamp(1.25rem,calc(7.5vh_-_34px),1.875rem)]'

const deg = (value: number) => `${Math.round(value)}°`

const weekday = new Intl.DateTimeFormat('de-DE', {
  weekday: 'short',
  timeZone: 'UTC',
})
/** "2026-12-21" → "Mo" (noon UTC keeps the calendar day stable in every time zone). */
const dayName = (date: string) =>
  weekday.format(new Date(`${date}T12:00:00Z`)).replace('.', '')

const label = 'font-mono text-[10px] uppercase tracking-widest text-white/85'
/** Dark glass: white type keeps its contrast even over a bright sky. */
const pane =
  'rounded-xl border border-white/10 bg-neutral-black/55 p-4 backdrop-blur-md xl:p-5'
/** Soft halo in neutral-black — holds the type together while the clouds move behind it. */
const halo = '[text-shadow:0_1px_2px_rgb(9_9_11/0.55),0_0_18px_rgb(9_9_11/0.4)]'

export default function WeatherCell() {
  const weather = useWeather()
  const reduced = useReducedMotion()
  const { activeArea, lockArea } = useBentoExpand()
  const expanded = activeArea === WEATHER_AREA
  const videoRef = useRef<HTMLVideoElement>(null)

  const report = weather.status === 'ready' ? weather.report : null
  const now = report?.now
  const liveScene = now
    ? sceneFor(weatherKind(now.code), now.isDay)
    : 'cloudy-day'
  // Test mode: on the dev server, or anywhere once the address carries `?wetter=`.
  const [testScene, setTestScene] = useState(previewScene)
  const [testing] = useState(() => import.meta.env.DEV || testScene !== null)
  const scene = testScene ?? liveScene

  // The expand bubble animates clip-path, which is not GPU-composited — keep the
  // decoder quiet while any cell is growing or shrinking, and while this one is hidden.
  const playing = !reduced && (lockArea === null || expanded)
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (playing) video.play().catch(() => {})
    else video.pause()
  }, [playing, scene])

  return (
    <>
      {testing && <SceneSwitcher active={testScene} onPick={setTestScene} />}

      {/* The view over the harbour */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="h-full w-full">
          {reduced ? (
            <img
              src={`/weather/${scene}.jpg`}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <video
              ref={videoRef}
              key={scene}
              src={`/weather/${scene}.mp4`}
              poster={`/weather/${scene}.jpg`}
              muted
              loop
              autoPlay
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
            />
          )}
        </div>
        {/* Keeps the type readable on any sky: dark where the text sits (bottom left
            and along the top), clear towards the tower and the sky on the right. */}
        <div className="absolute inset-0 bg-gradient-to-tr from-neutral-black/85 via-neutral-black/30 to-neutral-black/5" />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-neutral-black/50 to-transparent" />
      </div>

      <div
        className={cn(
          'flex h-full min-h-[180px] flex-col justify-between gap-6 lg:min-h-0',
          halo,
          expanded &&
            'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-10',
        )}
      >
        <div className="flex flex-1 flex-col justify-between gap-3">
          <h2 className={cn(label, expanded && 'md:text-xs')}>
            {WEATHER_PLACE.name}, jetzt
          </h2>

          <div>
            <p
              className={cn(
                'font-display text-white',
                expanded
                  ? 'text-[7rem] md:text-[10rem] xl:text-[13rem]'
                  : ['text-6xl md:text-7xl', fitTemperature],
                // Important: text-6xl & co. bring their own line-height, and the responsive
                // ones (md:text-7xl) would win over a plain leading class.
                '!leading-[0.8]',
              )}
            >
              {now ? deg(now.temperature) : '–°'}
            </p>
            <p
              className={cn(
                'mt-2 font-display uppercase text-white',
                expanded
                  ? 'text-3xl md:text-5xl'
                  : ['text-xl md:text-2xl lg:text-xl', fitCondition],
                '!leading-[0.9]',
              )}
            >
              {now
                ? weatherLabel(now.code)
                : weather.status === 'error'
                  ? 'Wetter nicht erreichbar'
                  : 'Wetter lädt'}
            </p>
            {now && (
              <p
                className={cn(
                  'mt-2 font-mono uppercase tracking-wide text-white/90',
                  expanded
                    ? 'text-xs md:text-sm'
                    : 'text-[11px] lg:text-[10px] xl:text-[11px]',
                )}
              >
                Gefühlt {deg(now.apparent)} · Wind {Math.round(now.wind)} km/h
                {expanded && ` · Luftfeuchte ${Math.round(now.humidity)} %`}
              </p>
            )}
          </div>
        </div>

        {expanded && report && (
          <div className="flex flex-col justify-end gap-3 xl:gap-4">
            <Hours hours={report.hours} />
            <Days days={report.days} />
            <p className="font-mono text-[10px] uppercase tracking-wide text-white/80">
              Wetterdaten von{' '}
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-white"
              >
                Open-Meteo
              </a>
            </p>
          </div>
        )}
      </div>
    </>
  )
}

/**
 * Test bar pinned to the bottom of the page: one button per scene, "Live" for the real weather.
 * Portalled to <body> so it stays visible and clickable whatever the cell is doing.
 */
function SceneSwitcher({
  active,
  onPick,
}: {
  active: Scene | null
  onPick: (scene: Scene | null) => void
}) {
  const button = (on: boolean) =>
    cn(
      'rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide transition-colors',
      'focus-visible:outline focus-visible:outline-2 focus-visible:outline-white',
      on
        ? 'bg-white text-neutral-black'
        : 'text-white/70 hover:bg-white/15 hover:text-white',
    )

  return createPortal(
    <div
      role="group"
      aria-label="Wetter-Szene testen"
      className="fixed inset-x-2 bottom-2 z-50 mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl bg-neutral-black/90 p-1.5 shadow-lg backdrop-blur"
    >
      <button
        type="button"
        aria-pressed={active === null}
        onClick={() => onPick(null)}
        className={button(active === null)}
      >
        Live
      </button>
      {SCENES.map(({ scene, label: name }) => (
        <button
          key={scene}
          type="button"
          aria-pressed={active === scene}
          onClick={() => onPick(scene)}
          className={button(active === scene)}
        >
          {name}
        </button>
      ))}
    </div>,
    document.body,
  )
}

function Hours({ hours }: { hours: WeatherHour[] }) {
  if (hours.length === 0) return null
  return (
    <section className={pane} aria-label="Nächste Stunden">
      <h3 className={label}>Nächste Stunden</h3>
      <ol className="mt-3 flex justify-between gap-2 overflow-x-auto">
        {hours.map((hour, i) => {
          const Icon = iconFor(hour.code, hour.isDay)
          return (
            <li
              key={hour.time}
              className="flex min-w-10 flex-col items-center gap-1.5"
            >
              <span className="font-mono text-[11px] uppercase text-white/80">
                {i === 0 ? 'Jetzt' : `${hour.time.slice(11, 13)} Uhr`}
              </span>
              <Icon
                aria-label={weatherLabel(hour.code)}
                className="h-5 w-5 text-white"
                strokeWidth={1.5}
              />
              <span className="font-display text-2xl leading-none text-white">
                {deg(hour.temperature)}
              </span>
              {/* Fixed height so the columns line up whether or not rain is likely */}
              <span className="h-3.5 font-mono text-[10px] text-white/80">
                {hour.precipitation >= 20 &&
                  `${Math.round(hour.precipitation)} %`}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function Days({ days }: { days: WeatherDay[] }) {
  if (days.length === 0) return null
  const low = Math.min(...days.map((d) => d.min))
  const high = Math.max(...days.map((d) => d.max))
  const span = Math.max(high - low, 1)

  return (
    <section className={pane} aria-label="Nächste Tage">
      <h3 className={label}>Nächste Tage</h3>
      <ol className="mt-3 flex flex-col gap-2">
        {days.map((day, i) => {
          const Icon = iconFor(day.code, true)
          return (
            <li key={day.date} className="flex items-center gap-3">
              <span className="w-12 font-mono text-xs uppercase text-white/80">
                {i === 0 ? 'Heute' : dayName(day.date)}
              </span>
              <Icon
                aria-label={weatherLabel(day.code)}
                className="h-4 w-4 shrink-0 text-white"
                strokeWidth={1.5}
              />
              <span className="w-9 text-right font-display text-xl leading-none text-white/70">
                {deg(day.min)}
              </span>
              {/* Where this day's range sits within the coldest and warmest of the five */}
              <span className="relative h-1 flex-1 rounded-full bg-white/20">
                <span
                  className="absolute inset-y-0 rounded-full bg-white/85"
                  style={{
                    left: `${((day.min - low) / span) * 100}%`,
                    right: `${((high - day.max) / span) * 100}%`,
                  }}
                />
              </span>
              <span className="w-9 font-display text-xl leading-none text-white">
                {deg(day.max)}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
