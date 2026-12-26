import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { useWeather } from '../../../hooks/useWeather'
import { cn } from '../../../lib/utils'
import { useScene } from '../sceneContext'
import {
  WEATHER_PLACE,
  weatherKind,
  weatherLabel,
  type WeatherKind,
} from '../../../lib/weather'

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

/** The `?wetter=` name of every scene. */
const SCENE_BY_SLUG = new Map<string, Scene>([
  ['klar', 'clear-day'],
  ['klar-nacht', 'clear-night'],
  ['wolken', 'cloudy-day'],
  ['wolken-nacht', 'cloudy-night'],
  ['regen', 'rain-day'],
  ['regen-nacht', 'rain-night'],
  ['schnee', 'snow-day'],
  ['schnee-nacht', 'snow-night'],
  ['gewitter', 'thunder'],
])

/** `?wetter=regen-nacht` shows a scene regardless of the real weather (for checking the loops). */
function previewScene(): Scene | null {
  if (typeof window === 'undefined') return null
  const value = new URLSearchParams(window.location.search).get('wetter')
  return SCENE_BY_SLUG.get(value?.toLowerCase() ?? '') ?? null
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

const label = 'font-mono text-[10px] uppercase tracking-widest text-white/85'
/** Soft halo in neutral-black — holds the type together while the clouds move behind it. */
const halo = '[text-shadow:0_1px_2px_rgb(9_9_11/0.55),0_0_18px_rgb(9_9_11/0.4)]'

export default function WeatherCell() {
  const weather = useWeather()
  const reduced = useReducedMotion()
  const { target } = useScene()
  const videoRef = useRef<HTMLVideoElement>(null)

  const report = weather.status === 'ready' ? weather.report : null
  const now = report?.now
  const liveScene = now
    ? sceneFor(weatherKind(now.code), now.isDay)
    : 'cloudy-day'
  const [forced] = useState(previewScene)
  const scene = forced ?? liveScene

  const playing = !reduced && target === null
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (playing) video.play().catch(() => {})
    else video.pause()
  }, [playing, scene])

  return (
    <>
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
            and along the top), clear towards the tower and the sky on the right.
            Only the top right corner is shaded again, for the Open-Meteo credit. */}
        <div className="absolute inset-0 bg-gradient-to-tr from-neutral-black/85 via-neutral-black/30 to-neutral-black/5" />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-neutral-black/50 to-transparent" />
        <div className="absolute right-0 top-0 h-24 w-56 bg-[radial-gradient(100%_100%_at_100%_0,rgb(9_9_11/0.45)_60%,transparent)]" />
      </div>

      <div
        className={cn(
          'flex h-full min-h-[180px] flex-col justify-between gap-6 lg:min-h-0',
          halo,
        )}
      >
        <div className="flex flex-1 flex-col justify-between gap-3">
          <div className="flex justify-between">
            <h2 className={label}>{WEATHER_PLACE.name}, jetzt</h2>
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Wetterdaten von Open-Meteo"
              className={cn(label, 'underline underline-offset-2')}
            >
              Open-Meteo
            </a>
          </div>

          <div>
            <p
              className={cn(
                'font-display text-white',
                'text-6xl md:text-7xl',
                fitTemperature,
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
                'text-xl md:text-2xl lg:text-xl',
                fitCondition,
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
              <p className="mt-2 font-mono text-[11px] uppercase tracking-wide text-white/90 lg:text-[10px] xl:text-[11px]">
                Gefühlt {deg(now.apparent)} · Wind {Math.round(now.wind)} km/h
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
