# Darkmode „Nachtfassung" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Der vorhandene Schalter „DARK / LIGHT" schaltet die ganze Seite in eine Nachtfassung, in der die Kacheln tief abgedunkelt sind und ihre Farbe nur noch in Linie und Überschriften tragen; der helle Modus bleibt unverändert.

**Architecture:** Jede Kachel bekommt eine Klasse (`tile-stats` …), die vier CSS-Variablen setzt: Grund, Linie, Akzent, Icon-Ton. Die Werte stehen einmal in `src/index.css`, hell unter der Klasse selbst und dunkel unter `.dark`. Tailwind kennt die Variablen als Farben (`bg-tile`, `text-tile-accent` …). Einzelstellen außerhalb der Kacheln benutzen `dark:`-Klassen, wofür Tailwind an die Klasse `dark` auf `<html>` gebunden wird.

**Tech Stack:** React 18, TypeScript, Vite 6, Tailwind CSS 3.4.17, framer-motion 11.

**Spec:** `docs/plans/2026-12-24-darkmode-design.md`

## Global Constraints

- Ausgangspunkt ist Branch `Stantheman227/weather-cell`, Commit `07e3ab5`. Gearbeitet wird auf einem neuen Branch `Stantheman227/darkmode`.
- Kein Push und kein Pull Request ohne ausdrückliches Ja von Piotr.
- Hell bleibt Pixel für Pixel gleich. Jede Änderung, die im Hellen einen berechneten Farbwert oder eine Größe ändert, ist ein Fehler.
- Kein Test-Framework einführen. Geprüft wird mit `npm run lint`, `npm run build` und Abfragen in der Browser-Konsole gegen den Dev-Server (`npm run dev`).
- Kein neuer Schalterzustand; `useTheme()` liefert weiter genau `{ theme: 'light' | 'dark', toggle: () => void }`.
- `WeatherCell.tsx`, `NameCell.tsx`, `AboutCell.tsx` und alles unter `api/` werden nicht angefasst.
- `theme-color` in `index.html` und `public/manifest.json` bleiben unverändert.
- Aller Text erreicht im Dunkeln mindestens 4,5:1 Kontrast.
- `.vercel/` wird nicht committet.
- Beim Commit laufen prettier und eslint über husky; deren Umformatierungen gehören in den Commit.

## Review Focus

1. **`localStorage` gesperrt** (privater Modus, Speicher deaktiviert): Die Seite lädt, folgt dem System, und der Schalter wirkt für die Sitzung. Kein unbehandelter Fehler. → Task 1, Step 6.
2. **Alter Eintrag `localStorage.theme`** aus früheren Besuchen: wird ignoriert; die Seite folgt dem System. → Task 1, Step 6.
3. **Systemeinstellung wechselt bei offener Seite:** ohne eigene Wahl zieht die Seite mit, mit eigener Wahl nicht. → Task 1, Step 6.
4. **Schalter wird benutzt, während eine Kachel aufgeklappt ist:** Danach sind Kachel, Linie und Zuklapp-Animation in der neuen Fassung, kein Farbsprung, kein hängender Ghost. → Task 2, Step 7.
5. **Aufgeklappte Kachel unter 1024 px wird gescrollt:** Die Linie bleibt am Kachelrand stehen und scrollt nicht mit. → Task 2, Step 7.

## Prüfhilfe für die Browser-Konsole

Alle Tasks benutzen diese zwei Helfer. Kacheln sind `<section>`-Elemente mit `aria-label`.

```js
const tile = (label) => document.querySelector(`section[aria-label="${label}"]`)
const css = (el, prop) => getComputedStyle(el).getPropertyValue(prop).trim()
```

Theme für eine Prüfung erzwingen: Schalter in der Nav klicken. Zurücksetzen auf „keine eigene Wahl": `localStorage.removeItem('theme-choice')` und neu laden.

---

