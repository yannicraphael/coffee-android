# UX/UI-Audit – Barista (Pass 4A: Kompaktes Audit & Challenge-Punkte)

## Pflicht-Output 1: Kompaktes UI/UX-Audit

### Stärken
* **Klares Mental Model & Daumenzone:** Die Hauptaktionen («Bezug speichern», «Neue Bohne») sitzen konsistent unten in der Daumenzone; die Reihenfolge auf dem Bezug-Bildschirm folgt dem realen Ablauf an der Maschine (Bohne/Getränk → Einstellungen → Ertrag → Bewertung).
* **Visuelle Ruhe & Marken-Konsistenz:** Ein eigenständiges, warmes Farb- und Typografie-System («Crema»-Theme) mit klarem Unterschied zwischen Hauptaktion und zerstörerischem Löschen (Rostbraun + Papierkorb-Symbol) sowie eigenen, einheitlichen Symbolen (`Icon.jsx`) und Illustrationen (`Drawings.jsx`).
* **Gute Mikro-Interaktionen & Schutzmechanismen:** Scroll-sichere Plus/Minus-Tasten (`press.js`), 5-Sekunden-«Rückgängig» beim Löschen und Verwerfen von Formularen, einheitliche Wisch-Gesten mit Tipp-Alternativen für alle Bottom Sheets sowie sauberes Respektieren von `prefers-reduced-motion`.

### Mängel & Reibung (Verweis auf Fund-IDs `UG-001` bis `UG-026`)

* **Layout & Geometrie:**
  * **Major:** Abgeschnittene Stepper-Beschriftung «Temper…» im Zweier-Raster (`UG-001`), überlappende X-Achsen-Werte im Diagramm «Wann kippt der Geschmack?» (`UG-003`), verdeckte Bohnenzeile/Filter durch Toasts oben (`UG-023`) sowie drohende Umbrüche/Überläufe bei 130 %–200 % Schriftgrösse in Umschaltern (`UG-011`) und der 5er-Bewertungsreihe (`UG-012`).
  * **Minor:** Aufklapp-Pfeil in der Coach-Zeile rutscht allein auf eine neue Zeile (`UG-002`); Tippflächen unter 48 px bei `Segmented` (`UG-006`), Coach-`✕` (`UG-007`), `.info-link` und `.name-suggest .chip` (`UG-008`); statisches `vh` statt `dvh` an drei Stellen (`UG-014`).
* **Kontrast & Accessibility (WCAG 2.2):**
  * **Major:** Reine Farbcodierung ohne Zweitsignal in «So hast du die Packung eingestellt» (`UG-004`) und in Personen-Vergleichen (`UG-005`); Bottom Sheets ohne Fokus-Falle und ohne Fokus-Rückkehr (`UG-016`); fehlendes `scroll-padding` hinter fixierten Leisten (`UG-017`); Kalender-Knopf per Tastatur unerreichbar (`UG-018`); Fehlertexte in Datums-/Zeitpunkt-Feldern nicht semantisch verknüpft (`UG-019`).
  * **Minor / per Skript prüfen:** Platzhalter-Kontrast im Hellmodus (`UG-009`), Trennlinien-/Rahmen-Kontrast (`UG-010`), Fokus-Kontrast im Stepper-Eingabefeld im Dunkelmodus (`UG-021`) sowie hartcodierte Hex-Farben ausserhalb der Design-Tokens (`UG-013`).
* **Tastatur/IME & States:**
  * **Blocker / Major:** Fixierte Tab- und Speichern-Leiste verdecken bei offener Android-Tastatur Ertrag, Zeit und Notiz (`UG-015`); «Änderung speichern» bleibt bei Zukunfts-Zeitpunkt aktiv und reagiert still nicht (`UG-020`).
  * **Minor:** Deaktivierter «Anmelden»-Button erklärt nicht, was fehlt, und zeigt keinen Ladezustand (`UG-022`).
* **Visuelle Typografie & Alltags-Flow:**
  * **Major:** Abgeschnittener Bohnenname im Filter (`UG-024`) und bei langen Unterseiten-Titeln (`UG-025`); stilles Verwerfen ungespeicherter Änderungen beim Bearbeiten eines Bezugs (`UG-026`).

### Explizit entkräftet / Bewusst so lassen
* **Plus/Minus-Tasten in Zweier-Reihen (44 px Optik):** Die effektive Tippfläche ist über `::after` auf 52 px erweitert (`src/styles.css`); bleibt so.
* **Kleine Zahlenfelder in Steppern:** Tippen auf die gesamte Mitte (`.stepper-main`) setzt den Fokus ins Eingabefeld (`src/components/Stepper.jsx`); bleibt so.
* **Flache Wertekarte auf der Bohnen-Seite:** Bewusste Regel «flach = reine Anzeige, Rahmen + Pfeil = antippbar»; fehlender Vorrat wird direkt darunter über «Packungsgrösse eintragen» gelöst.
* **Prädiktive Zurück-Geste & Privacy-Masking:** Gemäss `docs/entscheidungen.md` bewusst geparkt (erst bei Capacitor-Update) bzw. nicht benötigt.

### Blinde Flecken & Abdeckung
* **Fehlende Grundlagen-Dateien:** `CLAUDE.md`, `docs/ui-standards.md` (existiert gemäss `docs/entscheidungen.md` nicht im Repo) und `audit-config.json`.
* **Fehlende Renderings & Messungen:** Keine Screenshots bei 130 %–200 % System-Schriftzoom, keine Screenshots im Hellmodus für Verlauf, Bohnen, Auswertung, Mehr und Sheets, kein Live-Tastatur-Test auf Android sowie keine Python-Kontrastberechnung (alle Kontrastfunde `UG-009`, `UG-010`, `UG-021` sind als `[Wahrscheinlich]` für Pass 5 markiert).
* **Teil-Export:** Laut `EXPORT-MANIFEST` wurde nur `src` exportiert; native Android-Dateien (`android/...`, z. B. `MainActivity.java`, `ThemePlugin.java`) fehlen im Bundle.

