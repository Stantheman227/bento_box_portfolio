import type { ComponentType, SVGProps } from 'react'
import { ChessKnight, Mail } from 'lucide-react'
import { socials } from '../../../data/portfolio'
import { GitHubIcon, InstagramIcon, LinkedInIcon } from '../../ui/BrandIcons'

// Keyed by label, so a new entry in `socials` without an icon fails the build.
const icons: Record<
  (typeof socials)[number]['label'],
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  LinkedIn: LinkedInIcon,
  GitHub: GitHubIcon,
  Instagram: InstagramIcon,
  Lichess: ChessKnight,
  Email: Mail,
}

export default function SocialCell() {
  return (
    <>
      <span className="font-mono text-[10px] uppercase tracking-widest text-white/60">
        Socials
      </span>

      <div className="flex flex-col gap-2 sm:gap-1.5">
        {socials.map((social) => {
          const Icon = icons[social.label]
          // The address shown is the one the link opens, so the two cannot drift apart.
          const address = social.url.startsWith('mailto:')
            ? social.url.slice('mailto:'.length)
            : null
          return (
            <a
              key={social.label}
              href={social.url}
              target={address ? undefined : '_blank'}
              rel="noopener noreferrer"
              aria-label={
                address
                  ? `E-Mail an ${address}`
                  : `${social.label} (wird in neuem Tab geöffnet)`
              }
              className="group/social flex min-h-[44px] items-center justify-between gap-1.5 py-2 sm:min-h-0 sm:py-0"
            >
              <span className="flex min-w-0 items-start gap-[0.55em] font-display text-lg leading-[1] text-tile-accent transition-opacity duration-200 group-hover/social:opacity-80 group-active/social:opacity-80 dark:group-hover/social:opacity-[0.85] dark:group-active/social:opacity-[0.85] lg:text-base/none xl:text-xl/none">
                {/* One line high, so the icon stays centred on the label's first
                    line even when the address wraps below it. */}
                <span className="flex h-[1lh] shrink-0 items-center">
                  <Icon aria-hidden="true" className="size-[0.9em]" />
                </span>
                {/* Below xl the cell has spare height, so the address may wrap under
                    the label. From xl on it has none: one line, smaller type up to
                    1440px, and an ellipsis rather than a second line if it still
                    does not fit. */}
                <span className="flex min-w-0 flex-wrap items-baseline gap-x-[0.4em] gap-y-1 xl:flex-nowrap">
                  {social.label}
                  {address && (
                    <span className="min-w-0 break-all font-sans text-xs font-light text-white/80 dark:text-white/70 xl:truncate xl:text-[10px] min-[1440px]:text-xs">
                      {address}
                    </span>
                  )}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 text-xs text-white/40 transition-all dark:text-white/50 duration-200 group-hover/social:translate-x-0.5 group-hover/social:text-white group-active/social:translate-x-0.5 group-active/social:text-white"
              >
                &#8599;
              </span>
            </a>
          )
        })}
      </div>
    </>
  )
}
