# UX/UI-, Layout- und Barrierefreiheits-Audit (Claude) · 2027-q1

Playbook: `docs/vorlagen/audit-playbook.md` (v4.1). Branch: `audit/ux-2027-q1` ab `origin/main` (Commit `50c536e`, nach PR 57).
Stand: **Pass 4 erledigt** (2026-12-31). Nächster Schritt: Bericht von Gemini, danach Pass 5 in einer neuen Session.
Fund-IDs `UC-001` ff. Zuletzt vergebene ID: **UC-083** (Pass 4 vergibt keine neuen IDs).

Aufbau: zuerst die drei Pflicht-Outputs aus Pass 4, darunter unverändert die Rohfunde aus Pass 0 bis 3 (`## Anhang: Rohfunde Pass 1–3`), ganz am Schluss die ID-Prüfung per Skript. Die Einzelheiten jedes Funds (Zitat, Messung, Bild) stehen im Anhang; Output 1 verweist nur auf die IDs.

**Wichtig:** Alle Funde zur grossen Schrift (UC-001 bis UC-021, UC-023, UC-040, UC-041) beruhen auf einer Nachbildung im Browser (Schriftgrössen × 1.3 bzw. × 2). Sie brauchen den Gerätetest T8 am Handy, bevor gebaut wird.

---

## Pflicht-Output 1: Kompaktes UI/UX-Audit

### Stärken
- **Klares Bild im Kopf:** Bezug, Verlauf, Bohnen, Auswertung, Mehr. Die Reihenfolge auf dem Bezug folgt der Maschine, Mahlgrad bis Ertrag stehen bei 360 × 800 ohne Scrollen da (auch bei 130 %).
- **Ruhig:** pro Ansicht höchstens ein gefüllter Hauptknopf (gemessen in 25 Zuständen), auf dem Bezug höchstens ein Hinweis, kaum Anleitungstexte («Tippe …» gibt es nicht).
- **Einheitliche Bausteine:** Fenster, Zeilen mit ›, flache Karten nur zur Anzeige, gleiche Hinweiskarte überall. Textkontraste hell und dunkel alle über 4.5 : 1 (ausser Beispieltext, UC-024).
- **Gute Kleinigkeiten:** Werte vom letzten Mal, «Stimmt so» bei ungewogenem Ertrag, «Rückgängig» statt Rückfragen, «Verworfen» mit «Rückgängig» bei Fenstern, gesperrte Knöpfe sagen, was fehlt, Zurücktaste schliesst immer nur die oberste Ebene.
- **Barrierefreiheit gut angelegt:** jeder Knopf hat einen Namen, Diagramme haben Textalternativen, Zustände («ausgewählt», «aufgeklappt») werden gemeldet, Bewegung reduzieren wird fast überall beachtet, kein Seitenüberlauf in 218 Zuständen.

### Mängel und Reibung
Schwere aus den Rohfunden: 1 Blocker, 21 Major, 61 Minor (83 Funde).

**Layout und Geometrie (grosse Schrift)**
- Blocker: UC-001 (Tab «Mehr» ab 150 % ausserhalb).
- Major: UC-002, UC-003, UC-004, UC-005, UC-006, UC-007, UC-008, UC-009, UC-010, UC-011, UC-012, UC-016, UC-017.
- Minor: UC-014, UC-015, UC-018, UC-019, UC-020, UC-021, UC-022, UC-023, UC-039, UC-040, UC-041.

**Karten-Symmetrie und Hierarchie**
- Major: UC-013, UC-076.
- Minor: UC-077, UC-079.

**Kontrast und Barrierefreiheit (WCAG 2.2)**
- Major: UC-050, UC-051, UC-054, UC-056.
- Minor: UC-024, UC-025, UC-026, UC-027, UC-028, UC-029, UC-030, UC-031, UC-032, UC-033, UC-034, UC-035, UC-036, UC-037, UC-048, UC-052, UC-053, UC-055, UC-057, UC-058, UC-059, UC-060, UC-061, UC-062, UC-063, UC-064, UC-065, UC-066, UC-067, UC-068, UC-069.

**Tastatur und Zustände**
- Major: UC-038.
- Minor: UC-047, UC-049, UC-070.

**Ersterlebnis und Abläufe**
- Major: UC-071.
- Minor: UC-072, UC-073, UC-074, UC-075, UC-078, UC-080, UC-083.

**Text im Layout und Code-Hygiene**
- Minor: UC-042, UC-043, UC-044, UC-045, UC-046, UC-081, UC-082.

**Pro Bildschirm**
| Bildschirm | Funde |
|---|---|
| Alle (Leisten, Bausteine, Farben) | UC-001, UC-005, UC-009, UC-018, UC-024 bis UC-027, UC-033, UC-042 bis UC-046, UC-051, UC-052, UC-056, UC-061, UC-062, UC-067, UC-069 |
| Bezug (mit Bewerten und Bearbeiten) | UC-002, UC-003, UC-004, UC-006, UC-010, UC-015, UC-016, UC-020, UC-034, UC-036, UC-038, UC-039, UC-047, UC-050, UC-054, UC-055, UC-059, UC-063, UC-070, UC-071, UC-076, UC-081, UC-083 |
| Verlauf und Bezug-Fenster | UC-007, UC-008, UC-011, UC-014, UC-017, UC-040, UC-057, UC-058, UC-060, UC-072, UC-073 |
| Bohnen, Bohnen-Seite, Bohnen-Formular | UC-012, UC-013, UC-019, UC-021, UC-035, UC-037, UC-048, UC-074, UC-078, UC-080, UC-082 |
| Auswertung | UC-017, UC-022, UC-023, UC-028 bis UC-032, UC-077, UC-078, UC-079 |
| Mehr und Unterseiten | UC-003, UC-041, UC-049, UC-053, UC-082 |
| Wissen | UC-064, UC-075 |
| Start und Einstieg | UC-065, UC-066 |

### Explizit entkräftet / Bewusst so lassen
Keine der 83 UC-IDs ist entkräftet; alle stehen im Backlog (Output 3). Geprüft und in Ordnung (Belege im Anhang, Abschnitte 1C, 2C, 3C):
- **Seitenüberlauf:** 0 px in allen 218 Zuständen, auch bei 320, 600, 840 px und quer (`.screen` mit `overflow-x: clip`).
- **Safe Areas, `user-scalable`, Fenster-Höhe:** Leisten rechnen mit den Rändern, Zoom ist erlaubt, Fenster mit `100dvh` und nur einem Scrollbereich.
- **`outline: none`:** überall mit sichtbarem Ersatz, ausser im Zahlenfeld (dort nachgerechnet zu schwach: UC-068 ersetzt die Aussage aus 1C).
- **`div` mit `onClick`:** nur Fenster-Hintergrund und Stepper-Mitte, beide richtig.
- **Plus/Minus und kleine Zahlenfelder:** Symbol 12.76 : 1, Tippfläche 48 px über `::after`, Tipp in die Mitte setzt den Fokus (Entscheid 2026-12-30).
- **Breite Bildschirme und Querformat:** die App ist nur Hochformat (`AndroidManifest.xml`), Spalte 560 px; kein Fund.
- **Temperatur mit Buchstaben-Tastatur:** bewusst, weil die Zahlentastatur kein Minus hat.
- **Vorlese-Namen, Überschriften, Diagramme, Zustände, Meldungen:** vollständig (0 Knöpfe ohne Namen in 26 Zuständen).
- **WCAG 3.3.7, 3.3.8, 2.5.7:** Werte vorbelegt, Anmelden mit Passwort-Manager, Ziehen hat eine Tipp-Alternative.
- **Zurück-Geste mit Vorschau:** kommt mit dem nächsten Capacitor-Update (Entscheid 2026-12-25, «später»). Escape auf Unterseiten: am Handy gibt es die Zurücktaste.
- **Privacy-Masking:** keine solche Funktion (Entscheid 2026-12-30).
- **Zwei Knöpfe «Nur 18 g» und «Bezug speichern», «Bezug erfassen» oben auf der Bohnen-Seite:** bewusst (Entscheide 2026-12-25 «Nicht vereinfachen», B1, A1).
- **Reibung beim Löschen:** angemessen («Rückgängig» 5 s, Entscheid C1; grosse Löschungen mit Fenster und Zahl).
- **Beispieldaten ohne Rückfrage laden:** gehen nie ans andere Handy (FM-27Q1-032), Entfernen in derselben Zeile.
- **Trennzeichen «·» und ›:** erlaubt (Entscheid 2026-12-23); nur der Umbruch vor «·» ist ein Fund (UC-040).
- **Zeilenlänge:** höchstens 72 Zeichen (Wissen bei 840 px).
- **Fenster oder Seite:** durchgehend gleich (Entscheid «kein eigener Bildschirm für einen Bezug»).
- **Alte Funde aus `docs/backlog.md` G:** P1-12 (Trennlinien zwischen Steppern) ist Schmuck, kein Kontrast nötig. P3-16, P3-19, P3-20 sind gebaut (Pakete 6 und 7). P3-17 gehört zum technischen Audit.

### Blinde Flecken und Abdeckung
- Kein echtes Android-Handy: Darstellung, Tastatur, Status- und Navigationsleiste nur im Browser nachgebildet bzw. im Code gelesen.
- **Grosse Schrift nur nachgebildet** (siehe Hinweis oben). Die App setzt `textZoom` nicht; dass das WebView die Handy-Schrift übernimmt, ist `[Wahrscheinlich]`. Samsung-Stufen über 200 % nicht geprüft.
- Kein TalkBack, keine Voice Access, keine Gboard- oder Samsung-Tastatur: UC-050, UC-051, UC-054, UC-055, UC-057, UC-058, UC-063, UC-066 nur über den Accessibility-Baum von Chromium.
- Wie weit Android ein Feld über die Tastatur scrollt, ist offen (UC-038).
- Mit den Beispieldaten nicht sichtbar, nur aus Code und Rechnung: Monatsbalken (UC-023, UC-028), Namensvorschläge (UC-037), viele Bohnen (UC-074), Wochen echter Nutzung (alte Röstung in UC-076).
- Kaltstart nur ohne Konto; Englisch und grosse Schrift ab Pass 2 nicht neu gerendert.
- Fehlende Dateien:
  1. `CLAUDE.md` im Repo (nur als Upload vorhanden),
  2. `docs/ui-standards.md` im Repo (nur als Upload, für Compose geschrieben),
  3. `audit-config.json` (keine maschinenlesbaren Regeln),
  4. Bildvergleichs-Tests (keine Screenshot-Tests im Repo; `e2e/app.spec.js` klickt nur),
  5. Beispieldaten über mehrere Monate (für Monatsbalken und alte Röstung).
- Gelesene Dateien: Pass 1 34 (+ 6 per Suche), Pass 2 58 (+ 8 per Suche), Pass 3 27; Liste je Pass im Anhang (1D, 2D, 3D).

---

## Pflicht-Output 2: Challenge-Punkte

1. **Bewerten vor Frische? (UC-076)** Auf dem Bezug steht höchstens ein Hinweis. Heute kommt «Sehr frisch» bzw. «Alte Röstung» vor «Bewertung offen» (Entscheid 2026-12-16, «Bezug-Kopf entschlackt»). Bei einer frischen oder alten Packung sieht man darum tagelang kein «Bewerten» auf dem Bezug. Soll «Bewertung offen» vor den Frische-Hinweis rücken? Die Frische bliebe in der Bohnenzeile sichtbar.
2. **«Verworfen» auch beim Bearbeiten? (bekannt: P3-15)** Wer «Bezug bearbeiten» mit der Zurücktaste oder «Abbrechen» verlässt, verliert seine Änderungen heute still (Entscheid Paket 3). Bei Fenstern kommt 5 Sekunden «Verworfen» mit «Rückgängig» (Paket 7). Soll das auch beim Verlassen von «Bezug bearbeiten» gelten?
3. **Neue Bohne im Tab Bohnen und die Zurücktaste (UC-083)** Eine im Tab Bohnen angelegte Bohne lädt sofort ins Bezug-Formular (entschieden, 2026-12-16 «Formular bleibt beim Tab-Wechsel»). Danach schliesst die Zurücktaste die App, statt zurück in die Bohnenliste zu führen. Soll Zurück in die Bohnenliste führen, oder soll eine Bohne, die man auf Vorrat anlegt, gar nicht mehr zum Bezug springen?
4. **Grosse Schrift: vor oder nach T8 bauen? (UC-001 bis UC-023)** Alle Funde zur grossen Schrift beruhen auf der Nachbildung im Browser; der einzige P0 (UC-001, «Mehr» ab 150 % unerreichbar) gehört dazu. Sollen diese Punkte vor dem Gerätetest T8 bei Paloma gebaut werden oder erst danach (wie «Grosse Schrift kompakter», U2, geparkt)? Und ist eine Tab-Leiste, die bei Platzmangel nur noch Symbole zeigt, für dich in Ordnung?
5. **Beispieldaten nach dem echten Start (UC-080)** Nach der ersten eigenen Bohne bleiben die Beispiele in Verlauf, Rangliste und Kosten, und die neue Bohne startet mit einem Mahlgrad aus den Beispielen. Soll die Meldung «Bohne angelegt» dann einmal «Beispiele entfernen» anbieten, oder bleibt das bewusst nur unter Mehr → Daten?

