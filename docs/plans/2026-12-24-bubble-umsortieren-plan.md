# Bubbles sortieren sich je Projekt um — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ab 1024 px öffnet ein Klick auf ein Projekt kein Fenster mehr; die sieben Bubbles links der Projekt-Kachel gleiten in eine eigene Anordnung je Projekt und zeigen dessen Inhalt. Das Vergrößern entfällt bei jeder Breite.

**Architecture:** Eine Szene ist eine Tabelle „Bubble → Spalte, Zeile, Breite, Höhe". Ab 1024 px wird das Raster zur Bühne: Jede Bubble ist ein absolut gesetzter Kasten, dessen Lage aus vier CSS-Variablen berechnet wird, und der Browser bewegt den echten Kasten per CSS-Übergang. Jede Bubble besteht aus Hülle (bewegt sich), Fläche (malt Grund und Linie), Heimat-Schicht (heutiger Inhalt, nie ausgehängt, feste Größe) und Rollen-Schicht (Projekt-Inhalt). Ein Kontext in `BentoGrid` hält das Ziel und sperrt nichts.

**Tech Stack:** React 18, TypeScript, Vite 6, Tailwind CSS 3.4.17, framer-motion 11 (nur Eintritts-Animation). Keine neue Abhängigkeit.

**Spec:** `docs/plans/2026-12-24-bubble-umsortieren-design.md`

## Global Constraints

- Ausgangspunkt ist `main`, Commit `8088b28`. Gearbeitet wird auf dem neuen Branch `Stantheman227/bubble-umsortieren`.
- Kein Push und kein Pull Request ohne ausdrückliches Ja von Piotr.
- `.claude/`, `.vercel/` und `spike/` werden nicht committet. `spike/` wird in Task 8 gelöscht; das Skript für die BPM-Vorschau zieht vorher in Task 1 nach `scripts/` um.
- Unter 1024 px ändert sich sichtbar nur dreierlei: Die Projektliste hat fünf Einträge mit Bild statt sieben, der Vergrößern-Knopf fehlt, und in der Wetter-Kachel steht der Open-Meteo-Hinweis. Jede andere Abweichung in Lage oder Größe ist ein Fehler.
- Die Startseite ab 1024 px bleibt gleich, mit denselben drei Ausnahmen.
- Regeln für Hülle, Fläche und Schichten (`.bento-shell`, `.bento-surface`, `.bento-home`, `.bento-role`) stehen am Ende von `src/index.css` außerhalb jedes `@layer`. Dort gewinnen sie gegen Tailwind-Klassen ohne Präfix. Klassen mit Präfix (`lg:`, `dark:`, `hover:` …) stehen in der Ausgabe weiterhin dahinter: Auf diesen vier Elementen keine Präfix-Klasse für `position`, `left`, `top`, `width`, `height` oder `transition` setzen.
- Sichtbarer Inhalt steht nie unter `transform: scale`. Die einzige Skalierung trifft abtretende Flächen, deren Inhalt schon ausgeblendet ist.
- Die Heimat-Komponenten (`ChatCell`, `StatusCell`, `WeatherCell` …) behalten bei jeder Breite und in jeder Szene ihren Platz im React-Baum. Kein bedingtes Rendern, kein Portal, kein `key`, der von der Szene abhängt.
- Kein `container-type` auf Hülle, Fläche oder Schichten. Der einzige Container ist die Bühne.
- Klassennamen für Farbrollen stehen als ganze Zeichenketten im Quelltext (Tailwind verwirft zusammengesetzte Namen).
- `src/data/portfolio.ts` bleibt frei von Browser- und Vite-Importen; `api/` wird nicht angefasst.
- Kein Test-Framework. Geprüft wird mit `npm run lint`, `npm run build` und Abfragen in der Browser-Konsole gegen den Dev-Server (`npm run dev`, Port 5173; Port 4173 ist auf diesem Rechner belegt).
- Aller Text erreicht in beiden Fassungen mindestens 4,5:1 Kontrast.
- Beim Commit laufen prettier und eslint über husky; deren Umformatierungen gehören in den Commit.

## Review Focus

1. **Zweiter Klick mitten im Flug, auch drei schnelle Klicks A, B, C:** Keine Bubble springt oder bleibt in der Luft stehen; am Ende steht die Anordnung von C mit dem Inhalt von C, B wird nie sichtbar. → Task 5, Step 8 (Lage) und Task 6, Step 8 (Inhalt).
2. **Chat mit Verlauf und getipptem Formular, dann Projekt öffnen und zurück:** Verlauf und Eingaben sind da, der Chat steht an derselben Scroll-Position. → Task 5, Step 9; wiederholt in Task 8, Step 2.
3. **Fenster wird mit offenem Projekt über 1024 px gezogen, in beide Richtungen:** Es geht zur Startseite, ein offenes Fenster schließt sich, der Chat-Verlauf bleibt. → Task 5, Step 10; wiederholt in Task 8, Step 2.
4. **Themenwechsel mitten im Flug:** Die Bubbles fliegen weiter und landen richtig, Überblendungen laufen weich weiter; nichts springt ans Ziel. → Task 5, Step 11.
5. **Ein Vorschaubild lädt langsam oder gar nicht:** Die Vorschau zeigt dunklen Grund mit Titel und Kategorie, nichts verschiebt sich, kein kaputtes Bild-Symbol. → Task 6, Step 7.

## Prüfhilfe für die Browser-Konsole

Alle Tasks benutzen diese Helfer. Jede Hülle trägt `data-bubble`.

```js
const bubble = (id) => document.querySelector(`[data-bubble="${id}"]`)
const box = (el) => {
  const r = el.getBoundingClientRect()
  return [r.x, r.y, r.width, r.height].map(Math.round)
}
const css = (el, prop) => getComputedStyle(el).getPropertyValue(prop).trim()
const project = (i) =>
  bubble('projects').querySelectorAll('button[data-project]')[i]
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
// Lage aller Inhalte, ohne die Hüllen-Ebenen: Vergleichsbasis für „unverändert".
const snap = () =>
  JSON.stringify(
    [
      ...document.querySelectorAll(
        'main :is(img,video,h1,h2,h3,p,span,a,li,input,label,button:not([aria-expanded]))',
      ),
    ]
      .filter(
        (e) =>
          e.getClientRects().length &&
          getComputedStyle(e).visibility !== 'hidden' &&
          !e.closest('.sr-only'),
      )
      .map((e) => [
        e.tagName,
        (e.textContent || e.getAttribute('alt') || '').trim().slice(0, 20),
        ...box(e),
      ]),
  )
```

Feste Bedingungen für Vergleiche: `?wetter=wolken`, `prefers-reduced-motion: reduce` emuliert, Theme über den Schalter in der Nav. Zwei `snap()`-Stände gelten als gleich, wenn sie dieselben Einträge haben und keine Zahl um mehr als 1 abweicht.

Vor jedem `await import(…)` die Seite neu laden: Nach einer Änderung liefert der Browser sonst den alten Stand des Moduls. Mehrzeilige Schnipsel Zeile für Zeile ausführen.

---

### Task 0: Branch und Ausgangszustand

**Files:**

- Create: Ordner außerhalb des Repos, z. B. `/tmp/resort-baseline/`

**Interfaces:**

