# UX/UI-, Layout- und Barrierefreiheits-Audit (Claude) · 2027-q1

Playbook: `docs/vorlagen/audit-playbook.md` (v4.1). Branch: `audit/ux-2027-q1` ab `origin/main` (Commit `50c536e`, nach PR 57).
Stand: **Pass 1 erledigt** (2026-12-31). Nächster Schritt: Pass 2 (Barrierefreiheit, Tastatur, Mikro-States, System-Chrome).
Fund-IDs `UC-001` ff. Zuletzt vergebene ID: **UC-046**.

---

## Pass 0: Aufräumen und Vorbereitung

### 1. Branch
- `git fetch origin`, Branch `audit/ux-2027-q1` neu ab `origin/main` (`50c536e`). Es gab noch keinen Branch `audit/ux-…` auf GitHub. Nichts direkt auf `main`.

### 2. Grundlagen-Dateien
| Datei | Im Repo? | Bemerkung für Pass 1 |
|---|---|---|
| `CLAUDE.md` | fehlt | Liegt nur als Upload in den Projektdateien (Vorlage «App-Werkstatt»). Pass 1 liest diese Fassung und vermerkt: nennt teils Kotlin/Compose, Barista ist React + Capacitor. |
| `docs/ui-standards.md` | fehlt | Liegt nur als Upload («UI- und Compose-Standards»). Pass 1 übersetzt die Regeln sinngemäss auf Web/CSS und vermerkt das unter «Blinde Flecken». |
| `docs/entscheidungen.md` | vorhanden | Massstab inkl. «Regeln fürs Weiterbauen» und «Nicht umsetzen». Neuster Eintrag: 2026-12-31 (Paket 8). |
| `audit-config.json` | fehlt | Keine maschinenlesbaren Regeln. Pass 1 stützt sich auf `docs/entscheidungen.md` und die Upload-Fassung der UI-Standards. |

### 3. Alter Master-Bericht
- `docs/audit-master.md`, `docs/audit-claude.md` (alt) und `docs/audit-gemini.md` gibt es auf `main` nicht. Nichts zu übertragen, nichts zu löschen.
- Die Funde des abgebrochenen Audits vom 2026-12-30 stehen schon unbestätigt in `docs/backlog.md`, Abschnitt G (alte IDs P1-…, P2-…, P3-…). Pass 1 bis 3 prüfen sie neu und vermerken «bekannt: [alte ID]». Ein Teil davon wurde inzwischen in den Paketen 1 bis 8 des Funktions-Audits (PR 50 bis 57) gebaut: auch das prüfe ich in Pass 1 bis 3 nach.

### 4. Andere Dokumente in `docs/`
- `docs/backlog.md`, `docs/entscheidungen.md`: Grundlagen, bleiben.
- `docs/func-audit-claude.md`, `docs/func-audit-gemini.md`, `docs/func-audit-master.md`: Berichte des Schwester-Playbooks (Funktions-Audit 2027-q1), bleiben unberührt.
- `docs/vorlagen/` (drei Playbooks): bleiben.
- Alte Dokumente wie `docs/brief-*`, `docs/erweiterungen-*`, `docs/optimierung-*`, `docs/backlog-erledigt.md`: keine vorhanden. Es gibt nichts zum Löschen vorzuschlagen.

### 5. Prüfvorgaben für Pass 1 bis 3 (aus Projekt-Regeln)
- Prüfgrössen 360 × 800 px und 384 × 832 px, hell und dunkel, Schrift 130 % und 200 %. Methode 130 %/200 %: alle px-Schriftgrössen in den Stilregeln mit dem Faktor multiplizieren (nicht pro Element, das potenziert sich).
- Tastatur bei jedem Formular mitprüfen: Feld fokussieren, dann Fensterhöhe verkleinern (die App verkleinert das WebView um die Tastaturhöhe, `MainActivity.java`).
- In Entwürfen Wörter weder trennen noch abkürzen; lieber den Aufbau ändern.
- Wenig Hinweistexte in der App (Wunsch Yannic); auch Bestehendes kritisch, aber nicht unnötig kritisch hinterfragen.
- Nur Hochformat laut Steckbrief des Funktions-Audits: breite Bildschirme und Querformat nur kurz prüfen.
- Kein App-Code ändern bis und mit Pass 5. Screenshots und Messskripte liegen ausserhalb des Repos in den Projektdateien.

---

## Pass 1: Layout, Geometrie, Design-System

Stand 2026-12-31, Commit `b3b03aa` (Code unverändert seit `50c536e`). Funde `UC-001` bis `UC-046`.

### 1A. Messaufbau
- **Rendering:** gebaute App (`npx vite build`, `vite preview`) in Chromium (Playwright, `isMobile`, Touch, `locale: 'de-CH'`, Bewegung reduziert, Netz nach aussen gesperrt). Einstieg «Ohne Konto weiter» → «Yannic» → «Überspringen» → «Beispieldaten ansehen», Zustand danach eingefroren und für jeden Lauf neu geladen.
- **Grössen:** 360 × 800 und 384 × 832, hell und dunkel, Schrift 100 %, 130 % und 200 %. 33 Zustände je Kombination (Bezug oben, Bewertung und Notiz offen, Prüffrage, Meldungen nach «Bezug speichern» und «Nur 18 g», Getränk-Fenster mit und ohne Milch, Bohne wählen, Verlauf, Bohnenfilter, Bezug-Fenster, Bewerten, Vergleich, Bohnenliste, Rangliste, Bohnen-Seite, Bohne bearbeiten, Neue Bohne, Auswertung mit drei Bereichen, Mehr, Geräte, Standardrezept, Sicherung, Einstieg, Wissen, ein Kapitel). Zusätzlich kurz 320 × 640, 600 × 960, 840 × 1200 und Querformat 800 × 360.
- **Grosse Schrift:** alle px-Schriftgrössen in den Stilregeln (inkl. `--fs-*`) mit 1.3 bzw. 2 multipliziert, nicht pro Element. Die App setzt `textZoom` nirgends (kein Treffer in `android/` und in `@capacitor/android`). Das Android-WebView übernimmt dann die Schriftgrösse des Handys als `textZoom` und vergrössert nur Schrift, nicht Abstände und Kästen. Die Simulation bildet genau das nach `[Wahrscheinlich]`, am Handy mit Test T8 zu bestätigen.
- **Gemessen je Zustand:** waagrechter Überlauf der Seite, Text breiter oder höher als sein Kasten (abgeschnitten oder herausragend), Wörter, die mitten im Wort umbrechen (pro Wort über `Range.getClientRects`), Tippflächen unter 48 px, Schrift unter 12 px (auch gerenderte SVG-Schrift), Abstand des letzten Inhalts über Speichern- und Tab-Leiste. Tastatur: Feld fokussiert, Höhe um 308 px (360) bzw. 340 px (384) verkleinert.
- **Kontrast:** `contrast.py` liest die Farben direkt aus `src/styles.css` (hell `:root`, dunkel `:root[data-theme="dark"]`), WCAG-2.2-Formel mit sRGB-Linearisierung, Transparenz und `color-mix` nachgerechnet. Ausgabe: `pass1/screens/contrast.txt`.
- **Ablage** (Projektdateien, nicht im Repo): `audits-ux-2027q1/pass1/screens/<Breite>/<light|dark>/<100|130|200>/<Zustand>.png` (684 Bilder, `-full` = ganze Seite, `-end` = Fenster ans Ende gescrollt), Messwerte `report-*.json`, Tastatur unter `screens/kb/`, breite Bildschirme unter `screens/wide/`, Skripte unter `pass1/skripte/`.
- **Gelesen:** 34 Quell- und Konfigurationsdateien (davon 4 nur teilweise: `ShotDetailSheet.jsx`, `AnalysisCharts.jsx`, `ThemePlugin.java`, `e2e/app.spec.js`), dazu Suche mit `grep` über `src/`. Liste unter «Geprüfte Dateien».

