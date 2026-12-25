import { useRef } from 'react'
import { ArrowLeft } from 'lucide-react'
import { projects, type Project } from '../../../data/portfolio'
import { cn } from '../../../lib/utils'
import { useScene } from '../sceneContext'

interface ProjectsCellProps {
  /** Below 1024px, where a project opens in a window. */
  onProjectClick: (project: Project) => void
}

export default function ProjectsCell({ onProjectClick }: ProjectsCellProps) {
  const { target, desktop, open, home } = useScene()
  const listRef = useRef<HTMLDivElement>(null)

  const goBack = () => {
    // The button is about to disappear and would take the focus with it.
    listRef.current
      ?.querySelector<HTMLElement>(`[data-project="${target}"]`)
      ?.focus()
    home()
  }

  return (
    <>
      <button
        type="button"
        onClick={goBack}
        aria-label="Zurück zur Übersicht"
        className={cn(
          'absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-md text-white',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-white',
          target === null && 'invisible',
        )}
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
      </button>

      <span className="font-mono text-[10px] uppercase tracking-widest text-white/60">
        Ausgewählte Arbeiten
      </span>

      <div
        ref={listRef}
        className="mt-3 flex flex-1 flex-col justify-start gap-0 lg:justify-between"
      >
        {projects.map((project, i) => {
          const active = project.id === target
          return (
            <button
              type="button"
              key={project.title}
              data-project={project.id}
              onClick={(event) => {
                if (desktop) open(project.id, event.currentTarget)
                else onProjectClick(project)
              }}
              className={[
                'group/proj flex items-center gap-2.5',
                'cursor-pointer text-left w-full',
                // Mobile: larger touch targets; Desktop: compact
                'py-2 lg:py-1 xl:py-1.5',
                // Border between items
                i > 0 ? 'border-t border-white/10' : '',
                // Active state for touch devices
                'active:bg-white/5 lg:active:bg-transparent',
                'transition-colors duration-150',
                // Darker, not lighter: that raises the contrast of the white type.
                // It takes solid white to reach 4.5:1, so the row does not fade on hover.
                active ? 'bg-black/15' : '',
              ].join(' ')}
            >
              {/* Thumbnail / color block */}
              {'image' in project && project.image ? (
                <img
                  src={project.image}
                  alt={project.title}
                  className={[
                    'shrink-0 rounded-md object-cover object-top',
                    // Mobile: slightly larger; Desktop: compact
                    'h-10 w-14 lg:h-6 lg:w-9 xl:h-8 xl:w-12',
                    'transition-transform duration-200',
                    'group-hover/proj:scale-105 group-active/proj:scale-105',
                  ].join(' ')}
                />
              ) : (
                <div
                  className={[
                    'shrink-0 rounded-md',
                    'h-10 w-14 lg:h-6 lg:w-9 xl:h-8 xl:w-12',
                    'transition-transform duration-200',
                    'group-hover/proj:scale-105 group-active/proj:scale-105',
                    // Some project colours are barely visible on the night ground
                    'dark:ring-1 dark:ring-inset dark:ring-white/10',
                  ].join(' ')}
                  style={{ background: project.color }}
                />
              )}

              {/* Title + tech */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <p
                    className={cn(
                      'truncate font-display text-base leading-[1] text-tile-accent transition-opacity duration-200 lg:text-sm xl:text-base',
                      !active &&
                        'group-hover/proj:opacity-80 dark:group-hover/proj:opacity-[0.85]',
                    )}
                  >
                    {project.title}
                  </p>
                  <span
                    className={cn(
                      'text-[10px] transition-all duration-200 group-hover/proj:translate-x-0.5 group-hover/proj:text-white group-active/proj:translate-x-0.5 group-active/proj:text-white',
                      active
                        ? 'text-white'
                        : 'text-white/40 dark:text-white/50',
                    )}
                  >
                    &#8599;
                  </span>
                </div>
                <p
                  className={cn(
                    'truncate font-mono text-[9px] uppercase tracking-wide lg:text-[7px] xl:text-[8px]',
                    active ? 'text-white' : 'text-white/40 dark:text-white/50',
                  )}
                >
                  {project.tech}
                </p>
              </div>

              {/* Tag */}
              <span
                className={cn(
                  'shrink-0 font-mono text-[8px] uppercase tracking-wide lg:text-[7px] xl:text-[8px]',
                  active ? 'text-white' : 'text-white/30 dark:text-white/50',
                )}
              >
                {project.tag}
              </span>
            </button>
          )
        })}
      </div>
    </>
  )
}
