# Übergabe: Weiterarbeiten an einem anderen Rechner

Stand: 2026-12-18 · Branch: `Stantheman227/dev-server-website`

Dieses Dokument beschreibt, wo das Projekt gerade steht, wie du es auf einem neuen Rechner zum Laufen bringst und was als Nächstes ansteht. Die technische Gesamtarchitektur steht in [`ARCHITECTURE.md`](../ARCHITECTURE.md) und unter [`.planning/codebase/`](../.planning/codebase/).

---

## 1. Auf dem neuen Rechner einrichten

```bash
git clone https://github.com/Stantheman227/bento_box_portfolio.git
cd bento_box_portfolio
git checkout Stantheman227/dev-server-website

nvm use            # Node 20 (siehe .nvmrc)
npm install

cp .env.example .env
# .env öffnen und GOOGLE_GENERATIVE_AI_API_KEY eintragen
# (Key aus Google AI Studio bzw. aus den Vercel-Projekt-Env-Vars)

npm run dev        # http://localhost:5173 — Chat funktioniert lokal
```

**Wichtig:** `.env` ist gitignored und liegt **nicht** im Repo. Den Gemini-Key musst du auf dem neuen Rechner neu eintragen.

| Variable                       | Pflicht | Zweck                                                 |
| ------------------------------ | ------- | ----------------------------------------------------- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | ja      | Gemini-Zugang für den Chat-Agenten                    |
| `CHAT_MODEL`                   | nein    | Modell überschreiben, Default `gemini-3.5-flash-lite` |

> `gemini-2.5-flash` ist für den aktuellen Key nicht freigeschaltet. `gemini-2.0-flash` ist ungetestet.

### Prüfbefehle

