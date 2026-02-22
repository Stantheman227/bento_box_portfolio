# Project Detail Modal — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a Mac-browser-window-styled overlay modal that shows rich project details when clicking a project in the bento grid.

**Architecture:** React state in App.tsx manages selected project. A new ProjectModal component renders an AnimatePresence-controlled overlay with macOS Sonoma window chrome. Project data in portfolio.ts is extended with description, features, and links.

**Tech Stack:** React 18, Framer Motion 11, Tailwind CSS 3, TypeScript

---

## Task 1: Extend Project Data Model

**Files:**

- Modify: `src/data/portfolio.ts:34-92`

**Step 1: Update the project type and data**

Replace the `projects` array with an extended version. Change the `<a>` link model — projects now open modals instead of external links. The `url` field becomes `liveUrl` (optional), and we add `description`, `features`, and `repoUrl`.

```ts
export type Project = {
  title: string
  tag: string
  tech: string
  color: string
  image?: string
  description: string
  features: string[]
  liveUrl?: string
  repoUrl?: string
}

export const projects: Project[] = [
  {
    title: 'Paranote',
    tag: 'SaaS',
    tech: 'React · Node.js · OpenAI',
    color: '#1a1a2e',
    image: '/paranote-preview.png',
    description:
      'KI-gestützte Notizverwaltung, die automatisch Zusammenfassungen erstellt und Inhalte verknüpft. Als Co-Founder von der Idee bis zum Produkt entwickelt.',
    features: [
      'KI-Zusammenfassungen mit OpenAI',
      'Echtzeit-Kollaboration',
      'Smart-Tagging & Verknüpfungen',
      'REST API & Webhooks',
    ],
    liveUrl: 'https://paranote.de',
    repoUrl: 'https://github.com/piotrgosiewski/paranote',
  },
  {
    title: 'OMR Dashboard',
    tag: 'Internal',
    tech: 'Next.js · TypeScript · Tailwind',
    color: '#16213e',
    description:
      'Internes Analytics-Dashboard für OMR Education mit Echtzeit-KPIs, Nutzeranalysen und automatisierten Reports.',
    features: [
      'Echtzeit-KPI-Tracking',
      'Automatisierte Reports',
      'Rollenbasierter Zugang',
      'Dark Mode',
    ],
  },
  {
    title: 'KI-Chatbot',
    tag: 'AI',
    tech: 'LangChain · Gemini · Vercel AI',
    color: '#0f3460',
    description:
      'Konversations-KI für Kundenservice mit RAG-Pipeline, kontextbezogenen Antworten und nahtloser Übergabe an menschliche Agenten.',
    features: [
      'RAG mit Vektordatenbank',
      'Multi-Turn-Konversation',
      'Streaming-Antworten',
      'Eskalation an Support',
    ],
  },
  {
    title: 'Portfolio Site',
    tag: 'Personal',
    tech: 'React · Framer Motion · Vite',
    color: '#533483',
    description:
      'Diese Seite — ein Bento-Grid-Portfolio mit KI-Chat, Kontaktformular und animierten Übergängen. Gebaut für Performance und Design.',
    features: [
      'Bento-Grid-Layout',
      'KI-Chat-Integration',
      'Framer Motion Animationen',
      'Dark/Light Theme',
    ],
    repoUrl: 'https://github.com/piotrgosiewski/piotrgosiewski',
  },
  {
    title: 'E-Commerce App',
    tag: 'Freelance',
    tech: 'Next.js · Stripe · Prisma',
    color: '#e94560',
    description:
      'Vollständiger Online-Shop mit Warenkorb, Stripe-Checkout, Bestellverwaltung und Admin-Dashboard.',
    features: [
      'Stripe Payments',
      'Prisma ORM + PostgreSQL',
      'Admin-Dashboard',
      'SEO-optimiert mit SSG',
    ],
  },
  {
    title: 'Analytics Tool',
    tag: 'B2B',
    tech: 'Python · FastAPI · React',
    color: '#1a1a2e',
    description:
      'B2B-Analytics-Plattform mit benutzerdefinierten Dashboards, Datenexport und automatisierten Alerts.',
    features: [
      'Custom Dashboards',
      'CSV/PDF-Export',
      'Automatische Alerts',
      'FastAPI Backend',
    ],
  },
  {
    title: 'Mobile App',
    tag: 'Startup',
    tech: 'React Native · Firebase',
    color: '#0f3460',
    description:
      'Cross-Platform Mobile App mit Push-Benachrichtigungen, Offline-Support und Firebase-Backend.',
    features: [
      'React Native (iOS + Android)',
      'Push-Benachrichtigungen',
      'Offline-First mit AsyncStorage',
      'Firebase Auth & Firestore',
    ],
  },
  {
    title: 'CMS Platform',
    tag: 'Agency',
    tech: 'Next.js · Sanity · Vercel',
    color: '#533483',
    description:
      'Headless CMS-Lösung für eine Agentur mit Live-Preview, strukturiertem Content und automatischem Deployment.',
    features: [
      'Sanity Studio',
      'Live-Preview',
      'Automatisches Deployment',
      'Strukturierter Content',
    ],
  },
]
```