---

## Pflicht-Output 2: Challenge-Punkte

1. **Aufbau der Zweier-Reihen bei Dosis & Temperatur (`UG-001`, `UG-011`):** Gemäss Entscheid sollen Wörter nie abgekürzt und nie getrennt werden – «Temperatur» passt aber schon bei normaler Schrift nicht zwischen die Plus/Minus-Tasten. Soll die Beschriftung über die volle Breite der Zelle (über die Tasten) wandern, oder sollen Dosis und Temperatur als zwei volle Zeilen untereinander stehen?
2. **Position der Meldungen / Toasts (`UG-023`):** Oben verdecken Toasts die Bohnenzeile und Filter; unten würden sie die Speichern-Leiste oder Zahlen verdecken. Soll die Meldung kompakt direkt in der Kopfzeile (Titelbereich) erscheinen, oder als schmales Banner über der Speichern-Leiste?
3. **5er-Bewertungsreihe bei grosser Schrift (`UG-012`):** Fünf Wörter nebeneinander («Schlecht» bis «Top») werden bei 130 %–200 % Schriftgrösse zwangsläufig eng. Soll die Bewertung bei grosser Schrift / schmalem Bildschirm auf 2 Zeilen (z. B. 3 + 2 Knöpfe) oder auf eine vertikale Chip-Liste wechseln?
4. **Farbcodierung in Diagrammen (`UG-004`, `UG-005`):** Reichen unterschiedliche Punktformen (z. B. Dreieck/Kreis/Quadrat für sauer/ausgewogen/bitter sowie Kreis/Raute oder Initialen für Yannic/Paloma), um die Regel «Farbe nie allein» ohne visuelle Unruhe einzuhalten?
5. **Tastatur-Verhalten auf `ShotScreen` (`UG-015`):** Wenn die Bildschirmtastatur offen ist, nehmen Tab-Leiste und Speichern-Leiste zusammen 126 px weg. Soll die Tab-Leiste bei fokussiertem Eingabefeld komplett ausgeblendet werden (Standard bei mobilen Formularen), damit die Speichern-Leiste direkt über der Tastatur sitzt und genug Platz für Ertrag und Notiz bleibt?

# UX/UI-Audit – Barista (Pass 4B: Priorisiertes Backlog & ID-Prüfung)

## Pflicht-Output 3: Priorisiertes UX/UI-Backlog («Heute vs. Neu»)