| Befehl             | Stand 2026-12-18                                                                                                                                                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run build`    | ✅ grün                                                                                                                                                                                                                                       |
| `npx tsc --noEmit` | ✅ grün                                                                                                                                                                                                                                       |
| `npm run lint`     | ⚠️ 3 Fehler `'React' is not defined` in `BentoCell.tsx`, `BentoGrid.tsx`, `StatusCell.tsx` (Typ `React.ReactNode` ohne Import; der Fehler in `StatusCell.tsx` war schon auf `main`). Fix: `import type { ReactNode } from 'react'` verwenden. |

---

## 2. Was auf diesem Branch passiert ist

### Chat-Agent, Etappe 1 „Grundlage“ (fertig)

Aus dem einfachen Chatbot ist ein **Agent mit Werkzeugen** geworden.

- **`api/chat.ts`** (Vercel Edge Function)
  - Drei **read-only Tools**: `listProjects`, `getExperience`, `getContactInfo`. Weil sie nichts verändern können, kann auch eine manipulierte Eingabe (Prompt-Injection) nichts verändern.
  - Der System-Prompt wird aus `src/data/portfolio.ts` erzeugt, es gibt keine doppelt gepflegten Fakten mehr.
  - Nur Projekte mit `verified: true` sind für den Agenten sichtbar. Platzhalter-Projekte kann er also nicht als echte Arbeit ausgeben.
  - Missbrauchsschutz: Origin-Check, Rate-Limit (10 Anfragen/Minute pro IP, pro Edge-Instanz, also „best effort“), Limits für Body-Größe, Nachrichtenlänge (500 Zeichen), Verlauf (12 Nachrichten), Output-Tokens (400) und Tool-Schritte (4).
  - Der Nachrichtenverlauf wird serverseitig neu aufgebaut (`sanitizeMessages`). Vom Client eingeschleuste System-Nachrichten oder gefälschte Tool-Ergebnisse werden verworfen.
  - Saubere deutsche Fehlermeldungen (400/403/413/429/503) statt Stacktraces.
- **`src/components/bento/cells/ChatCell.tsx`**
  - Zeigt die Tool-Schritte des Agenten live an (z. B. `✓ listProjects() · Projekte laden`).
  - Fehler erscheinen inline mit „Nochmal“ und „Direkt mailen“, statt den Chat komplett auszublenden.
  - Neuer Titel „Agent · Live-Demo“, Intro-Text und neue Vorschlagsfragen.
- **`src/lib/chatConfig.ts`** (neu): gemeinsame Konstanten für UI und Server (max. Zeichen, Tool-Labels).
- **`api/_env.d.ts`** (neu): minimale Typisierung für `process.env` in der Edge Function, ohne `@types/node`.

### Lokaler Dev-Server für die API

- **`vite.config.ts`**: neues Plugin `devApi()`. Es bedient `/api/chat` direkt aus `api/chat.ts`, damit der Chat mit `npm run dev` funktioniert (vorher nur über `vercel dev`). Es liest `.env` über Vites `loadEnv`.
- **`vercel.json`**: Die SPA-Rewrite schließt jetzt `/api/*` aus, und der Verweis auf die nicht existierende `api/github.ts` ist entfernt.
- **`tsconfig.json`**: `api/` wird mit typgeprüft.
- **`eslint.config.js`**: Node-Globals für `api/**` und `vite.config.ts`; `.d.ts` werden ignoriert.

### Deko-Icons in den Bento-Kacheln

- **`BentoCell.tsx`**: neue Props `icon`, `iconDepth` (`far` / `mid` / `near`) und `iconClassName`. Sie rendern ein großes Lucide-Icon Ton-in-Ton hinter dem Inhalt. Die Tiefenebenen unterscheiden sich in Größe, Strichstärke und Hover-Bewegung. Die Hover-Bewegung ist an `motion-safe` gebunden.
- **`App.tsx`**: Jede Kachel bekommt ein Icon.
- Neue Dependency: `lucide-react`.

### Daten

- **`src/data/portfolio.ts`**: neue Exporte `focusAreas`, `stack` und `interests`, plus `id` und `verified` pro Projekt. Die Datei wird von UI **und** Edge Function importiert und darf deshalb keine Browser- oder Vite-only-Imports enthalten.
- **`.gitignore`**: `.env` und `.env.*` sind ignoriert (`.env.example` bleibt im Repo).

---

## 3. Der Plan: Bento-Umbau von 8 auf 6 Kacheln

Freigegeben am 2026-12-13. **Problem:** Die Seite zeigt, wer Piotr ist, aber nicht, welche Probleme er löst. 7 von 8 Projekten sind Platzhalter, und mehrere Kacheln wiederholen sich.

| Kachel heute            | Ziel                                                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Stationen (`StatsCell`) | entfällt, wird als eine Zeile in „About“ übernommen                                                                                         |
| Socials (`SocialCell`)  | entfällt, geht in „Kontakt“ auf                                                                                                             |
| Skills „CODE & KI“      | wird zu **„Gerade dabei“**                                                                                                                  |
| About                   | wird das Positionierungs-Statement (z. B. „Ich baue KI-Agenten, die Arbeit erledigen“); der unerklärte Titel „Agent Orchestrator“ fällt weg |
| Projekte                | max. 4 echte Cases mit Ergebnis-Zeile; Projekte ohne öffentliche URL schicken eine Frage an den Chat                                        |
| Kontakt                 | Status + Mail-CTA + LinkedIn/GitHub statt des Fake-Formulars                                                                                |
| Chat                    | bleibt, wird in Etappen ausgebaut (siehe unten)                                                                                             |

Vorgeschlagenes `lg`-Grid:

```
"name     about    about  projects"
"name     now      chat   projects"
"contact  contact  chat   projects"
```

### Etappen des Chat-Agenten

1. ✅ **Grundlage**: Tools, Härtung, Live-Tool-Anzeige (dieser Branch)
2. ⏭️ **Briefing-Agent**: ersetzt das Kontaktformular; der Agent sammelt Anfrage-Infos im Gespräch
3. **Agent formt die Seite um**: Client-seitige Tools, z. B. Projekt hervorheben oder Kachel öffnen
4. **Fit-Check**: Besucher beschreibt sein Vorhaben, der Agent schätzt die Passung ein
5. _(optional)_ **„Gerade dabei“ automatisch befüllen**

**Nächster Schritt: Etappe 2 (Briefing-Agent).**

---

## 4. Offene Idee: GitHub-Aktivität auf der Seite

Besprochen, noch nicht gebaut. Auf dem lokalen, nicht gepushten `main` (siehe Abschnitt 5) gibt es bereits eine einfache `api/github.ts`. Sie liefert nur Profil-Zahlen (Repos, Follower, Avatar, Bio) über die REST API, ohne Token, und kann als Ausgangspunkt dienen.

- `api/github.ts` erweitern: Sie fragt die **GitHub GraphQL API** (`contributionsCollection.contributionCalendar`) mit einem Fine-grained Token ab (als Env-Var, z. B. `GITHUB_TOKEN`). Mit `Cache-Control: s-maxage=3600, stale-while-revalidate` wird GitHub höchstens einmal pro Stunde angefragt.
- Optional dazu **Events API** (`/users/<login>/events/public`) für eine „Zuletzt aktiv“-Zeile.
- Die Heatmap wird selbst mit Tailwind gerendert, ca. 12 Wochen, als Streifen in „Gerade dabei“ oder „About“.
- **Vorher prüfen:** Im GitHub-Profil muss „Include private contributions“ aktiv sein, sonst bleibt die Heatmap bei überwiegend privater Arbeit fast leer.
- Später kann der Chat-Agent dieselbe Function als Tool nutzen.

---

## 5. Achtung: nicht gepushte Commits auf `main`

Im ursprünglichen Checkout (`~/Documents/Privat/Tech/Websites/piotrgosiewski`) ist der **lokale `main` 9 Commits vor `origin/main`** und noch nicht auf GitHub. Darin stecken u. a. Projekt-Modal, echte Projekte (BPM Trainer, Euromontec, Rope Robin), PWA-Icons und eine Contact-API. Diese Arbeit fehlt auf dem anderen Rechner, solange `main` nicht gepusht ist. Dieser Branch basiert auf `origin/main` (`8e797d8`) und enthält sie ebenfalls **nicht**. Beim Zusammenführen sind Konflikte zu erwarten in `src/data/portfolio.ts`, `src/App.tsx`, `vercel.json`, `package.json`/`package-lock.json` und `eslint.config.js`.

Beim Auflösen von `vercel.json`:

- Die `/api/`-Ausnahme in der Rewrite **behalten**: `"/((?!api/).*)"`. Der `main`-Stand `"/(.*)"` leitet auch API-Aufrufe auf `index.html` um.
- Die Funktions-Einträge für `api/github.ts` und `api/contact.ts` aus `main` **wieder aufnehmen**, weil die Dateien dort existieren. Auf diesem Branch wurde der `api/github.ts`-Eintrag nur entfernt, weil die Datei hier fehlt.

**Empfehlung, bevor du den Rechner wechselst:** Im Original-Checkout `git push origin main` ausführen (oder `main` als eigenen Branch pushen), damit die Arbeit nicht nur auf diesem Rechner liegt.
