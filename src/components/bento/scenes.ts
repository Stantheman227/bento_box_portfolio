import type { Project } from '../../data/portfolio'

export type BubbleId =
  | 'name'
  | 'stats'
  | 'weather'
  | 'about'
  | 'chat'
  | 'social'
  | 'status'
export type Role = 'preview' | 'about' | 'features' | 'stack' | 'link'
/** [column, row, width, height] in fields, zero-based. */
export type Slot = readonly [number, number, number, number]
export type Scene = Partial<Record<BubbleId, Slot>>

export const BUBBLES: readonly BubbleId[] = [
  'name',
  'stats',
  'weather',
  'about',
  'chat',
  'social',
  'status',
]

export const HOME: Record<BubbleId, Slot> = {
  name: [0, 0, 1, 2],
  stats: [1, 0, 1, 1],
  weather: [2, 0, 1, 1],
  about: [1, 1, 2, 1],
  chat: [0, 2, 1, 1],
  social: [1, 2, 1, 1],
  status: [2, 2, 1, 1],
}

export const PROJECTS_SLOT: Slot = [3, 0, 1, 3]

// In a project scene the tile gives up its top eighth to the way back; its bottom
// edge stays. A row is a third of the field, so an eighth of the height is 3/8 row.
// The strip includes the gap below the button.
export const BACK_SLOT: Slot = [3, 0, 1, 3 / 8]
export const PROJECTS_OPEN_SLOT: Slot = [3, 3 / 8, 1, 3 - 3 / 8]

/** Bubbles without a role leave the field in every project scene. */
export const ROLE_OF: Partial<Record<BubbleId, Role>> = {
  name: 'preview',
  about: 'about',
  chat: 'features',
  weather: 'stack',
  status: 'link',
}

export const ROLE_MIN_CELLS: Record<Role, number> = {
  preview: 2,
  about: 2,
  features: 2,
  stack: 1,
  link: 1,
}

/** Keyed by Project.id. */
export const PROJECT_SCENES: Record<string, Scene> = {
  paranote: {
    name: [0, 0, 2, 2],
    about: [2, 0, 1, 2],
    chat: [0, 2, 2, 1],
    status: [2, 2, 1, 1],
  },
  'portfolio-site': {
    about: [0, 0, 2, 1],
    status: [2, 0, 1, 1],
    name: [0, 1, 2, 2],
    chat: [2, 1, 1, 2],
  },
  'bpm-trainer': {
    chat: [0, 0, 1, 2],
    name: [1, 0, 2, 2],
    about: [0, 2, 2, 1],
    weather: [2, 2, 1, 1],
  },
  euromontec: {
    chat: [0, 0, 2, 1],
    weather: [2, 0, 1, 1],
    about: [0, 1, 1, 2],
    name: [1, 1, 2, 1],
    status: [1, 2, 2, 1],
  },
  astgerecht: {
    about: [0, 0, 3, 1],
    name: [0, 1, 2, 1],
    chat: [2, 1, 1, 2],
    status: [0, 2, 1, 1],
    weather: [1, 2, 1, 1],
  },
}

/** Where the bubble sits in a scene; `null` means absent. `sceneId === null` is the home page. */
export function slotFor(bubble: BubbleId, sceneId: string | null): Slot | null {
  if (sceneId === null) return HOME[bubble]
  return PROJECT_SCENES[sceneId]?.[bubble] ?? null
}

/** Whether the bubble that plays this role has a place in the scene. */
export function hasRole(role: Role, sceneId: string | null): boolean {
  return BUBBLES.some(
    (bubble) => ROLE_OF[bubble] === role && slotFor(bubble, sceneId) !== null,
  )
}

// Project scenes arrange a square field of this size; the fourth column belongs
// to the projects tile.
const FIELD = 3

function validateScene(project: Project, scene: Scene): string[] {
  const errors: string[] = []
  const report = (rule: string) => errors.push(`${project.id}: ${rule}`)
  const used = Array<number>(FIELD * FIELD).fill(0)
  const roles = new Set<Role>()

  for (const bubble of BUBBLES) {
    const slot = scene[bubble]
    if (!slot) continue
    const [col, row, width, height] = slot

    if (
      col < 0 ||
      row < 0 ||
      width < 1 ||
      height < 1 ||
      col + width > FIELD ||
      row + height > FIELD
    ) {
      report(`Platz von "${bubble}" liegt außerhalb des 3×3-Felds`)
    }
    for (let r = Math.max(row, 0); r < Math.min(row + height, FIELD); r++) {
      for (let c = Math.max(col, 0); c < Math.min(col + width, FIELD); c++) {
        used[r * FIELD + c]++
      }
    }

    const role = ROLE_OF[bubble]
    if (!role) {
      report(`"${bubble}" hat keine Rolle und gehört in keine Projekt-Szene`)
      continue
    }
    roles.add(role)
    if (width * height < ROLE_MIN_CELLS[role]) {
      report(
        `Rolle "${role}" braucht mindestens ${ROLE_MIN_CELLS[role]} Felder`,
      )
    }
  }

  if (used.some((count) => count > 1)) report('Plätze überlappen sich')
  if (used.includes(0)) report('das 3×3-Feld hat eine Lücke')

  for (const role of ['about', 'features'] as const) {
    if (!roles.has(role)) report(`Rolle "${role}" fehlt`)
  }
  if (roles.has('preview') && !project.image) {
    report('Vorschau ("preview") ohne Bild')
  }
  const hasUrl = Boolean(project.liveUrl || project.repoUrl)
  if (roles.has('link') !== hasUrl) {
    report(
      hasUrl
        ? 'Link fehlt trotz liveUrl oder repoUrl'
        : 'Link ohne liveUrl und repoUrl',
    )
  }

  return errors
}

/** An empty list means all rules hold. Each entry names the project and the violation. */
export function validateScenes(projects: readonly Project[]): string[] {
  const errors: string[] = []
  const layouts = new Map<string, string>()

  for (const project of projects) {
    const scene = PROJECT_SCENES[project.id]
    if (!scene) {
      errors.push(`${project.id}: Projekt ohne Szene`)
      continue
    }
    errors.push(...validateScene(project, scene))

    // Built in BUBBLES order, so the key order inside a scene does not matter.
    const layout = JSON.stringify(BUBBLES.map((bubble) => scene[bubble]))
    const twin = layouts.get(layout)
    if (twin) errors.push(`${project.id}: gleiche Szene wie ${twin}`)
    else layouts.set(layout, project.id)
  }

  const ids = new Set(projects.map((project) => project.id))
  for (const id of Object.keys(PROJECT_SCENES)) {
    if (!ids.has(id)) errors.push(`${id}: Szene ohne Projekt`)
  }

  return errors
}