| ID | Prio | Nachweis | Wo (Screen & Datei) | Heute | Neu | Aufwand |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UG-015** | P0 | `[Belegt]` | Bezug (`src/styles.css`, `src/screens/ShotScreen.jsx`) | Fixierte Tab- und Speichern-Leiste (zusammen 126 px) wandern über die Bildschirmtastatur und verdecken Ertrag, Zeit und Notiz *(bekannt: P1-19, P1-20)*. | Tab-Leiste bei offener Tastatur ausblenden und das fokussierte Feld sauber in den sichtbaren Bereich über der Speichern-Leiste scrollen. | Mittel |
| **UG-023** | P0 | `[Belegt]` | Bezug, Verlauf, alle Screens (`src/styles.css`, `src/components/Toast.jsx`) | Meldungen (Toasts) schweben bis zu 5 s am oberen Rand und verdecken Bohne, Filter und «wartet auf Bewertung» *(bekannt: P1-08)*. | Meldungen kompakt in der Kopfzeile oder an einer freien Stelle platzieren, ohne interaktive Elemente zu verdecken. | Mittel |
| **UG-001** | P1 | `[Belegt]` | Bezug, Standardrezept (`src/styles.css`, `src/screens/ShotScreen.jsx`) | Im Zweier-Raster wird «Temperatur» schon bei normaler Schriftgrösse zu «Temper…» abgeschnitten *(bekannt: P1-02)*. | Beschriftung über die volle Breite der Zelle setzen oder Felder bei Platzmangel untereinander anordnen – nie abkürzen. | Klein |
| **UG-003** | P1 | `[Belegt]` | Auswertung (`src/components/AnalysisCharts.jsx`) | In «Wann kippt der Geschmack?» überlappen sich rechts die letzten beiden Achsenwerte (`1:3.0` und `1:3.2`). | Schrittweite der X-Achse so wählen oder den vorletzten Tick ausblenden, dass keine Zahlen ineinanderlaufen. | Klein |
| **UG-004** | P1 | `[Belegt]` | Auswertung (`src/components/AnalysisCharts.jsx`) | In «So hast du die Packung eingestellt» werden sauer, ausgewogen und bitter nur über Farbe unterschieden *(bekannt: P1-09)*. | Zusätzliches Form-Signal (z. B. Dreieck, Kreis, Quadrat) in Punkten und Legende verwenden. | Klein |
| **UG-005** | P1 | `[Belegt]` | Auswertung (`src/components/AnalysisCharts.jsx`, `src/components/MonthBars.jsx`) | Personen-Vergleiche («Ihr zwei», «Was trinken wir?», Monatsbalken) unterscheiden Yannic und Paloma nur über Farbe *(bekannt: P1-10)*. | Zweitsignal ergänzen (z. B. unterschiedliche Punktformen, Muster oder Kürzel). | Mittel |
| **UG-016** | P1 | `[Belegt]` | Alle Bottom Sheets (`src/components/Sheet.jsx`) | Offene Fenster haben keine Fokus-Falle und geben den Fokus beim Schliessen nicht an den Auslöser zurück. | Fokus im offenen Fenster halten (`Tab`/`Shift+Tab`) und beim Schliessen zum ursprünglichen Element zurückkehren. | Mittel |
| **UG-020** | P1 | `[Belegt]` | Bezug bearbeiten (`src/screens/ShotScreen.jsx`) | Bei einem Zeitpunkt in der Zukunft bleibt «Änderung speichern» visuell aktiv, reagiert beim Tippen aber still nicht. | Knopf deaktivieren (mit Hinweis) oder beim Tippen klar zum Fehlerfeld scrollen und melden. | Klein |
| **UG-026** | P1 | `[Belegt]` | Bezug bearbeiten (`src/App.jsx`, `src/screens/ShotScreen.jsx`) | «Abbrechen» oder die Zurücktaste verwerfen Änderungen beim Bearbeiten eines Bezugs still *(bekannt: P3-15)*. | Wie bei allen anderen Formularen «Verworfen · Rückgängig» (5 s) anzeigen, wenn etwas geändert wurde. | Mittel |
| **UG-002** | P2 | `[Belegt]` | Bezug (`src/components/CoachLine.jsx`, `src/styles.css`) | Der Aufklapp-Pfeil in der Hinweiskarte rutscht bei wenig Platz allein auf eine neue Zeile unter «Nach deiner Bewertung». | Text und Pfeil sauber in einer Flex-Zeile oder mit festem Abstand halten, damit der Pfeil nie einsam umbricht. | Klein |
| **UG-006** | P2 | `[Belegt]` | Alle Umschalter (`src/styles.css`) | Knöpfe in `Segmented` sind nur 44 px hoch statt der eigenen 48-px-Vorgabe *(bekannt: P1-13)*. | Mindesthöhe auf 48 px erhöhen. | Klein |
| **UG-007** | P2 | `[Belegt]` | Bezug (`src/styles.css`) | Der `✕`-Knopf der Hinweiskarte ist nur 44 px breit *(bekannt: P1-14)*. | Breite auf 48 px erhöhen. | Klein |
| **UG-008** | P2 | `[Belegt]` | Bohnen-Formular (`src/styles.css`) | «Warum?»-Link (`.info-link`) und Namensvorschläge (`.name-suggest .chip`) sind nur 44 px hoch. | Mindesthöhe auf 48 px erhöhen. | Klein |
| **UG-009** | P2 | `[Wahrscheinlich]` | Formulare (`src/styles.css`) | Platzhaltertext im Hellmodus liegt durch `opacity: 0.85` auf `--muted` voraussichtlich unter 4.5:1 Kontrast *(bekannt: P1-11; in Pass 5 per Skript prüfen)*. | `opacity` entfernen oder dunklere Textfarbe wählen, bis 4.5:1 erreicht ist. | Klein |
| **UG-010** | P2 | `[Wahrscheinlich]` | Formulare, Bezug (`src/styles.css`) | Trennlinien zwischen Steppern und Eingabefeld-Rahmen (`--line`) sind sehr blass und voraussichtlich unter 3:1 Kontrast *(bekannt: P1-12; in Pass 5 per Skript prüfen)*. | Rahmen-/Trennlinienfarbe leicht abdunkeln (hell) bzw. aufhellen (dunkel), damit UI-Grenzen klar erkennbar sind. | Klein |
| **UG-011** | P2 | `[Wahrscheinlich]` | Auswertung, Mehr (`src/styles.css`) | 3-teilige Umschalter nutzen `white-space: nowrap` und können bei 130 %–200 % Schriftgrösse überlaufen *(bekannt: P1-04)*. | Umbruch erlauben oder bei grosser Schrift auf horizontales Scrollen / 2 Zeilen ausweichen. | Klein |
| **UG-012** | P2 | `[Wahrscheinlich]` | Bewerten (`src/styles.css`) | 5 Wort-Knöpfe in einer Zeile werden bei grosser Schrift sehr eng; zudem liegen alte Stilregeln der 1–10-Skala in `styles.css` *(bekannt: P1-06, P1-17)*. | Überholte `.rate`-Regeln bereinigen und bei schmalem Bildschirm / grosser Schrift sauberen Umbruch (z. B. 2 Zeilen) ermöglichen. | Klein |
| **UG-017** | P2 | `[Belegt]` | Alle Screens (`src/styles.css`) | Fehlendes `scroll-padding` auf `html`: Fokussierte Elemente können beim Durchtabben hinter fixierten Leisten verschwinden. | `scroll-padding-top` und `scroll-padding-bottom` passend zu Kopf-, Speichern- und Tab-Leiste setzen. | Klein |
| **UG-018** | P2 | `[Belegt]` | Datumsfeld (`src/components/DateField.jsx`) | Kalender-Knopf hat `tabIndex={-1}` und ist per Tastatur nicht erreichbar. | `tabIndex={-1}` entfernen und Tastatur-Fokus am Kalender-Auslöser sichtbar machen. | Klein |
| **UG-019** | P2 | `[Belegt]` | Datums- & Zeitpunkt-Felder (`src/components/DateField.jsx`, `src/screens/ShotScreen.jsx`) | Fehlertexte sind nicht per `aria-describedby` oder `role="alert"` verknüpft und werden von Screenreadern nicht angesagt. | Fehlertexte mit eindeutiger ID per `aria-describedby` am Feld verknüpfen und mit `role="alert"` versehen. | Klein |
| **UG-021** | P2 | `[Wahrscheinlich]` | Stepper (`src/styles.css`) | Fokus-Zustand im Zahlenfeld nutzt im Dunkelmodus `--accent-soft` auf `--surface` und ist kaum sichtbar *(in Pass 5 per Skript prüfen)*. | Deutlichen Fokus-Rahmen (z. B. `--crema` wie bei `:focus-visible`) verwenden. | Klein |
| **UG-022** | P2 | `[Belegt]` | Anmeldung (`src/components/LoginScreen.jsx`) | Deaktivierter «Anmelden»-Knopf erklärt nicht, was fehlt, und zeigt während des Anmeldens keinen Lade-Text. | Während `busy` einen klaren Status («Melde an …») anzeigen und fehlende Eingaben konsistent kommunizieren. | Klein |
| **UG-024** | P2 | `[Belegt]` | Verlauf, Auswertung (`src/styles.css`, `src/components/FilterBar.jsx`) | Bohnenfilter schneidet längere Bohnennamen neben «Ich · Beide» mit `…` ab *(bekannt: P1-03)*. | Filterzeile bei Platzmangel umbrechen lassen, damit der Bohnenname die volle Breite bekommt. | Klein |
| **UG-025** | P2 | `[Wahrscheinlich]` | Unterseiten (`src/styles.css`, `src/components/SubPage.jsx`) | Lange Seitentitel (z. B. «Sicherung und Export») werden bei schmalen Bildschirmen oder grosser Schrift abgeschnitten *(bekannt: P1-07)*. | Zweizeiligen Titel in der Kopfzeile erlauben oder Schriftgrösse leicht skalieren (`clamp`). | Klein |
| **UG-013** | P3 | `[Belegt]` | CSS & Zeichnungen (`src/styles.css`, `src/components/Drawings.jsx`) | Einzelne Farben (`#fff`, `#fffaf5`, `#9cc3cf`, `BAG_COLORS`) sind hartcodiert statt als Tokens definiert *(bekannt: P1-15)*. | Farben als CSS-Variablen in `:root` (hell/dunkel) führen, damit im Dunkelmodus nichts grell weiss strahlt. | Klein |
| **UG-014** | P3 | `[Belegt]` | Start, Formulare (`src/styles.css`) | `.splash`, `textarea` und `.who` nutzen statisches `vh` statt `dvh` *(bekannt: P1-16)*. | Wie bei `.sheet` auf `dvh` (mit `vh` als Fallback) umstellen. | Klein |

