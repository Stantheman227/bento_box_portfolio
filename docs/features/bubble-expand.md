# Feature: Bubble vergrößern (Expand / Collapse)

Jede Bento-Kachel („Bubble“) hat oben rechts einen Button mit zwei Pfeilen. Ein Klick lässt die
Bubble von ihrer Position aus wachsen, bis sie die Fläche des ganzen Rasters einnimmt. Derselbe
Button (Pfeile nach innen) oder `Esc` macht sie wieder klein.

| Normal                               | Mitten im Wachsen                 | Vergrößert                         |
| ------------------------------------ | --------------------------------- | ---------------------------------- |
| ![](../images/bubbles-collapsed.png) | ![](../images/bubble-growing.png) | ![](../images/bubble-expanded.png) |

---

## Beteiligte Dateien

| Datei                                   | Rolle                                                                                                             |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `src/components/bento/BentoCell.tsx`    | Gesamte Logik: Button, Ghost-Animation, Inhalts-Überblendung, Icons, Escape, `inert`                              |
| `src/components/bento/expandContext.ts` | React-Context: welche Bubble offen ist (`activeArea`) bzw. gerade animiert (`lockArea`)                           |
| `src/components/bento/BentoGrid.tsx`    | Stellt den Context bereit (`useState` für beide Werte)                                                            |
| `src/lib/animations.ts`                 | Zeiten und Easing-Kurven (`expandTiming`, `collapseTiming`, `contentOutTiming`, `contentInTiming`, `CELL_RADIUS`) |
| `src/App.tsx`                           | Pro Kachel: `icon`, `iconDepth`, `iconClassName`, `tone`                                                          |

Neue Kacheln bekommen den Button automatisch. Abschalten pro Kachel mit `expandable={false}`.

---

## Ablauf (Choreografie)

### Vergrößern

| Zeit       | Was passiert                                                                                                                                                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0–600 ms   | Ein **Ghost** (gleichfarbige Fläche ohne Inhalt) wächst per `clip-path` von der alten Kachelposition auf die volle Rasterfläche. Die anderen Bubbles bleiben voll sichtbar und werden überdeckt. Der Inhalt der Kachel bleibt unverändert stehen. |
| 600–750 ms | Alter Inhalt blendet aus.                                                                                                                                                                                                                         |
| ~750 ms    | React setzt `gridArea: 1 / 1 / -1 / -1` – die echte Kachel deckt jetzt exakt den Ghost ab, der Ghost wird entfernt.                                                                                                                               |
| bis ~1,2 s | Neuer Inhalt (große Ansicht) blendet ein.                                                                                                                                                                                                         |

### Verkleinern (spiegelbildlich)

1. Großer Inhalt blendet aus (150 ms).
2. Ghost wird in voller Größe erzeugt, Kachel springt zurück in ihre Rasterzelle.
3. Ghost schrumpft per `clip-path` auf die Kachelgröße (500 ms).
4. Kleiner Inhalt blendet ein, erst nachdem der Ghost gelandet ist.

---

## Technische Entscheidungen

### Warum ein Ghost statt die Kachel selbst zu animieren?

- **Kein Verzerren:** `transform: scale` (z. B. Framer `layout`) streckt Text während der Animation.
  `clip-path` auf einer Fläche ohne Inhalt verzerrt nichts.
- **Inhalt bleibt stehen:** Die Anforderung war „erst wächst die Bubble, dann passt sich der
  Inhalt an“. Das geht nur, wenn die wachsende Fläche vom Inhalt getrennt ist.
- **State bleibt erhalten:** Die Kachel wird nie neu gemountet (kein Portal, kein `layoutId`-Wechsel).
  Chat-Verlauf (`useChat`) und Formular-Eingaben überleben Vergrößern und Verkleinern.

### Stapelreihenfolge (z-index)

- Ghost: `position: fixed`, direkt in `<body>`, `z-index: 30`
- Animierende bzw. offene Kachel: `z-40` (State `raised`)
- Expand-Button innerhalb der Kachel: `z-30`
- Hintergrund-Icon: `-z-10` innerhalb der Kachel (`isolate` erzeugt den Stacking-Context)

### Warum native WAAPI (`element.animate`) statt Framer `animate()`?

Framer schreibt den Endwert einer Animation einen Frame später als Inline-Style ins Element.
Das hat beim Verkleinern einen veralteten `clip-path` wieder gesetzt – die Kachel war danach
unsichtbar. `element.animate()` hinterlässt nach `cancel()` keinen Style.

