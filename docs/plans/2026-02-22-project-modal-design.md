# Project Detail Modal — Mac Browser Window

**Date:** 2026-02-22
**Status:** Approved

## Summary

Overlay modal triggered by clicking a project in the bento grid. Styled as a modern macOS Sonoma browser window with traffic light buttons, displaying rich project details (hero screenshot, description, tech stack, features, links).

## Decisions

- **Approach:** Simple React state modal with Framer Motion AnimatePresence (no router, no portal, no native dialog)
- **Window style:** Modern macOS Sonoma — clean title bar, centered traffic lights, rounded corners, light/dark theme support
- **Animation:** Scale + fade (0.95→1 scale, opacity 0→1, expo-out easing, ~0.3s)
- **Dismiss:** Backdrop click, red traffic light button, or Escape key
- **SEO impact:** None — SPA already client-rendered, modal content lives in static portfolio.ts data

## Data Model

Extend `src/data/portfolio.ts` project objects:

```ts
description: string        // 2-3 sentence overview
features: string[]         // 3-5 key highlights
screenshots?: string[]     // Optional additional images
liveUrl?: string           // Link to live site
repoUrl?: string           // Link to GitHub repo
```

## Component Structure

```
App.tsx or ProjectsCell.tsx
  └─ state: selectedProject | null

ProjectModal.tsx (new file)
  ├─ Backdrop (motion.div, onClick → close)
  └─ MacWindow (motion.div)
      ├─ TitleBar (~40px)
      │   ├─ TrafficLights (red=#FF5F57, yellow=#FEBC2E, green=#28C840)
      │   └─ WindowTitle (project name, centered)
      └─ WindowContent (scrollable)
          ├─ Hero image/screenshot or color block
          ├─ Project title + tag badge
          ├─ Description paragraph
          ├─ Tech stack badges
          ├─ Features list
          └─ Action links (Live site, GitHub)
```

## Animation

- Open: backdrop fades in, window scales 0.95→1 + fades in
- Close: reverse
- Uses existing expo-out easing `[0.16, 1, 0.3, 1]`
- Respects `prefers-reduced-motion` via `useReducedMotion` hook

## Accessibility

- `role="dialog"` + `aria-modal="true"` + `aria-labelledby`
- Focus trap (Tab cycles within modal)
- Escape key closes
- Body scroll lock when open
- Return focus to trigger element on close

## Responsive

- Mobile (<768px): 95% width, max-height 85vh, vertically centered
- Desktop: max-width ~700px, centered

## Files to Create/Modify

- `src/data/portfolio.ts` — extend project data
- `src/components/bento/cells/ProjectsCell.tsx` — add click handler, pass selection up or manage state
- `src/components/modal/ProjectModal.tsx` — new modal component
- `src/hooks/useFocusTrap.ts` — new hook (or inline)
- `src/hooks/useScrollLock.ts` — new hook (or inline)