---

## ID-Prüfung (Gemini)
* **Alle vergebenen Fund-IDs (Pass 1–3):** `UG-001`, `UG-002`, `UG-003`, `UG-004`, `UG-005`, `UG-006`, `UG-007`, `UG-008`, `UG-009`, `UG-010`, `UG-011`, `UG-012`, `UG-013`, `UG-014`, `UG-015`, `UG-016`, `UG-017`, `UG-018`, `UG-019`, `UG-020`, `UG-021`, `UG-022`, `UG-023`, `UG-024`, `UG-025`, `UG-026`.
* **IDs, die weder im Backlog noch unter «Explizit entkräftet» stehen:** Keine.

## Anhang: Rohfunde Pass 1–3

# Pass 1: Layout, Geometrie, Design-System, 360/384 dp, 200 %-Schrift & Karten-Symmetrie

### Grundlagen & Blinde Flecken (vorab)
* **EXPORT-MANIFEST:** Commit `unbekannt`, `131` Dateien im Export (Teile 01 bis 06 vollständig).
* **Fehlende Grundlagen-Dateien:** `CLAUDE.md`, `docs/ui-standards.md` und `audit-config.json` sind im Bundle nicht vorhanden (gemäss `docs/entscheidungen.md` existiert `docs/ui-standards.md` im Repo nicht; die Leitplanken stehen in `docs/entscheidungen.md`).
* **Fehlende Renderings / Zustände:** Keine Screenshots bei 130 %–200 % System-Schriftzoom, keine Screenshots im Hellmodus für Verlauf, Bohnen, Auswertung, Mehr und Sheets, sowie kein Live-DOM-Check bei 320/360/384 px. Kontrastwerte ohne Python-Ausführung werden als `[Wahrscheinlich]` mit Prüfvermerk für Pass 5 geführt.

---

### Funde Pass 1

