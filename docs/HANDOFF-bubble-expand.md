# Handoff: Weiterarbeiten auf einem anderen Rechner

Stand: 18.12.2026 · Branch: `Stantheman227/bubble-fullscreen-button-implementation`

---

## 1. Setup auf dem neuen Rechner

```bash
git clone https://github.com/Stantheman227/bento_box_portfolio.git
cd bento_box_portfolio
git checkout Stantheman227/bubble-fullscreen-button-implementation
npm install
```

**API-Key:** Die Datei `.env` ist absichtlich **nicht** im Repo (steht in `.gitignore`).
Lege sie aus der Vorlage neu an und trag deinen Key aus Google AI Studio ein:

```bash
cp .env.example .env   # dann GOOGLE_GENERATIVE_AI_API_KEY ausfüllen
```

**Starten:**

```bash
npm run dev        # Vite, http://localhost:5173
npm run build      # TypeScript-Check + Production-Build
npm run lint
```

> Hinweis: `/api/chat` ist eine Vercel-Function. Unter reinem `npm run dev` läuft sie nicht – der
> Chat zeigt dann „KI-Assistent offline“. Für den Chat lokal: `npx vercel dev`.

Auf macOS: Falls `git` mit einem Hinweis auf die Xcode-Lizenz abbricht, einmal
`sudo xcodebuild -license accept` ausführen.

---

## 2. Was auf diesem Branch fertig ist

| Feature                                                                         | Doku                                                                                                               |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Vergrößern-Button an jeder Bubble, Ghost-Wachs-Animation, Esc, Mobile-Vollbild  | [`features/bubble-expand.md`](features/bubble-expand.md)                                                           |
| Ton-in-Ton-Hintergrund-Icons (Lucide), auch in der großen Ansicht voll sichtbar | [`features/bubble-expand.md#hintergrund-icons-ton-in-ton`](features/bubble-expand.md#hintergrund-icons-ton-in-ton) |

Build läuft durch. Im Browser geprüft bei 1440 px und 375 px.

---

## 3. Offene Punkte

- **Lint-Fehler, die schon vor diesem Branch existierten:**
  - `src/components/bento/cells/StatusCell.tsx`: `'React' is not defined` (Fix: `type ChangeEvent` aus `react` importieren)
  - `api/chat.ts`: `'process' is not defined` (ESLint kennt keine Node-Globals für `api/`)
  - `src/contexts/ThemeContext.tsx`: Fast-Refresh-Warnung (Context in eigene Datei auslagern)
- **Workspace `zurich`** (lokal, Branch `Stantheman227/dev-server-website`): enthält die
  Icon-Arbeit **uncommittet** und doppelt. Nach dem Merge dieses Branches verwerfen – sonst
  Konflikte in `BentoCell.tsx` und `App.tsx`.
- **Kontaktformular** ist noch eine Attrappe (simuliertes Absenden).
- **Bekannte Schönheitsfehler** der Animation: siehe „Bekannte Einschränkungen“ in
  [`features/bubble-expand.md`](features/bubble-expand.md#bekannte-einschränkungen).
- **PR** gegen `main` ist noch nicht geöffnet.

---

## 4. Vorher beschlossener Inhaltsplan (Kontext)

Am 13.12.2026 freigegeben, noch nicht umgesetzt:

- Raster von 8 auf 6 Kacheln: Stationen/Stats in „Über mich“ falten, Socials in „Kontakt“ falten.
- „Code & KI“ wird zu „Gerade dabei“.
- „Über mich“ wird Positionierungs-Statement (z. B. „Ich baue KI-Agenten, die Arbeit erledigen“),
  Titel „Agent Orchestrator“ entfällt.
- Projekte: max. 4 echte Cases mit Ergebnis-Zeile; Projekte ohne öffentliche URL schicken eine
  Frage an den Chat.
- Kontakt: Status + Mail-CTA + LinkedIn/GitHub statt Fake-Formular.
- Vorgeschlagenes Desktop-Raster:
  ```
  "name     about about projects"
  "name     now   chat  projects"
  "contact  contact chat projects"
  ```
- Chat-Agent in Etappen: 1 Grundlage → 2 Briefing-Agent (ersetzt Kontaktformular) →
  3 Agent formt die Seite um (Client-Tools) → 4 Fit-Check → 5 optional „Gerade dabei“ automatisch.

Der Vergrößern-Button ist generisch (hängt an `area`, nicht an festen Kacheln) und übersteht
diesen Umbau ohne Änderung.

---

## 5. Roadmap: Ideen auf Basis des Vergrößerns

Reihenfolge nach Abhängigkeiten, ohne Zeitangaben.

### Meilenstein 1 – Inhalte: Klein = Teaser, groß = Tiefe

Jede Bubble zeigt in groß eine zweite Ebene. Technisch: Hook `useIsExpanded()` aus dem
`BentoExpandContext`, damit jede Kachel entscheidet, was sie rendert.

- Projekte → Fallstudien (Problem, Lösung, Ergebnis, Screenshots)
- Berufserfahrung → vollständige Zeitleiste
- Code & KI / „Gerade dabei“ → gruppierter Tech-Stack
- Über mich → Geschichte hinter dem Titel, Foto in Farbe

Voraussetzung für alles Weitere; passt zusammen mit dem 8→6-Umbau.

### Meilenstein 2 – Verlinkbarkeit: Deep Links

`/#projekte` öffnet die Bubble direkt, Browser-Zurück schließt sie (`history.pushState` +
`popstate`).

### Meilenstein 3 – Agent

- Chat in groß = Briefing-Modus (Etappe 2).
- KI öffnet passende Bubbles während des Gesprächs, z. B. „Welche Projekte?“ → Projekte-Bubble
  wächst (Etappe 3, Client-Tool ruft `setActiveArea` bzw. eine `expand(area)`-Funktion).

### Meilenstein 4 – Feinschliff (nach Geschmack)

- Icons zeichnen sich beim Vergrößern Strich für Strich (`stroke-dasharray`).
- Präsentationsmodus: Pfeiltasten wechseln in der großen Ansicht zur nächsten Bubble.
- Icon-Leiste unten in der großen Ansicht zum direkten Springen.
- Bubble in Bubble: Projektzeile wächst mit derselben Ghost-Technik zur Fallstudie.