### Task 0: Branch und Ausgangsbilder

**Files:**

- Create: Ordner außerhalb des Repos für Screenshots, z. B. `/tmp/darkmode-baseline/`

**Interfaces:**

- Produces: neun Vergleichsbilder des hellen Modus vor dem Umbau, auf die Task 5 zurückgreift.

- [ ] **Step 1: Branch anlegen**

```bash
git switch Stantheman227/weather-cell && git switch -c Stantheman227/darkmode
```

- [ ] **Step 2: Entwurf und Plan committen**

```bash
git add docs/plans/2026-12-24-darkmode-design.md docs/plans/2026-12-24-darkmode-plan.md
git commit -m "docs: add dark mode design and implementation plan"
```

- [ ] **Step 3: Ausgangsbilder aufnehmen**

Dev-Server starten, Seite mit `?wetter=wolken` öffnen (feste Wetterszene), im Browser `prefers-reduced-motion: reduce` und `prefers-color-scheme: light` emulieren (Standbild statt Video, keine Einblend-Animation). Je ein Bild der ganzen Seite auf 375, 768 und 1440 px Breite, jeweils dreimal: Grundzustand, Projekte-Kachel aufgeklappt, Projekt-Modal „Paranote" offen.

Expected: neun PNG-Dateien im Ordner. Die Zahlen in der Wetterkachel dürfen sich später unterscheiden; alles andere ist die Referenz.

---

### Task 1: Theme-Mechanik, Seitenhintergrund, Nav

**Files:**

- Modify: `tailwind.config.ts`
- Modify: `index.html` (im `<head>`, vor den Font-Links)
- Modify: `src/index.css` (`@layer base`)
- Modify: `src/contexts/ThemeContext.tsx`
- Modify: `src/components/layout/Nav.tsx`
- Modify: `src/components/ui/ThemeToggle.tsx`

**Interfaces:**

- Consumes: nichts.
- Produces:
  - Klasse `dark` auf `<html>` ist die einzige Wahrheit für das Theme; `dark:`-Klassen folgen ihr.
  - Speicherschlüssel `theme-choice` mit den Werten `'light'` oder `'dark'`; fehlt er, gilt das System.
  - CSS-Variable `--page` und Tailwind-Farbe `page` (`bg-page`).
  - Klasse `theme-switching` auf `<html>` für 250 ms nach einem Klick auf den Schalter.
  - `useTheme()` unverändert: `{ theme: 'light' | 'dark'; toggle: () => void }`.

- [ ] **Step 1: Tailwind an die Klasse binden**

In `tailwind.config.ts` auf oberster Ebene `darkMode: 'selector'` ergänzen und unter `theme.extend.colors` die Farbe `page: 'var(--page)'`.

- [ ] **Step 2: Variablen und Übergang in `src/index.css`**

Im `@layer base`:

```css
:root {
  color-scheme: light;
  --page: #ffffff;
}
.dark {
  color-scheme: dark;
  --page: #09090b;
}
@media (prefers-reduced-motion: no-preference) {
  .theme-switching,
  .theme-switching * {
    transition:
      background-color 200ms ease,
      color 200ms ease,
      border-color 200ms ease,
      box-shadow 200ms ease !important;
  }
}
```

`body { background: #ffffff }` wird zu `background: var(--page)`.

- [ ] **Step 3: Aufblitzen verhindern in `index.html`**

Direkt nach `<meta name="viewport" …>`:

```html
<style>
  html {
    background: #ffffff;
  }
  html.dark {
    background: #09090b;
  }
</style>
<script>
  ;(function () {
    var choice = null
    try {
      choice = localStorage.getItem('theme-choice')
    } catch (e) {}
    var dark =
      choice === 'dark' ||
      (choice !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)
    if (dark) document.documentElement.classList.add('dark')
  })()
</script>
```

- [ ] **Step 4: `ThemeProvider` in `src/contexts/ThemeContext.tsx` umbauen**