---

## Pflicht-Output 3: UX/UI-Backlog («Heute vs. Neu»)

Nur Verbesserungen am Bestehenden, keine neuen Funktionen. Prio: **P0** sofort, **P1** wichtig, **P2** Verbesserung, **P3** Feinschliff. «T8» = braucht den Gerätetest am Handy (Abschnitt C in `docs/backlog.md`).

Anzahl: **P0: 1 · P1: 21 · P2: 47 · P3: 14** (83 Funde).

### P0 · Sofort

| ID | Prio | Nachweis | Wo | Heute | Neu | Aufwand |
|---|---|---|---|---|---|---|
| UC-001 | P0 | [Belegt] · T8 | Tab-Leiste · `styles.css` | Ab 150 % Schrift ist die Leiste breiter als der Bildschirm, «Mehr» ist weg. | Tabs gleich breit; passt ein Name nicht, nur das Symbol zeigen. | Mittel |

### P1 · Wichtig

| ID | Prio | Nachweis | Wo | Heute | Neu | Aufwand |
|---|---|---|---|---|---|---|
| UC-002 | P1 | [Belegt] · T8 | Bewerten · `RatingPicker.jsx` | Bei 200 % ist «Top» ausserhalb der Karte. | Fünf gleich breite Noten, sonst zwei Reihen. | Mittel |
| UC-003 | P1 | [Belegt] · T8 | Bezug, Standardrezept · `Stepper.jsx` | Zahlen abgeschnitten («18.» statt «18.0»). | Zahl immer ganz; bei grosser Schrift Felder untereinander. | Gross |
| UC-004 | P1 | [Belegt] · T8 | Bezug, Standardrezept · `styles.css` | Feldnamen gekürzt («Temperatu»). | Name über der Zahl, darf zweizeilig sein. | Mittel |
| UC-005 | P1 | [Belegt] · T8 | Zeilen-Karten · `styles.css` | Titel bricht mitten im Wort («Bewertun\|g»). | Nur zwischen Wörtern umbrechen, Wert rechts weicht nach unten. | Klein |
| UC-006 | P1 | [Belegt] · T8 | Hinweiskarte · `CoachLine.jsx` | Bei 200 % «Bezu\|g wart\|et». | Knopf unter den Text, Umbruch nur zwischen Wörtern. | Mittel |
| UC-007 | P1 | [Belegt] · T8 | Verlauf · `ShotRow.jsx` | Bei 200 % «Espress\|o». | Schild und Uhrzeit in eigene Zeile. | Mittel |
| UC-008 | P1 | [Belegt] · T8 | Vergleich · `CompareSheet.jsx` | «Ausgewo\|gen» ab 130 %. | Mittelspalte wächst mit, Umbruch nur zwischen Wörtern. | Klein |
| UC-009 | P1 | [Belegt] · T8 | Umschalter · `Segmented.jsx` | Wörter laufen ineinander («GeschmackVerbrauch»). | Zweizeilig erlaubt, sonst Liste mit Häkchen. | Mittel |
| UC-010 | P1 | [Belegt] · T8 | Speichern-Leiste · `styles.css` | Bei 200 % ragt Text aus den Knöpfen. | Bei grosser Schrift zwei Zeilen, Hauptknopf ganz breit. | Mittel |
| UC-011 | P1 | [Belegt] · T8 | Bezug-Fenster · `styles.css` | «Bewerten», «Bearbeiten» ab 130 % zu breit. | Löschen als Zeile ins Fenster, unten nur zwei Knöpfe. | Mittel |
| UC-012 | P1 | [Belegt] · T8 | Bohnen-Seite · `BeanDetailScreen.jsx` | «Nur 18 g» bei 200 % halb ausserhalb. | Feste Aufteilung, bei grosser Schrift untereinander. | Klein |
| UC-013 | P1 | [Belegt] · T8 | Bohnen-Seite · `styles.css` | «Sehr gut» läuft in die Nachbarzelle. | Wert zweizeilig, bei grosser Schrift 2 × 2 Zellen. | Klein |
| UC-016 | P1 | [Belegt] · T8 | Meldungen · `Toast.jsx` | Meldung deckt Bohne und Titel, bei 200 % Text unter «Rückgängig». | Kürzer, «Rückgängig» unter den Text. | Mittel |
| UC-017 | P1 | [Belegt] · T8 | Verlauf, Auswertung · `FilterBar.jsx` | «Alle Bohn…», «Fruchtige…» abgeschnitten. | Bohnenfilter in eigene Zeile, ganzer Name. | Mittel |
| UC-038 | P1 | [Wahrscheinlich] · Gerätetest | Bezug mit Tastatur · `styles.css` | Mit Tastatur bleiben 126 px Leisten stehen, Notiz und Ertrag können darunter liegen. | Tab-Leiste ausblenden, solange die Tastatur offen ist. | Mittel |
| UC-050 | P1 | [Belegt] / [Wahrscheinlich] · T8 | Prüffrage · `CheckPanel.jsx` | Fokus fällt ins Leere, die Frage wird nicht sicher vorgelesen. | Fokus auf «Korrigieren», danach zurück. | Klein |
| UC-051 | P1 | [Belegt] · T8 | Alle Fenster · `Sheet.jsx` | Mit TalkBack oder Tab kommt man aus dem Fenster in die Seite dahinter. | Seite dahinter sperren, solange ein Fenster offen ist. | Mittel |
| UC-054 | P1 | [Wahrscheinlich] · T8 | Plus/Minus · `Stepper.jsx` | Doppeltipp mit TalkBack zählt vermutlich nicht. | Auch auf «Klick» zählen, Scrollen verstellt weiter nichts. | Mittel |
| UC-056 | P1 | [Belegt] | Meldungen · `toastQueue.js` | «Rückgängig» verschwindet nach 5 s, auch mit Fokus darauf. | Frist hält an, solange «Rückgängig» den Fokus hat. | Klein |
| UC-071 | P1 | [Belegt] | Prüffrage · `App.jsx` | Zurücktaste schliesst die App, der Bezug ist weg. | Zurück schliesst nur die Frage. | Klein |
| UC-076 | P1 | [Belegt] · Frage 1 | Bezug, Hinweis · `coach.js` | Frische-Hinweis verdrängt «Bewerten» oft tagelang. | «Bewertung offen» vor die Frische (nur nach Entscheid). | Klein |

### P2 · Verbesserungen

| ID | Prio | Nachweis | Wo | Heute | Neu | Aufwand |
|---|---|---|---|---|---|---|
| UC-014 | P2 | [Belegt] · T8 | Bezug-Fenster · `ShotDetailSheet.jsx` | Bei 200 % dritte Wertespalte abgeschnitten. | Gleich breite Spalten, bei grosser Schrift zwei. | Klein |
| UC-015 | P2 | [Belegt] · T8 | Bezug, Ertrag · `ShotScreen.jsx` | «Ziel 36–45 g» bei 200 % abgeschnitten. | Zeile darf umbrechen. | Klein |
| UC-018 | P2 | [Belegt] · T8 | Kopfzeile · `App.jsx` | Seitentitel mit «…» ab 130 %. | Titel zweizeilig erlaubt. | Klein |
| UC-019 | P2 | [Belegt] · T8 | Rangliste · `BeansScreen.jsx` | Bei 200 % Hinweis Wort für Wort, Karten zu breit. | Hinweis über ganze Breite, Rang über der Packung. | Mittel |
| UC-020 | P2 | [Belegt] · T8 | Getränk-Fenster · `PrepSummary.jsx` | Getränkenamen ragen aus den Kacheln. | Bei grosser Schrift zwei Kacheln pro Reihe. | Klein |
| UC-021 | P2 | [Belegt] · T8 | Datumsfeld · `DateField.jsx` | Bei 200 % nur «TT.MM» sichtbar. | «Heute» und Kalender unter das Feld. | Klein |
| UC-022 | P2 | [Belegt] | Diagramme · `AnalysisCharts.jsx` | Schrift 9 bis 11 px. | Mindestens 12 px auf dem Bildschirm. | Mittel |
| UC-024 | P2 | [Belegt] | Formular-Felder · `styles.css` | Beispieltext hell 4.27 : 1. | Volle Deckkraft (5.92 : 1). | Klein |
| UC-025 | P2 | [Belegt] | Formular-Felder · `styles.css` | Feldrand kaum sichtbar (1.33 : 1). | Feldrand mindestens 3 : 1. | Klein |
| UC-026 | P2 | [Belegt] | Schalter · `styles.css` | Schalter «aus» 2.05 : 1. | Mindestens 3 : 1. | Klein |
| UC-027 | P2 | [Belegt] | Umschalter · `styles.css` | Gewählte Option kaum erkennbar (1.27 : 1). | Rand in der Hauptfarbe wie bei Chips. | Klein |
| UC-028 | P2 | [Belegt] | Monatsbalken · `styles.css` | Balken von Paloma blass (1.94 : 1). | Kräftiger oder Muster statt Blässe. | Klein |
| UC-029 | P2 | [Belegt] | «Was trinken wir?» · `AnalysisCharts.jsx` | Personen nur über Farbe. | Zahl pro Person am Balken. | Mittel |
| UC-030 | P2 | [Belegt] | «Ihr zwei im Vergleich» · `AnalysisCharts.jsx` | Personen nur über Farbe. | Kürzel im Punkt oder Name daneben. | Mittel |
| UC-031 | P2 | [Belegt] | «So hast du eingestellt» · `AnalysisCharts.jsx` | Sauer, ausgewogen, bitter nur über Farbe. | Dreieck, Kreis, Quadrat. | Mittel |
| UC-032 | P2 | [Belegt] | «Note pro Getränk» · `AnalysisCharts.jsx` | Ohne Legende, andere Farben als die Notenschilder. | Farben der Notenschilder, Anteile als Zahl. | Mittel |
| UC-033 | P2 | [Belegt] | Umschalter · `styles.css` | 44 px hoch. | 48 px. | Klein |
| UC-034 | P2 | [Belegt] | Hinweiskarte ✕ · `styles.css` | 44 × 48 px. | 48 × 48 px. | Klein |
| UC-035 | P2 | [Belegt] | «Warum? →» · `InfoLink.jsx` | 44 px hoch. | 48 px. | Klein |
| UC-036 | P2 | [Belegt] | «Warum?» beim Hinweis · `TipList.jsx` | 40 px hoch. | 48 px. | Klein |
| UC-037 | P2 | [Belegt] | Namensvorschläge · `NameSuggest.jsx` | 44 px hoch. | 48 px. | Klein |
| UC-039 | P2 | [Belegt] | Prüffrage · `styles.css` | Frage deckt Bewertung und Notiz. | Abstand unten an die Höhe der Frage koppeln. | Klein |
| UC-047 | P2 | [Belegt] | Bezug bearbeiten · `ShotScreen.jsx` | Zeitpunkt in der Zukunft: Speichern tut still nichts. | Knopf zeigt den Grund und ist gesperrt. | Klein |
| UC-048 | P2 | [Belegt] | Datumsfeld · `DateField.jsx` | Fehler wird nicht vorgelesen. | Fehler mit dem Feld verknüpfen. | Klein |
| UC-049 | P2 | [Belegt] | Anmelden · `LoginScreen.jsx` | Beim Warten nur ein grauer Knopf. | «Anmelden …» während des Wartens. | Klein |
| UC-052 | P2 | [Belegt] | Alle Fenster · `Sheet.jsx` | Nach dem Schliessen ist der Fokus weg. | Fokus zurück auf den Auslöser. | Klein |
| UC-053 | P2 | [Belegt] | Unterseiten, Bohnen-Seite · `SubPage.jsx` | Neue Seite wird nicht angesagt. | Fokus auf den Titel, beim Zurück auf die Zeile. | Klein |
| UC-055 | P2 | [Wahrscheinlich] · T8 | Plus/Minus · `Stepper.jsx` | Neuer Wert wird nicht angesagt. | Wert ansagen («Mahlgrad 14»). | Klein |
| UC-057 | P2 | [Belegt] · T8 | Verlauf · `ShotRow.jsx` | Vorgelesen «Flat WhitePG». | Vorgelesen «Flat White, von Paloma». | Klein |
| UC-058 | P2 | [Wahrscheinlich] · T8 | Verlauf · `ShotRow.jsx` | «18 → 42 g»: Pfeil wird schlecht vorgelesen. | Vorgelesen «18 g, Ertrag 42 g». | Klein |
| UC-059 | P2 | [Belegt] | «Nur 18 g» · `de.js` | Vorlese-Name ohne den sichtbaren Text. | «Nur 18 g, nur Verbrauch». | Klein |
| UC-060 | P2 | [Belegt] | Vergleich · `CompareSheet.jsx` | Tabelle ohne Spaltenköpfe. | Köpfe für beide Bezüge, sichtbar gleich. | Klein |
| UC-061 | P2 | [Belegt] | Englisch · `i18n.jsx` | Seite bleibt als Deutsch markiert. | Sprache beim Wechsel mitsetzen. | Klein |
| UC-063 | P2 | [Wahrscheinlich] · T8 | Hinweis nächster Bezug · `TipList.jsx` | Neuer Rat wird nicht angesagt. | Bereich immer da, nur Inhalt wechselt. | Klein |
| UC-064 | P2 | [Belegt] | Wissen-Suche · `KnowledgeScreen.jsx` | Treffer werden nicht angesagt. | Trefferzahl ansagen. | Klein |
| UC-066 | P2 | [Wahrscheinlich] · T8 | Einstieg · `OnboardingSheet.jsx` | Neue Karte wird nicht vorgelesen. | Fokus auf den Titel der Karte. | Klein |
| UC-067 | P2 | [Belegt] | Seiten mit Leisten · `styles.css` | Fokus rutscht unter die Leisten. | Abstand für Leisten beim Scrollen. | Klein |
| UC-068 | P2 | [Belegt] | Zahlenfelder · `styles.css` | Fokus kaum sichtbar (1.24 : 1). | Rand in der Hauptfarbe. | Klein |
| UC-073 | P2 | [Belegt] | Verlauf · `App.jsx` | Tab-Wechsel: Scroll-Stelle, «Ich» und Etappen weg. | Stand merken, solange die App offen ist. | Mittel |
| UC-075 | P2 | [Belegt] | Wissen · `KnowledgeScreen.jsx` | Nach einem Kapitel wieder ganz oben. | Scroll-Stelle merken. | Klein |
| UC-077 | P2 | [Belegt] | Auswertung · `AnalysisScreen.jsx` | Öffnet leer auf «Einstellen», ohne Knopf. | Ersten Bereich mit Inhalt zeigen; «Bewerten», wenn ein Bezug wartet. | Klein |
| UC-078 | P2 | [Belegt] | Auswertung, Bohnen · `App.jsx` | Tab-Wechsel: Bereich, Person, Sortierung weg. | Stand merken, solange die App offen ist. | Mittel |
| UC-079 | P2 | [Belegt] | Filter «Ich · Beide» · `FilterBar.jsx` | Steht da, auch wenn alles von einer Person ist. | Nur zeigen, wenn die andere Person vorkommt. | Klein |
| UC-080 | P2 | [Belegt] · Frage 5 | Beispieldaten · `MoreScreen.jsx` | Bleiben nach dem echten Start und zählen mit. | Nach der ersten Bohne «Beispiele entfernen» anbieten. | Mittel |
| UC-081 | P2 | [Belegt] | Meldung nach Speichern · `de.js` | Fast jedes Mal derselbe lange Satz. | Nur «Bezug gespeichert», Satz höchstens am Anfang. | Klein |
| UC-082 | P2 | [Belegt] | Doppelte Namen, Vorschläge · `NameMerge.jsx` | Lange Namen mit «…», Ende und Anzahl fehlen. | Zweizeilig oder Liste mit Anzahl rechts. | Mittel |
| UC-083 | P2 | [Belegt] · Frage 3 | Sprung zum Bezug · `App.jsx` | Zurücktaste schliesst nach dem Sprung die App. | Zurück führt dorthin, wo man herkam. | Klein |

