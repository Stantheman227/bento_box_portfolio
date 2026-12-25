# Bubbles sortieren sich je Projekt um — Entwurf

**Datum:** 2026-12-24
**Status:** Von Piotr am 2026-12-24 freigegeben („Freigeben"). Danach ergänzt um seine Angaben zu den Projekt-Adressen und zur Vorschau für BPM Trainer (siehe „Projektliste"). Der Plan liegt vor, das Feature ist auf dem Branch `Stantheman227/bubble-umsortieren` umgesetzt.
**Plan:** `docs/plans/2026-12-24-bubble-umsortieren-plan.md`
**Größe:** Projekt (zentrale Kachel-Komponente, alle acht Kacheln, Raster-CSS, neue Inhalte)

> **Geändert am 2026-12-25:** Die Projekt-Kachel wird in einer Projekt-Szene oben um ein Achtel
> kürzer, darüber steht eine eigene Zurück-Bubble. Der Knopf oben rechts in der Kachel ist
> entfallen, und die Projektzeilen rücken beim Klick nach unten. Gültiger Stand:
> [`../features/bubble-umsortieren.md`](../features/bubble-umsortieren.md).

## Absicht

Piotr will das Bento-Raster beweglich machen. Erster Schritt: Ein Klick auf ein Projekt
öffnet am Desktop kein Fenster mehr. Die Projekt-Kachel bleibt stehen, und die anderen
Bubbles sortieren sich selbst um. Sie gleiten an neue Plätze, ändern ihre Größe und
werden zu Bubbles, die das angeklickte Projekt beschreiben.

Wozu, in Piotrs Worten: Die neue Ansicht „zeigt Kreativität und soll beeindrucken".

## Ziele

- Am Desktop (ab 1024 px) ersetzt das Umsortieren das Projekt-Fenster.
- Dieselben sieben Bubbles werden zu Projekt-Bubbles. Es gibt keine zweite Garnitur,
  die aus dem Nichts erscheint.
- Jedes Projekt hat seine eigene, feste Anordnung: anders als jedes andere Projekt,
  bei jedem Besuch gleich.
- Jede Projekt-Bubble ist groß genug, um ihren Inhalt lesbar zu tragen.
- Ein direkter Wechsel von Projekt zu Projekt sortiert ohne Umweg über die Startseite um.
- Text bleibt in jedem Bild der Bewegung scharf.
- Chat-Verlauf, getippte Formular-Eingaben und das Wetter-Video überleben den Besuch
  einer Projekt-Ansicht.