- Produces: Ordner `main/` mit je Breite und Fassung einem Bild und einer `snap()`-Datei. Er zeigt den Stand vor jeder Änderung und dient Task 8 als Beleg, was sich insgesamt geändert hat. Die Vergleichsbasis für Task 2 entsteht erst am Ende von Task 1.

- [ ] **Step 1: Branch anlegen und Entwurf samt Plan committen**

```bash
git switch main && git switch -c Stantheman227/bubble-umsortieren
git add docs/plans/2026-12-24-bubble-umsortieren-design.md docs/plans/2026-12-24-bubble-umsortieren-plan.md
git commit -m "docs: add bubble re-sort design and implementation plan"
```

- [ ] **Step 2: Ausgangszustand aufnehmen**

Dev-Server starten. Für 375, 768, 1024, 1440 und 1920 px Breite (Höhe 900, bei 375 px 812), jeweils hell und dunkel: ein Bild der ganzen Seite und die Ausgabe von `snap()` als Datei `main/snap-<breite>-<fassung>.json`.

Expected: zehn Bilder und zehn JSON-Dateien. Die Zahlen der Wetter-Kachel dürfen später abweichen.

---

### Task 1: Projektdaten und Bilder

**Files:**

- Modify: `src/data/portfolio.ts` (Typ `Project`, Liste `projects`)
- Create: `public/projects/euromontec.jpg`, `public/projects/astgerecht.jpg`, `public/projects/portfolio-site.jpg`, `public/projects/bpm-trainer.jpg`, `public/projects/bpm-trainer-dark.jpg`
- Create: `scripts/render-bpm-preview.py` (Kopie von `spike/bpm-vorschau/compose.py`, mit einer Kopfzeile, woher die Screens kommen: Design-Canvas „BPMTrainer app design", Seite A)

**Interfaces:**

- Produces: `export type ProjectTone = 'violet' | 'amber' | 'rose' | 'blue' | 'green'`; `Project` mit den neuen Feldern `tone: ProjectTone`, `imageDark?: string`, `outcome?: string`. Jedes der fünf Projekte hat `image`.

- [ ] **Step 1: Bilder erzeugen**

JPEG, 82 % Qualität. PNG in `public/projects/` würde von `.gitignore` verschluckt.

| Datei                  | Quelle                                                                                                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `euromontec.jpg`       | `https://euromontec.de` bei 1440×900, ohne Cookie-Banner                                                                                 |
| `astgerecht.jpg`       | `https://astgerecht.de` bei 1440×900, ohne Cookie-Banner                                                                                 |
| `portfolio-site.jpg`   | vorläufig: diese Seite vom Dev-Server, helle Startseite bei 1440×900. Das endgültige Bild entsteht in Task 8, wenn die Seite fertig ist. |
| `bpm-trainer.jpg`      | `spike/bpm-vorschau/bpm-trainer-hell.png` (1600×1200, drei Screens der Canvas-Seite A)                                                   |
| `bpm-trainer-dark.jpg` | `spike/bpm-vorschau/bpm-trainer-dunkel.png`                                                                                              |

```bash
mkdir -p public/projects
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir="$(mktemp -d)" --hide-scrollbars --window-size=1440,900 --virtual-time-budget=8000 --screenshot=/tmp/shot.png https://euromontec.de
sips -s format jpeg -s formatOptions 82 /tmp/shot.png --out public/projects/euromontec.jpg
```

Expected: Jedes Bild ansehen. Zeigt eines ein Cookie-Banner, die Seite im Browser öffnen, das Banner ablehnen und von dort aufnehmen.

- [ ] **Step 2: `Project` erweitern und die Liste anpassen**

- Einträge `omr-dashboard` und `ki-chatbot` löschen.
- Jedes Projekt bekommt `tone`: `paranote` → `'violet'`, `portfolio-site` → `'amber'`, `bpm-trainer` → `'rose'`, `euromontec` → `'blue'`, Astgerecht → `'green'`.
- `image` setzen: `portfolio-site` → `/projects/portfolio-site.jpg`, `euromontec` → `/projects/euromontec.jpg`, Astgerecht → `/projects/astgerecht.jpg`, `bpm-trainer` → `/projects/bpm-trainer.jpg` mit `imageDark: '/projects/bpm-trainer-dark.jpg'`.
- `rope-robin` wird zu `id: 'astgerecht'`, `title: 'Astgerecht'`, `liveUrl: 'https://astgerecht.de'`.
- `bpm-trainer`: `liveUrl` entfernen, `tag: 'App-Design'`.

Die alten Texte dieser zwei Projekte stimmen nicht mehr: Astgerecht ist keine Industriekletter-Firma mit IRATA-Zertifikat, und BPM Trainer ist ein Entwurf, kein laufendes Produkt. Vorschlag für neue Texte. Piotr bestätigt oder ändert sie, bevor Task 1 committet wird; `tech` bleibt bei beiden, wie es ist:

| Projekt     | `description`                                                                                                                            | `features`                                                                                                                                                          |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Astgerecht  | „Website für Astgerecht — Baumpflege in Hamburg. Fällung, Kronenschnitt und Baumkontrolle per Seilklettertechnik, mit Anfrage per Foto." | „Anfrage mit Foto oder per WhatsApp", „Eigene Wege für Privat und Gewerbe", „Leistungsseiten von Fällung bis Baumkontrolle", „Qualifikationen verständlich erklärt" |
| BPM Trainer | „Entwurf für einen KI-Lauf-Coach: Er liest Läufe und Schlaf aus Apple Health und beantwortet Trainingsfragen mit den eigenen Daten."     | „Coach-Chat mit eigenen Laufdaten", „Läufe mit Puls-Zonen", „Wochenplan vom Coach", „Heller und dunkler Modus"                                                      |

- [ ] **Step 3: Prüfen**

```js
const d = await import('/src/data/portfolio.ts')
d.projects.map((p) => [p.id, p.tone, !!p.image, p.liveUrl ?? p.repoUrl ?? null])
await Promise.all(
  d.projects
    .flatMap((p) => [p.image, p.imageDark])
    .filter(Boolean)
    .map((u) => fetch(u).then((r) => [u, r.status])),
)
```

Expected: fünf Einträge `paranote`, `portfolio-site`, `bpm-trainer`, `euromontec`, `astgerecht`; jeder mit Ton und Bild; nur `bpm-trainer` ohne Adresse; jedes Bild Status 200. Die Projekt-Kachel zeigt fünf Zeilen mit Bild-Vorschau, das Fenster öffnet für jedes.

- [ ] **Step 4: Vergleichsbasis aufnehmen**

Wie Task 0, Step 2, in den Ordner `nach-task-1/`.

- [ ] **Step 5: Abschluss**

Run: `npm run lint && npm run build` — Expected: ohne Fehler.

```bash
git add src/data/portfolio.ts public/projects scripts/render-bpm-preview.py
git commit -m "feat(projects): five real projects with previews, Astgerecht replaces Rope Robin"
```

---

### Task 2: Das Vergrößern entfernen

**Files:**

- Modify: `src/components/bento/BentoCell.tsx` (bleibt: Hülle mit Eintritts-Animation, Deko-Icon, Kinder)
- Modify: `src/components/bento/BentoGrid.tsx` (Provider und State entfernen)
- Delete: `src/components/bento/expandContext.ts`
- Modify: `src/lib/animations.ts` (`expandTiming`, `collapseTiming`, `contentOutTiming`, `contentInTiming`, `WaapiOptions`, `cellHoverSpring`, `CELL_RADIUS` und den dann unbenutzten Typ-Import `Transition` entfernen)
- Modify: `src/components/bento/cells/WeatherCell.tsx`
- Modify: `src/App.tsx` (`tone`-Prop der Kontakt-Kachel entfernen)
- Modify: `src/components/modal/ProjectModal.tsx:43-44` (Kommentar zur aufgeklappten Kachel streichen; `preventDefault` und `stopPropagation` bleiben)

**Interfaces:**

- Produces: `BentoCell` ohne die Props `expandable`, `tone`, `interactive`. `WeatherCell` ohne `expanded`-Zweige.

- [ ] **Step 1: `BentoCell.tsx` auf die Hülle zurückbauen**

Es gehen: `expandedIconClass`, `Rect`, `FULL_GRID`, `LG_QUERY`, `MOBILE_VERTICAL_INSET`, `fullClip`, `clamp`, `toRect`, `allDone`, `clipTo`, `expandedRect`, `createGhost`, aller State und alle Effekte in der Komponente, `ExpandButton`, `whileHover`, die Klasse `cursor-pointer` und alle Importe, die danach unbenutzt sind (`useReducedMotion`, React-Hooks, `useBentoExpand`). `style={{ gridArea: area }}` bleibt, ebenso `iconDepthStyles` und die Klasse `group/cell`. Der Build bricht bei jedem unbenutzten Namen ab (`noUnusedLocals`).

- [ ] **Step 2: `WeatherCell.tsx` bereinigen**

`useBentoExpand`, `expanded`, `lockArea`, `Hours`, `Days`, `pane`, `weekday`, `dayName`, `iconFor`, `KIND_ICON`, den ganzen Import aus `lucide-react` und die Typ-Importe `WeatherDay`, `WeatherHour` entfernen; jede `expanded ? a : b`-Stelle behält `b`. `WEATHER_AREA` bleibt. `playing = !reduced`.

Der Hinweis zieht in die Kopfzeile: `<h2>` und Link stehen in einer Zeile mit `flex justify-between`.

```tsx
<a
  href="https://open-meteo.com/"
  target="_blank"
  rel="noopener noreferrer"
  aria-label="Wetterdaten von Open-Meteo"
  className={cn(label, 'underline underline-offset-2')}
>
  Open-Meteo
</a>
```

- [ ] **Step 3: Prüfen**

```js
document.querySelectorAll('[aria-expanded]').length // 0
document.querySelector('a[href="https://open-meteo.com/"]') !== null // true
```

`snap()` bei allen fünf Breiten, hell und dunkel, gegen `nach-task-1/` vergleichen und als `nach-task-2/` speichern.

Expected: gleich bis auf den neuen Link „Open-Meteo", die schmalere Wetter-Überschrift daneben und die Wetterzahlen. `Esc` bewirkt nichts.

Kontrast des Links bei `?wetter=klar` und `?wetter=schnee` messen (hellste Stelle hinter dem Text). Expected: ≥ 4,5:1. Sonst den oberen Verlauf der Wetter-Kachel rechts verstärken, bis es stimmt.

- [ ] **Step 4: Abschluss**

Run: `npm run lint && npm run build` — Expected: ohne Fehler. `grep -rn "expandContext\|useBentoExpand\|lockArea" src` findet nichts.

```bash
git add -A src
git commit -m "refactor(bento): remove the expand feature, move the Open-Meteo credit into the weather cell"
```

---

### Task 3: Szenen-Daten und ihre Prüfung

**Files:**

- Create: `src/components/bento/scenes.ts`

**Interfaces:**

- Consumes: `Project` aus Task 1.
- Produces:

```ts
export type BubbleId =
  | 'name'
  | 'stats'
  | 'weather'
  | 'about'
  | 'chat'
  | 'social'
  | 'status'
export type Role = 'preview' | 'about' | 'features' | 'stack' | 'link'
/** [Spalte, Zeile, Breite, Höhe] in Feldern, nullbasiert. */
export type Slot = readonly [number, number, number, number]
export type Scene = Partial<Record<BubbleId, Slot>>

export const BUBBLES: readonly BubbleId[]
export const HOME: Record<BubbleId, Slot>
export const PROJECTS_SLOT: Slot // [3, 0, 1, 3]
export const ROLE_OF: Partial<Record<BubbleId, Role>>
export const ROLE_MIN_CELLS: Record<Role, number>
export const PROJECT_SCENES: Record<string, Scene> // Schlüssel: Project.id
/** Platz der Bubble in der Szene; `null` heißt abwesend. `sceneId === null` ist die Startseite. */
export function slotFor(bubble: BubbleId, sceneId: string | null): Slot | null
/** Leere Liste heißt: alle Regeln erfüllt. Jeder Eintrag nennt Projekt und Verstoß. */
export function validateScenes(projects: readonly Project[]): string[]
```

- [ ] **Step 1: Daten anlegen**

```ts
export const HOME = {
  name: [0, 0, 1, 2],
  stats: [1, 0, 1, 1],
  weather: [2, 0, 1, 1],
  about: [1, 1, 2, 1],
  chat: [0, 2, 1, 1],
  social: [1, 2, 1, 1],
  status: [2, 2, 1, 1],
} as const
export const ROLE_OF = {
  name: 'preview',
  about: 'about',
  chat: 'features',
  weather: 'stack',
  status: 'link',
} as const
export const ROLE_MIN_CELLS = {
  preview: 2,
  about: 2,
  features: 2,
  stack: 1,
  link: 1,
} as const
export const PROJECT_SCENES = {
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
} as const
```

- [ ] **Step 2: `validateScenes` schreiben**

Geprüft wird je Projekt: Es gibt eine Szene, und jede Szene gehört zu einem Projekt. Die Plätze füllen das 3×3-Feld lückenlos, ohne Überlappung, innerhalb der Grenzen. Jede Rolle erreicht `ROLE_MIN_CELLS`. `about` und `features` sind dabei. `preview` nur mit `project.image`. `link` genau dann, wenn `liveUrl` oder `repoUrl` gesetzt ist. Keine zwei Szenen sind gleich.

- [ ] **Step 3: Prüfen**

```js
const s = await import('/src/components/bento/scenes.ts'),
  d = await import('/src/data/portfolio.ts')
s.validateScenes(d.projects) // []
s.validateScenes(
  d.projects.map((p) => (p.id === 'paranote' ? { ...p, image: undefined } : p)),
) // 1 Eintrag, nennt paranote und die Vorschau
s.validateScenes(
  d.projects.map((p) =>
    p.id === 'bpm-trainer' ? { ...p, liveUrl: 'https://x.test' } : p,
  ),
) // 1 Eintrag, nennt bpm-trainer und den Link
s.validateScenes(d.projects.slice(1)) // 1 Eintrag: Szene paranote ohne Projekt
s.slotFor('stats', 'paranote') // null
s.slotFor('name', null) // [0, 0, 1, 2]
```

- [ ] **Step 4: Abschluss**

Run: `npm run lint && npm run build` — Expected: ohne Fehler.

```bash
git add src/components/bento/scenes.ts
git commit -m "feat(bento): scene tables for home and five projects with a validity check"
```

---

### Task 4: Bühne, Hülle, Fläche, Heimat-Schicht

Reiner Umbau der Struktur. Danach sieht jede Breite aus wie zuvor.

**Files:**

- Modify: `src/components/bento/BentoGrid.tsx`
- Modify: `src/components/bento/BentoCell.tsx`
- Modify: `src/App.tsx` (Props je Kachel)
- Modify: `src/index.css` (Bühne ab 1024 px, Klassen `.bento-shell`, `.bento-surface`, `.bento-home`, neue Rollen `tile-name`, `tile-weather`)

**Interfaces:**

- Consumes: `BubbleId`, `HOME`, `PROJECTS_SLOT`, `validateScenes` aus Task 3.
- Produces: DOM je Kachel `Hülle [data-bubble].bento-shell` → `Fläche .bento-surface` → `Heimat-Schicht .bento-home` → Deko-Icon und Kinder. Die Hülle setzt die CSS-Variablen `--c`, `--r`, `--w`, `--h` (ihr Platz) und `--hw`, `--hh` (Breite und Höhe ihres Heimat-Platzes). Neue Props von `BentoCell`:

```ts
interface BentoCellProps {
  area: BubbleId | 'projects'
  ariaLabel?: string
  /** Farbrolle der Kachel, z. B. 'tile-stats'. Steht auf Fläche und Heimat-Schicht. */
  tile: string
  /** Polster-Ausnahmen und Flex-Klassen des Inhalts. Stehen auf der Heimat-Schicht. */
  className?: string
  /** Größenvorgaben der Kachel im Raster unter 1024 px. Stehen auf der Hülle. */
  shellClassName?: string
  children?: ReactNode
  as?: 'div' | 'section' | 'article'
  icon?: LucideIcon
  iconDepth?: IconDepth
  iconClassName?: string
}
```

- [ ] **Step 1: `BentoGrid` in Rahmen und Bühne teilen**

Außen ein `div` mit den heutigen Abstands-Klassen (`min-h-0 px-4 py-6 … lg:h-screen …`). Innen das `motion.div` mit `gridStagger` und `className="bento-grid lg:h-full"`. Im Entwicklungsmodus einmal `validateScenes(projects)` aufrufen und jeden Eintrag mit `console.error` melden.

- [ ] **Step 2: `BentoCell` aufbauen**

- Hülle: das `motion`-Element mit `cellEntrance`, `data-bubble={area}`, Klassen `bento-shell group/cell min-w-0` plus `shellClassName`, `style` mit `gridArea: area` und den sechs Variablen.
- Fläche: `bento-surface relative isolate h-full overflow-hidden rounded-2xl bg-tile shadow-[inset_0_0_0_1px_var(--tile-line)]` plus `tile`.
- Heimat-Schicht: `bento-home relative isolate h-full p-5 lg:p-4 xl:p-6` plus `tile` und `className`. Darin das Deko-Icon, dann `children`.
- Die Hülle trägt keine Tailwind-Klasse für `transition`.

- [ ] **Step 3: `App.tsx` umstellen**

| Kachel     | `tile`          | `className`                     | `shellClassName`                            |
| ---------- | --------------- | ------------------------------- | ------------------------------------------- |
| `name`     | `tile-name`     | `group/photo p-0`               | `min-h-[280px] md:min-h-[200px] lg:min-h-0` |
| `stats`    | `tile-stats`    | `flex flex-col justify-between` | —                                           |
| `weather`  | `tile-weather`  | `flex flex-col`                 | —                                           |
| `chat`     | `tile-chat`     | —                               | —                                           |
| `about`    | `tile-about`    | `flex flex-col justify-end`     | —                                           |
| `projects` | `tile-projects` | `flex flex-col`                 | —                                           |
| `social`   | `tile-social`   | `flex flex-col justify-between` | —                                           |
| `status`   | `tile-contact`  | `flex flex-col justify-between` | —                                           |

- [ ] **Step 4: CSS**

Neue Rollen neben den vorhandenen `tile-*`: `.tile-name { --tile-bg: #09090b }`, `.tile-weather { --tile-bg: #161b22 }`, in beiden Fassungen gleich.

Die folgenden Regeln stehen am Ende von `src/index.css`, außerhalb jedes `@layer`, in einem `@media (min-width: 1024px)`. Nur so stehen sie in der Ausgabe hinter den Tailwind-Klassen und gewinnen gegen `relative` und `h-full` auf demselben Element; in `@layer components` würden sie verlieren. Im vorhandenen Desktop-Block entfallen `grid-template-columns`, `-rows` und `-areas`; `--gap` übernimmt die drei Abstandsstufen.

```css
.bento-grid {
  display: block;
  position: relative;
  container-type: size;
  --gap: 12px;
}
.bento-shell {
  position: absolute;
  left: calc(var(--c) * ((100% - 3 * var(--gap)) / 4 + var(--gap)));
  top: calc(var(--r) * ((100% - 2 * var(--gap)) / 3 + var(--gap)));
  width: calc(
    var(--w) * ((100% - 3 * var(--gap)) / 4) + (var(--w) - 1) * var(--gap)
  );
  height: calc(
    var(--h) * ((100% - 2 * var(--gap)) / 3) + (var(--h) - 1) * var(--gap)
  );
}
.bento-home {
  position: absolute;
  left: 0;
  top: 0;
  width: calc(
    var(--hw) * ((100cqw - 3 * var(--gap)) / 4) + (var(--hw) - 1) * var(--gap)
  );
  height: calc(
    var(--hh) * ((100cqh - 2 * var(--gap)) / 3) + (var(--hh) - 1) * var(--gap)
  );
}
```

`--gap` wird `16px` ab 1280 px und `20px` ab 1536 px. Auch diese zwei Überschreibungen stehen am Dateiende außerhalb jedes `@layer`, hinter der 1024-Regel; die alten `gap`-Zeilen in den Desktop-Blöcken entfallen.

- [ ] **Step 5: Prüfen, Lage**

`snap()` bei allen fünf Breiten, hell und dunkel, gegen `nach-task-2/` vergleichen und als `nach-task-4/` speichern.

Expected: gleich. Zusätzlich bei 375 px: `box(bubble('name'))[3]` ist 280. Mit der Maus über „Stationen": Der berechnete `transform` des Deko-Icons ändert sich. Dieselbe Prüfung einmal in Safari bei 1440 px: Die Kacheln stehen wie in Chrome.

- [ ] **Step 6: Prüfen, kein Neu-Einhängen**

Bei 1440 px in das Chat-Feld und in „Name" des Formulars tippen, das Fenster auf 800 px und zurück auf 1440 px ziehen.

Expected: Beide Eingaben stehen noch da.

- [ ] **Step 7: Abschluss**

Run: `npm run lint && npm run build` — Expected: ohne Fehler.

```bash
git add src/components/bento src/App.tsx src/index.css
git commit -m "refactor(bento): stage with coordinate-placed shells, surface and pinned home layer"
```

---

### Task 5: Szenen-Zustand und Flug

Danach sortieren sich die Bubbles um. Rollen-Inhalte folgen in Task 6; bis dahin sind Projekt-Bubbles leere dunkle Flächen.

**Files:**

- Create: `src/components/bento/sceneContext.ts`
- Create: `src/hooks/useMediaQuery.ts`
- Modify: `src/lib/animations.ts`
- Modify: `src/components/bento/BentoGrid.tsx`, `src/components/bento/BentoCell.tsx`
- Modify: `src/components/bento/cells/ProjectsCell.tsx`, `src/components/bento/cells/WeatherCell.tsx`
- Modify: `src/App.tsx`, `src/index.css`

**Interfaces:**

- Consumes: `slotFor`, `HOME`, `BUBBLES`, `BubbleId` aus Task 3; DOM und Variablen aus Task 4.
- Produces:

```ts
// src/lib/animations.ts
export const RESORT = {
  flightMs: 650,
  staggerMs: 55,
  swapMs: 240,
  fadeOutMs: 150,
  fadeInMs: 250,
  easing: 'cubic-bezier(0.3, 1.25, 0.45, 1)',
} as const
/** Ende der Eintritts-Animation: 0,2 s Vorlauf + 7 × 0,08 s Versatz + 0,6 s. */
export const ENTRANCE_MS = 1400

// src/hooks/useMediaQuery.ts
export const DESKTOP_QUERY = '(min-width: 1024px)'
export function useMediaQuery(query: string): boolean

// src/components/bento/sceneContext.ts
export interface SceneState {
  /** Projekt, auf das die Anordnung zusteuert; `null` ist die Startseite. */
  target: string | null
  /** Projekt, dessen Inhalt gerade gezeigt wird; läuft `target` um `RESORT.swapMs` nach. */
  shown: string | null
  /** `false` vom Klick bis `shown` nachgezogen ist. */
  contentOn: boolean
  flying: boolean
  desktop: boolean
  delays: Partial<Record<BubbleId, number>>
  /** Dasselbe Projekt wie `target` führt zur Startseite. `from` ist die angeklickte Zeile. */
  open: (projectId: string, from?: Element | null) => void
  home: () => void
}
export const SceneContext: React.Context<SceneState>
export function useScene(): SceneState
```

- [ ] **Step 1: Provider in `BentoGrid`**

- `open` und `home` setzen `target` sofort, `contentOn` auf `false` und `flying` auf `true`. Ein Timer zieht nach `RESORT.swapMs` `shown` auf das dann aktuelle `target` und setzt `contentOn` auf `true`. Ein neuer Klick ersetzt den Timer, sodass Zwischenstände übersprungen werden. `flying` endet nach `flightMs + 7 × staggerMs + 100`.
- Versatz: Die Bubbles werden nach dem Abstand ihrer aktuellen Mitte zur Mitte von `from` gereiht, die nächste zuerst; `delays[id] = Rang × staggerMs`. Läuft schon ein Flug oder ist Bewegung reduziert, sind alle Werte 0.
- Bis `ENTRANCE_MS` nach dem Einhängen vergangen ist, tut `open` nichts. Bei reduzierter Bewegung gilt die Sperre nicht.
- `Esc` ruft `home`, solange `target` gesetzt ist.
- Ändert sich `desktop`, in welche Richtung auch immer, werden `target` und `shown` ohne Flug auf `null` gesetzt.
- Die Bühne bekommt per `style` `--resort-flight: 650ms` und `--resort-ease` aus `RESORT`.

- [ ] **Step 2: `BentoCell` liest die Szene**

Die Projekt-Kachel (`area === 'projects'`) ist von allem hier ausgenommen: Ihr Platz ist immer `PROJECTS_SLOT`, Fläche und Heimat-Schicht bleiben unverändert sichtbar und bedienbar. Sie trägt nur zusätzlich `z-20`, damit ein Überschwingen unter ihr verschwindet.

Für die sieben Bubbles: Hat die Bubble in der Zielszene einen Platz, ist das ihr Platz. Hat sie keinen, ist sie abwesend und **bleibt, wo sie zuletzt stand** (ein Ref merkt sich den letzten Platz; am Anfang `HOME[area]`): Sie fliegt nicht, ihre Fläche bekommt `is-away`. Kommt eine abwesende Bubble zurück, wird sie **ohne Übergang** an ihren neuen Platz gesetzt und blendet dort ein: Für diesen einen Wechsel trägt die Hülle die Klasse `is-placing` (`transition: none`), die ein Layout-Effekt nach dem nächsten Bild wieder entfernt.

`inert`: Hülle und Heimat-Schicht bekommen je einen Ref, und ein Effekt setzt `ref.current.inert = …`. Als JSX-Attribut wirkt `inert` in React 18 nicht. Die Hülle ist `inert`, solange die Bubble abwesend ist.

Die Hülle bekommt `transitionDelay` aus `delays`. Bewegt sich ihr Platz und ist `flying` gesetzt, trägt sie `z-10`.

Farbe der Fläche: Sie folgt `shown`, nicht `target`. Liefert `slotFor(area, shown)` einen Platz, trägt die Fläche vorerst `role-text` (Task 6 verfeinert), sonst `tile`. Abwesende Bubbles behalten also `tile`. Die Klasse wird getauscht, nie zusätzlich gesetzt. Die Heimat-Schicht behält `tile`.

Heimat-Schicht: sichtbar, wenn `shown === null && contentOn`. Bei `shown !== null` zusätzlich `visibility: hidden` und `inert`.

- [ ] **Step 3: CSS für Bewegung**

Wie in Task 4 am Ende der Datei, außerhalb jedes `@layer`. Ab 1024 px und nur unter `prefers-reduced-motion: no-preference`:

```css
.bento-shell {
  transition:
    left var(--resort-flight) var(--resort-ease),
    top var(--resort-flight) var(--resort-ease),
    width var(--resort-flight) var(--resort-ease),
    height var(--resort-flight) var(--resort-ease);
}
```

Immer: `.bento-surface` blendet `background-color` in 400 ms und `box-shadow` in 300 ms.

Abtreten und Zurückkehren, so getaktet, dass nie sichtbarer Inhalt skaliert wird:

- Abtreten (`.is-away` kommt dazu): `opacity` → 0 und `transform` → `scale(0.9)` in 300 ms, beides erst nach 150 ms Verzögerung, wenn der Inhalt ausgeblendet ist. Danach `visibility: hidden`.
- Zurückkehren (`.is-away` geht weg): `transform` springt ohne Übergang auf `none`, solange die Fläche noch unsichtbar ist; `opacity` → 1 in 300 ms nach 400 ms Verzögerung. Es wird also nur eingeblendet, nicht vergrößert. `.bento-home` blendet `opacity` in 150 ms. Platzhalter-Rolle: `.role-text { --tile-bg: #09090b; --tile-line: transparent; }`, unter `.dark` `--tile-bg: #141416; --tile-line: rgb(255 255 255 / 0.1)`.

Die Regel für den Themenwechsel in `src/index.css:21-30` nimmt alle vier Teile aus: `.theme-switching *:not(.bento-shell, .bento-surface, .bento-home, .bento-role)`. Sonst ersetzt sie 250 ms lang deren Übergänge, und Überblendungen springen ans Ende. Die Fläche blendet ihren Grund beim Themenwechsel trotzdem, über ihren eigenen Übergang. Der Block für reduzierte Bewegung (`:33-38`) bleibt, wie er ist.

- [ ] **Step 4: `ProjectsCell` verdrahten**

Jede Zeile bekommt `data-project={project.id}`. Klick: bei `desktop` `open(project.id, event.currentTarget)`, sonst `onProjectClick(project)`. Die Zeile des `target` trägt `bg-black/15` (Abdunkeln hebt den Kontrast der weißen Schrift, Aufhellen würde ihn senken); `aria-pressed` folgt in Task 7.

Zurück-Knopf: `absolute right-2 top-2 h-8 w-8` in der Projekt-Kachel, Icon `ArrowLeft` aus `lucide-react`, `aria-label="Zurück zur Übersicht"`. Er setzt zuerst den Fokus auf die Zeile des offenen Projekts und ruft dann `home`; sonst fiele der Fokus ins Leere, sobald der Knopf verschwindet. Ohne `target` ist er `invisible`. Er steht außerhalb des Flusses und verschiebt keine Zeile.

- [ ] **Step 5: `App.tsx` und `WeatherCell.tsx`**

`App`: Wird `useMediaQuery(DESKTOP_QUERY)` wahr, `setSelectedProject(null)`. `WeatherCell`: `playing = !reduced && target === null`.

- [ ] **Step 6: Prüfen, Anordnung**

Bei 1440×900, nach 2 s Wartezeit:

```js
const s = await import('/src/components/bento/scenes.ts')
const g = bubble('name').parentElement.getBoundingClientRect(),
  gap = 16
const want = ([c, r, w, h]) => {
  const cw = (g.width - 3 * gap) / 4,
    ch = (g.height - 2 * gap) / 3
  return [
    g.x + c * (cw + gap),
    g.y + r * (ch + gap),
    w * cw + (w - 1) * gap,
    h * ch + (h - 1) * gap,
  ].map(Math.round)
}
project(0).click()
await wait(1300)
const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 1)
Object.entries(s.PROJECT_SCENES.paranote).map(([id, slot]) => [
  id,
  near(box(bubble(id)), want(slot)),
])
```

Expected: jedes `true`. `css(bubble('stats').firstElementChild, 'opacity')` ist `0`. Für alle fünf Projekte wiederholen, dann `project(0).click()` zweimal: Die Startseite stimmt wieder mit `nach-task-4/` überein. Einmal in Safari wiederholen.

Skalierung: Während des Öffnens und während der Rückkehr in jedem Bild `css(bubble('stats').firstElementChild, 'transform')` und die Deckkraft ihrer Heimat-Schicht aufzeichnen. Expected: Immer wenn das Produkt aus Flächen- und Schicht-Deckkraft über 0 liegt, ist `transform` gleich `none`.

Abwesende Bubbles: Von Paranote zu BPM Trainer und von BPM Trainer zu Portfolio Site in jedem Bild `box` und Flächen-Deckkraft von `weather` und `status` aufzeichnen. Expected: Solange die Deckkraft über 0 liegt, ändert sich `box` nicht.

- [ ] **Step 7: Prüfen, Bedienung**

`Esc` führt zur Startseite. Der Zurück-Knopf ebenso. Ein Klick in den ersten 1,4 s nach dem Laden ändert nichts. Mit emuliertem `prefers-reduced-motion: reduce` hat `bubble('name').getAnimations()` direkt nach dem Klick die Länge 0, und die Anordnung stimmt sofort.

- [ ] **Step 8: Prüfen, Klicks im Flug**

```js
const trail = []
let on = true
const rec = () => {
  trail.push(box(bubble('name')))
  if (on) requestAnimationFrame(rec)
}
rec()
project(0).click()
await wait(300)
project(2).click()
await wait(120)
project(4).click()
await wait(1300)
on = false
Math.max(
  ...trail
    .slice(1)
    .map((b, i) => Math.max(...b.map((v, k) => Math.abs(v - trail[i][k])))),
)
```

Expected: Der größte Schritt zwischen zwei Bildern liegt unter 120 px; ein Sprung ans Ziel wären mehrere hundert. Am Ende stimmt die Anordnung mit `PROJECT_SCENES.astgerecht` überein, `bubble('about').getAnimations().length` ist 0.

- [ ] **Step 9: Prüfen, Zustand**

Im Chat eine Frage senden und die Antwort abwarten, bis der Verlauf scrollt; `scrollTop` des Verlaufs merken. In „Name" des Formulars tippen. Projekt öffnen, 2 s warten, zurück.

Expected: Verlauf und Eingabe sind da, `scrollTop` ist unverändert. Solange ein Projekt offen ist, ist das Video pausiert; danach läuft es weiter.

- [ ] **Step 10: Prüfen, Breitenwechsel**

Projekt öffnen, Fenster auf 800 px ziehen: Startseite, kein Fenster. Dort ein Projekt anklicken: Das Fenster öffnet. Auf 1440 px ziehen: Das Fenster ist zu, Startseite. Der Chat-Verlauf aus Step 9 ist noch da.

- [ ] **Step 11: Prüfen, Themenwechsel im Flug**

```js
project(1).click()
await wait(200)
document.querySelector('nav button').click()
await wait(60)
const mid = box(bubble('name')),
  fade = Number(css(bubble('stats').firstElementChild, 'opacity'))
await wait(1300)
```

Expected: `mid` ist nicht das Ziel, und `fade` liegt zwischen 0 und 1 (die Überblendung läuft weiter, statt zu springen); am Ende stimmt die Anordnung mit `PROJECT_SCENES['portfolio-site']` überein, die Seite ist in der anderen Fassung.

- [ ] **Step 12: Abschluss**

Run: `npm run lint && npm run build` — Expected: ohne Fehler.

```bash
git add -A src
git commit -m "feat(bento): bubbles re-sort into a per-project arrangement on desktop"
```

---

### Task 6: Rollen-Inhalte und Farbe

**Files:**

- Create: `src/components/bento/roles/RoleLayer.tsx`
- Create: `src/components/bento/roles/roleContent.tsx`
- Modify: `src/components/bento/BentoCell.tsx`, `src/components/bento/BentoGrid.tsx`
- Modify: `src/index.css`

**Interfaces:**

- Consumes: `ROLE_OF`, `slotFor`, `Role`, `Slot`; `useScene`; `Project`, `ProjectTone`; `useTheme`.
- Produces:

```ts
// RoleLayer.tsx — liegt in der Fläche über der Heimat-Schicht, Klasse `.bento-role`
export default function RoleLayer(props: {
  role: Role
  project: Project
  slot: Slot
  hasStack: boolean
  visible: boolean
}): JSX.Element
// roleContent.tsx — `cols` und `rows` sind Breite und Höhe des Platzes in Feldern
export function RoleContent(props: {
  role: Role
  project: Project
  cols: number
  rows: number
  hasStack: boolean
}): JSX.Element
export const ROLE_SURFACE: Record<
  Role,
  'role-image' | 'role-text' | 'role-solid'
>
export const TONE_CLASS: Record<ProjectTone, string> // 'tone-violet' …
```

- [ ] **Step 1: Farbrollen in `src/index.css`**

Die Platzhalter-Regel `.role-text` aus Task 5 wird durch die Regeln hier ersetzt. Jede Ton-Klasse setzt `--tone-solid` (Grund plakativer Bubbles), `--tone-accent` (Akzent auf dunklem Grund) und unter `.dark` zusätzlich `--tone-line`. Startwerte, in Step 6 zu messen:

| Klasse        | `--tone-solid` hell | `--tone-accent` hell | `--tone-solid` Nacht | `--tone-line` Nacht     | `--tone-accent` Nacht |
| ------------- | ------------------- | -------------------- | -------------------- | ----------------------- | --------------------- |
| `tone-violet` | `#8338ec`           | `#b79cff`            | `#1a1030`            | `rgb(131 56 236 / 0.5)` | `#b79cff`             |
| `tone-amber`  | `#b45309`           | `#fdba74`            | `#2a1606`            | `rgb(180 83 9 / 0.55)`  | `#fdba74`             |
| `tone-rose`   | `#e11450`           | `#ff6b8f`            | `#2a0a14`            | `rgb(225 20 80 / 0.5)`  | `#ff6b8f`             |
| `tone-blue`   | `#3b5bff`           | `#8c9dff`            | `#0d1230`            | `rgb(59 91 255 / 0.5)`  | `#8c9dff`             |
| `tone-green`  | `#1f7a3d`           | `#6fd08c`            | `#0c2415`            | `rgb(31 122 61 / 0.55)` | `#6fd08c`             |

Flächen-Rollen, auf derselben Fläche wie die Ton-Klasse:

```css
.role-solid {
  --tile-bg: var(--tone-solid);
  --tile-line: var(--tone-line, transparent);
  --tile-accent: #ffffff;
}
.role-text {
  --tile-bg: #09090b;
  --tile-line: transparent;
  --tile-accent: var(--tone-accent);
}
.role-image {
  --tile-bg: #09090b;
  --tile-line: transparent;
  --tile-accent: #ffffff;
}
.dark .role-text,
.dark .role-image {
  --tile-bg: #141416;
  --tile-line: rgb(255 255 255 / 0.1);
}
```

- [ ] **Step 2: `RoleLayer`**

Absolut oben links in der Fläche, Größe aus `--rw` und `--rh` nach derselben Formel wie `.bento-home`. Die Größe gehört zum Platz des gezeigten Projekts, nicht zum Ziel: Sie ändert sich erst, wenn `shown` wechselt. Deckkraft 1 bei `visible`, Ausblenden `RESORT.fadeOutMs`, Einblenden `RESORT.fadeInMs`.

`BentoCell` rendert die Schicht für jede Bubble mit Rolle **dauerhaft**, auch auf der Startseite (dann leer und mit Deckkraft 0). Würde sie erst mit `shown` eingehängt, hätte der Übergang keinen Startwert, und der Inhalt erschiene schlagartig. `visible` ist `contentOn && slotFor(area, shown) !== null`. Liefert `slotFor(area, shown)` einen Platz, trägt die Fläche `ROLE_SURFACE[role]` und `TONE_CLASS[project.tone]`.

- [ ] **Step 3: `RoleContent`**

| Rolle      | Inhalt                                                                                                                                                                                                           | Fläche       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `preview`  | Bild, `object-cover`, oben ausgerichtet; bei dunklem Theme `imageDark`, falls vorhanden. Darüber unten ein Verlauf mit `tag` und `title`.                                                                        | `role-image` |
| `about`    | Zeile „Worum es geht", `title`, `description`, `outcome` falls gesetzt. Ohne Tech-Stack-Bubble (`hasStack === false`) zusätzlich `tech` als Zeile. Bei `rows === 1` stehen Titel und Beschreibung nebeneinander. | `role-text`  |
| `features` | Zeile „Was es kann", die Liste. Bei `rows === 1 && cols >= 2` zweispaltig.                                                                                                                                       | `role-text`  |
| `stack`    | Zeile „Tech-Stack", `tech` an „ · " getrennt als Pillen.                                                                                                                                                         | `role-solid` |
| `link`     | Zeile „Ansehen"; `liveUrl` als großer Link ohne `https://`, `repoUrl` als zweiter Link „Code ansehen". Fehlt `liveUrl`, ist `repoUrl` der große Link. Beide `target="_blank" rel="noopener noreferrer"`.         | `role-solid` |

Schrift: Überschriften in `font-display`, Zeilenlabels wie in den Kacheln (`font-mono text-[10px] uppercase tracking-widest`). Größen sind an die Höhe der Bühne gebunden, mit `cqh` in einer `clamp()`, damit der Text in niedrigen Fenstern mitschrumpft. Die Werte wählt der Bauende; Step 5 entscheidet, ob sie passen.

- [ ] **Step 4: Bilder vorab laden**

Im Provider, sobald die Eintritts-Sperre endet und `desktop` gilt: für jedes Projekt `image` und `imageDark` in ein `Image`-Objekt laden und `decode()` aufrufen; Fehler werden geschluckt.

- [ ] **Step 5: Prüfen, nichts abgeschnitten**

Für jedes der fünf Projekte bei 1024×768, 1366×650 und 1440×900, hell und dunkel:

```js
;[...document.querySelectorAll('.bento-role')]
  .filter((e) => css(e, 'opacity') === '1')
  .map((e) => [
    e.parentElement.parentElement.dataset.bubble,
    e.scrollHeight <= e.clientHeight + 1,
    e.scrollWidth <= e.clientWidth + 1,
  ])
```

Expected: überall `true`. Jede Szene ansehen: Keine der Bubbles „Vorschau", „Worum es geht" und „Was es kann" besteht nur aus Fläche mit zwei Zeilen. Link und Tech-Stack sind bewusst knapp.

Einblenden: 60 ms nachdem `shown` gewechselt hat, liegt die Deckkraft einer `.bento-role` zwischen 0 und 1.

- [ ] **Step 6: Prüfen, Kontrast**

Für jede Ton-Klasse in beiden Fassungen nach der WCAG-Formel: Weiß auf `--tone-solid`, `--tone-accent` auf dem Grund von `role-text`, Weiß bei den benutzten Deckkraft-Stufen auf beiden Gründen, und die Schrift der aktiven Projektzeile auf ihrem abgedunkelten Grund.

Expected: jeder Wert ≥ 4,5:1. Liegt einer darunter, den Ton anpassen und neu messen.

- [ ] **Step 7: Prüfen, fehlendes Bild**

In den Entwicklerwerkzeugen die Anfrage auf `/projects/euromontec.jpg` blockieren, Seite neu laden, Euromontec öffnen.

Expected: Die Vorschau zeigt dunklen Grund mit „Freelance" und „Euromontec", kein Bild-Symbol, die Anordnung stimmt.

- [ ] **Step 8: Prüfen, schnelle Klickfolge**

```js
const seen = new Set()
let on = true
const rec = () => {
  document.querySelectorAll('.bento-role').forEach((e) => {
    if (Number(css(e, 'opacity')) > 0)
      seen.add(e.textContent.includes('BPM Trainer'))
  })
  if (on) requestAnimationFrame(rec)
}
rec()
project(0).click()
await wait(300)
project(2).click()
await wait(120)
project(4).click()
await wait(1500)
on = false
```

Expected: `seen.has(true)` ist `false`: Der Inhalt von BPM Trainer war nie sichtbar. Am Ende zeigen die Rollen-Schichten Astgerecht.

- [ ] **Step 9: Abschluss**

Run: `npm run lint && npm run build` — Expected: ohne Fehler. In `dist/assets/*.css` stehen alle fünf `tone-*`-Klassen.

```bash
git add -A src
git commit -m "feat(bento): project role bubbles with per-project colour roles"
```

---

### Task 7: Tastatur und Screenreader

**Files:**

- Create: `src/components/bento/ProjectSummary.tsx`
- Modify: `src/components/bento/BentoGrid.tsx`, `src/components/bento/BentoCell.tsx`, `src/components/bento/cells/ProjectsCell.tsx`

**Interfaces:**

- Consumes: `useScene`, `ROLE_OF`, `projects`.
- Produces: `export default function ProjectSummary(): JSX.Element | null` — unsichtbarer Bereich mit dem Inhalt des gezeigten Projekts.

- [ ] **Step 1: `ProjectSummary`**

Rendert bei `shown !== null` ein `<section className="sr-only" aria-label="Projekt">` mit `<h2>` (Titel), Beschreibung, Features als Liste und Technik. `ProjectsCell` setzt es als letztes Kind ein, also im Dokument direkt hinter die Projektliste.

- [ ] **Step 2: Bubbles in einer Projekt-Szene**

Bei `shown !== null` bekommt jede Hülle außer der Link-Bubble und der Projekt-Kachel `aria-hidden="true"`. Die Link-Bubble trägt `aria-label="Links zum Projekt"`. Auf der Startseite gelten die heutigen `aria-label`.

- [ ] **Step 3: Ansage und Hauptüberschrift**

`BentoGrid` rendert vor der Bühne ein `<p role="status" className="sr-only">`. Sein Text wird gesetzt, sobald `flying` endet, also wenn die Anordnung zur Ruhe gekommen ist: „Projekt <Titel> geöffnet" oder „Zurück zur Übersicht". Solange `shown !== null`, steht davor zusätzlich `<h1 className="sr-only">Piotr Gosiewski</h1>`, weil die sichtbare `h1` in der verborgenen Foto-Kachel liegt.

- [ ] **Step 4: Projektliste**

Bei `desktop` trägt jede Zeile `aria-pressed`, wahr für das `target`. Unter 1024 px fehlt das Attribut.

- [ ] **Step 5: Prüfen**

```js
project(0).focus()
project(0).click()
await wait(1500)
document.activeElement === project(0) // true
;[...document.querySelectorAll('[data-bubble]')]
  .filter((e) => !e.matches('[aria-hidden="true"]'))
  .map((e) => e.dataset.bubble) // ['projects', 'status']
document.querySelectorAll('h1').length // 2, davon eine in der verborgenen Heimat-Schicht der Foto-Bubble
document.querySelector('[role="status"]').textContent // 'Projekt Paranote geöffnet'
```

Mit `Tab` ab der Projektliste: Nach der letzten Projektzeile und dem Zurück-Knopf folgt der Link in der Link-Bubble. Kein Feld des Formulars oder des Chats ist erreichbar. `Esc` führt zurück, der Fokus bleibt auf der Projektzeile. Zurück-Knopf fokussieren und `Enter` drücken: `document.activeElement` ist danach die Zeile des Projekts, das offen war.

- [ ] **Step 6: Abschluss**

Run: `npm run lint && npm run build` — Expected: ohne Fehler.

```bash
git add -A src
git commit -m "feat(bento): keyboard and screen-reader support for project scenes"
```

---

### Task 8: Gesamtprüfung, Messung, Dokumentation

**Files:**

- Create: `docs/features/bubble-umsortieren.md`
- Delete: `docs/features/bubble-expand.md`, `docs/HANDOFF-bubble-expand.md`, `docs/images/bubble-*.png`, `docs/images/bubbles-collapsed.png`
- Modify: `ARCHITECTURE.md`, `docs/HANDOFF.md`, `CHANGELOG.md`
- Modify: `public/projects/portfolio-site.jpg` (endgültiges Bild)
- Delete: `spike/` (nicht versioniert)

**Interfaces:**

- Consumes: Ausgangszustand aus Task 0; alle vorigen Tasks.

- [ ] **Step 1: Gegen den Ausgangszustand**

`snap()` und Bilder bei allen fünf Breiten, hell und dunkel, gegen Task 0.

Expected: Unterschiede zu `main/` nur dort, wo sie gewollt sind: kein Vergrößern-Knopf, Link „Open-Meteo" neben einer schmaleren Wetter-Überschrift, fünf statt sieben Projektzeilen mit je einem Bild, Astgerecht statt Rope Robin, Kategorie „App-Design" bei BPM Trainer. Gegenüber `nach-task-4/` gibt es keinen Unterschied.

- [ ] **Step 2: Klickfolgen und Zustand am fertigen Stand**

Task 5, Steps 8 bis 11, Task 6, Step 8, und Task 7, Step 5, noch einmal ausführen. Task 6 und 7 haben `BentoCell` und `BentoGrid` nach diesen Prüfungen wieder verändert.

Expected: wie dort.

- [ ] **Step 3: Endgültiges Bild für „Portfolio Site"**

Vom Dev-Server (dort läuft die Wetter-API), hell, 1440×900. Vorher die Testleiste aus dem DOM nehmen: `document.querySelector('[aria-label="Wetter-Szene testen"]').remove()`.

Expected: Das Bild zeigt eine Temperatur in der Wetter-Kachel, fünf Projektzeilen und keinen Vergrößern-Knopf.

- [ ] **Step 4: Flüssigkeit messen**

In Chrome und Safari bei sichtbarem Fenster: je Projekt und für den Weg zurück den Abstand der Bilder über 1150 ms nach dem Klick aufzeichnen.

```js
const frames = (ms) =>
  new Promise((res) => {
    const t = [],
      t0 = performance.now()
    const tick = (x) => {
      t.push(x)
      performance.now() - t0 < ms
        ? requestAnimationFrame(tick)
        : res(t.slice(1).map((v, i) => v - t[i]))
    }
    requestAnimationFrame(tick)
  })
```

Expected: Kein Abstand über dem Dreifachen des üblichen Bildabstands, außer beim allerersten Flug nach dem Laden. Ergebnis mit Zahlen an Piotr melden; Firefox ist auf diesem Rechner nicht installiert und bleibt ungemessen.

- [ ] **Step 5: Dokumentation**

- `docs/features/bubble-umsortieren.md`: Verhalten, beteiligte Dateien, Szenen-Tabelle und wie man eine Anordnung ändert, Aufbau der Bubble, die Regeln aus „Rahmenbedingungen" der Spec.
- `ARCHITECTURE.md`: Verzeichnisbaum und Komponenten-Hierarchie auf den neuen Stand; Zeile 13 („Web Animations API (Bubble-Expand)"), Zeile 178 (Link auf `bubble-expand.md`) und Zeile 317 (Linie „in transit") anpassen; Abschnitt „Animation System" ohne Vergrößern, mit Umsortieren; die Zeile zu `LazyMotion` berichtigen (die Komponenten importieren `motion`, daher spart `domAnimation` heute nichts); unter „Future Considerations" den Punkt „Cell expand is implemented" streichen.
- `docs/HANDOFF.md`: den Verweis auf `HANDOFF-bubble-expand.md` in Zeile 5 streichen. Abschnitt 3: Vermerk „Am 2026-12-24 entfallen: Die Startseite bleibt bei acht Kacheln." Die Etappen des Chat-Agenten bleiben stehen.
- `CHANGELOG.md`: Abschnitt `## [Unreleased]` anlegen, mit Added, Changed, Removed.

Run: `grep -rn "bubble-expand" docs ARCHITECTURE.md README.md` — Expected: Treffer nur unter `docs/plans/`.

- [ ] **Step 6: Aufräumen und Abschluss**

`spike/` löschen. Run: `npm run lint && npm run build` — Expected: ohne Fehler.

```bash
git add -A docs ARCHITECTURE.md CHANGELOG.md public/projects/portfolio-site.jpg
git commit -m "docs: describe the bubble re-sort, drop the expand documentation"
```

Danach an Piotr melden: was geprüft wurde, mit Bildern aller fünf Projekt-Ansichten in beiden Fassungen und den Messwerten. Offen bleiben für ihn die Texte zu Astgerecht und BPM Trainer aus Task 1. Push und Pull Request erst nach seinem Ja.