Zwei Zustände statt einem: `choice: Theme | null` (aus `localStorage['theme-choice']`, nur `'light'`/`'dark'` gelten) und `system: Theme` (aus `matchMedia('(prefers-color-scheme: dark)')`, per `change`-Listener aktuell gehalten). `theme = choice ?? system`.

- Ein Effekt setzt `document.documentElement.classList.toggle('dark', theme === 'dark')`. Er schreibt nichts in `localStorage`.
- `toggle()` setzt `choice` auf das Gegenteil des aktuellen `theme`, schreibt es nach `localStorage['theme-choice']` und setzt `theme-switching` auf `<html>` für 250 ms (laufenden Timer bei erneutem Klick ersetzen).
- Jeder Zugriff auf `localStorage` steht in `try/catch`; ein Fehler bedeutet „keine gespeicherte Wahl" bzw. „nicht gespeichert".
- Der alte Schlüssel `theme` wird weder gelesen noch geschrieben noch gelöscht.

- [ ] **Step 5: Nav und Schalter einfärben**

| Datei             | Stelle                                                | Ergänzen                                   |
| ----------------- | ----------------------------------------------------- | ------------------------------------------ |
| `Nav.tsx`         | `text-neutral-mid` am Label „Portfolio / 2026"        | `dark:text-zinc-400`                       |
| `ThemeToggle.tsx` | Button: `text-neutral-mid … hover:text-neutral-black` | `dark:text-zinc-400 dark:hover:text-white` |
| `ThemeToggle.tsx` | aktiver Zustand (beide Spans): `text-neutral-black`   | `dark:text-white`                          |
| `ThemeToggle.tsx` | Trennstrich: `text-neutral-light`                     | `dark:text-zinc-700`                       |

- [ ] **Step 6: Prüfen**

Run: `npm run lint && npm run build`
Expected: beide ohne Fehler (die bestehende Warnung `react-refresh/only-export-components` in `ThemeContext.tsx` darf bleiben).

Im Browser gegen `npm run dev`:

| Lage                                                                                      | Abfrage                                            | Erwartet                                  |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------- |
| System hell, kein `theme-choice`                                                          | `css(document.body, 'background-color')`           | `rgb(255, 255, 255)`                      |
| System dunkel emuliert, kein `theme-choice`                                               | dieselbe                                           | `rgb(9, 9, 11)`, ohne Neuladen            |
| danach System wieder hell                                                                 | dieselbe                                           | `rgb(255, 255, 255)`, ohne Neuladen       |
| Schalter einmal geklickt (System hell)                                                    | dieselbe; `localStorage.getItem('theme-choice')`   | `rgb(9, 9, 11)`; `'dark'`                 |
| danach System dunkel ↔ hell emulieren                                                     | dieselbe                                           | bleibt `rgb(9, 9, 11)`                    |
| neu laden                                                                                 | dieselbe                                           | `rgb(9, 9, 11)`                           |
| `theme-choice` entfernt, `localStorage.setItem('theme', 'dark')`, System hell, neu laden  | dieselbe                                           | `rgb(255, 255, 255)`                      |
| `Storage.prototype.setItem = () => { throw new Error('blocked') }`, dann Schalter klicken | dieselbe; Konsole                                  | Farbe wechselt; kein unbehandelter Fehler |
| Dunkel                                                                                    | `css(document.querySelector('nav span'), 'color')` | `rgb(161, 161, 170)`                      |

Gegen den Produktions-Build (`npm run build && npm run preview`), `theme-choice` = `dark`, Netzwerk auf „Slow 3G" gedrosselt, neu laden.
Expected: Der Hintergrund ist vom ersten Bild an dunkel; kein weißer Blitz.

- [ ] **Step 7: Commit**

