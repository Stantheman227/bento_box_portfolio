import { Fragment, useState, type ComponentType, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import type { Project } from '../../../data/portfolio'
import { useTheme } from '../../../hooks/useTheme'
import { cn } from '../../../lib/utils'
import type { Role } from '../scenes'

interface RoleContentProps {
  role: Role
  project: Project
  /** Width and height of the slot in fields. */
  cols: number
  rows: number
  /** Without a stack bubble the tech line moves into "Worum es geht". */
  hasStack: boolean
}

// All type is sized by the stage (cqw, cqh), so it shrinks with low and with narrow
// windows. Nothing here clips or truncates: overflow has to stay measurable.
const FRAME = 'flex h-full flex-col p-5 lg:p-4 xl:p-6'
const META = 'font-mono text-[10px] uppercase tracking-widest'
const DISPLAY = 'break-words font-display uppercase'

/** On the project colour only pure white reaches 4.5:1. */
function Label({ solid, children }: { solid?: boolean; children: ReactNode }) {
  return (
    <span className={cn(META, solid ? 'text-white' : 'text-white/60')}>
      {children}
    </span>
  )
}

function Preview({ project, rows }: RoleContentProps) {
  const { theme } = useTheme()
  const src = (theme === 'dark' && project.imageDark) || project.image
  const [failedSrc, setFailedSrc] = useState<string>()

  return (
    <div className="relative flex h-full flex-col">
      {src && src !== failedSrc && (
        <img
          src={src}
          alt=""
          onError={() => setFailedSrc(src)}
          // The picture itself fades into the ground of the bubble. A dark layer on top
          // would leave a light hairline of the picture along the rounded edge. At the
          // height of the title 15% of it are left, so the type stays readable on white.
          // One pixel larger all round: at fractional positions the browser snaps it
          // inwards, and the dark ground would stand beside it as a grey line.
          className={cn(
            'absolute -inset-px h-[calc(100%_+_2px)] w-[calc(100%_+_2px)] max-w-none object-cover object-left-top',
            rows === 1
              ? '[mask-image:linear-gradient(to_top,transparent,rgb(0_0_0/0.15)_calc(1.5rem_+_6cqh),black_calc(1.5rem_+_15cqh))]'
              : '[mask-image:linear-gradient(to_top,transparent,rgb(0_0_0/0.15)_calc(1.5rem_+_9.5cqh),black_calc(1.5rem_+_25cqh))]',
          )}
        />
      )}
      <div className="relative mt-auto flex items-end justify-between gap-4 px-5 pb-5 lg:px-4 lg:pb-4 xl:px-6 xl:pb-6">
        <p
          className={cn(
            DISPLAY,
            'min-w-0 text-white',
            rows === 1
              ? 'text-[length:clamp(1.75rem,min(6.5cqh,4.4cqw),4.5rem)] leading-[0.8]'
              : 'text-[length:clamp(2.25rem,min(11cqh,6.6cqw),7rem)] leading-[0.8]',
          )}
        >
          {project.title}
        </p>
        <p className={cn(META, 'shrink-0 leading-none text-white')}>
          {project.tag}
        </p>
      </div>
      {/* The picture covers the line of the surface, so it gets one on top. */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-black/10 dark:ring-white/10" />
    </div>
  )
}

function About({ project, cols, rows, hasStack }: RoleContentProps) {
  const wide = rows === 1
  const body = cn(
    'break-words',
    wide
      ? 'text-[length:clamp(0.75rem,min(2.3cqh,1.4cqw),1.5rem)] leading-[1.45]'
      : 'text-[length:clamp(0.8125rem,min(2.7cqh,1.55cqw),1.75rem)] leading-[1.4]',
  )

  return (
    <div className={FRAME}>
      <div className="flex justify-between gap-4">
        <Label>Worum es geht</Label>
        {/* A flat bubble has no height to spare for a line of its own */}
        {!hasStack && wide && <Label>{project.tech}</Label>}
      </div>
      <div
        className={cn(
          'mt-auto grid gap-x-6 gap-y-[2.4cqh] pt-2',
          wide && 'items-end',
          wide && (cols === 3 ? 'grid-cols-2' : 'grid-cols-[1fr_1.3fr]'),
        )}
      >
        <p
          className={cn(
            DISPLAY,
            'text-tile-accent',
            cols === 3
              ? 'text-[length:clamp(3rem,min(15cqh,9cqw),9rem)] leading-[0.85]'
              : 'text-[length:clamp(2rem,min(8cqh,4.8cqw),5.5rem)] leading-[0.85]',
          )}
        >
          {project.title}
        </p>
        <div>
          <p className={cn(body, 'text-white/80')}>{project.description}</p>
          {project.outcome && (
            <p className={cn(body, 'mt-[1cqh] font-medium text-white')}>
              {project.outcome}
            </p>
          )}
        </div>
      </div>
      {!hasStack && !wide && (
        <p
          className={cn(
            META,
            'mt-[2cqh] border-t border-white/10 pt-[1.6cqh] leading-none text-white/60',
          )}
        >
          {project.tech}
        </p>
      )}
    </div>
  )
}

function Features({ project, cols, rows }: RoleContentProps) {
  const wide = rows === 1 && cols >= 2

  return (
    <div className={FRAME}>
      <Label>Was es kann</Label>
      {/* The entries share the height, so the list fills the bubble at any size. */}
      <ul
        className={cn(
          'mt-[1.6cqh] grid flex-1 auto-rows-fr',
          wide && 'grid-cols-2 gap-x-6',
        )}
      >
        {project.features.map((feature) => (
          <li
            key={feature}
            className={cn(
              DISPLAY,
              'flex items-center gap-3 border-t border-white/10 text-white',
              wide
                ? 'text-[length:clamp(1rem,min(3.7cqh,2.2cqw),2.5rem)] leading-none'
                : 'text-[length:clamp(1.125rem,min(4cqh,2.3cqw),3rem)] leading-none',
            )}
          >
            <span className="h-[0.75em] w-[3px] shrink-0 rounded-full bg-tile-accent" />
            <span className="min-w-0">{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Stack({ project }: RoleContentProps) {
  return (
    <div className={FRAME}>
      <Label solid>Tech-Stack</Label>
      <ul className="mt-auto flex flex-wrap gap-[1cqh] pt-2">
        {project.tech.split(' · ').map((tech) => (
          // Darker, not lighter: that raises the contrast of the white type
          <li
            key={tech}
            className={cn(
              DISPLAY,
              'rounded-full bg-black/20 px-[0.7em] py-[0.35em] text-white',
              'dark:ring-1 dark:ring-inset dark:ring-tile-line',
              'text-[length:clamp(1rem,min(3.8cqh,2.2cqw),2.5rem)] leading-none',
            )}
          >
            {tech}
          </li>
        ))}
      </ul>
    </div>
  )
}

const LINK_FOCUS =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'

/** Without the protocol; long addresses break after a slash. */
function Address({ url }: { url: string }) {
  return url
    .replace(/^https?:\/\//, '')
    .split('/')
    .map((part, i) => (
      <Fragment key={i}>
        {i > 0 && (
          <>
            /<wbr />
          </>
        )}
        {part}
      </Fragment>
    ))
}

function Links({ project, cols }: RoleContentProps) {
  const { liveUrl, repoUrl } = project
  const mainUrl = liveUrl ?? repoUrl
  if (!mainUrl) return null

  return (
    <div className={cn(FRAME, 'relative')}>
      <Label solid>Ansehen</Label>
      <div className="mt-auto pt-2">
        <a
          href={mainUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            DISPLAY,
            LINK_FOCUS,
            'group/link block text-white',
            cols >= 2
              ? 'text-[length:clamp(2.5rem,min(15cqh,9cqw),9rem)] leading-[0.85]'
              : liveUrl
                ? 'text-[length:clamp(1.75rem,min(7.4cqh,4.3cqw),5rem)] leading-[0.85]'
                : // A repository address is longer than a domain
                  'text-[length:clamp(1.125rem,min(4.6cqh,2.6cqw),3rem)] leading-none',
          )}
        >
          <Address url={mainUrl} />
          <ArrowUpRight
            strokeWidth={1.5}
            className={cn(
              'absolute right-4 top-4 xl:right-5 xl:top-5',
              'size-[clamp(1.5rem,min(8cqh,4.8cqw),5rem)]',
              'transition-transform duration-200 motion-safe:group-hover/link:-translate-y-0.5 motion-safe:group-hover/link:translate-x-0.5',
            )}
          />
        </a>
        {liveUrl && repoUrl && (
          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              META,
              LINK_FOCUS,
              'mt-[1.6cqh] inline-block text-white underline decoration-1 underline-offset-4 hover:decoration-2',
            )}
          >
            Code ansehen
          </a>
        )}
      </div>
    </div>
  )
}

const CONTENT: Record<Role, ComponentType<RoleContentProps>> = {
  preview: Preview,
  about: About,
  features: Features,
  stack: Stack,
  link: Links,
}

export function RoleContent(props: RoleContentProps) {
  const Content = CONTENT[props.role]
  return <Content {...props} />
}
