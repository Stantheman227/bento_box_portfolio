import { useTheme } from '../../hooks/useTheme'

export default function ThemeToggle() {
  const { theme, toggle } = useTheme()

  return (
    <button
      onClick={toggle}
      className="font-mono text-xs uppercase tracking-[0.2em] text-neutral-mid transition-colors duration-300 hover:text-neutral-black motion-reduce:transition-none dark:text-zinc-400 dark:hover:text-white"
      aria-label={
        theme === 'light' ? 'Dunkelmodus aktivieren' : 'Hellmodus aktivieren'
      }
    >
      <span
        className={theme === 'dark' ? 'text-neutral-black dark:text-white' : ''}
      >
        DARK
      </span>
      <span className="mx-2 text-neutral-light dark:text-zinc-700">/</span>
      <span
        className={
          theme === 'light' ? 'text-neutral-black dark:text-white' : ''
        }
      >
        LIGHT
      </span>
    </button>
  )
}