```bash
git add tailwind.config.ts index.html src/index.css src/contexts/ThemeContext.tsx src/components/layout/Nav.tsx src/components/ui/ThemeToggle.tsx
git commit -m "feat(theme): wire the toggle to the page, follow system until first choice"
```

---

### Task 2: Farbrollen der Kacheln

**Files:**

- Modify: `tailwind.config.ts`
- Modify: `src/index.css` (`@layer base` und `@layer components`)
- Modify: `src/components/bento/BentoCell.tsx`
- Modify: `src/App.tsx`

**Interfaces:**

- Consumes: `darkMode: 'selector'` und `.dark` aus Task 1.
- Produces:
  - CSS-Variablen `--tile-bg`, `--tile-line`, `--tile-accent`, `--tile-icon`.
  - Tailwind-Farben `tile` (`bg-tile`), `tile-line`, `tile-accent` (`text-tile-accent`), `tile-icon` (`text-tile-icon`). Sie zeigen direkt auf die Variablen und nehmen deshalb keinen `/Deckkraft`-Zusatz an.
  - Klassen `tile-stats`, `tile-projects`, `tile-chat`, `tile-social`, `tile-about`, `tile-contact`.

- [ ] **Step 1: Tailwind-Farben**

Unter `theme.extend.colors`:

```ts
tile: {
  DEFAULT: 'var(--tile-bg)',
  line: 'var(--tile-line)',
  accent: 'var(--tile-accent)',
  icon: 'var(--tile-icon)',
},
```

- [ ] **Step 2: Variablen in `src/index.css`**

Vorgabe unter `:root` (gilt für Kacheln ohne eigene Klasse, also Name und Wetter): `--tile-bg: transparent; --tile-line: transparent; --tile-accent: #ffffff; --tile-icon: rgb(0 0 0 / 0.14);`

Je Kachel eine Klasse im `@layer components` mit den hellen Werten und ein Gegenstück `.dark .tile-…` mit den dunklen. Im Hellen ist `--tile-line` immer `transparent` und `--tile-accent` immer `#ffffff`.

| Klasse          | `--tile-bg` hell | `--tile-bg` dunkel | `--tile-line` dunkel     | `--tile-accent` dunkel | `--tile-icon` hell        | `--tile-icon` dunkel      |
| --------------- | ---------------- | ------------------ | ------------------------ | ---------------------- | ------------------------- | ------------------------- |
| `tile-stats`    | `#fb5607`        | `#24130a`          | `rgb(251 86 7 / 0.4)`    | `#ff8a4c`              | `rgb(0 0 0 / 0.14)`       | `rgb(251 86 7 / 0.16)`    |
| `tile-projects` | `#3a86ff`        | `#0b1a30`          | `rgb(58 134 255 / 0.4)`  | `#7db0ff`              | `rgb(0 0 0 / 0.14)`       | `rgb(58 134 255 / 0.16)`  |
| `tile-chat`     | `#3b5bff`        | `#0d1230`          | `rgb(59 91 255 / 0.5)`   | `#8c9dff`              | `rgb(0 0 0 / 0.14)`       | `rgb(59 91 255 / 0.2)`    |
| `tile-social`   | `#ff006e`        | `#2a0a19`          | `rgb(255 0 110 / 0.4)`   | `#ff5c9d`              | `rgb(0 0 0 / 0.14)`       | `rgb(255 0 110 / 0.16)`   |
| `tile-about`    | `#09090b`        | `#141416`          | `rgb(255 255 255 / 0.1)` | `#ffffff`              | `rgb(255 255 255 / 0.12)` | `rgb(255 255 255 / 0.06)` |
| `tile-contact`  | `#f4f4f6`        | `#18181b`          | `rgb(255 255 255 / 0.1)` | `#ffffff`              | `rgb(0 0 0 / 0.07)`       | `rgb(255 255 255 / 0.06)` |

- [ ] **Step 3: `BentoCell.tsx` — Grund, Linie, Icon**