### P3 · Feinschliff

| ID | Prio | Nachweis | Wo | Heute | Neu | Aufwand |
|---|---|---|---|---|---|---|
| UC-023 | P3 | [Belegt] / [Wahrscheinlich] · T8 | Monatsbalken · `styles.css` | Jahr 11 px, feste Höhe. | 12 px, Höhe wächst mit. | Klein |
| UC-040 | P3 | [Belegt] · T8 | Verlauf · `format.js` | Zeile beginnt mit «·». | «·» an den vorderen Teil binden. | Klein |
| UC-041 | P3 | [Belegt] · T8 | Mehr, Profil · `styles.css` | Kürzel bei 200 % grösser als der Kreis. | Kreis wächst mit der Schrift. | Klein |
| UC-042 | P3 | [Belegt] | Verlauf, Bohnen · `styles.css` | Uhrzeiten nicht bündig. | Gleich breite Ziffern. | Klein |
| UC-043 | P3 | [Belegt] | `styles.css` | 70 feste Schriftgrössen, 15 px nicht in der Skala. | Nur Grössen aus der Skala. | Mittel |
| UC-044 | P3 | [Belegt] | `styles.css` | Regeln und Dunkel-Farben doppelt. | Jede Regel einmal, Aussehen gleich. | Mittel |
| UC-045 | P3 | [Belegt] | `styles.css`, `Drawings.jsx` | Feste Farben ausserhalb der Farbliste. | In die Farbliste aufnehmen. | Klein |
| UC-046 | P3 | [Belegt] | Start, Notiz · `styles.css` | Höhe rechnet ohne Tastatur. | Mit sichtbarer Höhe rechnen. | Klein |
| UC-062 | P3 | [Belegt] | Umschalter, Chips · `Segmented.jsx` | Mit Tastatur jede Option ein Halt, Pfeile tun nichts. | Pfeiltasten wechseln, ein Halt pro Gruppe. | Mittel |
| UC-065 | P3 | [Belegt] | Start · `App.jsx` | Beim Laden nichts zum Vorlesen. | «Barista lädt» unsichtbar ansagen. | Klein |
| UC-069 | P3 | [Belegt] | Meldung, dunkel · `styles.css` | Fokus-Ring 1.81 : 1. | Ring in der Textfarbe der Meldung. | Klein |
| UC-070 | P3 | [Belegt] | Bezug · `ShotScreen.jsx` | Scrollt weich trotz «Bewegung reduzieren». | Einstellung auch hier beachten. | Klein |
| UC-072 | P3 | [Belegt] | Zwei Fenster · `Sheet.jsx` | Escape schliesst beide. | Nur das oberste schliessen. | Klein |
| UC-074 | P3 | [Belegt] | Bohnenliste · `BeansScreen.jsx` | Nach der Bohnen-Seite wieder ganz oben. | Scroll-Stelle merken. | Klein |

### Offene Gerätetests (für T8 bei Paloma)
- **Grosse Schrift** (UC-001 bis UC-021, UC-023, UC-040, UC-041): Schrift auf 150 % und auf das Maximum, «Mehr» antippbar? Bezug, Bewerten, Verlauf, Bohnen-Seite ansehen.
- **TalkBack** (UC-050, UC-051, UC-054, UC-055, UC-057, UC-058, UC-063, UC-066): einmal durch «Bezug» mit Plus/Minus (Doppeltipp zählt?), Prüffrage (wird sie vorgelesen?), ein Fenster (kommt man hinaus?).
- **Tastatur** (UC-038): Notiz und Ertrag antippen, liegt das Feld frei über den Leisten?

---

## Anhang: Rohfunde Pass 1–3

Unveränderter Wortlaut aus Pass 0 bis 3 (Commits `b3b03aa`, `83d803c`, `396e041`, `5f3a30c`), inklusive der laufenden Liste «Blinde Flecken». Nur der Platzhalter «Pass 4: *(folgt)*» und der alte Kopf sind weg.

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

Stand 2026-12-31, Commit `83d803c` (App-Code unverändert seit `50c536e`). Funde `UC-047` bis `UC-075`. Was Pass 1 schon hat, steht hier nicht nochmals (Verweis auf die UC-ID).

### 2A. Messaufbau
- **Rendering:** gebaute App (`npx vite build`, `vite preview`) in Chromium (Playwright, `isMobile`, Touch, `locale: 'de-CH'`, Netz nach aussen gesperrt), Zustand mit Beispieldaten aus Pass 1. Grösse 360 × 800, Tastatur zusätzlich 384 × 832.
- **Vorlesen:** Statt TalkBack der echte Accessibility-Baum von Chromium (`Accessibility.getFullAXTree` über CDP). Das Android-WebView baut denselben Baum, TalkBack liest daraus. Geprüft in 26 Zuständen (alle Tabs, Unterseiten von «Mehr», Wissen, alle Fenster aus Pass 1): Knöpfe, Auswahlfelder und Eingabefelder ohne Namen, Überschriften, Knöpfe hinter einem offenen Fenster.
- **Bluetooth-Tastatur:** Tab-Taste 35 bis 45 Mal auf Bezug, Verlauf, Standardrezept, im Fenster «Neue Bohne» und im Bezug-Fenster. Je Schritt: sichtbarer Fokus-Rahmen, Element unter einer festen Leiste (Mitte des Elements per `elementFromPoint`), Fokus ausserhalb des Fensters.
- **Fokus beim Öffnen und Schliessen:** Fenster mit Enter öffnen, mit ✕ und Escape schliessen; Unterseite «Geräte», Bohnen-Seite, Tab-Wechsel. Gemessen: `document.activeElement`.
- **Zurücktaste:** `window.__baristaBack()` (wie im Klicktest `e2e/app.spec.js`), Rückgabe `false` heisst: die App schliesst (`App.exitApp()` in `platform/native.js`).
- **Plus/Minus ohne Finger:** `element.click()` ohne Zeigerereignisse, dann Enter, dann Tipp.
- **Bildschirmtastatur:** Feld fokussieren, Fensterhöhe um 308 px (360) bzw. 340 px (384) kürzen, Feld wie Android knapp in Sicht scrollen. Neu gegenüber Pass 1: Notiz im Bewerten-Fenster, Röstdatum und Gramm in «Neue Röstung», Gerät (Name, Notiz), Standardrezept, Sicherung einlesen (Text), Suche im Wissen, Datum beim Bezug bearbeiten, Anmelden.
- **Kontrast der Fokus-Anzeigen:** `contrast2.py` (gleiche WCAG-2.2-Formel wie Pass 1, Werte aus `src/styles.css`).
- **Ablage** (Projektdateien, nicht im Repo): `audits-ux-2027q1/pass2/` mit `a11y-report.json` (alle Messwerte), `tab-*.json` (Tab-Reihenfolge), `contrast-fokus.txt`, Bilder `tab-*-verdeckt*.png`, `kb/<Breite>-<Feld>.png`, `login-fehler.png`, Skripte unter `pass2/skripte/`.

### 2B. Funde

Schwere wie in Pass 1: **Blocker**, **Major**, **Minor**. Die Prio vergibt Pass 4. Bildpfade relativ zu `audits-ux-2027q1/pass2/`.

#### Tastatur und Formulare

