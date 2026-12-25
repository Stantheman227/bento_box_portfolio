import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { motion, type MotionStyle } from 'framer-motion'
import { ENTRANCE_MS, RESORT, gridStagger } from '../../lib/animations'
import { projects } from '../../data/portfolio'
import { DESKTOP_QUERY, useMediaQuery } from '../../hooks/useMediaQuery'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { SceneContext, type SceneState } from './sceneContext'
import { BUBBLES, validateScenes } from './scenes'

if (import.meta.env.DEV) {
  for (const error of validateScenes(projects)) console.error(error)
}

type Scene = Pick<
  SceneState,
  'target' | 'shown' | 'contentOn' | 'flying' | 'delays'
>

const HOME_AT_REST: Scene = {
  target: null,
  shown: null,
  contentOn: true,
  flying: false,
  delays: {},
}

const FLIGHT_END_MS = RESORT.flightMs + BUBBLES.length * RESORT.staggerMs + 100

const stageStyle = {
  '--resort-flight': `${RESORT.flightMs}ms`,
  '--resort-ease': RESORT.easing,
  '--content-fade-out': `${RESORT.fadeOutMs}ms`,
  '--resort-leave': `${RESORT.leaveMs}ms`,
  '--role-fade-in': `${RESORT.fadeInMs}ms`,
  '--back-exit': `${RESORT.backExitMs}ms`,
} as MotionStyle

/** The bubble closest to the clicked row starts first. */
function staggerFrom(stage: Element, from: Element): Scene['delays'] {
  const center = (el: Element) => {
    const { x, y, width, height } = el.getBoundingClientRect()
    return [x + width / 2, y + height / 2]
  }
  const [fromX, fromY] = center(from)

  return Object.fromEntries(
    BUBBLES.map((id) => {
      const shell = stage.querySelector(`[data-bubble="${id}"]`)
      if (!shell) return { id, distance: Infinity }
      const [x, y] = center(shell)
      return { id, distance: Math.hypot(x - fromX, y - fromY) }
    })
      .sort((a, b) => a.distance - b.distance)
      .map(({ id }, rank) => [id, rank * RESORT.staggerMs]),
  )
}

interface BentoGridProps {
  children: ReactNode
}

