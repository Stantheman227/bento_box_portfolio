import {
  useEffect,
  useRef,
  useCallback,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { motion } from 'framer-motion'
import type { Project } from '../../data/portfolio'
import { modalBackdrop, modalWindow } from '../../lib/animations'
import { useTheme } from '../../hooks/useTheme'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/utils'

interface ProjectModalProps {
  project: Project
  onClose: () => void
}

const TITLE_ID = 'project-modal-title'

const FOCUSABLE_SELECTORS =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'

const noMotion = {
  hidden: {},
  visible: {},
  exit: {},
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const { theme } = useTheme()
  const reducedMotion = useReducedMotion()
  const windowRef = useRef<HTMLDivElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const dark = theme === 'dark'

  const backdropVariants = reducedMotion ? noMotion : modalBackdrop
  const windowVariants = reducedMotion ? noMotion : modalWindow

  const techPills = project.tech.split(' \u00b7 ').map((t) => t.trim())

  // --- Escape key ---
  useEffect(() => {
    const handleKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      // The modal sits on top of an expanded bento cell, whose own Escape
      // listener (on window) would close it too. Consume the key here.
      e.preventDefault()
      e.stopPropagation()
      onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  // --- Scroll lock ---
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  // --- Return focus ---
  useEffect(() => {
    previousFocus.current = document.activeElement as HTMLElement | null
    return () => {
      previousFocus.current?.focus()
    }
  }, [])

  // --- Focus trap ---
  const handleTabTrap = useCallback((e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return
    const el = windowRef.current
    if (!el) return
    const focusable = Array.from(
      el.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS),
    )
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }, [])

  // --- Auto-focus the close button on mount ---
  useEffect(() => {
    const el = windowRef.current
    if (!el) return
    const firstFocusable = el.querySelector<HTMLElement>(FOCUSABLE_SELECTORS)
    firstFocusable?.focus()
  }, [])

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        variants={backdropVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Centered container */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Window */}
        <motion.div
          ref={windowRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={TITLE_ID}
          variants={windowVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={handleTabTrap}
          className={cn(
            'flex w-[95vw] max-w-2xl flex-col overflow-hidden rounded-xl shadow-2xl',
            'max-h-[85vh] md:max-h-[80vh]',
            'border',
            dark
              ? 'border-white/10 bg-neutral-dark'
              : 'border-black/10 bg-white',
          )}
        >
          {/* ── TitleBar ── */}
          <div
            className={cn(
              'flex h-11 shrink-0 items-center px-4',
              'border-b',
              dark
                ? 'border-white/10 bg-white/[0.03]'
                : 'border-black/5 bg-neutral-50',
            )}
          >
            {/* Traffic lights */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                aria-label="Schlie\u00dfen"
                className="group/tl relative h-3 w-3 rounded-full bg-[#FF5F57] transition-[filter] duration-150 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5F57]/50 before:absolute before:-inset-3 before:content-['']"
              >
                <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-black/10" />
              </button>
              <span className="relative h-3 w-3 rounded-full bg-[#FEBC2E]">
                <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-black/10" />
              </span>
              <span className="relative h-3 w-3 rounded-full bg-[#28C840]">
                <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-black/10" />
              </span>
            </div>

            {/* Centered title */}
            <span className="pointer-events-none absolute inset-x-0 select-none text-center font-mono text-xs text-neutral-500 dark:text-neutral-400">
              <span className="truncate">{project.title}</span>
            </span>
          </div>

          {/* ── Content ── */}
          <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
            {/* Hero */}
            {project.image ? (
              <img
                src={project.image}
                alt={project.title}
                className="max-h-64 w-full rounded-lg object-cover"
              />
            ) : (
              <div
                className="h-48 w-full rounded-lg"
                style={{ background: project.color }}
              />
            )}

            {/* Header + tag */}
            <div className="flex items-center gap-3">
              <h2
                id={TITLE_ID}
                className={cn(
                  'font-display text-2xl',
                  dark ? 'text-white' : 'text-neutral-black',
                )}
              >
                {project.title}
              </h2>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider',
                  dark
                    ? 'bg-white/10 text-white/60'
                    : 'bg-black/5 text-neutral-mid',
                )}
              >
                {project.tag}
              </span>
            </div>

            {/* Description */}
            <p
              className={cn(
                'text-sm leading-relaxed',
                dark ? 'text-white/70' : 'text-neutral-600',
              )}
            >
              {project.description}
            </p>

            {/* Tech stack */}
            <div className="flex flex-wrap gap-2">
              {techPills.map((tech) => (
                <span
                  key={tech}
                  className={cn(
                    'rounded-full px-2 py-1 font-mono text-[10px]',
                    dark
                      ? 'bg-white/10 text-white/60'
                      : 'bg-black/5 text-neutral-mid',
                  )}
                >
                  {tech}
                </span>
              ))}
            </div>

            {/* Features */}
            {project.features.length > 0 && (
              <ul className="flex flex-col gap-1.5">
                {project.features.map((feat) => (
                  <li
                    key={feat}
                    className={cn(
                      'flex items-start gap-2 text-sm',
                      dark ? 'text-white/70' : 'text-neutral-600',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full',
                        dark ? 'bg-white/30' : 'bg-neutral-mid/50',
                      )}
                    />
                    {feat}
                  </li>
                ))}
              </ul>
            )}

            {/* Action links */}
            {(project.liveUrl || project.repoUrl) && (
              <div className="mt-2 flex flex-wrap gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-4 py-2 font-mono text-xs transition-colors duration-150 md:min-h-0',
                      dark
                        ? 'bg-white text-neutral-900 hover:bg-white/90'
                        : 'bg-neutral-900 text-white hover:bg-neutral-800',
                    )}
                  >
                    Live ansehen
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      className="shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        d="M3.5 2.5H9.5V8.5M9.5 2.5L2.5 9.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-4 py-2 font-mono text-xs transition-colors duration-150 md:min-h-0',
                      dark
                        ? 'bg-white/10 text-white hover:bg-white/15'
                        : 'bg-black/5 text-neutral-900 hover:bg-black/10',
                    )}
                  >
                    GitHub
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      className="shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        d="M3.5 2.5H9.5V8.5M9.5 2.5L2.5 9.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </a>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </>
  )
}