**UC-047 · Bezug bearbeiten: Zeitpunkt in der Zukunft, «Änderung speichern» tut still nichts** · Minor · [Belegt] · neu
- Wo: Verlauf → Bezug → Bearbeiten → Zeitpunkt · `src/screens/ShotScreen.jsx` `save`
- Zitat: `if (whenFuture) return;`
- Heute: Der Knopf bleibt rot und antippbar, der Tipp hat keine Wirkung, es kommt keine Meldung und keine Vibration. Der Grund («Dieser Zeitpunkt liegt in der Zukunft.») steht nur in der Zeile «Zeitpunkt»; ist sie wieder zugeklappt, sieht man ihn nicht. Der Fehlertext ist weder mit Datum noch Uhrzeit verknüpft noch eine Live-Ansage.
- Neu: Der Knopf zeigt den Grund selbst, wie bei «Name fehlt» («Zeitpunkt in der Zukunft», gesperrt), und die Zeile «Zeitpunkt» bleibt dann offen.

**UC-048 · Datumsfeld: Fehler ist weder mit dem Feld verknüpft noch angesagt** · Minor · [Belegt] · neu
- Wo: Neue Bohne, Bohne bearbeiten, Neue Röstung, Bezug bearbeiten · `src/components/DateField.jsx`
- Zitat: `{invalid && <div className="field-error">{t(future ? 'date.future' : 'date.invalid')}</div>}`
- Heute: Das Feld bekommt `aria-invalid`, der Text «Datum unvollständig oder ungültig» oder «Das Röstdatum liegt in der Zukunft» hat aber keine ID und keine Ansage. TalkBack sagt «ungültig», aber nicht warum. Die Preis- und Grammfelder machen es richtig (`BatchExtras.jsx`, `aria-describedby`).
- Neu: gleich wie `BatchExtras`: Fehlertext mit ID, am Feld über `aria-describedby`.

**UC-049 · Anmelden: während der Anmeldung nur ein grauer Knopf** · Minor · [Belegt] · neu
- Wo: Anmelde-Bildschirm · `src/components/LoginScreen.jsx`
- Zitat: `<button type="submit" className="btn primary big" disabled={busy || !email || !password}>{t('sync.login')}</button>`
- Heute: Solange das Konto geprüft wird, ist der Knopf gesperrt und grau, der Text bleibt «Anmelden». Es gibt kein Zeichen, dass etwas läuft, und für TalkBack keine Ansage. Bei langsamem Netz wirkt die App eingefroren.
- Neu: Knopftext während des Wartens «Anmelden …» (Live-Ansage über den Knopf), danach wieder «Anmelden» oder der Fehler. Kein zusätzlicher Hinweistext.

#### Vorlesen (TalkBack) und Semantik

**UC-050 · Prüffrage: Fokus fällt ins Leere, die Frage wird nicht sicher vorgelesen** · Major · [Belegt] (Fokus) / [Wahrscheinlich] (Ansage) · neu
- Wo: Bezug → «Bezug speichern» mit ungewogenem Ertrag (und Bewerten-Fenster bei Widerspruch Note/Regler) · `src/components/CheckPanel.jsx`, `src/screens/ShotScreen.jsx`
- Zitat: `<div className="check-panel" role="alertdialog" aria-labelledby={`${idPrefix}check-title`} aria-describedby={`${idPrefix}check-text`}>`
- Heute: Die Frage ersetzt die Speichern-Leiste, der Knopf «Bezug speichern» verschwindet. Gemessen: Der Fokus liegt danach auf `body`. Ein `alertdialog`, das den Fokus nicht bekommt, liest TalkBack nicht zuverlässig vor; wer blind speichert, weiss nicht, dass noch eine Frage offen ist und nichts gespeichert wurde.
- Neu: Beim Erscheinen den Fokus auf «Korrigieren» setzen (die Knöpfe sind die ersten 0.5 s ohnehin gesperrt, `ARM_MS`), nach «Stimmt so» oder «Korrigieren» zurück auf «Bezug speichern» bzw. das Ertragsfeld.

**UC-051 · Fenster: Fokus bleibt nicht im Fenster, die Seite dahinter ist erreichbar** · Major · [Belegt] · neu
- Wo: alle Fenster (`Sheet.jsx`): Bohne wählen, Getränk, Bezug, Bewerten, Neue Bohne, Filter, Einstieg, Geräte, … · `src/components/Sheet.jsx`
- Zitat: `<div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>`
- Heute: Bei offenem Fenster stehen im Accessibility-Baum noch 12 bis 24 Knöpfe der Seite dahinter (z. B. alle fünf Tabs, «Wissen öffnen», die Verlauf-Zeilen). Mit der Tab-Taste verlässt der Fokus das Fenster nach dem letzten Knopf und wandert durch die abgedunkelte Seite (im Fenster «Neue Bohne» 15 der 35 Schritte). `aria-modal` allein sperrt den Hintergrund in Chromium nicht. Mit TalkBack kann man so aus dem Fenster in die Seite wischen, ohne es zu merken.
- Messung: `a11y-report.json` (`behindSheet`), `tab-beanNew.json`, Bild `tab-beanNew-verdeckt.png`
- Neu: Solange ein Fenster offen ist, bekommt der Rest (`#root`) das Attribut `inert`; Tab bleibt im Fenster.

**UC-052 · Fenster schliessen: Fokus kehrt nicht zum Auslöser zurück** · Minor · [Belegt] · neu
- Wo: alle Fenster · `src/components/Sheet.jsx`
- Zitat: `if (!ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true });`
- Heute: Beim Öffnen holt sich das Fenster den Fokus, merkt sich aber nicht, woher er kam. Nach ✕ und nach Escape liegt der Fokus auf `body` (gemessen im Verlauf). TalkBack beginnt dann oben auf der Seite; wer den dritten Bezug im Verlauf angesehen hat, muss sich wieder hinunterwischen.
- Neu: Beim Öffnen das fokussierte Element merken und beim Schliessen dorthin zurück (wenn es noch da ist).

**UC-053 · Unterseiten und Bohnen-Seite: nach dem Öffnen liegt der Fokus im Leeren** · Minor · [Belegt] · neu
- Wo: Mehr → Geräte, Standardrezept, Sicherung, Konto; Bohnen → Bohne; Wissen → Kapitel · `src/components/SubPage.jsx`, `src/screens/BeanDetailScreen.jsx`
- Zitat: `useLayoutEffect(() => { window.scrollTo(0, 0); enterPage(ref.current, 40); }, []);`
- Heute: Die angetippte Zeile verschwindet, die neue Seite setzt keinen Fokus. Gemessen nach «Geräte», nach Zurück und nach dem Öffnen einer Bohne: `body`. TalkBack sagt den neuen Titel nicht an. Ein Tab-Wechsel lässt den Fokus richtig auf dem Tab.
- Neu: Fokus auf den neuen Titel in der Kopfzeile (`h1` mit `tabIndex={-1}`); beim Zurück auf die Zeile, von der man kam.

**UC-054 · Plus/Minus reagieren nicht auf ein reines «click»** · Major · [Wahrscheinlich] (TalkBack) · neu
- Wo: alle Zahlenfelder mit Plus/Minus (Bezug, Standardrezept, Geräte, Milch) · `src/components/Stepper.jsx`, `src/components/press.js`
- Zitat: `onPointerUp: () => p.up(),`
- Heute: Die Tasten zählen nur über Zeigerereignisse (Fingertipp, O1) und über Enter/Leertaste. Einen `onClick` gibt es nicht. Gemessen: `click()` ohne Zeiger lässt den Mahlgrad bei 13, Enter zählt auf 14, ein Tipp auf 15. Hilfstechniken wie TalkBack (Doppeltipp) oder Voice Access lösen eine Aktion je nach Chromium-Version nur als `click` aus; dann zählt Plus/Minus nicht. Eintippen der Zahl geht weiterhin.
- Neu: zusätzlich `onClick`, das nur zählt, wenn kein Zeiger-Druck vorausging (`e.detail === 0` oder eigener Merker), damit O1 (Scrollen verstellt nichts) bleibt. Gerätetest mit TalkBack (T8).

**UC-055 · Plus/Minus: der neue Wert wird nicht angesagt** · Minor · [Wahrscheinlich] · neu
- Wo: alle Zahlenfelder · `src/components/Stepper.jsx`
- Zitat: `<div className={`stepper ${big ? 'big' : ''}`} role="group" aria-labelledby={`${id}-label`}>`
- Heute: Der Fokus bleibt auf «Mahlgrad erhöhen», der Wert ändert sich im Textfeld daneben. Ohne Live-Ansage hört man nur den Knopfnamen; ob 13 oder 14 eingestellt ist, muss man nachlesen.
- Neu: kleine, unsichtbare Live-Ansage pro Zahlenfeld («Mahlgrad 14») oder das Feld als `spinbutton` mit `aria-valuenow`.

**UC-056 · «Rückgängig» verschwindet nach 5 s, auch wenn der Fokus darauf liegt** · Major · [Belegt] · neu
- Wo: Löschen, «Nur 18 g», «Verworfen» · `src/components/toastQueue.js`, `src/components/Toast.jsx`
- Zitat: `timer = timers.setTimeout(() => close(item.key), item.duration);`
- Heute: Die Meldung steht 5 s (`UNDO_MS = 5000`) oben. Gemessen: Auch mit dem Fokus auf «Rückgängig» ist sie nach 5.6 s weg, der Fokus fällt auf `body`. Mit TalkBack braucht man für den Weg nach oben zur Meldung oft länger. WCAG 2.2.1 verlangt, dass sich eine solche Frist anhalten oder verlängern lässt.
- Neu: Die Frist hält an, solange «Rückgängig» den Fokus hat (und läuft danach weiter). Die 5 s für alle anderen bleiben (Entscheid C1).

**UC-057 · Kürzel der anderen Person klebt am Getränk («Flat WhitePG»)** · Minor · [Belegt] · neu
- Wo: Verlauf, «Nur Verbrauch»-Zeilen · `src/components/ShotRow.jsx`, `src/screens/HistoryScreen.jsx`
- Zitat: `<span className="line-title">{t(`drink.${shot.drink}`)}{who && <span className="who-tag" title={who.name}>{who.initials}</span>}</span>`
- Heute: Der Vorlese-Name der Zeile beginnt mit «Flat WhitePG Haus-Blend …» (gemessen im Accessibility-Baum). Getränk und Kürzel sind ein Wort; der Name «Paloma» steht nur im `title`, den TalkBack hier nicht liest.
- Neu: Kürzel für Vorlesen ausblenden und stattdessen «, von Paloma» unsichtbar anhängen.

**UC-058 · Werte im Verlauf mit Pfeil «18 → 42 g»** · Minor · [Wahrscheinlich] · neu
- Wo: Verlauf, «Beste Bezüge», Bewerten-Fenster, Vergleich · `src/components/ShotRow.jsx`
- Zitat: `` <span className="line-sub">{joinParts([t('history.grindN', { n: shot.grind }), `${shot.dose} → ${shot.yield} g`, `${shot.time} s`])}</span> ``
- Heute: TalkBack liest das Zeichen «→» je nach Sprachausgabe als «Pfeil nach rechts» oder gar nicht («18 42 g»). Jede Verlauf-Zeile hat es.
- Neu: für Vorlesen «18 g, Ertrag 42 g» (unsichtbarer Text), die Anzeige bleibt.

**UC-059 · «Nur 18 g»: Vorlese-Name enthält den sichtbaren Text nicht** · Minor · [Belegt] · neu
- Wo: Bezug (Speichern-Leiste), Bohnen-Seite · `src/screens/ShotScreen.jsx`, `src/screens/BeanDetailScreen.jsx`, `src/i18n/de.js`
- Zitat: `'quick.aria': 'Nur Verbrauch erfassen: {g} g',`
- Heute: Sichtbar steht «Nur 18 g», der Name ist «Nur Verbrauch erfassen: 18 g». WCAG 2.5.3 verlangt, dass der sichtbare Text im Namen vorkommt; mit Voice Access («Tippe auf Nur 18 g») findet das Handy den Knopf nicht sicher.
- Neu: Name «Nur 18 g, nur Verbrauch» (sichtbarer Text zuerst).

**UC-060 · Vergleich: Tabelle ohne Spaltenköpfe** · Minor · [Belegt] · neu
- Wo: Bezug-Fenster → Vergleichen · `src/components/CompareSheet.jsx`
- Zitat: `<span role="rowheader" className="cmp-label">{r.label}</span>`
- Heute: Jede Zeile liest sich «42 g, Ertrag, 41 g». Welcher Wert zu welchem Bezug gehört, sagt keine Spalte; die Köpfe («30.12., 07:15» und «Dieser Bezug») stehen ausserhalb der Tabelle.
- Neu: eine Kopfzeile mit `role="columnheader"` (Datum links, «Dieser Bezug» rechts), sichtbar bleibt alles gleich.

