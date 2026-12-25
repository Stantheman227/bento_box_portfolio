# Feature: Bubbles sortieren sich je Projekt um

Ab 1024 px Fensterbreite öffnet ein Klick auf ein Projekt kein Fenster. Die Projekt-Kachel
bleibt in ihrer Spalte und wird oben um ein Achtel kürzer, darüber erscheint die Zurück-Bubble.
Die sieben anderen Bubbles gleiten in eine eigene Anordnung je Projekt und zeigen dessen Inhalt.
Darunter bleiben Raster und Projekt-Fenster.

Entwurf und Begründungen: [`../plans/2026-12-24-bubble-umsortieren-design.md`](../plans/2026-12-24-bubble-umsortieren-design.md).

---

## Verhalten

- **Öffnen:** Klick auf eine Projektzeile. Die Zeile wird markiert, die Bubbles starten
  nacheinander, die nächste an der Zeile zuerst. Der alte Inhalt blendet aus, der neue ein,
  bevor die Bubbles landen.
- **Wechseln:** Ein Klick auf ein anderes Projekt sortiert direkt um.
- **Zurück:** Klick auf die Zurück-Bubble über der Projekt-Kachel, auf das aktive Projekt oder
  `Esc`.
- **Projekt-Kachel:** Ihre Unterkante bleibt stehen, die Oberkante fährt um ein Achtel der Höhe
  nach unten. Dieses Achtel enthält die Zurück-Bubble und den Abstand darunter. Die Projektzeilen
  rücken mit: die oberste um das volle Achtel, die unterste gar nicht. Auf dem Heimweg wartet die
  Kachel 240 ms (`backHoldMs`), bevor sie wächst, außer sie ist noch im Flug.
- **Zurück-Bubble:** Orange, im hellen Thema mit dunkler Schrift, im dunklen als tiefer Ton mit
  oranger Linie (`.tile-back`). Beim Öffnen wischt die Farbe von rechts herein, der Pfeil fliegt an
  seinen Platz, und die Buchstaben steigen nacheinander auf. Auf dem Heimweg verlässt alles die
  Bubble nach links (360 ms, `backExitMs`), während die Kachel darüberwächst. Die Zeiten der Teile
  stehen in `BackBubble.tsx`. Ein Projektwechsel spielt nichts neu ab.
- **Doppelklick auf „Zurück“:** Mausklicks auf dieselbe Stelle werden bis zum Ende des Flugs
  (890 ms) verworfen. Sonst träfe der zweite die erste Projektzeile, die dorthin wächst. Ein Klick
  an anderer Stelle beendet die Sperre sofort.
- **Klick im Flug:** Die Bubbles biegen von dort, wo sie sind, zum neuen Ziel ab, ohne Versatz.
  Bei drei schnellen Klicks A, B, C wird B nie gezeigt.
- **Abtretende Bubbles:** `stats` und `social` haben keine Rolle; andere fehlen in manchen
  Projekten. Sie blenden dort aus, wo sie stehen. Wer mindestens 500 ms weg war, erscheint ohne
  Flug am neuen Platz; wer früher zurückgerufen wird, dreht in der Luft um.
- **Beim Laden:** Bis die Eintritts-Animation vorbei ist (1,4 s), bewirkt ein Projekt-Klick nichts.
  Mit „Bewegung reduzieren“ gilt diese Sperre nicht.
- **Bewegung reduzieren:** Die Kästen wechseln ohne Flug den Platz, die Inhalte blenden über.
  Die Zurück-Bubble erscheint und verschwindet sofort, und die Projekt-Kachel wartet nicht.
- **Fenster über 1024 px ziehen:** In beide Richtungen geht es zur Startseite, ein offenes
  Fenster schließt sich. Der Chat-Verlauf bleibt; seine Scroll-Position steht danach am Anfang.
- **Wetter-Video:** Es pausiert, solange ein Projekt das Ziel ist.

Zeiten (`RESORT` in `src/lib/animations.ts`):

| Was                                          | Wert           |
| -------------------------------------------- | -------------- |
| Flugdauer je Bubble                          | 650 ms         |
| Versatz zwischen den Bubbles                 | 55 ms          |
| Alter Inhalt aus                             | 150 ms         |
| Abtretende Bubble aus, danach                | 300 ms         |
| Inhaltstausch nach dem Klick                 | 240 ms         |
| Neuer Inhalt ein                             | 250 ms         |
| Projekt-Kachel wartet auf dem Heimweg        | 240 ms         |
| Zurück-Bubble aus                            | 360 ms         |
| Ende des Flugs, dann Ansage für Screenreader | 1135 ms        |
| Kurve                                        | leicht federnd |

### Tastatur und Screenreader

- Die aktive Zeile trägt `aria-pressed` (nur ab 1024 px). Der Fokus bleibt auf der Projektliste;
  stand er auf der Zurück-Bubble oder in einer Rollen-Bubble, geht er auf die Zeile zurück.
- Tab geht von der Projektliste auf die Zurück-Bubble und dann zu den Links. Auf der Startseite
  ist die Zurück-Bubble nicht erreichbar.