- Basisklassen der Kachel um `bg-tile` und `shadow-[inset_0_0_0_1px_var(--tile-line)]` ergänzen. Die Linie ist ein innerer Schatten und kein `border`: Er verändert keine Größe, folgt dem Radius und scrollt in der aufgeklappten Kachel nicht mit.
- Solange `raised && !isActive` gilt (Ghost wächst oder schrumpft), bekommt die Kachel `shadow-none`. Sonst stünde die Linie der kleinen Kachel als Rechteck mitten in der wachsenden Fläche.
- Deko-Icon: `text-black/[0.14]` wird `text-tile-icon`.

- [ ] **Step 4: `BentoCell.tsx` — Ghost und Aufklapp-Knopf**

- `createGhost` liest zusätzlich `getComputedStyle(cell).getPropertyValue('--tile-line')` und setzt am Ghost `boxShadow: inset 0 0 0 1px <Wert>` (leerer Wert → kein Schatten). Der Ghost hat die Zielgröße, die Linie sitzt also dort, wo die aufgeklappte Kachel sie zeigt.
- `ExpandButton`: Der Zweig `tone === 'light'` bekommt zusätzlich `dark:text-white dark:focus-visible:outline-white`. `tone` bedeutet damit „Helligkeit des Grunds im hellen Modus"; den JSDoc-Kommentar der Prop entsprechend anpassen.

- [ ] **Step 5: `App.tsx` — Kacheln auf Rollen umstellen**

| Kachel (`area`) | Entfernen                                                   | Hinzufügen      |
| --------------- | ----------------------------------------------------------- | --------------- |
| `stats`         | `bg-bento-orange`                                           | `tile-stats`    |
| `chat`          | `bg-bento-blue`                                             | `tile-chat`     |
| `about`         | `bg-neutral-black`; in `iconClassName`: `text-white/[0.12]` | `tile-about`    |
| `projects`      | `bg-bento-sky`                                              | `tile-projects` |
| `social`        | `bg-bento-pink`                                             | `tile-social`   |
| `status`        | `bg-neutral-light`; in `iconClassName`: `text-black/[0.07]` | `tile-contact`  |

`weather` behält `bg-[#161B22]` (überschreibt `bg-tile` über `cn`), `name` bleibt ohne Klasse. In `ChatFallback`: `text-gray-500` um `dark:text-white/60` ergänzen.

- [ ] **Step 6: Prüfen — Farbwerte**

Run: `npm run lint && npm run build`
Expected: ohne Fehler.

Im Browser, `css(tile(LABEL), 'background-color')`:

| `aria-label`        | Hell                 | Dunkel            |
| ------------------- | -------------------- | ----------------- |
| `Berufserfahrung`   | `rgb(251, 86, 7)`    | `rgb(36, 19, 10)` |
| `Projekte`          | `rgb(58, 134, 255)`  | `rgb(11, 26, 48)` |
| `KI-Assistent`      | `rgb(59, 91, 255)`   | `rgb(13, 18, 48)` |
| `Social Media`      | `rgb(255, 0, 110)`   | `rgb(42, 10, 25)` |
| `Über mich`         | `rgb(9, 9, 11)`      | `rgb(20, 20, 22)` |
| `Kontaktformular`   | `rgb(244, 244, 246)` | `rgb(24, 24, 27)` |
| `Wetter in Hamburg` | `rgb(22, 27, 34)`    | `rgb(22, 27, 34)` |

Zusätzlich: `css(tile('Berufserfahrung'), '--tile-line')` ist im Hellen `transparent` und im Dunkeln `rgb(251 86 7 / 0.4)`; `css(tile('Über mich').querySelector('svg'), 'color')` ist im Hellen `rgba(255, 255, 255, 0.12)`. Größe der Kachel vor und nach dem Umbau gleich: `tile('Berufserfahrung').getBoundingClientRect()` liefert im Hellen dieselbe Breite und Höhe wie auf dem Ausgangs-Branch bei gleicher Fensterbreite.