**UC-061 · Englisch: Die Seite bleibt als Deutsch markiert** · Minor · [Belegt] · neu
- Wo: alle Bildschirme · `index.html`, `src/i18n/i18n.jsx`
- Zitat: `<html lang="de">`
- Heute: Nach «English» unter Mehr bleibt `lang="de"` (gemessen). TalkBack liest die englischen Texte mit deutscher Aussprache. Im Code setzt niemand `document.documentElement.lang`.
- Neu: `lang` beim Sprachwechsel mitsetzen (`de-CH` bzw. `en-GB`, wie `LANGUAGES`).

**UC-062 · Umschalter, Chips und Noten: keine Pfeiltasten, jede Option ein eigener Tab-Halt** · Minor · [Belegt] · neu
- Wo: alle Umschalter, Chips (einfach), Noten, Geschmacksregler · `src/components/Segmented.jsx`, `Chips.jsx`, `RatingPicker.jsx`, `BalanceSlider.jsx`
- Zitat: `<button key={o.id} type="button" role="radio" aria-checked={value === o.id} className={value === o.id ? 'on' : ''} onClick={() => onChange(o.id)}>`
- Heute: Die Gruppen melden sich als Auswahlgruppe (`radiogroup`), verhalten sich mit einer Tastatur aber wie einzelne Knöpfe: Pfeiltasten tun nichts, Tab geht durch jede Option (auf dem Bezug bis zu 10 Halte für Note und Regler). Mit TalkBack fällt das nicht auf, mit einer Bluetooth-Tastatur schon.
- Neu: Pfeiltasten wechseln die Auswahl, nur die gewählte Option ist ein Tab-Halt (`tabIndex` 0 / −1).

**UC-063 · Hinweis für den nächsten Bezug erscheint ohne Ansage** · Minor · [Wahrscheinlich] · neu
- Wo: Bezug (nach dem Regler), Bewerten-Fenster · `src/components/TipList.jsx`
- Zitat: `if (!tips.length) return null;`
- Heute: Der Bereich hat `aria-live="polite"`, entsteht aber erst zusammen mit dem Hinweis. Eine Live-Region, die mit Inhalt neu ins Dokument kommt, wird meist nicht angesagt. Wer den Regler auf «Sauer» setzt, erfährt den Rat «Feiner mahlen» nur, wenn er weiterwischt. Spätere Änderungen werden angesagt.
- Neu: Der leere Bereich bleibt immer im Dokument, nur der Inhalt wechselt.

**UC-064 · Wissen-Suche: Trefferzahl und «Nichts gefunden» ohne Ansage** · Minor · [Belegt] · neu
- Wo: Wissen, Suchfeld · `src/screens/KnowledgeScreen.jsx`
- Zitat: `{found.size === 0 && <p className="muted">{t('knowledge.none')}</p>}`
- Heute: Beim Tippen ändert sich die Liste darunter, angesagt wird nichts (keine Live-Region in `KnowledgeScreen.jsx`). Mit TalkBack weiss man nicht, ob die Suche etwas gefunden hat.
- Neu: «Nichts gefunden» bzw. die Zahl der Kapitel als Live-Ansage (`role="status"`), sichtbar wie heute.

**UC-065 · Start-Bildschirm ohne Text** · Minor · [Belegt] · neu
- Wo: Start und Warten auf das Konto · `src/App.jsx` (`splash`), `src/components/BeanIcon.jsx`
- Zitat: `<BeanIcon size={64} className="brand-icon" />`
- Heute: Beim Laden und solange das Konto geprüft wird, steht nur die Bohne da, und die ist für Vorlesen ausgeblendet (`aria-hidden="true"`). TalkBack findet nichts.
- Neu: unsichtbarer Text «Barista lädt» mit `role="status"`; sichtbar bleibt nur die Bohne.

**UC-066 · Einstieg: neue Karte wird nicht angesagt** · Minor · [Wahrscheinlich] · neu
- Wo: Einstieg (erster Start, Mehr → Einstieg) · `src/components/OnboardingSheet.jsx`
- Zitat: `<button type="button" className="btn primary big" onClick={last ? finish : () => setI(i + 1)}>{last ? t('intro.start') : t('intro.next')}</button>`
- Heute: «Weiter» wechselt Bild, Titel und Text, der Fokus bleibt auf «Weiter». Ohne Live-Region oder Fokuswechsel hört man nur wieder «Weiter»; den neuen Text liest TalkBack nicht von sich aus.
- Neu: nach «Weiter» den Fokus auf den Titel der Karte (`h3`, `tabIndex={-1}`).

#### Sichtbarer Fokus mit Tastatur

**UC-067 · Fokus mit Tastatur rutscht unter Speichern- und Tab-Leiste** · Minor · [Belegt] · neu
- Wo: Bezug, Verlauf (und alle Seiten mit fester Leiste) · `src/styles.css` (kein `scroll-padding`)
- Zitat: `bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom, 0px));` (in `.save-bar`)
- Heute: Mit der Tab-Taste bleibt die Seite stehen, solange das Element irgendwo im Fenster ist, auch hinter einer Leiste. Gemessen bei 360 × 800: «Bewertung» ist nur 17 von 60 px sichtbar (Rest unter der Speichern-Leiste), «Notiz» liegt bis auf 6 px unter der Tab-Leiste, im Verlauf eine Bezug-Zeile unter der Tab-Leiste. WCAG 2.4.11 ist knapp erfüllt (nicht ganz verdeckt), erkennbar ist der Fokus nicht. Eine Suche nach `scroll-padding` in `styles.css` findet nichts. Mit offener Bildschirmtastatur gilt dasselbe für das Notizfeld (UC-038).
- Bild: `tab-shot-verdeckt-25.png`, `tab-history-verdeckt.png`
- Neu: `html { scroll-padding-bottom: … }` mit der Höhe von Tab- und Speichern-Leiste, oben mit der Kopfzeile.

**UC-068 · Fokus im Zahlenfeld kaum sichtbar (1.24 : 1)** · Minor · [Belegt] · neu (Pass 1, 1C, hatte die Fläche als Ersatz gezählt; nachgerechnet reicht sie nicht)
- Wo: alle Zahlenfelder mit Plus/Minus · `src/styles.css` `.stepper-input:focus`
- Zitat: `.stepper-value .stepper-input:focus { outline: none; border: 0; background: var(--accent-soft); box-shadow: 0 0 0 3px var(--accent-soft); }`
- Heute: Der Fokus zeigt sich nur als zarte Fläche `--accent-soft` auf der Karte: hell 1.24 : 1, dunkel 1.21 : 1 (nötig 3 : 1 nach 1.4.11). Beim ersten Fokus ist die Zahl markiert, nach der ersten Ziffer ist nur noch die Fläche da. Mit einer Tastatur sieht man nicht, welches der fünf Felder den Fokus hat.
- Messung: `contrast-fokus.txt`
- Neu: Rand in `--primary` (2 px) wie bei den anderen Feldern (7.54 : 1 hell, 7.67 : 1 dunkel), Fläche darf bleiben.

**UC-069 · Fokus-Ring auf der Meldung dunkel nur 1.81 : 1** · Minor · [Belegt] · neu
- Wo: «Rückgängig» in der Meldung, dunkel · `src/styles.css` `:focus-visible`, `.toast`
- Zitat: `:focus-visible { outline: 3px solid var(--crema); outline-offset: 2px; }`
- Heute: Der Ring in `--crema` liegt um «Rückgängig» auf der Meldungsfläche (`--fg`). Dunkel ist die Meldung hell: 1.81 : 1 (hell 3.62 : 1). Überall sonst hat der Ring 3.5 bis 8.9 : 1.
- Neu: in der Meldung ein Ring in `--bg` (Textfarbe der Meldung).

#### Mikro-States und Bewegung

**UC-070 · «Bewegungen reduzieren»: Nach «Bezug speichern» scrollt die Seite trotzdem weich** · Minor · [Belegt] · neu
- Wo: Bezug (nach dem Speichern, nach «Korrigieren», Bewertung öffnen) · `src/screens/ShotScreen.jsx`
- Zitat: `else window.scrollTo({ top: 0, behavior: 'smooth' });`
- Heute: Drei Stellen rufen `behavior: 'smooth'` ohne Prüfung auf (`doSave`, `fix`, Bewertung). Die CSS-Regel für reduzierte Bewegung (`styles.css`, `@media (prefers-reduced-motion: reduce)`) erfasst Scrollen aus dem Code nicht. Alle anderen Bewegungen prüfen die Einstellung (`motion.js`, `Sheet.jsx`).
- Neu: `behavior` über dieselbe Prüfung wie `motion.js` (`reduced() ? 'auto' : 'smooth'`).

#### Zurück, Escape und Scroll-Stelle

**UC-071 · Zurücktaste bei offener Prüffrage schliesst die App** · Major · [Belegt] · neu
- Wo: Bezug → «Bezug speichern» → Prüffrage offen · `src/App.jsx` (`backRef.current`), `src/platform/native.js`
- Zitat: `if (!onBack()) App.exitApp();`
- Heute: Die Prüffrage ist keine eigene Ebene (`pushLayer`). Auf dem Tab «Bezug» liefert die Zurücktaste darum `false` (gemessen), und die App schliesst. Der eingestellte, noch nicht gespeicherte Bezug ist nach einem Beenden durch Android weg (bekannt: P3-17). Wer mit «Zurück» nur die Frage wegmachen will, verliert den Bezug.
- Neu: Die Prüffrage meldet sich bei `pushLayer` an; Zurück schliesst sie wie «Korrigieren», ohne Sprung ins Feld.

**UC-072 · Escape schliesst zwei Fenster auf einmal** · Minor · [Belegt] · neu
- Wo: Bezug-Fenster → Vergleichen (zwei Fenster übereinander) · `src/components/Sheet.jsx`
- Zitat: `const onKey = (e) => e.key === 'Escape' && dismissRef.current();`
- Heute: Jedes offene Fenster hört selbst auf Escape. Gemessen: zwei Fenster offen, einmal Escape, beide zu. Die Zurücktaste macht es richtig (nur das oberste, gemessen).
- Neu: Escape über denselben Stapel wie die Zurücktaste (`closeTopLayer`).

**UC-073 · Verlauf vergisst beim Tab-Wechsel Scroll-Stelle, Filter «Ich» und geladene Etappen** · Minor · [Belegt] · neu
- Wo: Verlauf → anderer Tab → Verlauf · `src/App.jsx`, `src/screens/HistoryScreen.jsx`
- Zitat: `{tab === 'history' && <HistoryScreen {...screenProps} intent={intent} clearIntent={clearIntent} onEdit={startEdit} />}`
- Heute: Der Verlauf wird beim Wechsel ganz abgebaut. Gemessen: 598 px gescrollt und «Ich» gewählt, nach Bezug und zurück: oben, «Beide». Auch mit «Ältere laden» nachgeladene Tage sind wieder weg. Nur der Sprung von der Bohnen-Seite merkt sich den Stand (`here()`).
- Neu: Filter, Etappen und Scroll-Stelle des Verlaufs beim Tab-Wechsel merken (nur im Bildschirm-Zustand, nicht speichern), wie es `here()` schon für den Sprung tut.

**UC-074 · Bohnenliste: nach der Bohnen-Seite wieder ganz oben** · Minor · [Belegt] (Code) · neu
- Wo: Bohnen → Bohne → Zurück · `src/screens/BeansScreen.jsx`
- Zitat: `onEdit={() => openEdit(pageBean)} onBack={() => { if (jumped && goBack) goBack(); else { setPageId(null); window.scrollTo(0, 0); } }} />`
- Heute: Zurück aus einer Bohne setzt die Liste fest auf den Anfang. Mit zwei Beispielbohnen fällt es nicht auf, mit 10 Bohnen und Archiv sucht man die Stelle wieder.
- Neu: Scroll-Stelle beim Öffnen der Bohne merken und beim Zurück wiederherstellen.