export default function BentoGrid({ children }: BentoGridProps) {
  const reduced = useReducedMotion()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const stageRef = useRef<HTMLDivElement>(null)
  const entranceEnd = useRef(Infinity)
  // Held, so the browser keeps the images
  const preloaded = useRef<HTMLImageElement[]>([])
  const swapTimer = useRef<number>()
  const flightTimer = useRef<number>()
  // When the projects tile last set off from its full height
  const leftHomeAt = useRef(0)
  const holdEndsAt = useRef(0)

  const [scene, setScene] = useState(HOME_AT_REST)
  const { target, shown, flying } = scene
  // Read out by screen readers, once the arrangement has come to rest.
  const [announcement, setAnnouncement] = useState('')

  // Crossing 1024px in either direction leads home without a flight. Reset while
  // rendering, so no frame shows a project scene in the other layout.
  const [wasDesktop, setWasDesktop] = useState(desktop)
  if (desktop !== wasDesktop) {
    setWasDesktop(desktop)
    setScene(HOME_AT_REST)
    setAnnouncement('')
  }

  useEffect(() => {
    entranceEnd.current = performance.now() + ENTRANCE_MS
  }, [])

  // The previews should be loaded and decoded before the first click can open one.
  useEffect(() => {
    if (!desktop) return
    const timer = window.setTimeout(
      () => {
        preloaded.current = projects
          .flatMap(({ image, imageDark }) => [image, imageDark])
          .filter((src) => src !== undefined)
          .map((src) => {
            const image = new Image()
            image.src = src
            // A missing image is the preview's problem, not ours.
            image.decode().catch(() => {})
            return image
          })
      },
      Math.max(0, entranceEnd.current - performance.now()),
    )
    return () => window.clearTimeout(timer)
  }, [desktop])

  // Also when `desktop` changes: the timers of an aborted flight are void. In a layout
  // effect, so none of them can come due between the reset and the cleanup.
  useLayoutEffect(
    () => () => {
      window.clearTimeout(swapTimer.current)
      window.clearTimeout(flightTimer.current)
    },
    [desktop],
  )

  const steer = useCallback(
    (next: string | null, from?: Element | null) => {
      const stage = stageRef.current
      // A bubble already in the air must not stop and wait for its turn.
      const delays: Scene['delays'] =
        flying || reduced || !stage || !from ? {} : staggerFrom(stage, from)
      // Not for a tile that is still on its way: it would stop in mid-air.
      if (
        next === null &&
        !reduced &&
        performance.now() - leftHomeAt.current >= RESORT.flightMs
      ) {
        delays.projects = RESORT.backHoldMs
        holdEndsAt.current = performance.now() + RESORT.backHoldMs
      }

      setScene((prev) => ({
        ...prev,
        target: next,
        contentOn: false,
        flying: true,
        delays,
      }))
      // Emptied, so the same text as before is announced again.
      setAnnouncement('')

      // A new click replaces both timers, so stages in between are never shown.
      window.clearTimeout(swapTimer.current)
      swapTimer.current = window.setTimeout(
        () =>
          setScene((prev) => ({
            ...prev,
            shown: prev.target,
            contentOn: true,
          })),
        RESORT.swapMs,
      )
      window.clearTimeout(flightTimer.current)
      flightTimer.current = window.setTimeout(() => {
        // Without the delays, or a new --gap on a resize would replay the stagger.
        setScene((prev) => ({ ...prev, flying: false, delays: {} }))
        const project = projects.find(({ id }) => id === next)
        setAnnouncement(
          project
            ? `Projekt ${project.title} geöffnet`
            : 'Zurück zur Übersicht',
        )
      }, FLIGHT_END_MS)
    },
    [flying, reduced],
  )

  const home = useCallback(() => {
    if (target === null) return
    const row = stageRef.current?.querySelector<HTMLElement>(
      `[data-project="${target}"]`,
    )
    // The back button and the project content are about to disappear and would
    // take the focus with them.
    if (document.activeElement?.closest('[data-back], .bento-role')) {
      row?.focus()
    }
    steer(null, row)
  }, [steer, target])

  const open = useCallback(
    (projectId: string, from?: Element | null) => {
      if (!reduced && performance.now() < entranceEnd.current) return
      if (projectId === target) return home()
      // Called back during the hold, the tile has not moved at all.
      const now = performance.now()
      if (target === null && now >= holdEndsAt.current) leftHomeAt.current = now
      steer(projectId, from)
    },
    [home, reduced, steer, target],
  )

  useEffect(() => {
    if (target === null) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') home()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [home, target])

  const value = useMemo(
    () => ({ ...scene, desktop, open, home }),
    [scene, desktop, open, home],
  )

  return (
    // The spacing sits on a frame around the stage: the cells are placed in percent
    // of the stage, and those would count its own padding.
    <div className="min-h-0 px-4 py-6 md:px-[8vw] md:py-[5vh] lg:h-screen lg:px-[4vw] lg:py-[6vh] xl:px-[6vw] xl:py-[8vh] 2xl:px-[8vw] 2xl:py-[10vh]">
      {/* The visible h1 lies in the photo bubble, which a project covers. Each of
          these keeps its own slot: the stage behind them must never remount. */}
      {shown !== null && <h1 className="sr-only">Piotr Gosiewski</h1>}
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <SceneContext.Provider value={value}>
        <motion.div
          ref={stageRef}
          variants={gridStagger}
          initial={reduced ? 'visible' : 'hidden'}
          animate="visible"
          style={stageStyle}
          className="bento-grid lg:h-full"
        >
          {children}
        </motion.div>
      </SceneContext.Provider>
    </div>
  )
}