- [ ] **Step 7: Prüfen — Aufklappen**

Jeweils im Dunkeln und im Hellen, auf 1440 px und auf 375 px:

1. Projekte-Kachel auf- und zuklappen. Expected: kein Farbsprung, wenn der Ghost durch die Kachel ersetzt wird; während des Wachsens ist kein Rechteck der kleinen Kachel zu sehen; danach `document.querySelectorAll('body > div[aria-hidden="true"]').length` gleich `0`.
2. Kontakt-Kachel im Dunkeln: `css(tile('Kontaktformular').querySelector('button[aria-expanded]'), 'color')` ist `rgb(255, 255, 255)`; im Hellen `rgb(9, 9, 11)`.
3. Kachel aufklappen, Schalter klicken, zuklappen. Expected: Kachel und Linie wechseln die Fassung; die Zuklapp-Animation läuft in der neuen Farbe; kein Ghost bleibt zurück.
4. Auf 375 px: Projekte-Kachel im Dunkeln aufklappen und darin scrollen. Expected: Die Linie bleibt am Rand der Kachel stehen.
5. `prefers-reduced-motion: reduce` emulieren, Kachel aufklappen. Expected: Wechsel ohne Animation, Linie sofort an der großen Kachel.

- [ ] **Step 8: Commit**

```bash
git add tailwind.config.ts src/index.css src/components/bento/BentoCell.tsx src/App.tsx
git commit -m "feat(theme): colour roles per bento cell with night values"
```

---

### Task 3: Inhalte der Kacheln

**Files:**

- Modify: `src/components/bento/cells/StatsCell.tsx`
- Modify: `src/components/bento/cells/ProjectsCell.tsx`
- Modify: `src/components/bento/cells/SocialCell.tsx`
- Modify: `src/components/bento/cells/ChatCell.tsx`
- Modify: `src/components/bento/cells/StatusCell.tsx`

**Interfaces:**

- Consumes: `text-tile-accent` und `dark:` aus Task 1 und 2.
- Produces: nichts, worauf spätere Tasks bauen.

- [ ] **Step 1: Überschriften auf Akzent**

`text-tile-accent` nimmt keinen Deckkraft-Zusatz. Der Hover, der heute die Schrift auf 80 % Weiß setzt, wird deshalb über die Deckkraft des Elements gelöst; im Hellen ist das Ergebnis dasselbe.

| Datei              | Element                       | Entfernen                                                                                         | Hinzufügen                                                                                         |
| ------------------ | ----------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `StatsCell.tsx`    | Firmenname (`font-display`)   | `text-white transition-colors group-hover/exp:text-white/80`                                      | `text-tile-accent transition-opacity group-hover/exp:opacity-80`                                   |
| `ProjectsCell.tsx` | Projekttitel (`font-display`) | `text-white transition-colors group-hover/proj:text-white/80`                                     | `text-tile-accent transition-opacity group-hover/proj:opacity-80`                                  |
| `SocialCell.tsx`   | Social-Name (`font-display`)  | `text-white transition-colors group-hover/social:text-white/80 group-active/social:text-white/80` | `text-tile-accent transition-opacity group-hover/social:opacity-80 group-active/social:opacity-80` |
| `ChatCell.tsx`     | Label „Agent · Live-Demo"     | `text-white`                                                                                      | `text-tile-accent`                                                                                 |

`duration-200` bleibt jeweils stehen. `roleTag` im Chat („Du", „Agent") bleibt weiß.

- [ ] **Step 2: Nebenschrift im Dunkeln anheben**

Jede Stelle unter 50 % Weiß bekommt einen dunklen Mindestwert. Die helle Klasse bleibt stehen.