**UC-075 · Wissen: nach einem Kapitel wieder ganz oben** · Minor · [Belegt] · neu
- Wo: Wissen → Kapitel → Zurück · `src/screens/KnowledgeScreen.jsx`
- Zitat: `if (!openId && wasOpen.current) { window.scrollTo(0, 0); enterPage(listRef.current, -28); }`
- Heute: Gemessen: Liste 600 px gescrollt, Kapitel geöffnet, Zurück: Scroll-Stelle 0. Wer «Pflege und Hilfe» unten liest, scrollt nach jedem Kapitel wieder hinunter.
- Neu: wie UC-074.

### 2C. Geprüft ohne neuen Fund, explizit entkräftet
- **Namen für Vorlesen:** In allen 26 Zuständen hat jeder Knopf, jede Auswahl und jedes Feld einen Namen im Accessibility-Baum (0 Treffer). Symbol-Knöpfe (✕, Zurück, Wissen, Stift, Plus/Minus, Abgleich) haben `aria-label`, Symbole selbst sind ausgeblendet (`Icon.jsx`, `aria-hidden`).
- **Überschriften:** Jede Seite hat genau eine Hauptüberschrift (Seitentitel), Fenster haben ihren Titel als Überschrift, Tage im Verlauf und Bereiche in Mehr und Wissen sind Überschriften.
- **Diagramme:** alle als Bild mit Textalternative (`role="img"`, `aria-label` mit Werten: Einstellweg, «Ihr zwei», Note pro Getränk, Mahlgrad), Legenden-Punkte ausgeblendet, Monatsbalken als Knöpfe mit Monat und Zahl und Live-Ansage beim Wählen (`MonthBars.jsx`).
- **Zustände für Vorlesen:** Umschalter, Chips, Noten, Bohnen- und Filterauswahl melden «ausgewählt» (`aria-checked`), Schalter als `switch`, Aufklappzeilen mit `aria-expanded`, aktiver Tab mit `aria-current="page"`, Knöpfe, die ein Fenster öffnen, mit `aria-haspopup`.
- **Meldungen:** feste Live-Region (`aria-live="polite"`, `role="status"`) für alle Meldungen; Fehler beim Anmelden als `role="alert"`, Abgleich-Status als `role="status"`, Absturz-Bildschirm als `role="alert"`.
- **Tastatur in Fenstern:** Bei allen neu gemessenen Feldern (Notiz beim Bewerten, Röstdatum und Gramm in «Neue Röstung», Gerät Name und Notiz, Sicherung einlesen, Suche, Datum beim Bezug bearbeiten) liegt das Feld frei, und der Hauptknopf im Fenster-Fuss bleibt über der Tastatur (Fuss oben bei 419 px von 492 px). Standardrezept: Feld frei über der Tab-Leiste. Anmelden: «Anmelden» bei 492 px sichtbar (432 bis 484 px). Bilder: `kb/`.
- **Tastatur-Typen:** E-Mail `type="email"`, Passwort mit `autocomplete="current-password"`, Shop-Link `url`, Datum `numeric`, Preis `decimal`, Gramm `numeric`, Zahlenfelder `decimal` mit «Fertig» (`enterKeyHint="done"`, Enter schliesst die Tastatur), Suche mit «Suchen». Temperatur nutzt die Buchstaben-Tastatur, weil die Zahlentastatur von Android kein Minus hat (`Stepper.jsx`, `min < 0`): bewusst so, kein Fund.
- **Felder nicht erneut verlangt (3.3.7):** Bezug, neue Röstung (Preis und Grösse von der letzten Packung) und Bewerten sind vorbelegt; «Verworfen» mit «Rückgängig» bringt Getipptes zurück (Paket 7, `useDiscard.js`; erledigt: bekannt P3-16).
- **Anmelden ohne Gedächtnistest (3.3.8):** E-Mail und Passwort mit `autocomplete`, Passwort-Manager und Einfügen gehen, kein Rätsel.
- **Ziehen hat eine Tipp-Alternative (2.5.7):** Fenster schliessen auch mit ✕, Hintergrund und Zurücktaste; den Geschmacksregler kann man antippen statt ziehen. Sonst gibt es keine Wisch- oder Ziehgesten (Entscheid «kein Wischen zum Löschen»).
- **Gesperrte Knöpfe sagen warum:** Bewerten «Regler oder Note fehlt», Bohne «Name fehlt» bzw. «Röstdatum fehlt», Gerät «Name fehlt», neue Röstung «Röstdatum fehlt». Plus/Minus an der Grenze sind gesperrt und vibrieren beim Erreichen (Grund ist sichtbar). Die Prüffrage sperrt 0.5 s ohne Grau (Absicht, `CheckPanel.jsx`). Ausnahme: UC-047.
- **Drücken und Auswahl:** Knöpfe, Chips, Zeilen, Karten und Plus/Minus werden beim Drücken kleiner oder dunkler (`:active`). Gewählt-Zustand siehe Pass 1 (UC-027).
- **Bewegung reduzieren:** CSS schaltet alle Übergänge ab, `motion.js` und das Schliessen der Fenster prüfen die Einstellung. Ausnahme: UC-070.
- **Springen beim Laden:** Meldungen liegen fest oben und schieben nichts. Die Hinweiskarte erscheint oder geht nur nach einer eigenen Aktion (Bohne gewählt, ✕). «Ältere laden» hängt unten an, der Knopf bleibt unter dem Finger.
- **Leer-, Lade- und Fehlerzustände:** Bezug ohne Bohne, leerer Verlauf, leere Bohnenliste und leerer Filter haben Zeichnung, Satz und Knopf; Ladefehler (`LoadErrorScreen.jsx`) und Absturz (`ErrorBoundary.jsx`) haben eigene Seiten. Ohne Netz meldet das Anmelden «Keine Verbindung» (Bild `login-fehler.png`). Lade-Bildschirm siehe UC-065.
- **Zurücktaste:** schliesst immer nur die oberste Ebene (zwei Fenster: eins nach dem anderen, gemessen), dann Unterseite, Bohnen-Seite, Wissen, Sprung zurück, Bearbeiten, zuletzt die App. Ausnahme: UC-071. Die vorhersagende Zurück-Geste kommt erst mit dem nächsten Capacitor-Update (Entscheid 2026-12-25, «später»), kein Fund. Escape auf einer Unterseite schliesst sie nicht (nur Fenster hören auf Escape); am Handy gibt es dafür die Zurücktaste, darum kein eigener Fund.
- **Status- und Navigationsleiste:** `ThemePlugin.java` setzt Hintergrund und helle bzw. dunkle Symbole nach der Wahl in der App (`setAppearanceLightStatusBars(!dark)`), `platform/native.js` stellt das StatusBar-Plugin gleich ein, `uiMode` steht in `configChanges` und `theme.js` reagiert auf den Wechsel des Handys. Im Code stimmig; am Gerät `[Nicht beurteilbar]` (T8, «Farbe der Statusleiste»).
- **Privacy-Masking:** Die App hat keine Funktion zum Verbergen (Entscheid 2026-12-30), darum nichts zu prüfen.
- **Bearbeiten und Zurücktaste (bekannt: P3-15):** Zurück wirkt beim Bearbeiten wie «Abbrechen» und verwirft still (Entscheid 2026-12-31, Paket 3). «Verworfen» mit «Rückgängig» (Paket 7) gilt nur für Fenster, nicht für «Bezug bearbeiten». Kein neuer Fund; ob «Verworfen» auch hier kommen soll, ist eine Frage für die Challenge-Punkte in Pass 4.
- **Alte Funde:** P1-19 und P1-20 (Leisten über der Tastatur) stehen in UC-038. P3-17 (angefangener Bezug übersteht kein Beenden) ist Sache des technischen Audits; hier nur als Folge in UC-071.

### 2D. Geprüfte Dateien
Ganz gelesen (51): `src/App.jsx`, `src/components/Sheet.jsx`, `Toast.jsx`, `toastQueue.js`, `sheetDrag.js`, `Segmented.jsx`, `Chips.jsx`, `SwitchRow.jsx`, `FoldRow.jsx`, `GoRow.jsx`, `Reveal.jsx`, `motion.js`, `Stepper.jsx`, `press.js`, `CheckPanel.jsx`, `CoachLine.jsx`, `TipList.jsx`, `BalanceSlider.jsx`, `RatingPicker.jsx`, `TasteBlock.jsx`, `RateSheet.jsx`, `SubPage.jsx`, `DateField.jsx`, `LoginScreen.jsx`, `WhoAmI.jsx`, `OnboardingSheet.jsx`, `EmptyState.jsx`, `LoadErrorScreen.jsx`, `useDiscard.js`, `ShotRow.jsx`, `FilterBar.jsx`, `BeanPicker.jsx`, `ShotDetailSheet.jsx`, `QuickShotSheet.jsx`, `CompareSheet.jsx`, `BatchExtras.jsx`, `NameSuggest.jsx`, `BatchSheet.jsx`, `BeanIcon.jsx`, `src/screens/ShotScreen.jsx`, `HistoryScreen.jsx`, `src/i18n/i18n.jsx`, `src/platform/backStack.js`, `native.js`, `theme.js`, `android/…/MainActivity.java`, `ThemePlugin.java`, `AndroidManifest.xml`, `res/values/styles.xml`, `capacitor.config.json`, `index.html`. Teilweise (7): `src/styles.css` (Suche nach Fokus, Bewegung, Zuständen), `Icon.jsx`, `BeansScreen.jsx` (Formular und Liste), `MoreScreen.jsx` (Geräte, Sicherung), `KnowledgeScreen.jsx` (Liste, Kapitel, Suche), `PrepSummary.jsx`, `MonthBars.jsx`. Per `grep` zusätzlich: `src/i18n/de.js`, `BeanDetailScreen.jsx`, `AnalysisCharts.jsx`, `ShareBar.jsx`, `RatingBadge.jsx`, `FreshnessBadge.jsx`, `BeanLine.jsx`, `data/pendingDelete.js`.

## Pass 3: Hierarchie, Ersterlebnis, Typografie, Alltags-Ergonomie

Stand 2026-12-31, Commit `396e041` (App-Code unverändert seit `50c536e`). Funde `UC-076` bis `UC-083`. Was Pass 1 oder 2 schon hat, steht hier nicht nochmals (Verweis auf die UC-ID). Wording-Wahrheit und Übersetzungen prüft das Funktions-Audit, sie fehlen hier bewusst.

### 3A. Messaufbau
- **Rendering:** gebaute App (`npx vite build`, `vite preview`) in Chromium (Playwright, `isMobile`, Touch, `locale: 'de-CH'`, Bewegung reduziert, Netz nach aussen gesperrt), 360 × 800, hell. Für Hierarchie pro Bildschirm zusätzlich die Bilder aus Pass 1 (360/384, hell/dunkel).
- **Kaltstart (0 Einträge):** frischer Browser ohne gespeicherte Daten. Ablauf wie ein neuer Nutzer: Anmelden → «Ohne Konto weiter» → «Wer bist du?» → Einstieg (alle vier Karten) → leere Tabs → «Bohne anlegen» (Name, «Heute») → erster Bezug mit Prüffrage → alle Tabs mit einem Bezug. Je Schritt Bild, sichtbarer Text, Hauptknöpfe und Fokus (`cold-log.json`). Gesamtdauer im Browser 50 s, davon rund 17 s Wartezeit des Skripts.
- **Alltags-Flows:** Auswertung, Bohnen und Mehr nach Tab-Wechsel (gewählte Optionen vorher und nachher), Hinweiszeile vor und nach ✕, Weg zum Bewerten eines Bezugs von heute, Zurücktaste (`window.__baristaBack()`) nach Sprüngen zum Bezug.
- **Lange Namen:** Bohne mit 51 Zeichen und Rösterei mit 41 Zeichen in Bezug, Auswahl, Verlauf, Bohnenliste, Bohnen-Seite, Auswertung; zwei Schreibweisen einer Rösterei in «Doppelte Namen» und in den Vorschlägen. Gemessen: Text breiter als sein Kasten.
- **Zeilenlänge:** Zeichen pro Zeile im Wissen-Kapitel «Extraktion verstehen» bei 360, 600 und 840 px (pro Buchstabe über `Range.getBoundingClientRect`).
- **Suche im Code:** «Tippe»-Anleitungen, Trennzeichen, `text-overflow: ellipsis`, Reihenfolge der Hinweise (`data/coach.js`), Leerzustände.
- **Ablage** (Projektdateien, nicht im Repo): `audits-ux-2027q1/pass3/` mit `cold/` (Kaltstart, `NN-<Schritt>.png`, `-full` = ganze Seite, `cold-log.json`), `flows/` (`A-…` Tab-Wechsel, `C-…` Hinweiszeile, `D-…` lange Namen, `N-…` Namen in Chips, `flows.json`), `linelen/`, Skripte unter `pass3/skripte/`.