### 1B. Funde

Schwere: **Blocker** (Kernfluss oder Bedienung blockiert), **Major** (spürbar, kaputte 130/200-%-Darstellung, abgeschnittene Kernwerte), **Minor** (Feinschliff, Hygiene). Die Prio P0 bis P3 vergibt Pass 4. Bildpfade relativ zu `audits-ux-2027q1/pass1/screens/`.

#### Layout und Geometrie bei grosser Schrift

**UC-001 · Tab-Leiste: ab 150 % Schrift ist «Mehr» nicht mehr erreichbar** · Blocker · [Belegt] · neu
- Wo: alle Bildschirme · `src/styles.css` `.tabbar` · `src/App.jsx` `AppBody` (`<nav className="tabbar">`)
- Zitat: `grid-template-columns: repeat(5, 1fr);`
- Heute: Die fünf Spalten sind mindestens so breit wie ihr längstes Wort. Ab 150 % ist die Leiste breiter als der Bildschirm (387 px bei 360 und 384), bei 180 % 451 px, bei 200 % 495 px. «Mehr» beginnt bei 200 % bei x = 424, liegt also ganz ausserhalb; «Auswertung» ist halb weg. Seitlich scrollen geht nicht (feste Leiste). Die helle Pille unter dem gewählten Tab rechnet mit fünf gleichen Fünfteln und steht dann unter dem falschen Tab (bei «Auswertung» unter «Bohnen»). Ohne «Mehr» kein Zugang zu Sicherung, Geräten, Sprache, Hell/Dunkel (nur bei Abgleich-Warnung führt der Wolken-Knopf dorthin).
- Bild: `360/light/200/shot.png`, `384/light/200/shot.png`, `360/light/200/analysis-full.png` (Pille). Messung im Skript `probe.cjs`.
- Neu: Spalten fest gleich breit (`minmax(0, 1fr)`). Passt eine Beschriftung nicht mehr in ihre Spalte, zeigt die Leiste nur noch die Symbole und der Name bleibt fürs Vorlesen. Nie kürzen, nie trennen.

**UC-002 · Bewerten: bei 200 % ist «Top» nicht wählbar, der Regler ragt aus der Karte** · Major · [Belegt] · bekannt: P1-06 (erweitert)
- Wo: Bewerten-Fenster und Bewertung im Bezug · `src/components/RatingPicker.jsx` · `src/styles.css` `.rating`
- Zitat: `.rating { display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--sp-2); }`
- Heute: Die Spalten richten sich nach dem längsten Wort. Schon bei 100 % ist «Schlecht» 63 px breit, die anderen 53 px; «Geht so» und «Sehr gut» stehen zweizeilig, «Gut» und «Top» einzeilig (384: nur «Sehr gut» zweizeilig). Bei 200 % ist die Reihe 377 px breit statt 298 px: «Top» liegt ganz ausserhalb der Karte, der Regler darunter wird mitgezogen und «Bitter» ist abgeschnitten.
- Bild: `360/light/200/rateSheet2.png`, `360/light/130/shotRateNote-full.png`
- Neu: fünf gleich breite Spalten (`minmax(0, 1fr)`), Wörter dürfen zwischen den Wörtern auf zwei Zeilen gehen, alle Knöpfe gleich hoch. Reicht der Platz bei 200 % nicht, die Noten als zwei Reihen (3 + 2) statt einer.

**UC-003 · Zahlen in den Plus/Minus-Feldern werden abgeschnitten («18.» statt «18.0»)** · Major · [Belegt] · bekannt: P1-01
- Wo: Bezug (Dosis), Mehr → Standardrezept (Dosis, Zeit, Ertrag von, Ertrag bis) · `src/components/Stepper.jsx` · `src/styles.css` `.set-pair`
- Zitat: `.set-pair .step-btn { width: 44px; height: 44px; position: relative; }`
- Heute: Das Zahlenfeld der Dosis ist bei 384/130 % 51 px breit, die Zahl braucht 60 px; bei 360/200 % 56 statt 80 px, bei 384/200 % 46 statt 92 px. Sichtbar ist «18.» oder «18», im Standardrezept bei 200 % «18», «3…» statt «36». 384 ist schlechter als 360, weil die schmaleren 40-px-Tasten nur unter 380 px gelten (`@media (max-width: 380px)`). Eine abgeschnittene Zahl liest sich wie ein anderer Wert.
- Bild: `384/light/200/moreRecipe.png`, `360/light/200/shot-full.png`
- Neu: wie P1-01 vorgeschlagen: Name über die ganze Zelle, Zahl darunter mit voller Breite, Plus/Minus darunter oder seitlich nur so breit, dass die Zahl immer ganz steht. Ab 130 % Dosis und Temperatur untereinander statt nebeneinander.

**UC-004 · Feldnamen in den Plus/Minus-Feldern mit «…» abgeschnitten** · Major · [Belegt] · bekannt: P1-02
- Wo: Bezug (Temperatur, bei 200 % Dosis), Standardrezept (Ertrag von, Ertrag bis) · `src/styles.css` `.stepper-label`
- Zitat: `color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }` (in `.stepper-label`)
- Heute: «Temperatu» ab 130 % bei 360 und 384, bei 320 px schon bei 100 %. «Ertrag v…» und «Ertrag b…» ab 130 % bei 384, bei 200 % «Do…», «Ertr…». Unter 380 px schneidet die Regel `text-overflow: clip` hart ab statt mit «…».
- Bild: `360/light/130/shot.png`, `384/light/200/moreRecipe.png`, `wide/320x640-shot.png`
- Neu: zusammen mit UC-003 umbauen: Name über der Zahl darf zweizeilig sein, nie gekürzt.

**UC-005 · Wörter brechen mitten im Wort um («Bewertun|g» schon bei 130 %)** · Major · [Belegt] · neu
- Wo: Titel in Zeilen-Karten · `src/styles.css` `.line-title`
- Zitat: `font-weight: 700; font-size: 17px; line-height: 1.25; overflow-wrap: anywhere; }` (in `.line-title`)
- Heute: `overflow-wrap: anywhere` erlaubt dem Browser, den Titel bis auf einen Buchstaben schmal zu machen. Der Wert rechts daneben (z. B. «jetzt oder später») bekommt den Platz, der Titel bricht im Wort. Gemessen: «Bewertun|g» (Bezug, 360 ab 130 %, 384 bei 200 %), «Zeitpu|nkt» (Bezug bearbeiten, 200 %), «Standardrez|ept» (Mehr, 200 %), «Packungsgrös|se» (Bohnen-Seite, 200 %), «Zubereitungen» (Wissen, 200 %), «Fruchtiger» und «(Beispiel)» in der Rangliste (200 %). Das widerspricht der Regel «nie trennen».
- Bild: `360/light/130/shotRateNote-full.png`, `360/light/200/rateSheet.png`, `360/light/200/more-full.png`
- Neu: `overflow-wrap: break-word` (bricht nur ein Wort, das allein keine Zeile füllt, z. B. einen Link). Der Wert rechts weicht unter den Titel aus, wenn beide nicht nebeneinander passen; der Titel hat Vorrang.

