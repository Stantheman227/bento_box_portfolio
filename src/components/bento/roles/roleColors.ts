import type { ProjectTone } from '../../../data/portfolio'
import type { Role } from '../scenes'

/** Ground of the bubble, defined at the end of index.css. */
export const ROLE_SURFACE: Record<
  Role,
  'role-image' | 'role-text' | 'role-solid'
> = {
  preview: 'role-image',
  about: 'role-text',
  features: 'role-text',
  stack: 'role-solid',
  link: 'role-solid',
}

// Whole names: Tailwind drops class names that are put together at runtime.
export const TONE_CLASS: Record<ProjectTone, string> = {
  violet: 'tone-violet',
  amber: 'tone-amber',
  rose: 'tone-rose',
  blue: 'tone-blue',
  green: 'tone-green',
}