- Das Vergrößern („Bubble-Expand") ist vollständig entfernt, bei jeder Fensterbreite.

## Nicht-Ziele

- Umsortieren auf Handy und Tablet. Unter 1024 px bleiben Raster und Projekt-Fenster,
  wie sie sind. Sichtbar ändert sich auch dort: Das Vergrößern fällt weg, die Projektliste
  hat fünf Einträge mit Bild statt sieben, und die Wetter-Kachel trägt den Open-Meteo-Hinweis
  samt einem weiteren dunklen Verlauf oben rechts, damit der Link lesbar ist.
- Bubbles mit der Maus ziehen. Das ist ein möglicher späterer Schritt.
- Echte Federphysik. Die Bewegung nutzt eine feste Kurve mit leichtem Überschwingen.
- Verlinkbare Projekt-Ansichten (Adresse je Projekt, Zurück-Taste des Browsers).
- Neue Projekttexte schreiben (siehe „Inhalte, die noch fehlen"). Ausnahme sind die
  zwei Projekte, deren Texte falsch geworden sind: Astgerecht und BPM Trainer bekommen
  einen Vorschlag, den Piotr bestätigt. Screenshots der Live-Seiten gehören zum Bau.
- Der Umbau von 8 auf 6 Kacheln aus `docs/HANDOFF.md`, Abschnitt 3. Piotr hat am
  2026-12-24 entschieden: Die Startseite bleibt bei acht Kacheln.
- Ein Test-Framework einführen. Das Projekt hat keins; geprüft wird mit `build`, `lint`
  und im Browser.

## Anti-Ziele

- Gestreckter oder verschmierter Text während der Bewegung.
- Eine Projekt-Ansicht, die leerer wirkt als das Fenster, das sie ersetzt: große
  Farbflächen mit zwei Zeilen Text.
- Eine Bewegung, die hektisch wirkt oder länger als etwa eine Sekunde dauert.
- Jede sichtbare Änderung an den Layouts unter 1024 px, über den Wegfall des
  Vergrößerns, die Projektliste (fünf Einträge mit Bild statt sieben) und den
  Open-Meteo-Hinweis mit seinem dunklen Verlauf oben rechts in der Wetter-Kachel hinaus.
- Verlorener Chat-Verlauf oder verlorene Formular-Eingaben.

## Ausgangslage

| Baustein                                | Heute                                                                                                                                                                                                                                                                                            |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/index.css` (`.bento-grid`)         | Ab 1024 px ein festes Raster aus 4 Spalten × 3 Zeilen über `grid-template-areas`. Darunter 1 bzw. 2 Spalten mit Zeilenhöhe nach Inhalt. Abstand 12, 16 oder 20 px je nach Breite.                                                                                                                |
| `src/App.tsx`                           | Acht Kacheln: `name` (1×2), `stats`, `weather`, `about` (2×1), `chat`, `social`, `status`, `projects` (Spalte 4, alle Zeilen). Flex-Richtung und Farbklasse (`tile-*`) stehen pro Kachel hier. `name` und `weather` haben keine `tile-*`-Klasse.                                                 |
| `src/components/bento/BentoCell.tsx`    | Kachel-Hülle. Sie setzt die Polsterung für alle Kacheln (`p-5 lg:p-4 xl:p-6`); nur die Foto-Kachel hebt sie auf. Rund 355 ihrer 473 Zeilen dienen allein dem Vergrößern (Ghost, `clip-path`, Knopf, Escape, `inert`).                                                                            |
| Kachel-Inhalte (`cells/*.tsx`)          | Für eine Größe geschrieben; nur die Wetter-Kachel hat zusätzlich ein Layout für die große Ansicht. Schriftgrößen folgen dem Fenster (der Breite, beim Wetter der Höhe), nie der Kachel. Sechs der acht geben Fragmente zurück und verlassen sich auf die Hülle als Polster- und Flex-Elternteil. |
| `src/components/modal/ProjectModal.tsx` | Fenster im macOS-Stil mit Beschreibung, Features, Technik und Links.                                                                                                                                                                                                                             |
| `src/data/portfolio.ts`                 | Sieben Projekte, von denen fünf bleiben (siehe „Projektliste"). Je Projekt: Beschreibung (109 bis 155 Zeichen), vier Features, drei Technik-Namen, optional Bild und Links. Ein Bild hat nur Paranote. Zwei Projekte sind Platzhalter (`verified: false`) ohne Links.                            |
| Zustand                                 | Chat-Verlauf (`ChatCell`), Formularfelder (`StatusCell`) und das Video (`WeatherCell`) leben nur in den Komponenten. Sie überleben, solange die Komponente nie neu eingehängt wird.                                                                                                              |
| Tests                                   | Keine. CI prüft Typen, Lint und Build.                                                                                                                                                                                                                                                           |

## Was der Besucher erlebt

```
Startseite                          nach Klick auf „Paranote"
name   stats   weather  projects    Vorschau Vorschau Worum     projects
name   about   about    projects    Vorschau Vorschau Worum     projects
chat   social  status   projects    Kann     Kann     Link      projects
```

1. **Klick auf ein Projekt.** Die Projekt-Kachel bleibt stehen, die Zeile des Projekts
   ist markiert. Die Bubbles links setzen sich nacheinander in Bewegung, die nächste
   an der angeklickten Zeile zuerst. Unterwegs blendet ihr alter Inhalt aus, ihre Farbe
   wechselt, und der neue Inhalt blendet ein, bevor sie landen.
2. **Klick auf ein anderes Projekt.** Die Projekt-Bubbles sortieren sich direkt in die
   Anordnung des neuen Projekts um. Die „Tech-Stack"-Bubble bleibt dieselbe Bubble und
   wandert an ihren neuen Platz.
3. **Zurück.** Ein Klick auf das aktive Projekt, der Zurück-Knopf oder `Esc` sortiert
   zur Startseite zurück.
4. **Zweiter Klick mitten im Flug.** Die Bubbles brechen nicht ab und springen nicht.
   Sie biegen von dort, wo sie gerade sind, zum neuen Ziel ab.

## Aufbau

### Szenen und Koordinaten

Eine **Szene** ist eine Tabelle: Sie ordnet jeder der sieben Bubbles einen Platz im
3×3-Feld zu, als vier Zahlen (Spalte, Zeile, Breite, Höhe), oder markiert sie als
abwesend. Es gibt die Szene „Startseite" und eine Szene je Projekt.

Die Szenen-Daten liegen in einer eigenen Datei unter `src/components/bento/`. Sie
gehören nicht in `src/data/portfolio.ts`, weil diese Datei auch von der Chat-Funktion
(`api/chat.ts`) geladen wird und nur Fakten enthalten soll.

Ab 1024 px wird das Raster zur Bühne. Jede Bubble ist dort ein absolut gesetzter
Kasten, dessen Lage und Größe aus den vier Zahlen berechnet werden. Wechselt die
Szene, ändern sich nur die Zahlen, und der Browser bewegt den echten Kasten. Sichtbarer
Inhalt wird nie skaliert. Die Startseiten-Anordnung ist dabei dieselbe wie heute, auf
den Pixel genau. Sichtbar ändern sich auf der Startseite nur der fehlende Vergrößern-Knopf,
die Projektliste (fünf Einträge mit Bild statt sieben) und die Wetter-Kachel (Open-Meteo-Hinweis
und ein weiterer dunkler Verlauf oben rechts, damit der Link lesbar ist).

Eine abwesende Bubble fliegt nicht. Sie blendet dort aus, wo sie zuletzt stand; ihr
Farbwechsel wartet, bis sie ausgeblendet ist. Kehrt sie nach mindestens 500 ms Abwesenheit
zurück, wird sie ohne Flug an ihren neuen Platz gesetzt. Wird sie früher zurückgerufen, ist
sie noch sichtbar und dreht in der Luft um. Das gilt auch beim direkten Wechsel
von Projekt zu Projekt, wenn eine Rolle im nächsten Projekt fehlt oder dazukommt.

Welche Szene das Ziel ist, hält ein Kontext in `BentoGrid`, der den heutigen
`BentoExpandContext` ersetzt. Er kennt nur das Ziel und sperrt nichts: Ein zweiter
Klick setzt einfach ein neues Ziel.

### Die Bubble: Hülle, Heimat-Schicht, Rollen-Schicht

Jede der sieben Bubbles besteht aus drei Teilen:

- **Hülle.** Der bewegte Kasten. Sie trägt Grundfarbe, Radius und die feine Linie der
  Nachtfassung und schneidet ihren Inhalt ab. Ihre Farbe kommt aus genau einer
  Farbrolle: auf der Startseite die ihrer Kachel, in einer Projekt-Szene die ihrer
  Rolle. Die Rolle wird getauscht, nie zusätzlich gesetzt.
- **Heimat-Schicht.** Enthält die heutige Kachel-Komponente. Sie wird nie ausgehängt
  und bleibt immer in ihrer Startseiten-Größe, auch während die Hülle woanders ist.
  In einer Projekt-Szene ist sie ausgeblendet, nicht per Tastatur erreichbar und für
  Screenreader stumm. Polsterung, Flex-Klassen und das Deko-Icon ziehen von der Hülle
  in diese Schicht um. Sie trägt außerdem dauerhaft die `tile-*`-Klasse ihrer Kachel,
  damit ihr Text seine Akzentfarbe behält, während die Hülle schon umfärbt.
- **Rollen-Schicht.** Zeigt den Projekt-Inhalt der Rolle, die diese Bubble spielt. Sie
  hat immer die Größe ihres Zielplatzes, damit Text weder während des Flugs noch beim
  Ausblenden neu umbricht.

Die Heimat-Schicht muss bei jeder Fensterbreite an derselben Stelle im Komponentenbaum
sitzen. Sonst hängt React den Chat neu ein, sobald jemand das Fenster über 1024 px
zieht, und der Verlauf ist weg.

### Projektliste

Piotr hat am 2026-12-24 entschieden: „OMR Dashboard" und „KI-Chatbot" kommen aus der
Liste. Beide sind Platzhalter (`verified: false`) ohne Bild, Live-Seite und Link. Es
bleiben Paranote, Portfolio Site, BPM Trainer, Euromontec und Astgerecht.

Piotrs Angaben vom 2026-12-24 zu den Adressen, am selben Tag im Browser nachgesehen:

| Projekt     | Stand                                                                                                                  | Folge                                                                                                                                                                                                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Paranote    | `https://paranote.de` ist live; `https://github.com/piotrgosiewski/paranote` antwortet mit 404 (geprüft am 2026-12-25) | Der Repository-Link ist aus `portfolio.ts` entfernt. Die Link-Bubble zeigt nur paranote.de.                                                                                                                                                                               |
| Rope Robin  | heißt jetzt **Astgerecht**, `https://astgerecht.de` ist live (Baumpflege in Hamburg)                                   | Titel und Adresse ändern sich. Beschreibung und Features in `portfolio.ts` nennen noch Industrieklettern und eine IRATA-Zertifizierung; die Seite zeigt Baumpflege mit anderen Abschlüssen. Die Texte brauchen eine neue Fassung, die Piotr bestätigt.                    |
| Euromontec  | `https://euromontec.de`, unverändert                                                                                   | keine                                                                                                                                                                                                                                                                     |
| BPM Trainer | die Domain ist leer; `https://bpmtrainer.com` lädt nicht (Zertifikat passt nicht zur Adresse)                          | Der Link in `portfolio.ts` führt ins Leere und muss raus; BPM Trainer hat keine Link-Bubble. Die Vorschau kommt aus Piotrs Design-Canvas „BPMTrainer app design" (`https://claude.ai/artifact/FEhvSMnLApF5uN72A1MRDq`), Farbrichtung **A, Tinte und Rosé** (Piotrs Wahl). |

**Vorschau für BPM Trainer.** Die Screens des Canvas sind eigenständiges HTML. Sie
werden ausgelesen und zu einem Bild gerendert; ein Probelauf am 2026-12-24 hat das
bestätigt. Er liegt nicht mehr im Repository; die Vorschau entsteht mit
`scripts/render-bpm-preview.py`. Dabei gilt:

- Zwei bis drei Handy-Screens nebeneinander, zum Beispiel „Coach, Antwort", „Läufe"
  und „Lauf-Detail".
- Im hellen Modus die hellen Screens, in der Nachtfassung die dunklen. Seite A hat
  zwei dunkle Screens („Coach, dunkel", „Läufe, dunkel").
- Es sind Entwürfe, keine Aufnahmen einer laufenden App. Die Bubble sagt das, etwa mit
  der Kategorie „App-Design", und behauptet kein fertiges Produkt (meine Festlegung).
- Handy-Screens sind hoch. BPM Trainer braucht deshalb eine hohe oder quadratische
  Vorschau, kein flaches Band.

### Rollen

Meine Festlegung, welche Bubble welche Rolle spielt (eine Tabelle, leicht zu ändern):

| Bubble             | Rolle im Projekt | Zeigt                                                                 | Mindestgröße |
| ------------------ | ---------------- | --------------------------------------------------------------------- | ------------ |
| `name` (Foto)      | Vorschau         | Screenshot des Projekts mit Titel und Kategorie darüber               | 2 Felder     |
| `about`            | Worum es geht    | Titel, Beschreibung, optional eine Ergebnis-Zeile                     | 2 Felder     |
| `chat`             | Was es kann      | die Feature-Liste                                                     | 2 Felder     |
| `weather`          | Tech-Stack       | die Technik als Pillen                                                | 1 Feld       |
| `status` (Kontakt) | Link             | Live-Adresse und Repository                                           | 1 Feld       |
| `stats`, `social`  | keine            | treten in jeder Projekt-Szene ab und kehren auf der Startseite zurück | —            |

Regeln für jede Projekt-Anordnung:

- Sie füllt das 3×3-Feld lückenlos und ohne Überlappung.
- „Worum es geht" und „Was es kann" sind immer dabei.
- „Vorschau" gibt es nur mit Bild. Eine große Farbfläche mit zwei Zeilen Text wäre
  genau das Anti-Ziel.
- „Link" fehlt bei einem Projekt ohne erreichbare Adresse. Das betrifft BPM Trainer.
- „Tech-Stack" darf fehlen; dann zeigt „Worum es geht" die Technik als Zeile.
- Die Mindestgröße zählt in Feldern, entscheidend ist aber die Höhe. Liegt „Worum es
  geht" oder „Was es kann" flach auf nur einer Feldhöhe (2×1), braucht die Rolle eine
  breite Variante, zum Beispiel eine zweispaltige Liste. Geprüft wird in Pixeln beim
  kleinsten unterstützten Fenster, nicht nur in Feldern.
- Keine zwei Projekte haben dieselbe Anordnung.
- Eine Prüfung im Entwicklungsmodus meldet jede Anordnung, die eine dieser Regeln verletzt.

Vorschlag für die fünf Anordnungen (V Vorschau, W Worum, K Kann, T Tech-Stack,
L Link). Er wird im Browser nach Augenmaß abgestimmt:

```
Paranote    Portfolio Site   BPM Trainer   Euromontec   Astgerecht
V V W       W W L            K V V         K K T        W W W
V V W       V V K            K V V         W V V        V V K
K K L       V V K            W W T         W L L        L T K
```

### Farbe

Meine Festlegung:

- Jedes Projekt nennt eine Farbrolle. Die Rolle hat einen Wert für hell und einen für
  die Nachtfassung, nach dem Muster der vorhandenen `tile-*`-Rollen in `src/index.css`.
- Textlastige Bubbles („Worum es geht", „Was es kann") stehen auf neutral dunklem
  Grund und tragen die Projektfarbe nur als Akzent. Weiße Fließschrift auf Orange,
  Himmelblau oder Pink verfehlt im hellen Modus den Kontrast 4,5:1.
- Plakative Bubbles (Vorschau ohne Bild, Link, Tech-Stack) dürfen die Projektfarbe
  als Grund tragen.
- Die Projektfarben aus `portfolio.ts` (`color`) taugen nicht durchgehend als
  Bubble-Grund. Die meisten sind dunkle Marinetöne, die auf dem Nachtgrund kaum zu
  sehen sind (Kontrast 1,2 bis 1,6).
- Jeder neue Farbwert wird für beide Fassungen gemessen, wie beim Darkmode.
- Die Zuordnungen der Farbrollen (Rolle → Grund, Projektfarbe → Klasse) stehen in
  `src/components/bento/roles/roleColors.ts`.

### Bewegung

Startwerte aus dem Wegwerf-Test, im Browser nachzustimmen:

| Was                          | Wert                                                                                                              |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Flugdauer je Bubble          | etwa 650 ms                                                                                                       |
| Versatz zwischen den Bubbles | etwa 55 ms, nächste an der angeklickten Zeile zuerst                                                              |
| Kurve                        | leichtes Überschwingen, das nicht sichtbar in die Projekt-Kachel ragt                                             |
| Alter Inhalt aus             | sofort, etwa 150 ms                                                                                               |
| Neuer Inhalt ein             | ab etwa 240 ms nach dem Klick, etwa 250 ms lang                                                                   |
| Abtretende Bubbles           | ihr Inhalt blendet aus, dann blendet die Hülle aus und schrumpft dabei leicht; sie kehren nach den anderen zurück |
| Zweiter Klick im Flug        | kein Versatz, damit keine Bubble in der Luft stehen bleibt                                                        |

- Das Schrumpfen abtretender Bubbles ist die einzige Skalierung. Sie trifft nur Hüllen,
  deren Inhalt schon ausgeblendet ist.
- Fliegende Bubbles liegen über ruhenden.
- Schnelle Klickfolge A, B, C zeigt A und dann C. Es stauen sich keine Inhalte.
- „Bewegung reduzieren" im System: Die Kästen wechseln ohne Flug den Platz, die
  Inhalte blenden über.
- Bis die Eintritts-Animation beim Laden vorbei ist (rund 1,4 s), lösen Projekt-Klicks
  kein Umsortieren aus.
- Vorschaubilder werden geladen und entpackt, bevor sie das erste Mal gebraucht werden.

### Navigation und Barrierefreiheit

- Die Zeilen der Projekt-Kachel verschieben sich durch nichts, was beim Klick erscheint.
  Der Zurück-Knopf sitzt oben rechts in der Projekt-Kachel, wo bisher der
  Vergrößern-Knopf saß (meine Festlegung).
- Das aktive Projekt ist sichtbar markiert und für Screenreader als gewählt ausgezeichnet.
  Diese Auszeichnung gilt nur am Desktop; darunter öffnet derselbe Knopf das Fenster.
- Der Fokus bleibt auf der Projektliste. `Esc` führt zur Startseite zurück.
- Der Name jeder Bubble (`aria-label`) folgt ihrer Rolle. Ein Bereich „Wetter in
  Hamburg" darf nicht den Tech-Stack enthalten.
- Lesereihenfolge (meine Festlegung): Die Reihenfolge im Dokument bleibt, wie sie ist,
  damit sich unter 1024 px nichts ändert. Sie passt aber zu keiner Projekt-Anordnung.
  Deshalb steht der Projektinhalt für Screenreader einmal zusammenhängend direkt hinter
  der Projektliste: Titel, Beschreibung, Features, Technik. Die sichtbaren
  Rollen-Bubbles sind für Screenreader stumm, mit Ausnahme der Link-Bubble. Sie folgt
  im Dokument ohnehin auf die Projektliste und bleibt per Tastatur erreichbar.
- Abgetretene Bubbles sind als Ganzes verborgen, nicht nur ihr Inhalt. Sonst bleiben
  leere benannte Bereiche stehen.
- Der Wechsel wird Screenreadern einmal angesagt, erst wenn er zur Ruhe gekommen ist.
- Die Seite behält in jeder Szene eine erreichbare Hauptüberschrift. Heute steht die
  einzige `h1` in der Foto-Kachel, die in Projekt-Szenen verborgen ist.
- Überquert das Fenster 1024 px in eine der beiden Richtungen, geht es zurück zur
  Startseite, und ein offenes Fenster schließt sich.

### Das Vergrößern fällt weg

- `BentoCell.tsx`: Ghost, `clip-path`-Animation, Knopf, Escape- und `inert`-Logik,
  die Props `expandable` und `tone`, die Sonderplatzierung des Icons für die große Ansicht.
- `expandContext.ts`, die vier Zeitwerte und `WaapiOptions` in `src/lib/animations.ts`.
- `WeatherCell.tsx`: alle Zweige der großen Ansicht samt Stunden- und Tagesvorhersage.
- `docs/features/bubble-expand.md`, `docs/HANDOFF-bubble-expand.md` und die Bilder dazu
  werden durch eine Beschreibung des neuen Verhaltens ersetzt. `ARCHITECTURE.md` wird
  angepasst.

Es bleiben: Eintritts-Animation, Deko-Icons mit ihrem Hover, Farbrollen.

Das gilt bei jeder Fensterbreite. Auf Handy und Tablet entfallen damit der
bildschirmfüllende Chat und die Wettervorhersage, die es nur in der großen Ansicht gab.

Zwei Folgen, die mitgelöst werden:

- **Open-Meteo-Hinweis.** Der Link „Wetterdaten von Open-Meteo" steht heute nur in der
  großen Ansicht. Die Lizenz (CC BY 4.0) verlangt ihn neben den Daten. Er zieht in die
  kleine Wetter-Kachel um (meine Festlegung).
- **Wetter-Video.** Es pausiert heute, sobald eine Kachel wächst. Diese Kopplung
  entfällt. Im Test lief das Umsortieren mit laufendem Video genauso flüssig; das
  Video pausiert nur noch, solange eine Projekt-Szene gezeigt wird, auch wenn die
  Wetter-Bubble darin abwesend ist.

### Unter 1024 px

Die Hülle und ihre Heimat-Schicht gibt es bei jeder Breite, das Verhalten nicht. Unter
1024 px liegt die Heimat-Schicht im normalen Fluss und bestimmt wie heute die Höhe der
Kachel, das Raster bleibt ein CSS-Raster mit `grid-template-areas`, und ein
Projekt-Klick öffnet das Fenster.

## Rahmenbedingungen

Aus der Prüfung am Code. Jede ist am Quelltext belegt oder trat in einem Versuch der
Prüfer auf. Die Versuche liefen an Nachbauten, nicht an der fertigen Kachel; was erst
mit dem neuen Aufbau entsteht, ist als Risiko zu lesen, nicht als gemessener Fehler.

- Die Polsterung des Rasters muss auf ein äußeres Element umziehen. Prozentwerte eines
  absolut gesetzten Kastens beziehen sich auf den Polsterkasten des Elternteils.
- Ab 1024 px steht die Bühne auf `display: block` (statt `grid-template-areas: none`).
  Sonst gilt die Tablet-Vorlage mit sechs Zeilen weiter, und die Zeilen schrumpfen.
- Die Polsterung muss von der Hülle in die Schichten, weil beide Schichten in fester
  Größe in der Hülle liegen und die Hülle sie nur beschneidet.
- Die Heimat-Schicht bleibt die ganze Projekt-Szene über in ihrer Heimatgröße, nicht
  nur im Flug. Sonst springt der Chat beim Zurückkehren an den Anfang des Verlaufs.
- Die `tile-*`-Klasse der Startseite gehört auch an die Heimat-Schicht. Sonst färbt
  sich der noch ausblendende Startseiten-Text beim Klick schlagartig um. Grund und
  Linie malt die Fläche; lägen sie auf der Heimat-Schicht, schiene beim
  Ausblenden die Seitenfarbe durch jede Bubble.
- Die Foto-Kachel hat keinen Grund, die Wetter-Kachel einen fest gesetzten. Beide
  brauchen eine dunkle Grundfarbe, bevor ihr Inhalt ausblendet. Sonst blitzt die
  Seitenfarbe durch die größte Bubble.
- Die Deckkraft der Hülle lässt sich nicht per Klasse steuern, solange Framer Motion
  nach der Eintritts-Animation eigene Inline-Werte für Deckkraft und Transform
  hinterlässt. Dasselbe gilt für das Schrumpfen abtretender Bubbles. Sichtbarkeit per
  Klasse funktioniert.
- Die Regel `.theme-switching *` in `src/index.css` überschreibt 250 ms lang alle
  Übergänge mit `!important`. Ein Themenwechsel im Flug darf den Flug nicht abbrechen.
- Die Übergangs-Klassen der heutigen Hülle (`transition-shadow`,
  `motion-reduce:transition-none`) würden die Bewegung stumm überschreiben.
- Kein `container-type` auf der Hülle. Es würde die festgehaltene Größe der
  Heimat-Schicht zerstören.
- Rollen-Inhalte müssen auch in niedrigen Fenstern passen. Bei 1366×650 ist ein Feld
  nur rund 171 px hoch. Schriftgrößen der Rollen folgen deshalb auch der Höhe.
- Klassennamen für neue Farbrollen müssen als ganze Zeichenketten im Quelltext stehen.
  Zusammengesetzte Namen wirft Tailwind aus dem Build.
- `src/data/portfolio.ts` bleibt frei von Browser-Importen. Neue optionale Felder
  stören die Chat-Funktion nicht; sie liest nur fünf Felder.

## Wege

| Weg                         | Prinzip                                                            | Urteil                                                                                                                                                                                                    |
| --------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Feste Koordinaten**       | Vier Zahlen je Bubble, der Browser bewegt den echten Kasten.       | **Gewählt von Piotr.** Scharfer Text durch die Bauart, die Nachtlinie bleibt exakt, und dieselbe Tabelle kann später ein Mauszeiger beschreiben. Schwäche: rechnet in jedem Bild neu, kein echtes Federn. |
| Framer-Layout               | Das Raster springt, Framer Motion rechnet den Flug per Skalierung. | Verworfen. Scharfer Text nur, solange jeder Inhalt in einer gegenskalierten Schicht liegt. In der Nachtfassung im Flug fast unsichtbar oder mit ungleich dicker Linie.                                    |
| View Transitions            | Der Browser blendet zwischen zwei Zuständen.                       | Verworfen. Ein zweiter Klick lässt den Flug ans Ende springen, keine Feder, kann keinem Mauszeiger folgen.                                                                                                |
| FLIP mit der Animations-API | Raster springt, eigene Steuerung bewegt die Kästen zurück.         | Verworfen. Nach den Korrekturen dieselbe Mechanik wie die Koordinaten, mit rund 250 Zeilen mehr eigener Steuerung.                                                                                        |

**Wegwerf-Test.** Sechs echte Kachel-Inhalte und eine Chat-Attrappe mit 30 Nachrichten
in einem Koordinaten-Raster mit eigener Hülle, 48 Flüge je Lauf:
Chrome 159 bei 120 Hz ließ 6 von 6.658 Bildern aus, Safari 27 bei 60 Hz 7 von 3.351.
Mit vierfach gebremstem Prozessor hakte ein Lauf beim ersten Besuch einzelner
Anordnungen (90 bis 291 ms), die Wiederholung nicht. Die Ursache ist nicht geklärt;
vermutet wird das erste Entpacken der Bilder. Firefox ist ungemessen. Nicht gemessen
sind außerdem der echte Chat (Verlauf, Scroll-Position) und die echte Hülle mit ihrer
Eintritts-Animation. Der Test wurde nicht übernommen und liegt nicht mehr im Repository.

## Entscheidungen

**Von Piotr:**

- Nur Desktop, „bzw. die Ansicht, in der das so klappen würde".
- Das Vergrößern kommt komplett raus.
- Die Bubbles sortieren sich selbst um; je Projekt eine andere Anordnung, die „trotzdem
  Sinn ergibt", also nicht nur sehr kleine Bubbles.
- Fest pro Projekt statt gewürfelt, Startseiten-Bubbles werden zu Projekt-Bubbles,
  überzählige ziehen sich zurück, jede Rolle behält ihre Identität („Passt so").
- Weg 1, feste Koordinaten.
- Die Startseite bleibt bei acht Kacheln.
- Die zwei Platzhalter-Projekte kommen aus der Liste. Es bleiben fünf echte Projekte,
  jedes mit voller Ansicht.

**Von mir festgelegt, bitte beim Lesen prüfen:**

- Welche Bubble welche Rolle spielt, und dass `stats` und `social` abtreten.
- Die Mindestgrößen und Regeln für Anordnungen, samt Vorschlag der fünf Anordnungen.
- Die zwei Platzhalter werden aus `src/data/portfolio.ts` gelöscht, nicht nur
  ausgeblendet. Sie verschwinden damit auch auf Handy und Tablet aus der Liste.
- Vorschau nur mit Bild. Für Euromontec und Astgerecht werden im Bau Screenshots der
  Live-Seiten aufgenommen; Portfolio Site zeigt diese Seite selbst, Paranote hat ein
  Bild, BPM Trainer bekommt eines aus dem Design-Canvas.
- BPM Trainer wird als Entwurf beschriftet, nicht als fertiges Produkt.
- Der Projektinhalt steht für Screenreader zusammenhängend hinter der Projektliste.
- Die Farbregel: eine Farbrolle je Projekt, Text auf neutralem Grund.
- Zurück-Knopf oben rechts in der Projekt-Kachel; kein eigener Link je Projekt.
- Die Wettervorhersage entfällt, der Open-Meteo-Hinweis zieht in die kleine Kachel.
- `docs/HANDOFF.md`, Abschnitt 3, bekommt den Vermerk, dass der Kachel-Abbau entfällt.
  Die Etappen des Chat-Agenten dort bleiben unberührt.

## Dem Bauenden überlassen

- Wie die vier Zahlen zu Lage und Größe werden und wie die Heimat-Schicht ihre Größe hält.
- Womit die Überblendungen laufen, solange ein Themenwechsel sie nicht abbricht.
- Die genaue Kurve, Dauer und der Versatz innerhalb der Startwerte oben.
- Wie die Rollen-Komponenten ihre Größenvarianten wählen.
- Die konkreten Farbwerte der Projekt-Farbrollen, gemessen in beiden Fassungen.
- Wie die Hauptüberschrift in Projekt-Szenen erreichbar bleibt.
- Der Zuschnitt der Dateien.

## Prüfung

- `npm run build` und `npm run lint` laufen durch.
- Unter 1024 px: Vorher-Nachher-Bilder bei 375 und 768 px, hell und dunkel, ohne
  Unterschied außer dem fehlenden Vergrößern-Knopf, der Projektliste (fünf Einträge mit Bild
  statt sieben), dem Open-Meteo-Hinweis und dem dunklen Verlauf oben rechts in der Wetter-Kachel.
- Startseite ab 1024 px: Vorher-Nachher-Bilder bei 1024, 1440 und 1920 px, hell und dunkel,
  ohne Unterschied außer dem fehlenden Vergrößern-Knopf, der Projektliste (fünf Einträge mit
  Bild statt sieben), dem Open-Meteo-Hinweis und dem dunklen Verlauf oben rechts in der
  Wetter-Kachel.
- Jede der fünf Projekt-Szenen bei 1024×768, 1366×650 und 1440×900: kein abgeschnittener Text.
- Zustand: Chat-Nachricht und Formular-Text eingeben, Projekt öffnen, zurück. Beides ist
  da, der Chat steht an derselben Stelle, das Video läuft weiter.
- Klickfolgen: zweiter Klick im Flug, drei schnelle Klicks, Klick während des Ladens,
  Themenwechsel im Flug, Fenster über 1024 px ziehen.
- Tastatur und Screenreader: Fokus, `Esc`, Ansage, keine erreichbaren verborgenen Felder.
- Flüssigkeit: Messung wie im Wegwerf-Test in Chrome und Safari.

## Inhalte, die noch fehlen

Das ist Piotrs Teil und kein Hindernis für den Bau, hebt aber die Wirkung:

- Je Projekt eine Ergebnis-Zeile.
- Bessere Screenshots als die im Bau aufgenommenen, wo Piotr welche hat.