**UC-006 · Hinweiskarte: «Ein Bezu|g wart|et» bei 200 %** · Major · [Belegt] · neu
- Wo: Bezug, Bohnen-Seite (Hinweiskarte) · `src/components/CoachLine.jsx` · `src/styles.css` `.coach-value`
- Zitat: `font-weight: 700; font-size: 16px; line-height: 1.3; overflow-wrap: anywhere; }` (in `.coach-value`)
- Heute: Symbol, Text, Knopf «Bewerten» und ✕ stehen in einer Reihe. Bei 200 % bleiben für den Text rund 90 px: «Bezüge», «warten», «Bezug», «wartet» und «Stufe» (Bohnen-Seite, «Stufe 15 · +2 · 22 s») brechen im Wort. Bei 130 % bricht es sauber zwischen den Wörtern.
- Bild: `360/light/200/shot-full.png`, `360/light/200/quickToast.png`
- Neu: wie UC-005 `break-word`; ab grosser Schrift steht der Knopf unter dem Text statt daneben, ✕ bleibt oben rechts.

**UC-007 · Verlauf-Zeile: Titel und Bohnenname brechen bei 200 % im Wort («Espress|o», «Fruchtige|r»)** · Major · [Belegt] · neu
- Wo: Verlauf, «Beste Bezüge» auf der Bohnen-Seite · `src/components/ShotRow.jsx` · `src/styles.css` `.shot-bean`, `.shot-side`
- Zitat: `.shot-bean { font-size: 15px; line-height: 1.35; overflow-wrap: anywhere; }`
- Heute: Rechts steht eine feste Spalte mit Schild («wartet», «Sehr gut») und Uhrzeit. Bei 200 % bleiben in der Mitte rund 130 px: «Espress|o» (auch mit Kürzel «PG»), «Fruchtige|r Blend», «Haus-|Blend». Kartensymmetrie: Das Schild konkurriert mit dem Titel um dieselbe Zeile.
- Bild: `360/light/200/history.png`
- Neu: `break-word` statt `anywhere`; bei grosser Schrift Schild und Uhrzeit in eine eigene Zeile unter den Werten.

**UC-008 · Vergleich: «Ausgewo|gen» schon bei 130 %** · Major · [Belegt] · neu
- Wo: Bezug-Fenster → Vergleichen · `src/components/CompareSheet.jsx` · `src/styles.css` `.cmp-row`
- Zitat: `.cmp-row { display: grid; grid-template-columns: 1fr 104px 1fr; align-items: center; min-height: 46px;`
- Heute: Die Mittelspalte ist fest 104 px, die Werte links und rechts bekommen bei 360 je rund 100 px. «Ausgewo|gen» bricht bei 130 % (360 und 384), «Verhält|nis» und «Espresso» in der Mittelspalte bei 200 %.
- Bild: `360/light/130/compareSheet.png`
- Neu: `break-word` statt `anywhere`, Mittelspalte mit der Schrift wachsen lassen (`minmax(…, auto)`), bei Platzmangel Name über der Zeile statt in der Mitte.

**UC-009 · Umschalter: Beschriftungen laufen ineinander («GeschmackVerbrauch»)** · Major · [Belegt] · bekannt: P1-04 (erweitert)
- Wo: Auswertung (Einstellen · Geschmack · Verbrauch), Getränk-Fenster (Für mich · Für Paloma · Von Paloma), Mehr (Wie Handy · Hell · Dunkel) · `src/components/Segmented.jsx` · `src/styles.css` `.segmented button`
- Zitat: `.segmented button { position: relative; min-height: 44px; min-width: 60px; padding: 0 var(--sp-3);`
- Heute: Die Knöpfe schreiben einzeilig (`white-space: nowrap`) in gleich breite Spalten. Ab 130 % ragt der Text in die Nachbarspalte: «Geschmack» und «Verbrauch» (360 und 384), «Für Paloma» und «Von Paloma» (360; «Von Paloma» auch 384), bei 200 % zusätzlich «Wie Handy»/«Hell», «Einstellen», «Einzeldosis», «Vollmilch», «Protein». Lesbar ist dann nichts mehr.
- Bild: `360/light/130/analysis.png`, `360/light/130/prepSheet.png`, `360/light/200/more-full.png`
- Neu: Beschriftung darf zweizeilig werden (zwischen den Wörtern), Knopf wächst in der Höhe. Haben drei Wörter nebeneinander keinen Platz, untereinander als Liste mit Häkchen statt als Umschalter.

**UC-010 · Speichern-Leiste: Text ragt bei 200 % aus den Knöpfen** · Major · [Belegt] · neu
- Wo: Bezug (Nur 18 g · Bezug speichern), Bezug bearbeiten (Abbrechen · Änderung speichern), Prüffrage (Korrigieren · Stimmt so) · `src/styles.css` `.save-bar .btn`
- Zitat: `.save-bar .btn { padding-inline: 14px; white-space: nowrap; min-width: 0; }`
- Heute: Bei 200 % steht «Bezug speicher» über den Rand des Knopfs hinaus und am Bildschirmrand abgeschnitten; im Bearbeiten liegt «Änderung speichern» über «Abbrechen»; in der Prüffrage berühren sich «Korrigieren» und «Stimmt so». Bei 130 % passt alles.
- Bild: `360/light/200/shot.png`, `360/light/200/rateSheet.png`, `360/light/200/shotCheck.png`
- Neu: ab grosser Schrift zwei Zeilen in der Leiste: Hauptknopf über die ganze Breite, der zweite Knopf darüber. Text bleibt ganz.

**UC-011 · Bezug-Fenster: «Bewerten» und «Bearbeiten» ragen schon bei 130 % aus den Knöpfen** · Major · [Belegt] · bekannt: P1-05
- Wo: Verlauf → Bezug antippen (Fuss: Löschen · Bewerten · Bearbeiten) · `src/styles.css` `.sheet-foot .btn`
- Zitat: `.sheet-foot .btn { min-width: 0; padding-inline: 10px; white-space: nowrap; }`
- Heute: Bei 360/130 % ist «Bewerten» breiter als sein Knopf und «Bearbeiten» stösst an den Bildschirmrand; bei 200 % liest man «Löschen», «ewe» und «Bearbeite».
- Bild: `360/light/130/shotDetail.png`, `360/light/200/shotDetail.png`
- Neu: Löschen als Zeile im Fenster (wie bei der Bohne, `GoRow`), unten nur «Bewerten» und «Bearbeiten»; bei grosser Schrift untereinander.