#### UG-001 · `[Belegt]` · Abgeschnittene Beschriftung «Temper…» im Stepper-Paar *(bekannt: P1-02)*
* **Wo:** `src/styles.css` (`.stepper-label`) & `src/screens/ShotScreen.jsx` (`ShotScreen`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `.stepper-label { font-size: var(--fs-label); font-weight: 600; line-height: 1.3; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }`
  * Screenshots: `Screenshot_20261231_081619_Barista.jpg` (Dunkel) und `Screenshot_20261231_081904_Barista.jpg` (Hell)
* **Befund:** Schon bei normaler Schriftgrösse reicht die Breite zwischen den beiden runden Plus/Minus-Tasten in `.set-pair` nicht für das Wort «Temperatur». Es wird als `Temper...` abgeschnitten. Das widerspricht dem Entscheid aus `docs/entscheidungen.md` («Wörter nie trennen … und nie abkürzen. Reicht der Platz nicht, ändert sich der Aufbau»).

#### UG-002 · `[Belegt]` · Aufklapp-Pfeil in der Coach-Zeile bricht einsam auf eine neue Zeile um
* **Wo:** `src/components/CoachLine.jsx` (`CoachLine`) & `src/styles.css` (`.coach-label`)
* **Zitat / Beleg:**
  * Code (`src/components/CoachLine.jsx`): `<span className="coach-label">{label}{detail && <Icon ${open ''}\`} 'up' : ? className="{\`turn" name="down" size="{16}"/>}</span>`
  * Screenshots: `Screenshot_20261231_081619_Barista.jpg` und `Screenshot_20261231_081904_Barista.jpg`
* **Befund:** In der Hinweiskarte («23 s · 18 g / Nach deiner Bewertung») steht das Pfeil-Symbol direkt inline im Textspan. Reicht der Platz neben «Nach deiner Bewertung» knapp nicht aus, rutscht der kleine Pfeil `v` allein auf eine neue Zeile darunter und erzeugt eine unruhige, gebrochene Geometrie.

#### UG-003 · `[Belegt]` · Überlappende Achsenbeschriftungen im Diagramm «Wann kippt der Geschmack?»
* **Wo:** `src/components/AnalysisCharts.jsx` (`TasteRatio`)
* **Zitat / Beleg:**
  * Code (`src/components/AnalysisCharts.jsx`): `{ticks(x0, x1, x1 - x0 > 1.6 ? 0.4 : 0.2).map((v) => <text key={v.toFixed(1)} x={sx(v)} y={H - 6} className="tick" textAnchor={sx(v) > W - 24 ? 'end' : 'middle'}>{fmt(v)}</text>)}`
  * Screenshot: `Screenshot_20261231_081633_Barista.jpg`
* **Befund:** Am rechten Rand der X-Achse überlappen sich die letzten beiden Werte (`1:3.0` und `1:3.2` verschmelzen zu `1:3.01:3.2`). Ursache ist, dass bei `0.2`-Schritten der letzte Tick über `textAnchor="end"` nach links geschoben wird und in den vorletzten Tick hineinragt.

#### UG-004 · `[Belegt]` · Farbcodierung ohne Zweitsignal im Diagramm «So hast du die Packung eingestellt» *(bekannt: P1-09)*
* **Wo:** `src/components/AnalysisCharts.jsx` (`PackPath`)
* **Zitat / Beleg:**
  * Code (`src/components/AnalysisCharts.jsx`): `<circle cx={x(i)} cy={y(p.rating)} r={7} className={\`bal-dot-svg ${balClass(p.balance)} ${p.channel ? 'is-channel' : ''}\`} />`
  * Screenshot: `Screenshot_20261231_081633_Barista.jpg`
* **Befund:** Die Geschmacksrichtung (sauer, ausgewogen, bitter) wird in den Datenpunkten und der Legende ausschliesslich über die Füllfarbe kodiert (alle Punkte sind identische Kreise). Das verstösst gegen WCAG 1.4.1 (Use of Color) und die eigene Regel in `docs/entscheidungen.md` («Farbe nie allein: jede Bedeutungsfarbe hat zusätzlich Text, Zahl oder Symbol»).

#### UG-005 · `[Belegt]` · Farbcodierung ohne Zweitsignal bei Personen-Vergleichen *(bekannt: P1-10)*
* **Wo:** `src/components/AnalysisCharts.jsx` (`PairCompare`, `DrinkCounts`) & `src/components/MonthBars.jsx` (`MonthBars`)
* **Zitat / Beleg:**
  * Code (`src/components/AnalysisCharts.jsx`): `<circle cx={xa} cy={yy} r={8} className="pair-dot who-a" />`
  * Screenshots: `Screenshot_20261231_081843_Barista.jpg` («Ihr zwei im Vergleich») und `Screenshot_20261231_081849_Barista.jpg` («Was trinken wir?»)
* **Befund:** In «Ihr zwei im Vergleich», «Was trinken wir?» und den gestapelten Monatsbalken werden Yannic und Paloma ausschliesslich über ihre Farbe (Karamell vs. Blau im Dunkeln, Kirschrot vs. Ocker im Hellen) unterschieden. Ohne Zweitsignal (z. B. unterschiedliche Formen, Muster oder Kürzel) ist die Zuordnung bei Farbsehschwäche oder Graustufen-Display nicht eindeutig.

#### UG-006 · `[Belegt]` · Alle Umschalter (`Segmented`) unter 48 px Mindesthöhe *(bekannt: P1-13)*
* **Wo:** `src/styles.css` (`.segmented button`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `.segmented button { position: relative; min-height: 44px; min-width: 60px; padding: 0 var(--sp-3); border: 0; border-radius: 11px; background: transparent; color: var(--muted); font-size: 15px; font-weight: 700; white-space: nowrap; transition: color 0.2s ease; }`
* **Befund:** Die Knöpfe in `Segmented` (z. B. «Ich | Beide», «Einstellen | Geschmack | Verbrauch», «Zuletzt | Beste») sind nur `44px` hoch. Das liegt unter dem Android-Minimum und der eigenen Vorgabe in `docs/entscheidungen.md` («Tippflächen mindestens 48 × 48 px»).

#### UG-007 · `[Belegt]` · Schliessen-Knopf der Hinweiskarte unter 48 px Breite *(bekannt: P1-14)*
* **Wo:** `src/styles.css` (`.coach-x`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `.coach-x { flex: none; width: 44px; height: 48px; display: grid; place-items: center; border: 0; background: none; color: var(--muted); }`
* **Befund:** Die Tippfläche des `✕`-Knopfs in `CoachLine` ist nur `44px` breit (statt `48px` gemäss Android-Empfehlung und `docs/entscheidungen.md`).

#### UG-008 · `[Belegt]` · Weitere Tippflächen unter 48 px Mindesthöhe (`.info-link`, `.name-suggest .chip`)
* **Wo:** `src/styles.css` (`.info-link`, `.name-suggest .chip`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `.info-link { background: transparent; border: 0; color: var(--primary); font-weight: 700; font-size: var(--fs-meta); min-height: 44px; padding: 0 var(--sp-1); text-decoration: underline; text-underline-offset: 3px; }`
  * Code (`src/styles.css`): `.name-suggest .chip { flex: none; min-height: 44px; font-size: var(--fs-meta); max-width: 70vw; }`
* **Befund:** Sowohl der «Warum?»-Link im Bohnen-Formular (`.info-link`) als auch die Namensvorschläge unter Rösterei/Herkunft (`.name-suggest .chip`) unterschreiten mit `44px` die eigene 48-px-Regel aus `docs/entscheidungen.md`.

#### UG-009 · `[Wahrscheinlich]` · Platzhaltertext im Hellmodus unter 4.5:1 Kontrast *(bekannt: P1-11)*
* **Wo:** `src/styles.css` (`::placeholder`, `--muted`, `--surface`, `--bg`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `::placeholder { color: var(--muted); opacity: 0.85; }`
* **Befund:** Im Hellmodus kombiniert `::placeholder` die Farbe `--muted` (`#6a5646`) mit `opacity: 0.85` auf `--surface` (`#fffaf5`) bzw. `--bg` (`#f4ece3`). Dadurch sinkt der Kontrast sehr wahrscheinlich unter das WCAG-AA-Minimum von 4.5:1 für normalen Text. *(In Pass 5 per Skript prüfen.)*

#### UG-010 · `[Wahrscheinlich]` · Trennlinien und Eingabefeld-Rahmen unter 3:1 Kontrast *(bekannt: P1-12)*
* **Wo:** `src/styles.css` (`--line`, `--surface`, `--bg`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `--line: #dccdbd;` (Hell) und `--line: #4a3f36;` (Dunkel)
  * Screenshots: `Screenshot_20261231_081904_Barista.jpg` (Hell) und `Screenshot_20261231_081619_Barista.jpg` (Dunkel)
* **Befund:** Die Rahmen von Eingabefeldern (`input`, `textarea`) und die Trennlinien zwischen den Steppern in `.set-card` verwenden `--line` auf `--surface`. Visuell sind die Trennlinien zwischen Dosis und Temperatur sehr blass; der Kontrast liegt sehr wahrscheinlich deutlich unter 3:1 (WCAG 1.4.11 Non-text Contrast für UI-Grenzen). *(In Pass 5 per Skript prüfen.)*

#### UG-011 · `[Wahrscheinlich]` · Umschalter-Beschriftungen können bei 130 %–200 % Schriftgrösse überlaufen *(bekannt: P1-04)*
* **Wo:** `src/styles.css` (`.segmented button`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `.segmented button { ... min-width: 60px; padding: 0 var(--sp-3); ... font-size: 15px; font-weight: 700; white-space: nowrap; ... }`
* **Befund:** Bei 3-teiligen Umschaltern («Einstellen | Geschmack | Verbrauch» auf `AnalysisScreen`, «Wie Handy | Hell | Dunkel» auf `MoreScreen`) verhindert `white-space: nowrap` einen Umbruch. Bei 360 dp Breite und 130 %–200 % System-Schriftzoom laufen die Wörter ineinander oder sprengen den Container.

#### UG-012 · `[Wahrscheinlich]` · Bewertungs-Knöpfe in 5er-Reihe eng bei grosser Schrift & überholte CSS-Regeln *(bekannt: P1-06, P1-17)*
* **Wo:** `src/styles.css` (`.rating`, `.rate`, `.rating5 .rate`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `.rating { display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--sp-2); }` und `.rating5 .rate { min-height: 56px; padding: 4px 2px; font-family: var(--font); font-size: 13px; line-height: 1.15; }`
* **Befund:** Fünf Wort-Knöpfe nebeneinander («Schlecht», «Geht so», «Gut», «Sehr gut», «Top») haben bei 360 dp Breite nur rund 56 px pro Spalte. Bei 130 %–200 % Schriftgrösse brechen Wörter wie «Schlecht» oder «Sehr gut» unleserlich um oder werden abgeschnitten. Zudem stehen in `styles.css` noch überholte Stilregeln der alten 1–10-Skala (`.rate` mit `font-size: 18px`, `.rate.filled`, doppelte `.rate.on`-Definition).

#### UG-013 · `[Belegt]` · Hartcodierte Hex-Farben ausserhalb der Design-Tokens *(bekannt: P1-15)*
* **Wo:** `src/styles.css` (`.cup-water`, `.cup-milk`, `.cup-foam`, `.switch .knob`, `.slider-knob::before`) & `src/components/Drawings.jsx` (`BAG_COLORS`, `Bag`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`, Pre-Scan Zeile 933 & 1082): `.cup-foam { fill: #fff; }` und `.switch .knob { ... background: #fff; ... }`
  * Code (`src/components/Drawings.jsx`, Pre-Scan Zeile 38 & 52): `const BAG_COLORS = ['#8a3b2a', '#c07f2c', '#4f6b52', '#47637a', '#7a4a68', '#a35a3a', '#5d5a3c', '#3f5f5f'];`
* **Befund:** Mehrere UI- und Illustrationsfarben sind direkt als Hex-Werte statt über semantische CSS-Variablen in `:root` definiert. Im Dunkelmodus strahlen z. B. `#fff` (Schalter-Knopf, Milchschaum) und `#fffaf5` (Regler-Knopf, Packungs-Etikett) unverändert hell.

#### UG-014 · `[Belegt]` · Verwendung von `vh` statt `dvh` *(bekannt: P1-16)*
* **Wo:** `src/styles.css` (`.splash`, `textarea`, `.who`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `.splash { min-height: 60vh; display: grid; place-items: center; }`, `textarea { resize: none; field-sizing: content; max-height: 40vh; }`, `.who { ... min-height: 90vh; ... }`
* **Befund:** Während `.sheet` bereits sauber `100dvh` als Fallback über `100%` nutzt, verwenden `.splash`, `textarea` und `.who` statisches `vh`, was bei dynamischen mobilen Leisten oder offener Bildschirmtastatur zu ungenauen Höhen führen kann.

# Pass 2: Accessibility (WCAG 2.2), Tastatur/IME, Mikro-States & System-Chrome

### Funde Pass 2

#### UG-015 · `[Belegt]` · Fixierte Tab- und Speichern-Leiste verdecken Eingabefelder bei offener Tastatur *(bekannt: P1-19, P1-20)*
* **Wo:** `src/styles.css` (`.tabbar`, `.save-bar`) & `src/screens/ShotScreen.jsx` (`fix`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `.tabbar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 25; ... }` und `.save-bar { position: fixed; left: 0; right: 0; bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom, 0px)); z-index: 22; ... }`
  * Code (`src/screens/ShotScreen.jsx`): `el?.scrollIntoView({ behavior: 'smooth', block: 'center' }); el?.focus({ preventScroll: true });`
* **Befund:** Die Tab-Leiste (`62px`) und die Speichern-Leiste (`64px`) bleiben mit `position: fixed` dauerhaft am unteren Viewport-Rand stehen (zusammen `126px` Höhe). Öffnet sich auf Android die Bildschirmtastatur (z. B. nach «Korrigieren» im Ertragsfeld oder beim Tippen einer Notiz), verkleinert sich der Viewport, und die beiden fixierten Leisten wandern nach oben über die Tastatur und verdecken Ertrag, Zeit und Notizfeld.

#### UG-016 · `[Belegt]` · Bottom Sheets ohne Fokus-Falle und ohne Fokus-Rückkehr (WCAG 2.4.3 / 2.1.2)
* **Wo:** `src/components/Sheet.jsx` (`Sheet`)
* **Zitat / Beleg:**
  * Code (`src/components/Sheet.jsx`): `if (!ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true });`
* **Befund:** Beim Öffnen eines `Sheet` wird der Fokus zwar in den Dialog gesetzt, es gibt jedoch keine Fokus-Falle (`Tab` / `Shift+Tab` verlässt den Dialog und fokussiert Elemente auf der blockierten Seite darunter) und keine Fokus-Rückkehr zum ursprünglich auslösenden Element beim Schliessen. Nutzer mit Tastatur oder Switch-Steuerung verlieren dadurch die Orientierung.

#### UG-017 · `[Belegt]` · Fehlende Fokus-Sichtbarkeit hinter fixierten Leisten (WCAG 2.4.11)
* **Wo:** `src/styles.css` (`html`, `.topbar`, `.save-bar`, `.tabbar`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `html, body { margin: 0; }` (kein `scroll-padding-top` / `scroll-padding-bottom` gesetzt)
* **Befund:** Da `.topbar` (`56px`), `.save-bar` (`64px`) und `.tabbar` (`62px`) fixiert bzw. sticky über dem Inhalt liegen, fehlt auf `html` ein entsprechendes `scroll-padding-top` und `scroll-padding-bottom`. Beim Durchtabben per Tastatur oder Screenreader können fokussierte Elemente auf `ShotScreen` und `BeansScreen` vollständig hinter der fixierten Speichern- oder Tab-Leiste verschwinden.

#### UG-018 · `[Belegt]` · Kalender-Knopf im Datumsfeld per Tastatur unerreichbar
* **Wo:** `src/components/DateField.jsx` (`DateField`)
* **Zitat / Beleg:**
  * Code (`src/components/DateField.jsx`): `<input type="date" className="date-native" value={value || ''} max={max} tabIndex={-1}`
* **Befund:** Der Kalender-Knopf ist als `<label className="date-cal">` mit einem darüberliegenden `<input type="date" tabIndex={-1}>` umgesetzt. Durch `tabIndex={-1}` wird das Kalenderfeld aus der Tab-Reihenfolge ausgeschlossen; Tastaturnutzer können den System-Kalender nicht öffnen.

#### UG-019 · `[Belegt]` · Fehlermeldungen in Datums- und Zeitpunkt-Feldern nicht semantisch verknüpft (WCAG 3.3.1 / 4.1.3)
* **Wo:** `src/components/DateField.jsx` (`DateField`) & `src/screens/ShotScreen.jsx` (`ShotScreen`)
* **Zitat / Beleg:**
  * Code (`src/components/DateField.jsx`): `{invalid && <div className="field-error">{t(future ? 'date.future' : 'date.invalid')}</div>}`
  * Code (`src/screens/ShotScreen.jsx`): `{whenFuture && <div className="field-error">{t('shot.whenFuture')}</div>}`
* **Befund:** Im Gegensatz zu `BatchExtras.jsx` (das korrekt `aria-describedby` nutzt) haben die Fehlertexte in `DateField.jsx` und beim Bearbeiten des Zeitpunkts in `ShotScreen.jsx` weder `aria-describedby` am Eingabefeld noch `role="alert"`. Screenreader sagen die Fehlermeldung beim Auftreten nicht automatisch an.

#### UG-020 · `[Belegt]` · «Änderung speichern» reagiert bei Zukunfts-Zeitpunkt still nicht (fehlender Disabled-State / Feedback)
* **Wo:** `src/screens/ShotScreen.jsx` (`save`, `save-bar`)
* **Zitat / Beleg:**
  * Code (`src/screens/ShotScreen.jsx`): `const save = () => { if (whenFuture) return; ... }` und `<button type="button" className={\`btn primary big ${saved ? 'saved' : ''}\`} onClick={() => !saved && save()}>`
* **Befund:** Wenn beim Bearbeiten eines Bezugs ein Zeitpunkt in der Zukunft eingetragen ist (`whenFuture === true`), bleibt der Hauptknopf «Änderung speichern» visuell vollständig aktiv (nicht `disabled`). Tippt man darauf, passiert ohne jegliche Rückmeldung oder Scroll zum Fehler schlicht nichts.

#### UG-021 · `[Wahrscheinlich]` · Kontrastarmer Fokus-Zustand im Stepper-Eingabefeld im Dunkelmodus
* **Wo:** `src/styles.css` (`.stepper-value .stepper-input:focus`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`, Pre-Scan Zeile 973): `.stepper-value .stepper-input:focus { outline: none; border: 0; background: var(--accent-soft); box-shadow: 0 0 0 3px var(--accent-soft); }`
* **Befund:** Das native Fokus-Outline wird entfernt und durch Hintergrund + Schatten in `--accent-soft` ersetzt. Im Dunkelmodus ist `--accent-soft` (`#3b2d1c`) auf `--surface` (`#262019`) sehr dunkel und hebt sich kaum ab, sodass der Fokus-Indikator das 3:1-Kontrastziel (WCAG 2.4.7 / 1.4.11) sehr wahrscheinlich verfehlt. *(In Pass 5 per Skript prüfen.)*

#### UG-022 · `[Belegt]` · Inkonsistente Disabled-Kommunikation beim Login-Button
* **Wo:** `src/components/LoginScreen.jsx` (`LoginScreen`)
* **Zitat / Beleg:**
  * Code (`src/components/LoginScreen.jsx`): `<button type="submit" className="btn primary big" disabled={busy || !email || !password}>{t('sync.login')}</button>`
* **Befund:** Während Formulare wie `BeansScreen` («Name fehlt» / «Röstdatum fehlt») und `RateSheet` («Regler oder Note fehlt») im deaktivierten Knopf klar erklären, was fehlt, bleibt «Anmelden» auf `LoginScreen` ohne Hinweis und ohne Lade-Text (`busy`) einfach grau deaktiviert.

---

### Geprüft: kein Fund (Pass 2)
* **Reduced Motion:** `src/styles.css` (`@media (prefers-reduced-motion: reduce)`), `src/components/motion.js` und `src/components/Sheet.jsx` respektieren die System-Einstellung sauber.
* **Wisch-Gesten-Alternativen (WCAG 2.5.7):** `Sheet.jsx` (✕, Escape, Backdrop) und `BalanceSlider.jsx` (5 Tipp-Buttons) bieten vollständige Tipp-Alternativen.
* **System-Chrome (Statusbar-Kontrast):** `index.html`, `src/platform/theme.js`, `src/platform/native.js` (`setBars`) sowie die Screenshots im Hell- und Dunkelmodus zeigen sauberen Icon-Kontrast.
* **Prädiktive Zurück-Geste & Privacy-Masking:** Gemäss `docs/entscheidungen.md` bewusst geparkt bzw. nicht vorhanden.

# Pass 3: Informations-Hierarchie, Onboarding, Typografie-Layout & Alltags-Ergonomie

### Funde Pass 3

#### UG-023 · `[Belegt]` · Meldungen (Toasts) am oberen Rand verdecken Bohne und Filter *(bekannt: P1-08)*
* **Wo:** `src/styles.css` (`.toast-zone`) & `src/components/Toast.jsx` (`ToastProvider`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `.toast-zone { position: fixed; left: 0; right: 0; top: calc(env(safe-area-inset-top, 0px) + 8px); z-index: 50; ... }`
* **Befund:** Toasts (z. B. «Bezug gespeichert», «Verworfen · Rückgängig» oder «18 g abgezogen · Rückgängig») schweben bis zu 5 Sekunden lang fest am oberen Bildschirmrand über der Kopfzeile und dem oberen Inhaltsbereich. Auf `ShotScreen` verdecken sie damit die Bohnenzeile, auf `HistoryScreen` die Filterleiste und das Band «wartet auf Bewertung».

#### UG-024 · `[Belegt]` · Bohnenfilter schneidet längere Bohnennamen mit Auslassungspunkten ab *(bekannt: P1-03)*
* **Wo:** `src/styles.css` (`.filter-bean-label`) & `src/components/FilterBar.jsx` (`FilterBar`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `.filter-bean-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }`
  * Code (`src/components/FilterBar.jsx`): `<span className="filter-bean-label">{current ? current.label : t('filter.allBeans')}</span>`
* **Befund:** In Verlauf (`HistoryScreen`) und Auswertung (`AnalysisScreen`) stehen der Personen-Umschalter («Ich | Beide») und der Bohnenfilter einzeilig nebeneinander (`flex-wrap: nowrap`). Bei längeren Bohnennamen – oder sobald `beanLabels` bei gleichnamigen Bohnen die Rösterei oder das Röstdatum anhängt – wird der gewählte Bohnenname im Filter-Knopf mit `…` abgeschnitten.

#### UG-025 · `[Wahrscheinlich]` · Längere Seitentitel in der Kopfzeile werden mit `…` abgeschnitten *(bekannt: P1-07)*
* **Wo:** `src/styles.css` (`.topbar .screen-title`) & `src/components/SubPage.jsx` (`SubPage`)
* **Zitat / Beleg:**
  * Code (`src/styles.css`): `.topbar .screen-title { flex: 1; min-width: 0; font-size: 22px; font-weight: 800; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }`
* **Befund:** Auf Unterseiten (`SubPage`, z. B. «Sicherung und Export», «Konto und Abgleich») teilt sich der `22px`-Titel die einzeilige Kopfzeile mit dem Zurück-Knopf links (`48px`), dem Wissen-Buch rechts (`48px`) sowie optional dem Sync-Warnsymbol. Auf schmalen Bildschirmen (360 dp) und besonders bei grosser Systemschrift wird der Titel abgeschnitten.

#### UG-026 · `[Belegt]` · Bezug bearbeiten verwirft Änderungen bei «Abbrechen» und Zurücktaste still *(bekannt: P3-15)*
* **Wo:** `src/App.jsx` (`AppBody`, `backRef`) & `src/screens/ShotScreen.jsx` (`ShotScreen`)
* **Zitat / Beleg:**
  * Code (`src/App.jsx`): `if (editShot) { endEdit(); return true; }`
  * Code (`src/screens/ShotScreen.jsx`): `{editShot && <button type="button" className="btn" onClick={onDone}>{t('common.cancel')}</button>}`
* **Befund:** Während alle Modal-Formulare (`BatchSheet`, `RateSheet`, Bohne bearbeiten, Gerät bearbeiten) beim Schliessen mit ungespeicherten Eingaben über `useDiscard` die Meldung «Verworfen · Rückgängig» zeigen, fehlt dieser Schutz beim Bearbeiten eines Bezugs (`editShot`). Ein versehentlicher Tipp auf «Abbrechen» oder die Android-Zurücktaste verwirft alle Änderungen still und unwiederbringlich.

---

### Geprüft: kein Fund (Pass 3)
* **Informations-Hierarchie & CTAs:** Pro Bildschirm gibt es jeweils genau einen klaren primären CTA in der Daumenzone (`ShotScreen`, `BeansScreen`, `ShotDetailSheet`). Sekundäraktionen («Nur 18 g», «Löschen») sind visuell sauber zurückgenommen.
* **Zero-to-One Onboarding & Kaltstart:** `OnboardingSheet` (4 Karten, überspringbar, unter «Mehr» jederzeit wiederholbar) und `EmptyState` auf allen leeren Bildschirmen (`ShotScreen`, `HistoryScreen`, `BeansScreen`, `AnalysisScreen`) führen klar zum nächsten Schritt.
* **Desktop-/Tablet-Zeilenlänge:** Durch `max-width: 560px` auf `.screen` und `.topbar-inner` bleiben Zeilenlängen auch auf breiteren Bildschirmen gut lesbar.