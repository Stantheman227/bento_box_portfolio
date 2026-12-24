import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

type Theme = 'light' | 'dark'

interface ThemeContextValue {
  theme: Theme
  toggle: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

// The inline script in index.html reads the same key and media query.
const STORAGE_KEY = 'theme-choice'
const DARK_QUERY = '(prefers-color-scheme: dark)'
const SWITCHING_CLASS = 'theme-switching'
const SWITCHING_MS = 250

function readChoice(): Theme | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored === 'light' || stored === 'dark' ? stored : null
  } catch {
    return null
  }
}

function readSystem(): Theme {
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<Theme | null>(readChoice)
  const [system, setSystem] = useState<Theme>(readSystem)
  const switchingTimer = useRef<number>()
  const theme = choice ?? system

  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY)
    const sync = () => setSystem(readSystem())
    // The system may have changed between the first render and this effect.
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    const dark = theme === 'dark'
    // On mount the inline script has already set the class: nothing switches.
    if (root.classList.contains('dark') === dark) return

    // A click or a system change. Added before the colours change, so the
    // change itself is animated.
    root.classList.add(SWITCHING_CLASS)
    window.clearTimeout(switchingTimer.current)
    switchingTimer.current = window.setTimeout(
      () => root.classList.remove(SWITCHING_CLASS),
      SWITCHING_MS,
    )
    root.classList.toggle('dark', dark)
  }, [theme])

  const toggle = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'

    setChoice(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage is blocked: the choice lasts for this visit only.
    }
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}