**Step 2: Verify build**

Run: `npm run build`
Expected: Build succeeds (TypeScript may flag consumers of old `url` field — that's expected and fixed in Task 2)

**Step 3: Commit**

```bash
git add src/data/portfolio.ts
git commit -m "feat(data): extend project data with descriptions, features, and links"
```

---

## Task 2: Create Modal Animation Variants

**Files:**

- Modify: `src/lib/animations.ts`

**Step 1: Add modal-specific animation variants**

Append to `src/lib/animations.ts`:

```ts
// ─── Modal animations ───

export const modalBackdrop: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3, ease: expoOut } },
  exit: { opacity: 0, transition: { duration: 0.2, ease: 'easeIn' } },
}

export const modalWindow: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.3, ease: expoOut },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 5,
    transition: { duration: 0.2, ease: 'easeIn' },
  },
}
```

**Step 2: Commit**

```bash
git add src/lib/animations.ts
git commit -m "feat(animations): add modal backdrop and window variants"
```

---

## Task 3: Build the ProjectModal Component

**Files:**

- Create: `src/components/modal/ProjectModal.tsx`

This is the core component. It renders:

1. A fixed backdrop overlay
2. A macOS Sonoma-style browser window with traffic lights
3. Scrollable content area with project details

**Key implementation details:**

- Use `AnimatePresence` in the parent — this component receives `project` and `onClose` props
- The component handles: Escape key, backdrop click, focus trap, scroll lock
- Traffic light dots: red (#FF5F57) closes, yellow (#FEBC2E) and green (#28C840) are decorative
- Dark/light theme: use `useTheme()` from existing context
- Title bar: traffic lights left, project title centered, URL-bar-style below
- Content: hero image/color, title + tag, description, tech badges, features, action links
- Mobile: 95vw width, 85vh max-height. Desktop: max-w-2xl (~672px), max-h-[80vh]

**Step 1: Create the modal component**

Create `src/components/modal/ProjectModal.tsx` with:

- Props: `project: Project | null`, `onClose: () => void`
- Early return if `project` is null
- Backdrop: `motion.div` fixed inset-0, bg-black/60 (dark) or bg-black/40 (light), onClick → onClose
- Window: `motion.div` with modal variants, centered with flex
- TitleBar: h-10, flex, items-center, border-b
  - Traffic lights: 3 spans, 12px circles, gap-2, ml-3
  - Title: absolute center, font-mono text-xs truncate
- Content: overflow-y-auto, p-6, flex-col gap-6
  - Hero: project.image as img (rounded-lg, w-full, max-h-64 object-cover) or color block (h-48 rounded-lg)
  - Header row: title (font-display text-2xl) + tag badge (font-mono text-xs, bg pill)
  - Description: text-sm leading-relaxed, text-neutral-mid (light) or text-white/70 (dark)
  - Tech: split `project.tech` by ' · ', render as inline badges
  - Features: ul with custom bullet styling, text-sm
  - Actions: flex gap-3, styled link buttons for liveUrl and repoUrl

**Step 2: Add accessibility — Escape key, focus trap, scroll lock**

Inside the component, use `useEffect` hooks:

- Escape: `keydown` listener on document, call `onClose`
- Scroll lock: set `document.body.style.overflow = 'hidden'` on mount, restore on unmount
- Focus trap: on mount, find all focusable elements in the modal ref, handle Tab/Shift+Tab cycling
- Return focus: save `document.activeElement` on mount, restore on unmount

**Step 3: Verify it renders**

Run: `npm run build`
Expected: Build succeeds (component not yet wired up, but TypeScript should compile clean)

**Step 4: Commit**

```bash
git add src/components/modal/ProjectModal.tsx
git commit -m "feat(modal): create ProjectModal with macOS window chrome and accessibility"
```

---

## Task 4: Wire Up ProjectsCell Click Handlers

**Files:**

- Modify: `src/components/bento/cells/ProjectsCell.tsx`
- Modify: `src/App.tsx`

**Step 1: Add state to App.tsx and pass down**

In `App.tsx`:

- Import `{ useState }` from react
- Import `Project` type and `AnimatePresence` from framer-motion
- Import `ProjectModal` component
- Add state: `const [selectedProject, setSelectedProject] = useState<Project | null>(null)`
- Pass `onProjectClick={setSelectedProject}` to `ProjectsCell`
- Render `<AnimatePresence>` with `<ProjectModal>` after the grid, inside `<main>` but after `<BentoGrid>`

**Step 2: Update ProjectsCell to use click handler instead of links**

In `ProjectsCell.tsx`:

- Accept prop: `onProjectClick: (project: Project) => void`
- Change `<a>` tags to `<button>` elements (semantic: they trigger an in-page action, not navigation)
- `onClick={() => onProjectClick(project)}`
- Keep all existing styles, adjust for button element (add `cursor-pointer`, `text-left`, `w-full`)

**Step 3: Verify full flow works**

Run: `npm run dev`
Expected: Clicking a project opens the modal. Clicking backdrop or red dot or pressing Escape closes it.

**Step 4: Commit**

```bash
git add src/App.tsx src/components/bento/cells/ProjectsCell.tsx
git commit -m "feat: wire project modal to bento grid click handlers"
```

---

## Task 5: Polish & Responsive Testing

**Files:**

- Possibly touch: `src/components/modal/ProjectModal.tsx`

**Step 1: Test responsive breakpoints**

Verify in browser dev tools:

- Mobile (375px): modal is ~95vw, scrollable, no horizontal overflow
- Tablet (768px): modal centered, reasonable width
- Desktop (1440px): modal max-w-2xl, centered, shadow visible

**Step 2: Test theme toggle**

- Open modal in light mode — window chrome should have light bg, subtle border
- Toggle to dark — chrome should darken, content text should adjust
- Traffic lights should look correct in both themes

**Step 3: Test accessibility**

- Tab through modal: focus should cycle within
- Press Escape: modal closes
- Screen reader: dialog announced with project title

**Step 4: Final commit**

```bash
git add -A
git commit -m "feat: polish project modal responsive layout and theme support"
```

---

## Parallel Task Assignment (for team execution)

These tasks have the following dependencies:

```
Task 1 (data model) ─┬─→ Task 3 (modal component) ──→ Task 4 (wiring) ──→ Task 5 (polish)
Task 2 (animations) ─┘
```

- **Task 1 and Task 2** can run in parallel (no dependencies)
- **Task 3** depends on both Task 1 and Task 2
- **Task 4** depends on Task 3
- **Task 5** depends on Task 4

For team execution with the `frontend-design` skill:

- Agent A: Task 1 (data) + Task 2 (animations) — these are quick, one agent can do both sequentially
- Agent B: Task 3 (modal component) — this is the core design work, should use `frontend-design` skill
- Agent C: Task 4 (wiring) — integration work
- Agent D: Task 5 (polish + responsive) — QA and refinement