| Datei              | Stelle                              | Ergänzen                         |
| ------------------ | ----------------------------------- | -------------------------------- |
| `StatsCell.tsx`    | Pfeil `text-white/40`               | `dark:text-white/50`             |
| `ProjectsCell.tsx` | Pfeil `text-white/40`               | `dark:text-white/50`             |
| `ProjectsCell.tsx` | Technik-Zeile `text-white/40`       | `dark:text-white/50`             |
| `ProjectsCell.tsx` | Tag `text-white/30`                 | `dark:text-white/50`             |
| `SocialCell.tsx`   | Pfeil `text-white/40`               | `dark:text-white/50`             |
| `ChatCell.tsx`     | Werkzeug-Label `text-white/45`      | `dark:text-white/50`             |
| `ChatCell.tsx`     | Eingabe `placeholder:text-white/40` | `dark:placeholder:text-white/50` |

Die Hover-Klassen der Pfeile (`group-hover/…:text-white`) müssen im Dunkeln weiter gewinnen: nach dem Ergänzen prüfen, sonst `dark:group-hover/…:text-white` dazusetzen.

- [ ] **Step 3: Kontakt-Kachel (`StatusCell.tsx`)**

| Stelle                             | Ergänzen                                                                                                                                       |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Label „Kontakt" `text-neutral-mid` | `dark:text-white/[0.62]`                                                                                                                       |
| `inputBase`                        | `dark:border-white/10 dark:bg-white/[0.09] dark:text-white dark:placeholder:text-white/50 dark:focus:border-white/30 dark:focus:ring-white/10` |
| Absende-Knopf                      | `dark:bg-white dark:text-neutral-black dark:hover:bg-white/90`                                                                                 |

- [ ] **Step 4: Prüfen**

Run: `npm run lint && npm run build`
Expected: ohne Fehler.

Im Browser, `css(ELEMENT, 'color')` der ersten Display-Überschrift je Kachel (`tile(LABEL).querySelector('.font-display')`):

| `aria-label`      | Hell                 | Dunkel               |
| ----------------- | -------------------- | -------------------- |
| `Berufserfahrung` | `rgb(255, 255, 255)` | `rgb(255, 138, 76)`  |
| `Projekte`        | `rgb(255, 255, 255)` | `rgb(125, 176, 255)` |
| `Social Media`    | `rgb(255, 255, 255)` | `rgb(255, 92, 157)`  |

Chat-Label (`tile('KI-Assistent').querySelector('span')`): hell `rgb(255, 255, 255)`, dunkel `rgb(140, 157, 255)`.

Kontakt im Dunkeln: Eingabetext `rgb(255, 255, 255)`; Knopf-Hintergrund `rgb(255, 255, 255)` mit Schrift `rgb(9, 9, 11)`. Im Hellen: Eingabetext `rgb(9, 9, 11)`; Knopf-Hintergrund `rgb(9, 9, 11)`.

Im Dunkeln mit der Maus über einen Firmennamen, einen Projekttitel und einen Social-Namen fahren. Expected: Die Schrift dunkelt sichtbar ab und der Pfeil wird weiß, wie im Hellen.

- [ ] **Step 5: Commit**

```bash
git add src/components/bento/cells/StatsCell.tsx src/components/bento/cells/ProjectsCell.tsx src/components/bento/cells/SocialCell.tsx src/components/bento/cells/ChatCell.tsx src/components/bento/cells/StatusCell.tsx
git commit -m "feat(theme): accent headings and readable secondary text in night cells"
```

---

### Task 4: Projekt-Modal

**Files:**

- Modify: `src/components/modal/ProjectModal.tsx`

**Interfaces:**

- Consumes: `dark:` aus Task 1.
- Produces: `ProjectModal` ohne Abhängigkeit von `useTheme`.

- [ ] **Step 1: Verzweigungen ersetzen**