### 3B. Funde

Schwere wie in Pass 1: **Blocker**, **Major**, **Minor**. Die Prio vergibt Pass 4. Bildpfade relativ zu `audits-ux-2027q1/pass3/`.

#### Hierarchie und Ersterlebnis

**UC-076 · Frische-Hinweis verdrängt «Bewerten» vom Bezug, oft tagelang** · Major · [Belegt] · neu
- Wo: Bezug, Hinweiszeile · `src/data/coach.js` `pickCoach`, `src/screens/ShotScreen.jsx` (`freshLevel`)
- Zitat: `export const COACH_ORDER = ['plan', 'drift', 'start', 'fresh', 'rate', 'backup'];`
- Heute: Der Bezug zeigt höchstens einen Hinweis, «Sehr frisch» und «Alte Röstung» stehen dabei vor «Bewertung offen». Gemessen nach dem ersten Bezug mit einer Packung von heute: Die Zeile sagt «Sehr frisch: Bezüge laufen oft unruhig und eher sauer.», erst nach ✕ erscheint «Ein Bezug wartet · Bewerten» (`flows.json`, `coachAfterFirstShot`, `coachAfterFreshX`). «Sehr frisch» gilt bei mittlerer Röstung bis Tag 4, bei heller bis Tag 7; «Alte Röstung» ab Tag 43, bei dunkler schon ab Tag 29 bis zum Ende der Packung (`FRESH_LIMITS`). In dieser Zeit ist der Weg zum Bewerten eines frischen Bezugs Verlauf → Zeile → «Bewerten» (drei Tipps, das Band oben meldet Bezüge von heute nicht, Entscheid Paket 3). Die gleiche Frische steht schon in der Bohnenzeile darüber («0 Tage · zu frisch»). Für eine App, die aus Bewertungen lernt, steht damit die wichtigste Handlung hinter einer Wiederholung. Ein ✕ blendet die Frische für die ganze Packung aus, das muss man aber wissen.
- Bild: `flows/C-coach-after-first-shot.png`, `flows/C-coach-after-x.png`, `cold/15-shot-second.png`
- Berührt den Entscheid zur Reihenfolge der Hinweise (Brief vom 2026-12-16, «Bezug-Kopf entschlackt»): als Frage für Pass 4.
- Neu: «Bewertung offen» vor die Frische stellen. Die Frische bleibt in der Bohnenzeile sichtbar, kein zusätzlicher Text.

**UC-077 · Auswertung öffnet immer «Einstellen», am Anfang leer und ohne nächsten Schritt** · Minor · [Belegt] · neu
- Wo: Auswertung · `src/screens/AnalysisScreen.jsx`
- Zitat: `const [section, setSection] = useState(intent?.section || 'tune');`
- Heute: Mit einem unbewerteten Bezug zeigt die Auswertung zuerst «Noch zu wenig Noten · Ab 3 bewerteten Bezügen einer Bohne erscheinen hier die Diagramme.», obwohl «Verbrauch» schon Tassen und Gramm hat. Diese Leerseite hat als einzige keinen Knopf (`<EmptyState title={t('ana.few')} text={t('ana.tuneEmpty')} />`); Bezug, Verlauf, Bohnen und die ganz leere Auswertung haben je einen. Wer in den ersten Tagen nachschaut, sieht jedes Mal die leere Seite zuerst (siehe auch UC-078: der Bereich wird nicht gemerkt).
- Bild: `cold/18-analysis-1.png`
- Neu: Solange «Einstellen» leer ist, mit dem ersten Bereich öffnen, der etwas zeigt. In der Leerseite «Bewerten», wenn ein Bezug wartet (öffnet das Bewerten-Fenster), sonst kein Knopf. Kein neuer Text.

**UC-078 · Auswertung und Bohnenliste vergessen Bereich, Person und Sortierung beim Tab-Wechsel** · Minor · [Belegt] · neu (verwandt: UC-073, gleiche Ursache beim Verlauf)
- Wo: Auswertung (Einstellen · Geschmack · Verbrauch, Ich · Beide, Bohne), Bohnen (Zuletzt · Beste, Ich · Beide) · `src/App.jsx`, `src/screens/AnalysisScreen.jsx`, `src/screens/BeansScreen.jsx`
- Zitat: `{tab === 'analysis' && <AnalysisScreen {...screenProps} intent={intent} clearIntent={clearIntent} />}`
- Heute: Gemessen: «Verbrauch» und «Ich» gewählt, Tab «Bezug», zurück zur Auswertung: «Einstellen» und «Beide». In den Bohnen: «Beste» gewählt, Tab «Verlauf», zurück: «Zuletzt» (`flows.json`, `analysisState`, `beansState`). Wer zwischen Bezug und Verbrauch hin und her schaut, wählt jedes Mal neu. Die Bohnenliste merkt sich den Stand nur für den Abstecher ins Wissen (`stash`, `const [order, setOrder] = useState(kept?.order ?? 'recent');`).
- Bild: `flows/A-analysis-after-tab.png`
- Neu: wie UC-073: Bereich, Filter und Sortierung im Bildschirm-Zustand von `App.jsx` halten (nicht speichern), solange die App offen ist.

**UC-079 · «Ich · Beide» steht da, auch wenn alle Bezüge von einer Person sind** · Minor · [Belegt] · neu
- Wo: Verlauf, Auswertung, Bohnen-Seite, Rangliste · `src/components/FilterBar.jsx`
- Zitat: `const showPeople = people && people.length > 1 && me;`
- Heute: Die App kennt immer zwei Personen, darum steht der Umschalter immer da. Im Kaltstart und ohne Konto (alle Bezüge «für mich») zeigen «Ich» und «Beide» dasselbe; trotzdem ist der Umschalter das Erste auf Verlauf und Bohnen-Seite und die zweite Bedienreihe der Auswertung (dort stehen dann zwei gleich aussehende Umschalter untereinander, Inhalt erst ab 205 px).
- Bild: `cold/16-history-1.png`, `cold/18-analysis-1.png`, `flows/D-beanpage-long.png`
- Neu: Umschalter nur zeigen, wenn in der Liste mindestens ein Bezug steckt, den die andere Person gemacht oder getrunken hat.

**UC-080 · Beispieldaten bleiben nach dem echten Start stehen und zählen überall mit** · Minor · [Belegt] · neu
- Wo: Kaltstart mit «Beispieldaten ansehen», danach erste eigene Bohne · `src/screens/MoreScreen.jsx`, `src/screens/BeansScreen.jsx` `save`
- Zitat: `<GoRow icon="cup" go={null} title={t(hasDemo ? 'more.removeDemo' : 'more.loadDemo')}`
- Heute: Der Leerzustand bietet «Beispieldaten ansehen» an. Legt man danach die erste eigene Bohne an, bleiben 2 Beispielbohnen und 11 Beispiel-Bezüge in Verlauf, Rangliste, Tassen und Kosten. Auch die Vorlage für die neue Bohne kommt von dort: Die eigene Bohne startete gemessen mit Mahlgrad 13, dem Wert des letzten Beispiel-Bezugs auf derselben Mühle (`flows/D-shot-long.png`). Entfernen geht nur über die zweitletzte Zeile unter Mehr → Daten; die App weist nie darauf hin. Der Einstieg ist also nicht sauber abschliessbar.
- Bild: `flows/D-shot-long.png`, `flows/D-history-long.png`
- Neu: Beim Speichern der ersten eigenen Bohne trägt die Meldung «Bohne angelegt» einen Knopf «Beispiele entfernen» (5 s, wie «Rückgängig»). Kein zusätzlicher Hinweistext.

#### Typografie und Text im Layout

**UC-081 · Meldung nach dem Speichern erklärt bei fast jedem Bezug dasselbe** · Minor · [Belegt] · neu
- Wo: Bezug → «Bezug speichern» ohne Bewertung · `src/screens/ShotScreen.jsx` `doSave`, `src/i18n/de.js`
- Zitat: `'toast.shotSavedOpen': 'Bezug gespeichert. Bewerten kannst du ihn nach dem Probieren.',`
- Heute: Die App will, dass man zuerst speichert und nach dem Probieren bewertet (Einstieg, Karte 2). Darum ist «ohne Bewertung» der Normalfall, und fast jedes Speichern zeigt den langen Satz mit Anleitung, jeden Tag. Das widerspricht dem Wunsch «wenig Hinweistexte» (Entscheid 2026-12-27). Die Zeile im Verlauf zeigt «wartet» ohnehin, der Bezug meldet «Bewertung offen» (ausser bei UC-076).
- Neu: nur «Bezug gespeichert» wie mit Bewertung; den Satz höchstens bei den ersten Bezügen (wie die Erklärung im Bewerten-Fenster, unter 5 bewerteten Bezügen, Entscheid A3).

**UC-082 · «Doppelte Namen» und Vorschläge: lange Schreibweisen mit «…», Ende und Anzahl fehlen** · Minor · [Belegt] · neu (Pass 1 UC-037: nur die Höhe)
- Wo: Mehr → Doppelte Namen, Neue Bohne und Bohne bearbeiten (Vorschläge unter Rösterei und Herkunft) · `src/components/NameMerge.jsx`, `src/components/NameSuggest.jsx` · `src/styles.css` `.chip`, `.name-suggest .chip`
- Zitat: `.name-suggest .chip { flex: none; min-height: 44px; font-size: var(--fs-meta); max-width: 70vw; }`
- Heute: Chips schreiben einzeilig und schneiden mit «…» ab (`.chip` mit `text-overflow: ellipsis`). Gemessen bei 360 px: «Kaffeerösterei Schwarzenbach am Zürichsee (1)» und «Kaffeeroesterei Schwarzenbach am Zuerichsee (1)» stehen als «Kaffeeroesterei Schwarzenbach a…» und «Kaffeerösterei Schwarzenbach am …» da; das Ende (Zürichsee/Zuerichsee) und die Anzahl in Klammern fehlen (Text 392 bzw. 374 px, Chip 292 px). Liegt der Unterschied am Ende eines langen Namens, sehen beide gleich aus. Genau dort soll man die richtige Schreibweise wählen. Der Knopf «Alle als …» darunter zeigt den ganzen Namen. Bei den Vorschlägen ist der Chip 250 px breit, ein Name mit 43 Zeichen braucht 348 px.
- Bild: `flows/N-merge-long.png`, `flows/N-suggest-long.png`
- Neu: In diesen beiden Fällen dürfen Chips zwischen den Wörtern zweizeilig werden; bei «Doppelte Namen» besser eine Liste mit Auswahl (Zeilen wie die Bohnenauswahl), Anzahl als eigene Spalte rechts.

#### Alltags-Flows und Navigation

**UC-083 · Zurücktaste nach einem Sprung zum Bezug schliesst die App** · Minor · [Belegt] · neu
- Wo: Bohnen-Seite → «Bezug erfassen» oder «Übernehmen»; Tab Bohnen → «Neue Bohne» speichern · `src/screens/BeanDetailScreen.jsx`, `src/screens/BeansScreen.jsx` `save`, `src/App.jsx` `goTo`
- Zitat: `const startShot = () => goTo('shot', { useBean: bean.id });`
- Heute: Diese Sprünge geben kein `from` mit, `goTo` leert dann den Rückweg (`if (id !== 'knowledge') setTrail((tr) => (from ? [...tr, from] : []));`). Gemessen in allen drei Fällen: Zurücktaste auf dem Bezug liefert `false`, die App schliesst. Der Sprung Verlauf → Bohne kommt dagegen zurück (gemessen). Wer nach «Übernehmen» noch einmal nachsehen will, welcher Bezug der beste war, verliert die App und mit ihr die eben geladenen Werte (P3-17, technisches Audit). Wer im Tab Bohnen eine Bohne auf Vorrat anlegt, landet ungefragt im Bezug mit dieser Bohne (Entscheid «neu angelegte Bohne lädt ins Formular») und kommt mit Zurück nicht mehr in die Liste.
- Messung: `flows/back.json` (Skript `skripte/back.cjs`)
- Neu: Diese Sprünge geben den Rückweg mit (`from`), die Zurücktaste führt dorthin, wie schon nach Verlauf ↔ Bohnen. Danach gilt wieder: Zurück auf dem Bezug schliesst die App.