- Der Projektinhalt steht für Screenreader zusammenhängend hinter der Projektliste
  (`ProjectSummary`). Die Rollen-Bubbles sind stumm, außer der Link-Bubble.
- Abgetretene Bubbles sind als Ganzes `inert` und verborgen.
- Solange ein Projekt gezeigt wird, ersetzt eine unsichtbare `h1` die der Foto-Bubble.
- Der Wechsel wird einmal angesagt, wenn er zur Ruhe gekommen ist.

---

## Beteiligte Dateien

Unter `src/components/bento/`, wenn nicht anders genannt.

| Datei                        | Rolle                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------ |
| `scenes.ts`                  | Szenen-Tabellen, Rollen, Prüfung `validateScenes`                              |
| `sceneContext.ts`            | Context: Ziel, gezeigtes Projekt, Flug, `open` und `home`                      |
| `BentoGrid.tsx`              | Zustand und Zeitgeber, Versatz, `Esc`, Ansage, Vorladen der Bilder             |
| `BentoCell.tsx`              | Platz der Bubble, Abtreten und Zurückkehren, Farbrolle, `inert`                |
| `roles/RoleLayer.tsx`        | Rollen-Schicht einer Bubble                                                    |
| `roles/roleContent.tsx`      | Inhalte: Vorschau, Worum es geht, Was es kann, Tech-Stack, Link                |
| `roles/roleColors.ts`        | Zuordnung Rolle → Grund (`role-*`) und Projektfarbe → Klasse (`tone-*`)        |
| `ProjectSummary.tsx`         | Projektinhalt für Screenreader                                                 |
| `cells/ProjectsCell.tsx`     | Projektliste                                                                   |
| `BackBubble.tsx`             | Zurück-Bubble über der Projekt-Kachel                                          |
| `src/index.css` (Dateiende)  | Bühne, Kästen, Überblendungen, Farbrollen der Projekte                         |
| `src/lib/animations.ts`      | `RESORT`, `ENTRANCE_MS`                                                        |
| `src/hooks/useMediaQuery.ts` | `DESKTOP_QUERY` (1024 px)                                                      |
| `src/data/portfolio.ts`      | Je Projekt `id`, `tone`, `image`, `imageDark`, `outcome`, `liveUrl`, `repoUrl` |

---

## Szenen

Eine Szene ordnet jeder Bubble einen Platz im 3×3-Feld links der Projekt-Kachel zu, als
`[Spalte, Zeile, Breite, Höhe]`, gezählt ab 0. Fehlt eine Bubble, ist sie in dieser Szene
abwesend. Die Tabellen stehen in `HOME` und `PROJECT_SCENES` in `scenes.ts`.

Die vierte Spalte gehört der Projekt-Kachel: `PROJECTS_SLOT` auf der Startseite,
`PROJECTS_OPEN_SLOT` und darüber `BACK_SLOT` in jeder Projekt-Szene. Eine Zeile ist ein Drittel
der Höhe, ein Achtel der Höhe steht dort also als `3 / 8`.

| Bubble             | Rolle im Projekt       | Mindestgröße |
| ------------------ | ---------------------- | ------------ |
| `name` (Foto)      | V Vorschau             | 2 Felder     |
| `about`            | W Worum es geht        | 2 Felder     |
| `chat`             | K Was es kann          | 2 Felder     |
| `weather`          | T Tech-Stack           | 1 Feld       |
| `status` (Kontakt) | L Link                 | 1 Feld       |
| `stats`, `social`  | keine, treten immer ab | —            |

```
Paranote    Portfolio Site   BPM Trainer   Euromontec   Astgerecht
V V W       W W L            K V V         K K T        W W W
V V W       V V K            K V V         W V V        V V K
K K L       V V K            W W T         W L L        L T K
```

### Eine Anordnung ändern

1. In `PROJECT_SCENES` die vier Zahlen der Bubbles anpassen. Der Schlüssel ist die `id` des Projekts.
2. `npm run dev` und die Konsole ansehen: `validateScenes` meldet jeden Regelverstoß mit
   `console.error` (nur im Entwicklungsmodus).
3. Die Szene bei 1024×768, 1366×650 und 1440×900 ansehen. Die Regeln zählen Felder,
   abgeschnittenen Text sieht nur das Auge.

Die Regeln:

- Das 3×3-Feld ist lückenlos gefüllt, nichts überlappt oder ragt hinaus.
- „Worum es geht“ und „Was es kann“ sind immer dabei.
- „Vorschau“ gibt es nur mit `image`.
- „Link“ steht genau dann drin, wenn das Projekt `liveUrl` oder `repoUrl` hat.
- `stats` und `social` haben keine Rolle und stehen in keiner Projekt-Szene.
- Keine zwei Projekte haben dieselbe Anordnung; jedes Projekt hat eine, keine Szene ist ohne Projekt.

Ein neues Projekt braucht einen Eintrag in `portfolio.ts` und eine Szene. Eine neue Farbe
braucht einen Wert in `ProjectTone`, einen in `TONE_CLASS` und `.tone-<name>` samt
`.dark .tone-<name>` in `index.css`, mit gemessenem Kontrast (mindestens 4,5:1).

