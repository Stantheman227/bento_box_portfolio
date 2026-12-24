# Darkmode „Nachtfassung" — Entwurf

**Datum:** 2026-12-24
**Status:** Zur Umsetzungsplanung freigegeben am 2026-12-24 (Piotr: „Erst Wetterarbeit committen, dann folgt der Plan")
**Plan:** `docs/plans/2026-12-24-darkmode-plan.md`
**Größe:** Projekt (rund 14 Dateien, jede Kachel betroffen)

## Absicht

Die Seite bekommt einen echten Darkmode. Piotr hat sich am 2026-12-24 anhand einer
Skizze für Richtung B entschieden: **Nachtfassung, Farbe nur als Akzent**. Der
Seitenhintergrund wird fast schwarz, die farbigen Kacheln werden tief abgedunkelt,
und ihre Farbe lebt nur noch im Rand und in den Überschriften weiter.

Warum der Darkmode jetzt kommt, hat Piotr nicht gesagt. Bekannt ist: Der Schalter
existiert bereits, bewirkt aber fast nichts, und wer sein System auf dunkel gestellt
hat, sieht heute eine weiße Seite mit dunklem Projekt-Modal.

## Ziele

- Der vorhandene Schalter „DARK / LIGHT" schaltet die ganze Seite um.
- Dunkel sieht aus wie die freigegebene Skizze B (Farbtabelle unten).
- Hell bleibt unverändert, Pixel für Pixel.
- Kein weißes Aufblitzen beim Laden im Dunkeln.
- Jede Kachel funktioniert in beiden Fassungen, klein und aufgeklappt, auf allen drei
  Layouts (Handy, Tablet, Desktop).
- Aller Text erreicht in der Nachtfassung mindestens 4,5:1 Kontrast (WCAG AA), auch
  die kleinen Nebenzeilen (siehe „Schriftstufen im Dunkeln").

## Nicht-Ziele

- Kein dritter Schalterzustand „System". Der Schalter bleibt zweistufig.
- Keine neuen Inhalte, kein Umbau des Rasters, keine neuen Kacheln.
- Wetterkachel und Porträtfoto bleiben, wie sie sind (siehe Rahmenbedingungen).
- Kein Test-Framework einführen. Das Projekt hat keins: `package.json` hat kein
  Test-Skript, geprüft wird mit `build` und `lint`. Beim Commit laufen über husky und
  lint-staged zusätzlich prettier und eslint.
- Den Kontrast im hellen Modus verbessern. Einige Nebenzeilen sind dort heute schon
  schwach; das bleibt, weil hell unverändert bleiben soll.

## Anti-Ziele

- Die Nachtfassung darf nicht wie ein beliebiges graues Dashboard wirken. Jede Kachel
  muss an ihrer Farbe erkennbar bleiben.
- Der helle Modus darf sich durch den Umbau nicht verändern.
- Keine Farbwerte, die über viele Dateien verstreut sind und beim Feinschliff einzeln
  gesucht werden müssen.

## Ausgangslage

| Baustein                                | Heute                                                                                                                                                                                                                  |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/contexts/ThemeContext.tsx`         | Kennt `light`/`dark`, liest `localStorage` und die Systemeinstellung, setzt die Klasse `dark` auf `<html>`. Schreibt die Wahl schon beim ersten Laden in `localStorage`, auch wenn niemand geklickt hat.               |
| `src/components/ui/ThemeToggle.tsx`     | Textschalter in der Nav: Grundfarbe `text-neutral-mid`, aktiver Zustand und Hover `text-neutral-black`, Trennstrich `text-neutral-light`.                                                                              |
| `tailwind.config.ts`                    | Kein `darkMode`-Eintrag. Tailwind 3.4.17 bindet `dark:`-Klassen damit an die Systemeinstellung, nicht an die Klasse auf `<html>`.                                                                                      |
| `src/index.css`                         | `body { background: #ffffff }` fest verdrahtet.                                                                                                                                                                        |
| `src/App.tsx`                           | Jede Kachel bekommt ihre Farbe als Klasse (`bg-bento-orange`, `bg-bento-sky`, `bg-bento-blue`, `bg-bento-pink`, `bg-neutral-black`, `bg-neutral-light`, `bg-[#161B22]`).                                               |
| Kachelinhalte                           | Weiße Schrift in Abstufungen von `text-white` bis hinunter zu `text-white/30`. Ausnahmen: Kontakt-Kachel mit dunkler Schrift auf Hellgrau, und der Lade-Platzhalter des Chats in `src/App.tsx:30` mit `text-gray-500`. |
| `src/components/bento/BentoCell.tsx`    | Deko-Icon in `text-black/[0.14]`. Prop `tone` (`dark`/`light`) wählt die Farbe des Aufklapp-Knopfs. Die Aufklapp-Animation erzeugt einen „Ghost", der die berechnete Hintergrundfarbe der Kachel kopiert.              |
| `src/components/modal/ProjectModal.tsx` | Einzige Stelle, die schon auf das Theme reagiert, über `useTheme()` und rund zehn `dark ? … : …`-Verzweigungen. Eine verirrte `dark:`-Klasse (Zeile 166) folgt heute dem System statt dem Schalter.                    |
| `index.html`, `public/manifest.json`    | `theme-color` fest `#0A0A0A`, `background_color` fest `#FFFFFF`.                                                                                                                                                       |

## Rahmenbedingungen

- **Laufende Arbeit im Arbeitsverzeichnis.** Der Umbau von der Skills- zur
  Wetterkachel ist noch nicht committet und liegt auf `main`: geändert sind
  `src/App.tsx`, `src/index.css`, `vercel.json` und `vite.config.ts`, neu sind
  `WeatherCell.tsx`, `useWeather.ts`, `lib/weather.ts`, `api/weather.ts` und
  `public/weather/`, und das Löschen von `SkillsCell.tsx` ist vorgemerkt. Der Darkmode
  fasst `App.tsx` und `index.css` ebenfalls an und baut auf diesem Stand auf.
  **Erledigt am 2026-12-24:** Auf Piotrs Anweisung ist die Wetterarbeit als eigener
  Commit `07e3ab5` auf dem Branch `Stantheman227/weather-cell` abgeschlossen. Der
  Darkmode zweigt von dort ab; die Vorher-Screenshots entstehen von diesem Stand.
- **Wetterkachel.** Sie zeigt ein Video mit eigener dunkler Überblendung und weißer
  Schrift. Sie ist in beiden Fassungen identisch.
- **Porträt.** Die Namenskachel ist ein Foto mit dunklem Verlauf und bleibt gleich.
- **Aufklapp-Animation.** Sie darf in beiden Fassungen keinen Farbsprung zeigen, wenn
  der Ghost durch die echte Kachel ersetzt wird.
- **Bewegung.** `useReducedMotion` wird respektiert; ein Farbübergang beim Umschalten
  entfällt bei reduzierter Bewegung.

## Wege

Drei Bauweisen standen zur Wahl.

1. **Farbrollen als CSS-Variablen (gewählt).** Jede Kachel hat vier Rollen:
   Grund, Linie, Akzent, Icon-Ton. Die Werte stehen einmal in `index.css`, für hell
   unter `:root` und für dunkel unter `.dark`. Tailwind bekommt dafür benannte Farben,
   die auf die Variablen zeigen. Komponenten sagen nur noch „Akzent" und wissen nichts
   vom Theme.
   - Vorteil: Alle Farben der Nachtfassung stehen an einer Stelle. Feinschliff heißt,
     eine Zeile zu ändern. Kein React-Rerender beim Umschalten.
   - Nachteil: Auch der helle Modus läuft dann über die Rollen. Dort gilt
     Grund = kräftige Farbe, Akzent = Weiß, Linie = durchsichtig. Das muss sorgfältig
     gegen den heutigen Stand verglichen werden.
2. **`dark:`-Klassen an jedem Element.** `darkMode` einschalten und überall
   `dark:bg-… dark:text-…` ergänzen.
   - Vorteil: Üblich, hell bleibt per Konstruktion unberührt.
   - Nachteil: Rund 150 Stellen in 12 Dateien, die Farbwerte der Nachtfassung sind
     über alle Kacheln verstreut, und eine vergessene Stelle fällt erst beim Hinsehen
     auf. Widerspricht dem dritten Anti-Ziel.
3. **Theme per JavaScript durchreichen**, wie es das Projekt-Modal heute tut.
   - Verworfen: jede Komponente müsste `useTheme()` lesen und verzweigen, und weil die
     Klassen erst in React entstehen, lässt sich das Aufblitzen beim Laden nicht
     verhindern.

**Entscheidung (Claude, von Piotr noch nicht bestätigt):** Weg 1 für die Kacheln.
Zusätzlich wird `darkMode` in Tailwind an die Klasse gebunden, damit die wenigen
Einzelstellen außerhalb der Kacheln (Nav, Schalter, Modal) schlicht `dark:` benutzen
können.

## Gestaltung

### Farbtabelle

Werte der Nachtfassung stammen aus der freigegebenen Skizze. Die Skizze selbst lag
nur im Chat vor und ist nicht im Repo; maßgeblich sind deshalb die Werte in diesem
Abschnitt. Sie sind der Startpunkt, der Feinschliff passiert im Browser.

| Fläche                | Hell (unverändert) | Dunkel: Grund | Dunkel: Linie      | Dunkel: Akzent |
| --------------------- | ------------------ | ------------- | ------------------ | -------------- |
| Seite                 | `#FFFFFF`          | `#09090B`     | –                  | –              |
| Stationen (`stats`)   | `#FB5607`          | `#24130A`     | `#FB5607` bei 40 % | `#FF8A4C`      |
| Projekte (`projects`) | `#3A86FF`          | `#0B1A30`     | `#3A86FF` bei 40 % | `#7DB0FF`      |
| Chat (`chat`)         | `#3B5BFF`          | `#0D1230`     | `#3B5BFF` bei 50 % | `#8C9DFF`      |
| Socials (`social`)    | `#FF006E`          | `#2A0A19`     | `#FF006E` bei 40 % | `#FF5C9D`      |
| About (`about`)       | `#09090B`          | `#141416`     | Weiß bei 10 %      | Weiß           |
| Kontakt (`status`)    | `#F4F4F6`          | `#18181B`     | Weiß bei 10 %      | Weiß           |
| Wetter (`weather`)    | `#161B22`          | `#161B22`     | –                  | –              |
| Name (`name`)         | Foto               | Foto          | –                  | –              |

### Was „Akzent" in einer Kachel heißt

- **Akzentfarbe bekommen:** die großen Überschriften in der Display-Schrift
  (Firmennamen in Stationen, Projekttitel, Social-Namen) und das Kachel-Label im Chat
  („Agent · Live-Demo").
- **Weiß bleiben:** Fließtext, Labels in Mono-Schrift, Pfeile, Chat-Nachrichten,
  Eingabefelder, und der Lade-Platzhalter des Chats.
- **Linie:** 1 px Kontur in der Kachelfarbe. Im Hellen ist sie durchsichtig, damit
  sich an der Kachelgröße nichts ändert.
- **Deko-Icon:** heute Schwarz bei 14 %. Auf dem dunklen Grund wäre es unsichtbar,
  also nimmt es im Dunkeln die Kachelfarbe mit niedriger Deckkraft an. Die
  Einzelüberschreibungen in `App.tsx` (`text-white/[0.12]` bei About,
  `text-black/[0.07]` bei Kontakt) brauchen je einen dunklen Gegenwert.

### Schriftstufen im Dunkeln

Die schwächsten Weiß-Stufen reichen auf den dunklen Gründen nicht für 4,5:1. Der
Prüfer hat nachgerechnet: `text-white/30` kommt auf `#0B1A30` auf etwa 2,7:1,
`text-white/40` auf etwa 3,8:1, `text-white/50` auf etwa 5,2:1. Betroffen sind die
Technik-Zeile und die Tags der Projekte, die Pfeile, der Platzhalter im Chat-Feld und
die Werkzeug-Labels im Chat (`/45`).

**Entscheidung (Claude):** Im Dunkeln wird jede Nebenschrift unter `/50` auf
mindestens Weiß bei 50 % angehoben. Im Hellen bleiben die heutigen Stufen. Weil es im
Hellen drei verschiedene Stufen an nur sieben Stellen sind, bekommt jede Stelle eine
`dark:`-Klasse statt einer eigenen Farbrolle; so bleibt hell per Konstruktion gleich.

### Kontakt-Kachel

Sie ist die einzige helle Kachel und wird im Dunkeln komplett umgedreht. Der
Aufklapp-Knopf muss dort im Dunkeln weiß sein. Das steuert heute die Prop `tone` in
JavaScript; es muss künftig dem Theme folgen.

| Teil                | Hell (unverändert)      | Dunkel                           |
| ------------------- | ----------------------- | -------------------------------- |
| Label „Kontakt"     | `neutral-mid` `#71717A` | Weiß bei 62 %                    |
| Eingabefeld, Fläche | Weiß bei 60 %           | Weiß bei 9 %                     |
| Eingabefeld, Rand   | `#27272A` bei 10 %      | Weiß bei 10 %, im Fokus bei 30 % |
| Eingabetext         | `#09090B`               | Weiß                             |
| Platzhalter         | `#71717A` bei 60 %      | Weiß bei 50 %                    |
| Absende-Knopf       | `#09090B`, Schrift weiß | Weiß, Schrift `#09090B`          |

### Außerhalb der Kacheln

- **Seitenhintergrund** über eine Variable statt fest `#ffffff`.
- **Nav und Schalter:** Im Dunkeln Grundfarbe `#A1A1AA`, aktiver Zustand und Hover
  weiß, Trennstrich `#3F3F46`.
- **Projekt-Modal:** behält sein heutiges Aussehen in beiden Fassungen, wird aber von
  den `dark ? … : …`-Verzweigungen auf dieselbe Technik wie der Rest umgestellt.
- **Browser-Oberfläche:** `theme-color` bleibt `#0A0A0A`. Das ist heute schon fast
  der dunkle Seitenhintergrund, und ein Wechsel auf Weiß würde die mobile
  Browserleiste im Hellen verändern. `color-scheme` wird gesetzt, damit Scrollbalken
  und Formularelemente mitziehen.

## Verhalten des Schalters

- Erster Besuch: Die Seite folgt der Systemeinstellung.
- Solange niemand den Schalter benutzt hat, folgt sie dem System auch weiterhin,
  inklusive Wechsel während die Seite offen ist. **(Claudes Vorschlag. Heute wird die
  Systemeinstellung beim ersten Laden eingefroren, weil sie sofort gespeichert wird.)**
- Nach einem Klick gilt die eigene Wahl und bleibt über Besuche hinweg gespeichert.
- Die Wahl wird unter einem neuen Schlüssel gespeichert; der alte Eintrag
  `localStorage.theme` wird ignoriert. Grund: Er wurde bisher bei jedem Besuch ohne
  Klick geschrieben und lässt sich nicht von einer echten Wahl unterscheiden.
  **(Claudes Entscheidung.)**
- Das Theme wird gesetzt, bevor die Seite gezeichnet wird: ein kleines Inline-Skript
  im `<head>` von `index.html` liest dieselbe Quelle wie `ThemeContext` und setzt die
  Klasse. Beide müssen dieselbe Regel anwenden.
- Umschalten blendet die Farben kurz über (rund 200 ms), ohne Übergang bei reduzierter
  Bewegung. **(Claudes Vorschlag.)**

## Betroffene Dateien

| Datei                                                                | Änderung                                                                                                                     |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `tailwind.config.ts`                                                 | `darkMode` an die Klasse binden; Farbrollen als benannte Farben.                                                             |
| `src/index.css`                                                      | Variablen für Seite und Kacheln, hell und dunkel; `color-scheme`.                                                            |
| `index.html`                                                         | Inline-Skript gegen das Aufblitzen. `vercel.json` setzt keine Content-Security-Policy, das Skript wird also nicht blockiert. |
| `src/contexts/ThemeContext.tsx`                                      | Nur bei Klick speichern, sonst dem System folgen; neuer Speicherschlüssel.                                                   |
| `src/components/ui/ThemeToggle.tsx`, `src/components/layout/Nav.tsx` | Farben für dunkel, einschließlich Hover und Trennstrich.                                                                     |
| `src/App.tsx`                                                        | Kacheln bekommen ihre Farbrolle statt der festen `bg-…`-Klasse; Icon-Töne; Lade-Platzhalter des Chats.                       |
| `src/components/bento/BentoCell.tsx`                                 | Linie, Icon-Ton, Aufklapp-Knopf themenabhängig; Ghost übernimmt die Linie.                                                   |
| `StatsCell`, `ProjectsCell`, `SocialCell`, `ChatCell`                | Überschriften auf Akzent; Nebenschrift auf die Rolle mit dunklem Mindestwert.                                                |
| `StatusCell`                                                         | Vollständige dunkle Fassung.                                                                                                 |
| `src/components/modal/ProjectModal.tsx`                              | Umstellung der Verzweigungen.                                                                                                |
| `public/manifest.json`                                               | Bleibt hell; das Manifest kennt nur einen Wert.                                                                              |
| `ARCHITECTURE.md`, `README.md`                                       | Abschnitt zum Theme anpassen.                                                                                                |

Unberührt: `NameCell`, `AboutCell` (Schrift ist schon weiß), `WeatherCell`, alles
unter `api/`.

## Prüfung

Es gibt keine automatischen Tests. Geprüft wird so:

1. `npm run build` und `npm run lint` laufen fehlerfrei.
2. Hell gegen den Stand vor dem Umbau: Screenshots auf 375, 768 und 1440 px Breite
   vorher und nachher, kein sichtbarer Unterschied.
3. Dunkel gegen die Farbtabellen dieses Dokuments, auf denselben drei Breiten.
4. Jede Kachel im Dunkeln und im Hellen auf- und zuklappen; kein Farbsprung beim
   Wechsel zwischen Ghost und Kachel.
5. Projekt-Modal in beiden Fassungen, auch über einer aufgeklappten Kachel.
6. Neu laden im Dunkeln mit gedrosselter Verbindung: kein weißer Blitz.
7. Kontrast jeder Schriftstufe (Akzent, Fließtext, Nebenschrift, Platzhalter) auf
   jedem dunklen Grund messen; Ziel 4,5:1.
8. Systemeinstellung umstellen, ohne den Schalter je benutzt zu haben: Seite zieht mit.

## Dem Umsetzer überlassen

- Namen der Variablen und Tailwind-Farben.
- Die Linie. Im Plan entschieden: innerer `box-shadow`, weil er keine Größe ändert,
  dem Radius folgt und in der aufgeklappten Kachel nicht mitscrollt.
- Genaue Deckkraft der Deko-Icons im Dunkeln.
- Feinschliff der Farbwerte, solange Charakter und Kontrastziel halten.
- Ob das Modal über `dark:`-Klassen oder über Variablen umgestellt wird.

## Claudes Entscheidungen zum Gegenprüfen

1. Bauweise: Farbrollen als CSS-Variablen (Weg 1).
2. Die Seite folgt dem System, bis der Schalter das erste Mal benutzt wird.
3. Kurzer Farbübergang beim Umschalten.
4. Wetterkachel und Porträt bleiben unverändert.
5. Kein Test-Framework; Prüfung über Build, Lint und Sichtprüfung im Browser.
6. Ablage dieses Dokuments unter `docs/plans/`, wie beim Projekt-Modal.
7. Nebenschrift wird im Dunkeln auf mindestens Weiß bei 50 % angehoben; hell bleibt.
8. `theme-color` bleibt `#0A0A0A` in beiden Fassungen.
9. Neuer Speicherschlüssel; alte `localStorage.theme`-Einträge werden ignoriert.
10. Die Wetterarbeit wird vor dem Darkmode als eigener Commit abgeschlossen, aber erst
    nach Piotrs ausdrücklichem Ja.

## Abweichungen bei der Umsetzung

Wo die Umsetzung anders entschieden hat als dieses Dokument:

- Die Linie liegt nicht auf dem Ghost. Sie gehört zum Inhalt der Kachel, ist ausgeblendet, solange die Kachel unterwegs ist, und blendet danach wieder ein (150 ms aus, 300 ms ein). Grund: Mit der Linie auf dem Ghost sprang sie beim Wechsel zwischen Ghost und Kachel.
- Deko-Icons im Dunkeln sind schwächer als zuerst gewählt: stats 0,115, projects 0,10, social 0,10 (statt 0,16). Grund: Text, der über einen Icon-Strich läuft, erreicht sonst keine 4,5:1.
- Platzhalter im Kontaktformular im Dunkeln: Weiß bei 54 % statt 50 %. Grund: 4,18:1 über dem Icon-Strich bei 50 %, 4,60:1 bei 54 %.
- Überschriften dimmen beim Überfahren im Dunkeln auf 85 % statt 80 %. Grund: Kontrast.
- Die zwei pulsierenden Statuszeichen im Chat sind im Dunkeln weiß, damit sie am Tiefpunkt der Animation lesbar bleiben.
- Vom Kontrastziel ausgenommen: deaktivierte Bedienelemente und der dekorative Trennstrich „/" im Schalter.
- Bei reduzierter Bewegung wechselt das Theme ganz ohne Überblendung; ein Wechsel durch das System blendet genauso über wie ein Klick.
- Farbblock-Vorschaubilder der Projekte haben im Dunkeln eine feine Kontur.
- Nicht gemessen bzw. nur berechnet: Chat-Verlauf, Sendezustände des Kontaktformulars, Safari, Firefox, echte Geräte.