Jede Stelle der Form `dark ? 'A' : 'B'` wird zu den Klassen von `B`, gefolgt von jeder Klasse aus `A` mit vorangestelltem `dark:` (Hover-Klassen werden `dark:hover:…`). Beispiel: `dark ? 'border-white/10 bg-neutral-dark' : 'border-black/10 bg-white'` wird `'border-black/10 bg-white dark:border-white/10 dark:bg-neutral-dark'`.

Danach `const { theme } = useTheme()`, `const dark = …` und den Import von `useTheme` entfernen. Zeile 166 (`text-neutral-500 dark:text-neutral-400`) bleibt, wie sie ist.

- [ ] **Step 2: Prüfen**

Run: `npm run lint && npm run build`
Expected: ohne Fehler; `grep -n "useTheme\|dark ?" src/components/modal/ProjectModal.tsx` findet nichts.

Im Browser Projekt „Paranote" öffnen, `css(document.querySelector('[role="dialog"]'), 'background-color')`:
Expected: hell `rgb(255, 255, 255)`, dunkel `rgb(39, 39, 42)`.

Modal über einer aufgeklappten Projekte-Kachel öffnen und mit Escape schließen. Expected: Nur das Modal schließt, die Kachel bleibt offen, in beiden Fassungen.

- [ ] **Step 3: Commit**

```bash
git add src/components/modal/ProjectModal.tsx
git commit -m "refactor(modal): theme the project modal with dark: classes"
```

---

### Task 5: Gesamtprüfung und Dokumentation

**Files:**

- Modify: `ARCHITECTURE.md` (Abschnitte zu Theme-Fluss und Farben)
- Modify: `README.md` (Zeile zum Theme)

**Interfaces:**

- Consumes: Ausgangsbilder aus Task 0; alle vorigen Tasks.

- [ ] **Step 1: Hell gegen die Ausgangsbilder**

Dieselben neun Aufnahmen wie in Task 0 wiederholen (`?wetter=wolken`, reduzierte Bewegung, System hell, kein `theme-choice`) und mit den Ausgangsbildern übereinanderlegen.
Expected: Kein Unterschied außer den Wetterzahlen. Jede andere Abweichung wird behoben, bevor es weitergeht.

- [ ] **Step 2: Dunkel gegen die Farbtabellen**

Dieselben neun Aufnahmen im Dunkeln. Gegen die Tabellen in der Spec und in Task 2 prüfen.
Expected: Jede Kachel ist an ihrer Farbe erkennbar; Wetterkachel und Porträt sehen aus wie im Hellen.

- [ ] **Step 3: Kontrast messen**

Für jede Kombination aus dunklem Grund und Schriftstufe den Kontrast berechnen (zusammengesetzte Farbe gegen den Grund, WCAG-Formel): Akzent, Weiß bei 100 / 80 / 75 / 70 / 60 / 50 %, Label und Platzhalter der Kontakt-Kachel gegen die Feldfläche.
Expected: Jeder Wert ≥ 4,5:1. Liegt einer darunter, die Stufe im Dunkeln anheben und die Messung wiederholen.

- [ ] **Step 4: Dokumentation nachziehen**

In `ARCHITECTURE.md` den Theme-Fluss auf den neuen Stand bringen: Klasse `dark` auf `<html>`, Inline-Skript in `index.html`, Schlüssel `theme-choice`, System gilt bis zur ersten Wahl, Farbrollen `--tile-*` mit Verweis auf `src/index.css`. Den Punkt „Dark Mode Enhancements" unter den Ausblicken streichen oder anpassen. In `README.md` die Theme-Zeile entsprechend ergänzen.

- [ ] **Step 5: Abschluss**

Run: `npm run lint && npm run build`
Expected: ohne Fehler.

```bash
git add ARCHITECTURE.md README.md
git commit -m "docs: describe the dark mode colour roles and theme flow"
```

Danach an Piotr melden: was geprüft wurde, mit den Bildern aus Step 1 und 2. Push und Pull Request erst nach seinem Ja.