---

## Aufbau einer Bubble

```
Hülle            .bento-shell     der bewegte Kasten; Platz aus --c --r --w --h
└─ Fläche        .bento-surface   Grund, Linie, Radius; schneidet ab; blendet Abtretende aus
   ├─ Heimat     .bento-home      die Kachel der Startseite, in ihrer Größe (--hw --hh)¹
   └─ Rolle      .bento-role      der Projekt-Inhalt in der Größe seines Platzes (--rw --rh)
```

- ¹ Ausnahme ist die Projekt-Kachel: Die Höhe ihrer Heimat-Schicht folgt der Hülle.
- Die **Heimat-Schicht** wird nie ausgehängt. In einer Projekt-Szene ist sie unsichtbar und
  `inert`. So überleben Chat-Verlauf, Formular-Eingaben und Video.
- Die **Rollen-Schicht** haben nur die fünf Bubbles mit Rolle. Sie ist immer eingehängt, auf der
  Startseite leer und ausgeblendet.
- Die **Farbrolle** wird getauscht, nie zusätzlich gesetzt: auf der Startseite `tile-*`, in
  einer Projekt-Szene `role-*` mit `tone-*`. Die Heimat-Schicht behält `tile-*`.

---

## Rahmenbedingungen

Wer hier etwas ändert, muss diese Regeln halten:

- Die Polsterung des Rasters sitzt auf einem äußeren Element. Prozentwerte eines absolut
  gesetzten Kastens würden sie sonst mitrechnen.
- Ab 1024 px ist die Bühne `display: block`. Sonst gälte die Tablet-Vorlage weiter.
- Die Regeln für Hülle, Fläche und Schichten stehen am Ende von `index.css` außerhalb jedes
  `@layer`. Auf diesen vier Elementen keine Präfix-Klasse (`lg:`, `dark:`, `hover:` …) für
  `position`, `left`, `top`, `width`, `height` oder `transition` setzen: Sie stünde dahinter
  und gewänne.
- Die Polsterung der Kachel sitzt in den Schichten, nicht auf der Hülle.
- Die Heimat-Schicht bleibt die ganze Projekt-Szene über in ihrer Größe. Sonst springt der Chat
  beim Zurückkehren an den Anfang des Verlaufs. Einzige Ausnahme ist die Projekt-Kachel: Ihre
  Heimat-Schicht folgt der Hülle, damit die Liste in die kürzere Kachel passt.
- Stapelfolge: Bubbles im Flug (10) unter der Zurück-Bubble (15) unter der Projekt-Kachel (20).
- Die Heimat-Komponenten behalten bei jeder Breite und in jeder Szene ihren Platz im
  React-Baum: kein bedingtes Rendern, kein Portal, kein `key`, der von der Szene abhängt.
- Die `tile-*`-Klasse gehört auch an die Heimat-Schicht. Sonst färbt sich der ausblendende Text
  beim Klick schlagartig um. Grund und Linie malt die Fläche.
- Foto- und Wetter-Bubble brauchen einen dunklen Grund (`tile-name`, `tile-weather`), sonst
  blitzt die Seitenfarbe durch. Unter dem ruhenden Foto ist er durchsichtig, weil er sonst am
  geglätteten Rand durchscheint. Auf dem Heimweg bleibt er bis zum Ende des Flugs: Bis dahin ist
  der Kasten größer als das Foto.
- Deckkraft und Schrumpfen abtretender Bubbles liegen auf der Fläche. Auf der Hülle hinterlässt
  Framer Motion eigene Inline-Werte.
- `.theme-switching` nimmt die vier Elemente aus, damit ein Themenwechsel den Flug nicht abbricht.
  Nur der Grund der Flächen bekommt dabei die 200 ms der Seite (`--ground-fade`).
- Die feine Linie der Vorschau liegt über dem Bild (`roleContent.tsx`). Die Linie der Fläche
  läge darunter.
- Kein `container-type` auf Hülle, Fläche oder Schichten. Der einzige Container ist die Bühne.
- Sichtbarer Inhalt steht nie unter `transform: scale`. Skaliert wird nur eine abtretende
  Fläche, deren Inhalt schon ausgeblendet ist.
- Ausblenden (150 ms) und Abtreten (300 ms) stehen nur in `RESORT`. `index.css` bekommt sie als
  Variablen von der Bühne, `GONE_MS` in `BentoCell.tsx` (500 ms) wird daraus berechnet. `swapMs`
  muss mindestens so groß sein wie `fadeOutMs`. Auch `backExitMs` steht nur dort und erreicht
  `index.css` als `--back-exit`.
- Rollen-Inhalte richten ihre Schrift nach der Bühne (`cqw`, `cqh`), damit sie auch in niedrigen
  Fenstern passen.
- Klassennamen für Farbrollen stehen als ganze Zeichenketten im Quelltext. Zusammengesetzte
  Namen wirft Tailwind aus dem Build.
- `src/data/portfolio.ts` bleibt frei von Browser- und Vite-Importen; die Chat-Funktion lädt sie.