**UC-012 · Bohnen-Seite: «Nur 18 g» ab 130 % bis an den Rand, bei 200 % zur Hälfte ausserhalb** · Major · [Belegt] · neu
- Wo: Bohnen → Bohne antippen · `src/screens/BeanDetailScreen.jsx` · `src/styles.css` `.bean-actions .btn`
- Zitat: `.bean-actions .btn { min-height: 52px; white-space: nowrap; }`
- Heute: Rechter Rand von «Nur 18 g»: 344 px bei 100 %, 359 px bei 130 % (kein Seitenabstand mehr), 467 px bei 200 % auf einem 360-px-Bildschirm. Die rechte Hälfte des Knopfs ist bei 200 % nicht antippbar.
- Bild: `360/light/130/beanDetail-full.png`, `360/light/200/beanDetail.png`
- Neu: Die beiden Knöpfe teilen sich die Breite fest (z. B. 2 : 1) und umbrechen zwischen Wörtern; bei grosser Schrift untereinander.

**UC-013 · Bohnen-Seite: Note «Sehr gut» ragt ab 130 % in die Nachbarzelle** · Major · [Belegt] · neu
- Wo: Bohnen-Seite, Wertekarte (Tage · Vorrat · Note · Bezüge) · `src/styles.css` `.value-four dd`
- Zitat: `font-weight: 800; font-size: 19px; line-height: 1.3; white-space: nowrap; }` (in `.value-four dd`)
- Heute: Vier gleich breite Zellen (77 px bei 360). «Sehr gut» braucht bei 130 % 92 px, bei 200 % 139 px und läuft über die Trennlinie in die Zelle «Bezüge». Kartensymmetrie: Ein Wort steht in einem Raster, das für Zahlen gebaut ist.
- Bild: `360/light/130/beanDetail-full.png`
- Neu: Wert darf zwischen den Wörtern zweizeilig werden («Sehr / gut»); ab grosser Schrift zwei Reihen à zwei Zellen.

**UC-014 · Bezug-Fenster: dritte Spalte der Werte bei 200 % abgeschnitten** · Minor · [Belegt] · neu
- Wo: Verlauf → Bezug antippen · `src/components/ShotDetailSheet.jsx` · `src/styles.css` `.card.value-grid`
- Zitat: `.card.value-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0; margin: 0; padding: 0;`
- Heute: Die Spalten werden so breit wie «Temperatur»; die dritte Spalte liegt bei 200 % zur Hälfte ausserhalb der Karte («42…», «Ertr», «1:2…», «Verhä»). Darüber ragen «Yannic» und das Schild «Noch nicht bewertet» über den Rand des Fensters.
- Bild: `360/light/200/shotDetail.png`
- Neu: Spalten mit `minmax(0, 1fr)`, ab grosser Schrift zwei statt drei Spalten.

**UC-015 · Ertragszeile: «Ziel 36–45 g» bei 200 % abgeschnitten** · Minor · [Belegt] · neu
- Wo: Bezug, Karte Ertrag · `src/screens/ShotScreen.jsx` (`yield-foot`) · `src/styles.css` `.yield-foot`
- Zitat: `.yield-foot { display: flex; align-items: center; gap: var(--sp-3); min-height: 44px; padding: 8px 14px;`
- Heute: «Noch wägen», «1:2.3» und «Ziel 36–45 g» stehen in einer Zeile ohne Umbruch. Bei 200 % ist die Zeile 367 px breit statt 326 px, das Ziel endet bei «36–4».
- Bild: `360/light/200/shot-full.png`
- Neu: Zeile darf umbrechen (`flex-wrap`), Verhältnis und Ziel bleiben zusammen in der zweiten Zeile.

**UC-016 · Meldung mit «Rückgängig»: Text läuft bei 200 % unter den Knopf, Meldung deckt Bohne und Kopf** · Major · [Belegt] · bekannt: P1-08
- Wo: Bezug, Verlauf, Bohnen (Meldungen oben) · `src/components/Toast.jsx` · `src/styles.css` `.toast-body`
- Zitat: `.toast-body { flex: 1; min-width: 0; padding-block: var(--sp-2); }`
- Heute: Bei 100 % deckt die Meldung nach «Nur 18 g» Bohnenzeile und Titel (wie P1-08). Bei 200 % ist sie fast 300 px hoch, das Wort «gespeichert» läuft unter «Rückgängig» durch, beides überlagert sich.
- Bild: `360/light/100/quickToast.png`, `360/light/200/quickToast.png`
- Neu: wie P1-08: kürzer, «Rückgängig» unter den Text statt daneben, sobald der Text zweizeilig wird.

**UC-017 · Bohnenfilter-Knopf schneidet ab («Alle Bohn…» ab 130 %)** · Major · [Belegt] · bekannt: P1-03 (erweitert)
- Wo: Verlauf, Auswertung (Filterzeile) · `src/components/FilterBar.jsx` · `src/styles.css` `.filter-bean-label`
- Zitat: `.filter-bean-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }`
- Heute: Auswertung: «Fruchtige…» schon bei 100 % (360 und 384). Verlauf: «Alle Bohn…» ab 130 % bei 360, bei 200 % «Al…» und «Fr…». Der Umschalter «Ich · Beide» links nimmt die feste Breite.
- Bild: `360/light/130/history.png`, `360/light/100/analysis.png`, `360/light/200/history.png`
- Neu: Bohnenfilter in eine eigene Zeile über die ganze Breite, Name zweizeilig erlaubt.

**UC-018 · Seitentitel mit «…» ab 130 %** · Minor · [Belegt] · bekannt: P1-07 (erweitert)
- Wo: Kopfzeile · `src/App.jsx` (`h1.screen-title`), `src/components/SubPage.jsx` · `src/styles.css` `.topbar .screen-title`
- Zitat: `line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }` (in `.topbar .screen-title`)
- Heute: «Sicherung und Export» ab 130 % (360 und 384), bei 200 % «Bezug erfass…», «Bezug bear…», «Standardr…».
- Bild: `360/light/200/shot.png`, `384/light/200/moreRecipe.png`
- Neu: Titel darf zweizeilig werden, Kopfzeile wächst mit.

**UC-019 · Rangliste bei 200 %: Hinweis zerfällt in Einzelwörter, Karten ragen über den Rand** · Minor · [Belegt] · neu
- Wo: Bohnen → «Beste» · `src/screens/BeansScreen.jsx` (`rank-head`, `card`) · `src/styles.css` `.rank-head`
- Zitat: `.rank-head { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-3); }`
- Heute: «Nach den besten 3 Noten» steht neben «Ich · Beide» Wort für Wort untereinander (5 Zeilen). In der Karte stehen Rang, Packung, Text und Pfeil nebeneinander; «Lokale Rösterei» und das zweite Schild ragen rechts hinaus, der Name bricht im Wort (siehe UC-005).
- Bild: `360/light/200/beansBest.png`
- Neu: Hinweis über die ganze Breite, Umschalter darunter; Rang über die Packung statt daneben.

**UC-020 · Getränke-Kacheln: Namen füllen die Kachel bis zum Rand, bei 200 % ragen sie hinaus** · Minor · [Belegt] · neu
- Wo: Bezug → Getränk und Zubereitung · `src/components/PrepSummary.jsx` · `src/styles.css` `.drink-grid`
- Zitat: `.drink-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--sp-2); }`
- Heute: «Cappuccino» berührt bei 360/130 % beide Kachelränder. Bei 200 % ragen «Espresso», «Americano», «Ristretto», «Cappuccino» und «Cortado» über ihre Kachel.
- Bild: `360/light/130/prepSheet.png`, `360/light/200/prepSheet.png`
- Neu: ab grosser Schrift zwei Kacheln pro Reihe statt drei.