### Zwei Context-Werte

- `lockArea`: gesetzt vom ersten Klick bis zum Ende der Schrumpf-Animation → blockiert parallele
  Klicks auf andere Bubbles.
- `activeArea`: gesetzt, solange die Kachel im großen Layout steht → steuert `gridArea`,
  Button-Zustand, `inert` und Sichtbarkeit der anderen Kacheln.

### Verdeckte Kacheln

Während eine Bubble offen ist, sind die anderen `invisible` und `inert` (nicht per Tastatur oder
Screenreader erreichbar). `invisible` statt nur verdecken, weil sonst Anti-Aliasing-Kanten der
Foto-Kachel als Haarlinie am Rand durchschienen.

---

## Hintergrund-Icons (Ton in Ton)

Übernommen aus dem Workspace `zurich` (Branch `Stantheman227/dev-server-website`, dort nie
committet). Lucide-Icons, `lucide-react@^1.91.0`.

| Prop            | Bedeutung                                                                                       |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `icon`          | Lucide-Icon-Komponente                                                                          |
| `iconDepth`     | `far` (riesig, Haarlinie, langsamer Hover) / `mid` / `near` (kompakt, kräftig, federnder Hover) |
| `iconClassName` | Position, Drehung, ggf. Tönung pro Kachel                                                       |

**In der großen Ansicht** überschreibt `expandedIconClass` Position und Größe (unten rechts,
~55 % der Höhe, auf Mobile 65 % der Breite), damit das Icon vollständig sichtbar ist. Drehung und
Tönung bleiben. Gemessen: Desktop 98–100 % sichtbar, Mobile 95–97 %.

---

## Expand-Button

- Nur Icon: kein Hintergrund, kein Rahmen. `opacity-70`, beim Hover 100 % und leicht größer.
- Fokus-Rahmen nur bei Tastaturbedienung (`focus-visible`).
- `tone="light"` für helle Kacheln (Kontakt) → schwarzes Icon, sonst weiß.
- `aria-label`: „<Kachelname> vergrößern / verkleinern“, `aria-expanded`, `title` mit Esc-Hinweis.
- Touch-Fläche 40 × 40 px (Mobile), 32 × 32 px (Desktop).

---

## Mobile / Tablet (< 1024 px)

Dort scrollt das Raster einspaltig bzw. zweispaltig. „Größe aller Bubbles“ wäre mehrere Bildschirme
hoch, daher:

- Die offene Bubble füllt den Viewport (`h-[calc(100dvh-3rem)]`), die anderen sind `hidden`.
- Die Seite springt nach oben; beim Verkleinern wird die alte Scroll-Position wiederhergestellt.

![Mobile](../images/bubble-expanded-mobile.png)

---

## Barrierefreiheit

- `prefers-reduced-motion`: keine Animation, direkter Wechsel (`useReducedMotion`).
- `Esc` schließt.
- Verdeckte Kacheln `inert`.

---

## Bekannte Einschränkungen

- **Foto-Kachel:** hat keine Hintergrundfarbe → der Ghost ist fast schwarz (`#09090B`), das Foto
  erscheint erst nach dem Wachsen groß.
- **Icon beim Wachsen:** Bis zum Umschalten (~0,6 s) steckt das Icon noch in der kleinen Kachel und
  endet scharf an deren Kante. Option: Icon beim Wachsen vorab ausblenden.
- **Mobile-Nav:** „Portfolio / Dark / Light“ liegt oben knapp über der offenen Bubble (die Nav ist
  schon vorher `absolute` über der ersten Kachel).
- **Inhalt in groß = Inhalt in klein:** Die große Ansicht zeigt noch keine zusätzliche Tiefe
  (siehe Roadmap in `docs/HANDOFF.md`, Meilenstein 1).

---

## Manuell testen

1. `npm run dev`, Fenster 1440 × 900.
2. Text in Chat-Eingabe und Kontaktformular tippen.
3. Jede Bubble vergrößern → wächst aus ihrer eigenen Ecke, Nachbarn bleiben sichtbar bis überdeckt.
4. Mit Button und mit `Esc` verkleinern → Text in Chat/Formular noch da, kein Rest-Ghost
   (`document.body` enthält kein `position: fixed`-Element mehr).
5. Fenster auf 375 × 780, runterscrollen, „Projekte“ vergrößern → füllt den Viewport; verkleinern →
   gleiche Scroll-Position wie vorher.
6. Systemeinstellung „Bewegung reduzieren“ an → sofortiger Wechsel ohne Animation.