### 3C. Geprüft ohne neuen Fund, explizit entkräftet
- **Ein Hauptknopf pro Ansicht:** In allen 25 Kaltstart-Zuständen höchstens ein gefüllter Hauptknopf (`cold-log.json`, `primaries`). «Nur 18 g» neben «Bezug speichern» und auf der Bohnen-Seite ist ein Rahmen-Knopf und bewusst doppelt (Entscheid 2026-12-25, «Nicht vereinfachen»). Auf der Bohnen-Seite stehen «Bezug erfassen», «Nur 18 g» und «Übernehmen» nah beieinander; alle drei sind entschieden (B1, A1, «Als Start verwenden»), darum kein Fund.
- **Above the fold:** Bezug zeigt bei 360 × 800 Bohne, Getränk, Hinweis, alle Einstellungen und Ertrag ohne Scrollen; Bewertung und Notiz (beide freiwillig) liegen darunter. Verlauf zeigt Filter, Band und den heutigen Tag, Bohnen die Liste, Mehr Profil und Geräte. Reihenfolge wie an der Maschine (Entscheid Paket 2).
- **Daumenreichweite:** «Bezug speichern», «Neue Bohne», Tabs und der Fuss jedes Fensters liegen unten. Oben liegen nur seltene oder ersetzbare Knöpfe: Wissen (Buch), «Zurück» und «Bearbeiten» der Bohnen-Seite (Zurücktaste oder Geste), Filter. «Bezug erfassen» steht auf der Bohnen-Seite im Kopf statt unten: Entscheid B1, kein Fund.
- **Reibung bei Löschen:** Bezug löschen mit 5 s «Rückgängig» (C1). Bohne mit Bezügen erst nach dem Archivieren löschbar, mit «Rückgängig». «Alle Daten löschen» mit Fenster, Zahl der Einträge und rotem Knopf, mit Abgleich gar nicht da. «Daten ersetzen» erst nach einer Zusammenfassung. Sicherung zurückholen in zwei Schritten. Zusammenführen von Namen mit «Rückgängig». Angemessen, kein Fund. Der Löschen-Knopf im Bezug-Fenster steht neben «Bewerten» (UC-011 schlägt schon vor, ihn als Zeile ins Fenster zu nehmen).
- **Beispieldaten laden aus Versehen:** ein Tipp ohne Rückfrage, aber Beispiel-Einträge gehen nie ans andere Handy (`sync/merge.js`, FM-27Q1-032) und «Beispieldaten entfernen» steht in derselben Zeile. Kein Fund (nur UC-080).
- **Kaltstart:** Sprache folgt dem Handy (`i18n.jsx`, `defaultLang`), umschaltbar auf «Wer bist du?». Einstieg mit «Überspringen», «Zurück», Ziehen und Zurücktaste abbrechbar, unter Mehr → «Einstieg nochmal ansehen» nachholbar. Alle Leerzustände haben Zeichnung, Satz und Knopf (Bezug: «Bohne anlegen» und «Beispieldaten ansehen»; Verlauf: «Ersten Bezug erfassen»; Bohnen: «Neue Bohne»; Auswertung: «Bezug erfassen»), Ausnahme UC-077. «Neue Bohne» setzt den Fokus ins Feld «Name» (gemessen), der gesperrte Knopf sagt, was fehlt («Name fehlt», «Röstdatum fehlt»), «Heute» füllt das Röstdatum. Nach dem Speichern führt die App direkt zum Bezug mit der neuen Bohne. Vom Start bis zum ersten gespeicherten Bezug: 8 Tipps und ein Name (Einstieg mit «Überspringen»). Standardwerte: Standardrezept 18 g → 36–45 g, 25 s, die beiden Sage-Geräte des Haushalts, Mahlgrad 15 als Annahme für den allerersten Bezug.
- **Einstieg-Texte, Leerzustand-Texte:** Inhalt und Richtigkeit gehören zum Funktions-Audit (z. B. «Die Werte vom letzten Mal stehen schon da» beim allerersten Start).
- **«Tippe …»-Anleitungen:** keine in `i18n/de.js` (Suche nach «tipp», «antipp», «wisch», «drück», «klick»: nur «Tippfehler» und «eintippen» in Fehlermeldungen). Einzige wiederkehrende Anleitung: UC-081.
- **Trennzeichen:** Weder die UI-Standards (Upload) noch `docs/entscheidungen.md` verbieten «·» oder «›». «·» ist das Trennzeichen der App, › markiert antippbare Zeilen (Entscheid 2026-12-23). Umbruch vor «·» steht schon in UC-040.
- **Abgeschnittene Titel mit «…»:** neben UC-082 nur die bekannten Stellen (Stepper UC-004, Bohnenfilter UC-017, Seitentitel UC-018). Lange Bohnennamen (51 Zeichen) und Röstereien (41 Zeichen) brechen bei 100 % in Bezug, Bohnenauswahl, Verlauf, Bohnenliste und Bohnen-Seite sauber zwischen den Wörtern um (`flows.json`, `longClip`; Bilder `flows/D-*.png`).
- **Zeilenlänge:** Wissen-Kapitel bei 360 px höchstens 49 Zeichen, bei 600 und 840 px höchstens 72 (Spalte fest 560 px, `linelen.json`). Unter 80, kein Fund. Rechts-nach-links-Sprachen: keine.
- **Alltags-Flows:** Bezug erfassen 1 bis 3 Tipps (Werte vom letzten Mal, «Stimmt so» bei ungewogenem Ertrag). Korrigieren: Verlauf → Zeile → «Bearbeiten», nach dem Speichern zurück an dieselbe Stelle im Verlauf (`here()` mit Scroll-Stelle). Ältere offene Bezüge über das Band oben mit einem Tipp. Bezüge von heute nur in der Zeile («wartet»): Entscheid Paket 3; Folge davon in UC-076. Angefangenes Bearbeiten bleibt beim Tab-Wechsel offen, neue Bohne lädt ins Formular: beides Entscheid (2026-12-16, «Formular bleibt beim Tab-Wechsel»); die Folge für die Zurücktaste steht in UC-083. Unterseiten von Mehr schliessen beim Tab-Wechsel: erwartet, kein Fund.
- **Fenster oder Seite:** ein Bezug, Filter, Bewerten und Formulare sind Fenster; Bohne, Unterseiten von Mehr und Wissen-Kapitel sind Seiten mit Zurück. Durchgehend so (Entscheid «kein eigener Bildschirm für einen Bezug»). Wissen ist ein Abstecher ohne leuchtenden Tab (Entscheid Paket 5).
- **Alte Funde (Backlog G):** Kein Pass-3-Fund entspricht einem alten Punkt. P3-12 (Erklärtexte in der Auswertung) und P3-14 (Einstieg-Text) sind Text-Fragen des Funktions-Audits. P3-20 (Zurück-Knopf nach Sprung) ist gebaut (Paket 7); UC-083 betrifft andere Sprünge.

### 3D. Geprüfte Dateien
Ganz gelesen (19): `src/App.jsx`, `src/screens/ShotScreen.jsx`, `HistoryScreen.jsx`, `BeansScreen.jsx`, `BeanDetailScreen.jsx`, `AnalysisScreen.jsx`, `MoreScreen.jsx`, `src/components/WhoAmI.jsx`, `OnboardingSheet.jsx`, `EmptyState.jsx`, `LoginScreen.jsx`, `FilterBar.jsx`, `ShotDetailSheet.jsx`, `NameSuggest.jsx`, `NameMerge.jsx`, `CoachLine.jsx`, `Chips.jsx`, `src/data/coach.js`, `docs/vorlagen/audit-playbook.md`. Teilweise oder per `grep` (8): `src/styles.css` (Abschneiden, Umbruch), `src/i18n/de.js` (Einstieg, Leerzustände, Hinweise, Meldungen), `src/i18n/i18n.jsx` (Sprache beim Start), `src/data/useBarista.js` (Beispieldaten), `src/data/model.js` (`demoData`), `src/data/coffee.js` (`freshness`, `FRESH_LIMITS`), `src/storage/localStorageAdapter.js`, `e2e/app.spec.js`. Dazu die Grundlagen `docs/entscheidungen.md`, `docs/backlog.md` (G), CLAUDE.md und UI-Standards (Uploads).

## Blinde Flecken (laufend)
- `CLAUDE.md`, `docs/ui-standards.md`, `audit-config.json` fehlen im Repo (siehe oben).
- Kein echtes Android-Gerät: Darstellung im Headless-Browser (Chromium), Tastatur und Systemleisten nur nachgebildet.
- Grosse Schrift nur nachgebildet (px-Schriftgrössen × 1.3 / × 2). Dass das WebView die Handy-Schriftgrösse als `textZoom` übernimmt, ist `[Wahrscheinlich]` (die App setzt `textZoom` nicht); Samsung-Stufen über 200 % nicht geprüft. Bestätigen mit T8 (UC-001 bis UC-023).
- Tastatur nur als kleineres Fenster nachgebildet; wie weit Android das Feld in Sicht scrollt, ist offen (UC-038).
- Monatsbalken (ab zwei Monaten) und Namensvorschläge im Bohnen-Formular erscheinen mit den Beispieldaten nicht; UC-023, UC-028 und UC-037 nur aus Code und Rechnung.
- Lange eigene Bohnennamen, viele Bohnen und englische Texte in Pass 1 nicht gerendert (nur Beispieldaten, Deutsch).
- Pass 2: Kein TalkBack und keine Voice Access. Vorlesen nur über den Accessibility-Baum von Chromium beurteilt; ob TalkBack Plus/Minus per Doppeltipp auslöst (UC-054), Fenster verlassen kann (UC-051) und die Prüffrage vorliest (UC-050), zeigt erst der Gerätetest (T8, «einmal mit TalkBack durch Bezug»).
- Pass 2: Bluetooth-Tastatur und Escape nur im Browser nachgebildet; Samsung-Tastatur und Gboard (Tastatur-Typen, Taste «Weiter»/«Fertig») nicht am Gerät gesehen.
- Pass 2: Status- und Navigationsleiste (Symbolfarbe hell/dunkel, Android 15 Edge-to-Edge) nur im Code geprüft.
- Pass 2: Scroll-Stelle der Bohnenliste (UC-074) mit nur zwei Beispielbohnen nicht spürbar, nur aus dem Code.
- Pass 3: Kaltstart nur ohne Konto durchgespielt (Anmelden braucht Netz und ein echtes Konto). Erste 60 Sekunden im Browser gemessen, nicht am Handy; Systemdialoge der Installation und die Statusleiste fehlen.
- Pass 3: Alltags-Flows nur mit Beispieldaten und einem frischen Kaltstart; mehrere Wochen echter Nutzung (alte Röstung bei UC-076, viele Bohnen) nur aus dem Code.
- Pass 3: Englisch und grosse Schrift nicht neu gerendert (Pass 1 und Funktions-Audit).

## ID-Prüfung (Skript-Ausgabe)

Skript `idcheck.py` (Projektdateien `audits-ux-2027q1/pass4/`), Aufruf `python3 idcheck.py docs/audit-claude.md`. Vergleicht alle IDs im Anhang «Rohfunde» mit den Zeilen im Backlog und unter «Explizit entkräftet».

```
Datei: docs/audit-claude.md
Rohfunde im Anhang: 83 (eindeutig 83), Spanne UC-001 bis UC-083
Lücken in der Spanne: keine
Doppelt im Anhang: keine
Zeilen im Backlog: 83 (eindeutig 83)
Doppelt im Backlog: keine
Als entkräftet geführt: 0
Weder im Backlog noch entkräftet: keine
Im Backlog oder entkräftet, aber nicht im Anhang: keine
Sowohl im Backlog als auch entkräftet: keine
In Output 1 nicht erwähnt: keine
Anzahl pro Prio: P0: 1, P1: 21, P2: 47, P3: 14
Ergebnis: vollständig
```