**UC-021 · Röstdatum-Feld bei 200 % zu schmal («TT.MM»)** · Minor · [Belegt] · neu
- Wo: Neue Bohne, Bohne bearbeiten, Neue Röstung · `src/components/DateField.jsx` · `src/styles.css` `.date-row input[type="text"]`
- Zitat: `.date-row input[type="text"] { flex: 1; min-width: 0; font-variant-numeric: tabular-nums; }`
- Heute: Neben «Heute» und dem Kalender bleiben bei 200 % rund 120 px; der Beispieltext «TT.MM.JJJJ» ist abgeschnitten, ein getipptes Datum verschwindet beim Tippen nach links.
- Bild: `360/light/200/beanNew.png`
- Neu: «Heute» und Kalender unter das Feld, sobald das Feld schmaler als ein ganzes Datum wird.

**UC-022 · Diagramm-Schrift kleiner als 12 px (9 bis 11 px)** · Minor · [Belegt] · neu
- Wo: Auswertung (Einstellweg, Ihr zwei im Vergleich, Temperatur), Bohnen-Seite (Mahlgrad über Ruhezeit) · `src/components/AnalysisCharts.jsx`, `src/components/GrindChart.jsx` · `src/styles.css` `.chart .step-label`
- Zitat: `const W = 340;`
- Heute: Die Diagramme sind 340 Einheiten breit und werden bei 360 px auf rund 294 px verkleinert. Achsen («Schlecht», «Gut», Zahlen, «Tage seit Röstung») erscheinen mit 10.4 px, Bohnennamen in «Ihr zwei» mit 11.2 px, die Änderungen im Einstellweg («27 s») mit 9.1 px (`.chart .step-label { … font-size: 10.5px; }`, `.tight` 9.5 px → 8.2 px). Regel: nichts unter 12 px.
- Messung: `svgtext.js` (gerenderte Grösse = Schriftgrösse × Massstab des SVG)
- Neu: Schriftgrösse im Diagramm auf die gerenderte Breite umrechnen (z. B. 14 Einheiten für 12 px bei 294 px) oder Diagramm-Breite an die Karte koppeln.

**UC-023 · Jahr unter den Monatsbalken 11 px, Beschriftungen mit fester Höhe** · Minor · [Belegt] (11 px im Code) / [Wahrscheinlich] (Abschneiden bei 200 %) · neu
- Wo: Auswertung → Verbrauch, Monatsbalken (erst ab zwei Monaten sichtbar) · `src/components/MonthBars.jsx` · `src/styles.css` `.bar-year`
- Zitat: `.bar-year { height: 16px; line-height: 16px; font-size: 11px; color: var(--muted); }`
- Heute: Das Jahr («’27», Paket 6) ist 11 px, unter der Regel 12 px. Jahr (16 px) und Monat (`.bar-label`, 24 px) haben eine feste Höhe; bei 200 % wird die Schrift 22 bzw. 24 px und passt nicht mehr hinein. Die Beispieldaten haben nur einen Monat, darum nicht gerendert.
- Neu: 12 px und Höhe aus der Zeilenhöhe statt fest.

#### Farben und Kontrast (Werte aus `contrast.py`)

**UC-024 · Beispieltext in Formular-Feldern hell nur 4.27 : 1** · Minor · [Belegt] · bekannt: P1-11
- Wo: Neue Bohne, Bohne bearbeiten, Geräte (Felder in Karten) · `src/styles.css` `::placeholder`, `.form-card input`
- Zitat: `::placeholder { color: var(--muted); opacity: 0.85; }`
- Heute: `--muted` mit 85 % Deckkraft auf `--bg` (#f4ece3): 4.27 : 1 (nötig 4.5). Auf `--surface` 4.64 : 1, dunkel 5.44 und 6.05 : 1.
- Neu: Deckkraft 1 (ergibt 5.92 : 1 auf `--bg`).

**UC-025 · Eingabefelder in Formular-Karten kaum als Feld erkennbar (Rand 1.33 : 1)** · Minor · [Belegt] · neu
- Wo: alle Formulare in Karten · `src/styles.css` `textarea, input:not([type="file"])`, `.form-card input`
- Zitat: `.form-card input, .form-card textarea, .fold-content input, .fold-content textarea { background: var(--bg); }`
- Heute: Feldrand `--line` gegen Feld `--bg` hell 1.33 : 1, gegen Karte 1.50 : 1; Feldfläche gegen Karte 1.13 : 1 (dunkel 1.82, 1.58 und 1.16 : 1). WCAG 1.4.11 verlangt 3 : 1 für das, was ein Feld als Feld erkennbar macht. Beschriftung und Beispieltext helfen, die Feldgrenze selbst ist kaum sichtbar.
- Neu: Feldrand in einer dunkleren Linienfarbe (eigenes Token, mindestens 3 : 1), Karten-Trennlinien bleiben zart.

**UC-026 · Schalter «aus»: Schiene nur 2.05 : 1 gegen die Karte** · Minor · [Belegt] · neu
- Wo: Vibration, «Sauer und bitter zugleich», «Espresso pur probiert», «Röstdatum unbekannt» · `src/styles.css` `.switch`
- Zitat: `border-radius: 99px; background: color-mix(in srgb, var(--muted) 45%, var(--surface));` (in `.switch`)
- Heute: Schiene aus gegen Karte hell 2.05 : 1, dunkel 2.50 : 1; weisser Knopf gegen Schiene hell 2.12 : 1. Eingeschaltet 7.5 : 1.
- Neu: Schiene «aus» mit 3 : 1 (z. B. `--muted` mit 70 %) oder Rand in `--muted`.

**UC-027 · Umschalter: gewählte Fläche nur 1.27 : 1 gegen die Schiene** · Minor · [Belegt] · neu
- Wo: alle Umschalter (`Segmented.jsx`) · `src/styles.css` `.seg-thumb`
- Zitat: `border-radius: 11px; background: var(--seg); box-shadow: 0 1px 4px rgb(40 20 5 / 0.18);` (in `.seg-thumb`)
- Heute: `--seg` gegen `--seg-track` hell 1.27 : 1, dunkel 1.80 : 1. Zweitsignal ist nur die Textfarbe (`--fg` statt `--muted`, untereinander 2.42 bzw. 2.0 : 1); Gewicht und Form bleiben gleich. Wer schlecht sieht, erkennt die Auswahl kaum.
- Neu: gewählte Fläche mit Rand in `--primary` wie bei Chips (Entscheid «Gewählt heisst überall: zarte Fläche und Rand in der Hauptfarbe»).

**UC-028 · Monatsbalken: Balken der zweiten Person hell nur 1.94 : 1** · Minor · [Belegt] (Rechnung) · neu
- Wo: Auswertung → Verbrauch, Monatsbalken · `src/styles.css` `.bar-part`
- Zitat: `.bar-part { flex: none; width: 62%; max-width: 32px; min-height: 2px; background: var(--who); opacity: 0.6; }`
- Heute: Nicht gewählte Monate mit 60 % Deckkraft: Paloma (`--who-b` #c07f2c) gegen Karte 1.94 : 1, Yannic 3.17 : 1 (dunkel 3.16 und 3.65 : 1). Nicht gerendert (nur ein Monat in den Beispieldaten).
- Neu: Deckkraft 0.8 oder nicht gewählte Monate über ein Muster statt über Blässe.

**UC-029 · «Was trinken wir?»: Personen nur über Farbe, dunkel fast gleich hell** · Minor · [Belegt] · neu
- Wo: Auswertung → Verbrauch · `src/components/AnalysisCharts.jsx` `DrinkCounts`
- Zitat: `{series.map((s) => (r.parts[s.id] ? <span key={s.id} className={s.cls} style={{ flex: r.parts[s.id] }} /> : null))}`
- Heute: Ein Balken pro Getränk, Yannic und Paloma als zwei Farbteile, Namen nur in der Legende. Die beiden Farben haben untereinander hell 2.35 : 1, dunkel 1.22 : 1 (Karamell gegen Blau, unterscheidbar nur über den Farbton). Für Vorlesen gibt es den Text «Yannic 7, Paloma 2».
- Bild: `360/light/100/analysisUse-full.png`
- Neu: Zahlen pro Person an den Balken («7 · 2») wie in der Karte «Tassen».

**UC-030 · «Ihr zwei im Vergleich»: Personen nur über Farbe** · Minor · [Belegt] · bekannt: P1-10
- Wo: Auswertung → Geschmack · `src/components/AnalysisCharts.jsx` `PairCompare`
- Zitat: `<circle cx={xb} cy={yy} r={8} className="pair-dot who-b" />`
- Heute: weiterhin zwei Punkte, nur die Farbe sagt, wer wer ist; dunkel 1.22 : 1 Helligkeitsunterschied zwischen den Punkten.
- Bild: `360/dark/100/analysisTaste-full.png`
- Neu: wie P1-10: Initialen im Punkt oder Name am Punkt.

**UC-031 · «So hast du die Packung eingestellt»: sauer, ausgewogen, bitter nur über Punktfarbe** · Minor · [Belegt] · bekannt: P1-09
- Wo: Auswertung → Einstellen · `src/components/AnalysisCharts.jsx` `PackPath`, `TasteLegend`
- Zitat: `` className={`bal-dot-svg ${balClass(p.balance)} ${p.channel ? 'is-channel' : ''}`} ``
- Heute: unverändert, nur «Kanal» hat einen gestrichelten Rand als Zweitsignal.
- Bild: `360/light/100/analysis.png`
- Neu: wie P1-09: Dreieck, Kreis, Quadrat.

**UC-032 · «Note pro Getränk»: Verteilung ohne Legende, in den Geschmacksfarben statt den Notenfarben** · Minor · [Belegt] · neu
- Wo: Auswertung → Geschmack · `src/components/AnalysisCharts.jsx` `DrinkBars` · `src/styles.css` `.dist-1` bis `.dist-5`
- Zitat: `.dist-3 { background: var(--line); }`
- Heute: Der Balken zeigt die Verteilung von «Schlecht» bis «Top», gefärbt mit der Skala sauer → ausgewogen (`--taste-sour`, `--taste-ok`). Die Notenschilder im Verlauf färben «Schlecht» aber rostrot (`--bad`). Eine Legende fehlt, «Gut» (`--line`) hat gegen die Karte nur 1.50 : 1 (dunkel 1.58 : 1), «Geht so» und «Sehr gut» hell 2.41 und 2.52 : 1.
- Bild: `360/light/100/analysisTaste-full.png`
- Neu: Farben der Notenschilder (`RatingBadge`) verwenden und die Anteile als Zahl darunter, wie bei `ShareBar`.

#### Tippflächen (Regel: mindestens 48 × 48 px, auch Links)

**UC-033 · Umschalter 44 px hoch** · Minor · [Belegt] · bekannt: P1-13
- Wo: alle Umschalter · `src/styles.css` `.segmented button`
- Zitat: `.segmented button { position: relative; min-height: 44px; min-width: 60px; padding: 0 var(--sp-3);`
- Heute: gemessen 44 px hoch («Ich» 66 × 44, «Beste» 160 × 44, «EUR» 143 × 44). WCAG 2.5.8 (24 px) erfüllt, Projektregel nicht.
- Neu: `min-height: 48px`.

**UC-034 · ✕ der Hinweiskarte 44 × 48 px** · Minor · [Belegt] · bekannt: P1-14
- Wo: Bezug, Bohnen-Seite · `src/styles.css` `.coach-x`
- Zitat: `.coach-x { flex: none; width: 44px; height: 48px; display: grid; place-items: center;`
- Heute: unverändert 44 × 48 px.
- Neu: 48 × 48 px.

**UC-035 · «Warum? →» im Bohnen-Formular 44 px hoch** · Minor · [Belegt] · neu
- Wo: Neue Bohne → Details → Aufbereitung · `src/components/InfoLink.jsx` · `src/styles.css` `.info-link`
- Zitat: `font-weight: 700; font-size: var(--fs-meta); min-height: 44px; padding: 0 var(--sp-1);` (in `.info-link`)
- Heute: gemessen 81 × 44 px.
- Neu: `min-height: 48px`.

**UC-036 · «Warum?» beim Hinweis für den nächsten Bezug 40 px hoch** · Minor · [Belegt] · neu
- Wo: Bezug → Bewertung mit Regler (Hinweis unter der Karte) · `src/components/TipList.jsx` · `src/styles.css` `.advice .why summary`
- Zitat: `.advice .why summary { min-height: 40px; font-weight: 700; }`
- Heute: gemessen 57 × 40 px; die Grundregel `.why summary` setzt sogar nur `min-height: 28px`.
- Bild: `360/light/100/shotAdvice-full.png`
- Neu: 48 px.

**UC-037 · Vorschläge unter Rösterei und Herkunft 44 px hoch** · Minor · [Belegt] (Code) · neu
- Wo: Neue Bohne, Bohne bearbeiten · `src/components/NameSuggest.jsx` · `src/styles.css` `.name-suggest .chip`
- Zitat: `.name-suggest .chip { flex: none; min-height: 44px; font-size: var(--fs-meta); max-width: 70vw; }`
- Heute: Die Chips setzen die Grundhöhe 48 px auf 44 px herab. Im Lauf mit den Beispieldaten erschien kein Vorschlag, darum nur im Code geprüft.
- Neu: 48 px.

#### Leisten und Tastatur

**UC-038 · Mit offener Tastatur bleiben Speichern- und Tab-Leiste stehen (126 px)** · Major · [Wahrscheinlich] · bekannt: P1-19, P1-20
- Wo: Bezug, Bezug bearbeiten · `src/styles.css` `.save-bar`, `.tabbar` · `android/…/MainActivity.java` (WebView wird um die Tastatur kürzer)
- Zitat: `bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom, 0px));`
- Heute: Bei 492 px Höhe (360 × 800 minus Tastatur) bleiben 126 px feste Leisten; über der Speichern-Leiste sind noch 314 px frei. Scrollt das WebView das Feld nur knapp in Sicht, liegen Notiz (360 und 384), Ertrag nach «Korrigieren» (100 %) und Dosis (130 %) unter den Leisten. «Korrigieren» selbst scrollt das Ertragsfeld in die Mitte und ist dann frei. Ob Android knapp oder mittig scrollt, hängt vom WebView ab: Gerätetest.
- Bild: `kb/360-100-note-nearest.png`, `kb/360-100-yieldFix-nearest.png`
- Neu: wie P1-20: Tab-Leiste ausblenden, solange die Tastatur offen ist; Abstand unten beim Scrollen um die Leistenhöhe. Details in Pass 2.

**UC-039 · Prüffrage verdeckt das Seitenende** · Minor · [Belegt] · neu
- Wo: Bezug → «Bezug speichern» mit ungewogenem Ertrag · `src/components/CheckPanel.jsx` · `src/styles.css` `.screen-shot`
- Zitat: `padding-bottom: calc(var(--tabbar-h) + var(--savebar-h) + env(safe-area-inset-bottom, 0px) + var(--sp-5)); }` (in `.screen-shot`)
- Heute: Die Prüffrage ersetzt die 64 px hohe Leiste, ist aber 128 px (100 %) bis 222 px (200 %) hoch. Ganz nach unten gescrollt liegt die Notiz-Karte 64 px (100 %), 108 px (130 %) und 158 px (200 %) unter der Frage. Bewertung und Notiz lassen sich während der Frage nicht mehr erreichen.
- Messung: `endGap` in `report-*.json`, Zustand `shotCheck`
- Neu: Abstand unten an die tatsächliche Höhe der Leiste koppeln.

#### Kleine Kästen und Umbrüche

**UC-040 · Verlauf-Werte: «·» am Zeilenanfang bei 130 %** · Minor · [Belegt] · neu
- Wo: Verlauf, Bohnen-Seite «Beste Bezüge», Bewerten-Fenster (Kopf) · `src/components/ShotRow.jsx`, `src/data/format.js` `joinParts`
- Zitat: `` joinParts([t('history.grindN', { n: shot.grind }), `${shot.dose} → ${shot.yield} g`, `${shot.time} s`]) ``
- Heute: Bei 130 % bricht «Stufe 13 · 18 → 41 g · 26 s» vor dem Punkt: die zweite Zeile beginnt mit «· 26 s». Bei «Nur Verbrauch» bleibt «18 g ·» allein in der ersten Zeile.
- Bild: `360/light/130/history.png`, `360/light/130/beanDetail-full.png`
- Neu: Trennzeichen mit geschütztem Leerzeichen an den vorderen Teil binden, sodass eine Zeile nie mit «·» beginnt.

**UC-041 · Kürzel-Kreis unter «Mehr» bei 200 % kleiner als die Buchstaben** · Minor · [Belegt] · neu
- Wo: Mehr, Profil-Zeile · `src/screens/MoreScreen.jsx` · `src/styles.css` `.who-initials.small`
- Zitat: `.who-initials.small { width: 38px; height: 38px; font-size: 14px; }`
- Heute: fester Kreis 38 px, «YZ» bei 200 % 28 px hoch und breiter als der Kreis.
- Bild: `360/light/200/more-full.png`
- Neu: Kreisgrösse in `em` statt px.

#### Design-System und Code-Hygiene

**UC-042 · Zahlen in Listen nicht gleich breit (Uhrzeit, Werte im Verlauf)** · Minor · [Belegt] · neu
- Wo: Verlauf (Werte und Uhrzeit rechts), Bohnenliste (Vorrat) · `src/styles.css` `.line-sub`, `.stock`
- Zitat: `.line-sub { display: inline-flex; align-items: center; gap: 6px; font-size: var(--fs-meta); line-height: 1.35;`
- Heute: `.line-sub` setzt `font-variant-numeric: tabular-nums`, steht aber in DM Sans, die laut Kommentar in `styles.css` keine gleich breiten Ziffern hat. Nach dem Umbau (Paket 3, `ShotRow`) gilt `.num-line` (Bricolage, Entscheid 2026-12-16) für die Metazeile im Verlauf nicht mehr. Die Uhrzeiten rechts untereinander stehen darum nicht bündig. ui-standards: «Zahlen in Tabellen und Listen … tnum».
- Neu: Uhrzeit und Werte mit `.num`/`.num-line` auszeichnen.

**UC-043 · Schriftgrössen ausserhalb der Skala** · Minor · [Belegt] · neu
- Wo: `src/styles.css` (ganze Datei)
- Zitat: `  font-size: 15px;` (in `.chip`)
- Heute: 70 feste px-Schriftgrössen gegen 36 mit Token (`--fs-*`). 17-mal steht 13 px fest statt `--fs-label`, 11-mal 15 px, eine Grösse, die in der Skala (16, 14, 13, 12) fehlt. Der Entscheid 2026-12-16 sagt: neue Stile nur mit Token.
- Neu: 15 px auf 14 oder 16 legen, feste Werte durch Token ersetzen.

**UC-044 · Gleiche Regeln mehrfach, Dunkel-Farben doppelt** · Minor · [Belegt] · bekannt: P1-17, P1-18 (teilweise)
- Wo: `src/styles.css`
- Zitat: `.topbar-inner { min-height: var(--topbar-h); padding-block: 0; gap: var(--sp-2); }`
- Heute: `.topbar-inner` und `.shot-form` stehen je dreimal mit sich überschreibenden Werten, `.sheet-head`, `.roast-pick`, `.drink-track`, `.badge-row`, `.screen`, `.toast`, `.chips` je zweimal. Die alte `.rate`-Regel aus der 1–10-Skala (P1-17) ist noch da und wird von `.rating5 .rate` überschrieben. Die Dunkel-Farben stehen zweimal (Media-Query und `data-theme`), `--roast-off` und `--roast-crease` in einem dritten, eigenen Block, mit abweichender Einrückung bei `--who-a`/`--who-b` (P1-18). Mehrere leere Abschnittsüberschriften (`/* Stepper */`, `/* Listen */`, …). Wer eine Grösse ändert, muss die letzte von drei Stellen finden.
- Neu: pro Selektor eine Regel, Dunkel-Farben einmal (z. B. über eine gemeinsame Klasse), leere Überschriften weg. Aussehen bleibt gleich (Screenshot-Vergleich).

**UC-045 · Feste Farben ausserhalb der Farbliste** · Minor · [Belegt] · bekannt: P1-15
- Wo: `src/styles.css`, `src/components/Drawings.jsx`, `src/platform/theme.js`
- Zitat: `.cup-water { fill: #9cc3cf; }`
- Heute: unverändert: `.cup-water`, `.cup-milk`, `.cup-foam`, `.slider-knob::before` (#fffaf5), `.switch .knob` (#fff), `--roast-off` ausserhalb des Farbblocks, `BAG_COLORS` und Etikett #fffaf5 in `Drawings.jsx`, `COLORS` in `theme.js` (Kopie von `--bg`).
- Neu: als Token in den Farbblock; `theme.js` liest `--bg`.

**UC-046 · `vh` statt `dvh`** · Minor · [Belegt] · bekannt: P1-16
- Wo: Start-Bildschirm, «Wer bist du?», Notizfeld · `src/styles.css` Zeilen 234, 383, 642
- Zitat: `.splash { min-height: 60vh; display: grid; place-items: center; }`
- Heute: unverändert `60vh`, `max-height: 40vh` (Notiz) und `min-height: 90vh` (`.who`). Mit Tastatur rechnet `vh` mit der alten Höhe.
- Neu: `dvh` (mit `vh` als Ersatz davor, wie bei `.sheet`).

### 1C. Geprüft ohne neuen Fund, explizit entkräftet
- **Waagrechter Überlauf der Seite:** in allen 218 gemessenen Zuständen und bei 320, 600, 840 px und quer 0 px (`.screen` hat `overflow-x: clip`). Was über den Rand geht, sind einzelne Kästen (UC-001, UC-002, UC-012, UC-014).
- **Safe Areas:** Kopf, Tab-Leiste, Speichern-Leiste, Fenster-Fuss und Meldungen rechnen mit `env(safe-area-inset-*)`; ab Android 15 gibt `MainActivity.java` dem WebView die Ränder als Abstand.
- **`user-scalable=no`:** nicht gesetzt (`index.html`).
- **`outline: none`:** Fenster (`.sheet`, nur programmatischer Fokus), Felder (Ersatz: Rand und Schatten in `--primary`), Zahlenfeld im Stepper (Ersatz: Fläche `--accent-soft`), Suche im Wissen (Ersatz: `:focus-within`). Überall gibt es einen sichtbaren Ersatz. Tastatur-Fokus allgemein in Pass 2.
- **`div` mit `onClick`:** zwei Stellen, beide in Ordnung: Hintergrund des Fensters (Schliessen, zusätzlich ✕ und Zurücktaste) und `stepper-main` (gibt den Fokus an das eigentliche Feld weiter).
- **Plus/Minus:** Kreis `--surface-2` gegen Karte nur 1.27 : 1, das Symbol aber 12.76 : 1 (dunkel 11.65 : 1); erkennbar über das Symbol. In Zweier-Reihen sehen die Tasten 40 px aus, die Tippfläche ist mit `::after` 48 px (Entscheid 2026-12-30, gemessen).
- **Kleine Zahlenfelder in den Steppern** (22 bis 47 px): Ein Tipp irgendwo in die Mitte setzt den Fokus (Entscheid 2026-12-30, `Stepper.jsx` `stepper-main`).
- **Textkontraste:** alle 29 Text-Paare hell und dunkel über 4.5 : 1 ausser dem Beispieltext (UC-024). Knapp: «Sehr gut»-Schild hell 4.68 : 1, `--who-b` gegen Karte hell 3.21 : 1. Meldung «Rückgängig» dunkel 5.78 : 1.
- **Listenende:** In allen Zuständen ausser der Prüffrage (UC-039) bleibt der letzte Inhalt frei über Speichern- und Tab-Leiste.
- **Fenster-Höhe:** `.sheet` mit `100dvh`, Inhalt scrollt im Fenster, Seite darunter gesperrt; keine zwei Scrollbereiche in derselben Richtung.
- **Breite Bildschirme:** 600 und 840 px: eine Spalte mit 560 px in der Mitte, Speichern-Leiste mittig, nichts gestreckt. Die Tab-Leiste geht über die ganze Breite (die Tabs stehen weit auseinander); die App ist nur Hochformat (`AndroidManifest.xml`), darum kein Fund. Querformat 800 × 360: kein Überlauf, aber kaum Platz über der Leiste (Grund für den Entscheid U1).
- **130 % bei 360 × 800:** Mahlgrad, Dosis, Temperatur und Zeit stehen ohne Scrollen auf dem Bezug (T8-Teilfrage, im Browser bestätigt). Bei 200 % nicht mehr; dazu ist «Grosse Schrift kompakter» (U2) bis T8 geparkt, kein eigener Fund.
- **Karten-Symmetrie Bohnenliste, Verlauf bei 100 %:** Titel, Unterzeile und Schilder stehen in allen Geschwister-Karten im gleichen Raster; Probleme erst bei grosser Schrift (UC-005, UC-007, UC-013).
- **Antippbarkeit:** Zeilen mit › oder ⌄ sind Knöpfe, flache Karten (Wertekarte, «Note pro Getränk») sind reine Anzeige und reagieren nicht (Regel «flach = Anzeige», Entscheid 2026-12-23). Kein Widerspruch gefunden.
- **Alte Funde, die nicht mehr zutreffen:** P3-19 (Jahr unter den Monatsbalken) und P3-20 (Zurück-Knopf nach Sprung) sind gebaut (Pakete 6 und 7); daraus folgt nur UC-023. P1-12 (Trennlinien zwischen den Steppern 1.50 : 1 hell, 1.58 : 1 dunkel) ist reiner Schmuck, WCAG verlangt dort keinen Kontrast: kein Fund.

### 1D. Geprüfte Dateien
`src/styles.css`, `src/App.jsx`, `src/main.jsx`, `src/screens/ShotScreen.jsx`, `src/screens/HistoryScreen.jsx`, `src/screens/BeansScreen.jsx`, `src/components/Stepper.jsx`, `CoachLine.jsx`, `PrepSummary.jsx`, `BeanPicker.jsx`, `BeanLine.jsx`, `WhoAmI.jsx`, `OnboardingSheet.jsx`, `ShotRow.jsx`, `FilterBar.jsx`, `Segmented.jsx`, `Chips.jsx`, `Sheet.jsx`, `Toast.jsx`, `SubPage.jsx`, `RatingPicker.jsx`, `InfoLink.jsx`, `TipList.jsx`, `ShotDetailSheet.jsx` (teilweise), `AnalysisCharts.jsx` (teilweise), `src/storage/localStorageAdapter.js`, `android/app/src/main/java/ch/yannic/barista/MainActivity.java`, `ThemePlugin.java` (teilweise), `index.html`, `vite.config.js`, `capacitor.config.json`, `package.json`, `playwright.config.js`, `e2e/app.spec.js` (teilweise). Per `grep` zusätzlich: `MoreScreen.jsx`, `GrindChart.jsx`, `Drawings.jsx`, `platform/theme.js`, `AndroidManifest.xml`, `i18n/de.js`.

## Pass 2: Barrierefreiheit, Tastatur, Mikro-States, System-Chrome
*(folgt)*

## Pass 3: Hierarchie, Ersterlebnis, Typografie, Alltags-Ergonomie
*(folgt)*

## Pass 4: Konsolidierte Pflicht-Outputs
*(folgt)*

## Blinde Flecken (laufend)
- `CLAUDE.md`, `docs/ui-standards.md`, `audit-config.json` fehlen im Repo (siehe oben).
- Kein echtes Android-Gerät: Darstellung im Headless-Browser (Chromium), Tastatur und Systemleisten nur nachgebildet.
- Grosse Schrift nur nachgebildet (px-Schriftgrössen × 1.3 / × 2). Dass das WebView die Handy-Schriftgrösse als `textZoom` übernimmt, ist `[Wahrscheinlich]` (die App setzt `textZoom` nicht); Samsung-Stufen über 200 % nicht geprüft. Bestätigen mit T8 (UC-001 bis UC-023).
- Tastatur nur als kleineres Fenster nachgebildet; wie weit Android das Feld in Sicht scrollt, ist offen (UC-038).
- Monatsbalken (ab zwei Monaten) und Namensvorschläge im Bohnen-Formular erscheinen mit den Beispieldaten nicht; UC-023, UC-028 und UC-037 nur aus Code und Rechnung.
- Lange eigene Bohnennamen, viele Bohnen und englische Texte in Pass 1 nicht gerendert (nur Beispieldaten, Deutsch).
