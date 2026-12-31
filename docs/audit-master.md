# UX/UI-Audit · Master-Bericht · 2027-q1

Playbook: `docs/vorlagen/audit-playbook.md` (v4.1), Pass 5. Branch: `audit/ux-2027-q1`. App-Code: `main` = `50c536e` (seit dem Claude-Bericht unverändert).
Quellen: `docs/audit-claude.md` (Claude, UC-001 bis UC-083, geprüft auf `50c536e`) und `docs/audit-gemini.md` (Gemini, UG-001 bis UG-026, Export ohne Commit-Angabe, 131 Dateien, nur `src`; kann älter sein).

**Stand: Pass 5A erledigt, Pass 5B Block 1 und 2 geprüft (2026-12-31).** Belege pro Fund stehen unter «Prüfung 5B». Nächster Schritt: Pass 5B, Block 3 (UM-27Q1-031 bis UM-27Q1-045).

So liest du die Tabelle:
- **ID:** Master-ID `UM-27Q1-…`, geordnet nach Prio (P0 zuerst), damit Pass 5B in Blöcken à 15 prüfen kann.
- **Quellen:** die ursprünglichen IDs. `UC-…` = Claude, `UG-…` = Gemini.
- **Prio:** ab Pass 5B an die reale Wirkung angepasst; «(war P0)» zeigt die frühere Stufe. Noch nicht geprüfte Zeilen: vorläufig. Bei zwei Quellen mit unterschiedlicher Prio gilt vorläufig die höhere (z. B. P0 von Gemini bei UG-015 und UG-023).
- **Nachweis:** wie die Quelle es selbst einstuft. `C` = Claude, `G` = Gemini. «T8» = braucht den Gerätetest am Handy.
- **Aufwand:** bei abweichender Schätzung stehen beide da.
- **Status:** wird in Pass 5B gesetzt: `[VERIFIZIERT]`, `[ENTKRÄFTET]`, `[OFFEN – Gerätetest]` oder `[OFFEN – Entscheid]`.

---

## 1. ID-Vollständigkeit beider Berichte

Skript `idcheck5a.py` (Projektdateien `audits-ux-2027q1/pass5/`), Aufruf `python3 -I idcheck5a.py <Repo>`. Vergleicht in jedem Bericht alle IDs im Anhang «Rohfunde» mit den Zeilen im Backlog und unter «Explizit entkräftet» und sucht nach `FORTSETZUNG AB`.

```
== /home/claude/coffee-android/docs/audit-claude.md (UC) ==
Rohfunde im Anhang: 83 (eindeutig 83), Spanne UC-001 bis UC-083
Lücken in der Spanne: keine
Doppelt im Anhang: keine
Zeilen im Backlog: 83 (eindeutig 83); doppelt: keine
Als entkräftet geführt: keine
Unter «Explizit entkräftet» nur als Verweis erwähnt: ['UC-040', 'UC-068'] (davon im Backlog: ['UC-040', 'UC-068'])
Weder im Backlog noch entkräftet: keine
Im Backlog/entkräftet, aber nicht im Anhang: keine
«FORTSETZUNG AB» im Text: 0 (keine offene Fortsetzung)
Ergebnis: vollständig

== /home/claude/coffee-android/docs/audit-gemini.md (UG) ==
Rohfunde im Anhang: 26 (eindeutig 26), Spanne UG-001 bis UG-026
Lücken in der Spanne: keine
Doppelt im Anhang: keine
Zeilen im Backlog: 26 (eindeutig 26); doppelt: keine
Als entkräftet geführt: keine
Unter «Explizit entkräftet» nur als Verweis erwähnt: keine
Weder im Backlog noch entkräftet: keine
Im Backlog/entkräftet, aber nicht im Anhang: keine
«FORTSETZUNG AB» im Text: 0 (keine offene Fortsetzung)
Ergebnis: vollständig
```

Ergebnis: Beide Berichte sind vollständig. Keine fehlende ID, keine offene Fortsetzung, also keine offenen Einzeltreffer nachzutragen. Der Rohfunde-Anhang von Gemini ist vorhanden. Claude hat keine ID entkräftet; UC-040 und UC-068 werden dort nur erwähnt und stehen im Backlog.

---

## 2. Wie zusammengeführt wurde

Regel: nur zusammen, wenn **gleiche Datei und gleiche Ursache**. Gleiches Thema allein reicht nicht.

Ergebnis: **87 Master-Funde** aus 83 Claude- und 26 Gemini-Funden. 22 Paare sind zusammengeführt, 61 Funde nur von Claude, 4 nur von Gemini (UG-002, UG-003, UG-018, UG-026).

**Zusammengeführt (22):** UC-038/UG-015, UC-016/UG-023, UC-002/UG-012, UC-004/UG-001, UC-009/UG-011, UC-017/UG-024, UC-030/UG-005, UC-031/UG-004, UC-047/UG-020, UC-051/UG-016, UC-018/UG-025, UC-024/UG-009, UC-025/UG-010, UC-033/UG-006, UC-034/UG-007, UC-035/UG-008, UC-048/UG-019, UC-049/UG-022, UC-067/UG-017, UC-068/UG-021, UC-045/UG-013, UC-046/UG-014.

**Prio vorläufig angehoben** (höhere der beiden Quellen):
- auf P0: UC-038 (P1) wegen UG-015, UC-016 (P1) wegen UG-023.
- auf P1: UC-031 (P2) wegen UG-004, UC-030 (P2) wegen UG-005, UC-047 (P2) wegen UG-020.
- schon P1 bei Claude, bei Gemini tiefer: UC-002/UG-012, UC-009/UG-011, UC-017/UG-024.

**Gemini-Funde, die bei Claude zwei Funde abdecken.** Jede ID darf nur einmal vorkommen. Darum ist der Gemini-Fund dem Claude-Fund zugeordnet, der zu seinem Zitat passt; der andere Claude-Fund bleibt eine eigene Zeile mit Verweis:
- UG-005 (Personen nur über Farbe): Zitat `PairCompare` → zu UC-030. «Was trinken wir?» bleibt UC-029 (anderer Baustein `DrinkCounts`, anderer Vorschlag). Die Monatsbalken bei Gemini (Farbe allein) sind nicht dieselbe Ursache wie UC-028 (blasse Deckkraft).
- UG-016 (Fenster: Fokus-Falle und Fokus-Rückkehr): zwei Ursachen → zu UC-051 (Falle). Die Rückkehr bleibt UC-052.
- UG-008 (Tippflächen `.info-link` und `.name-suggest .chip`): zwei Bausteine → zu UC-035. Die Namensvorschläge bleiben UC-037.
- UG-012 (Bewerten eng und alte `.rate`-Regeln): zwei Ursachen → zu UC-002. Die alten Regeln stecken in UC-044 (doppelte Regeln).

**Nicht zusammengeführt, obwohl ähnlich:**
- UG-002 (Pfeil in der Hinweiskarte rutscht allein in eine neue Zeile, `.coach-label`) und UC-006 (Wörter brechen bei 200 % im Wort, `.coach-value`): gleiche Datei, andere Ursache.
- UG-018 (Kalender-Knopf per Tastatur nicht erreichbar) und UC-021, UC-048 (Datumsfeld zu schmal, Fehler nicht verknüpft): gleiche Datei, andere Ursache.
- UG-003 (Achsenwerte überlappen) und UC-022 (Diagramm-Schrift unter 12 px): gleiche Datei, andere Ursache.
- UG-026 (Bezug bearbeiten verwirft still, bekannt: P3-15): Claude führt das nur als Challenge-Frage 2, ohne eigene ID. Darum eigene Zeile.

**Für Pass 5B vormerken (Widersprüche, noch nicht beurteilt):**
- UM-27Q1-006: Claude sagt «Temperatur» wird ab 130 % gekürzt, Gemini schon bei normaler Schrift (Screenshots von Gemini).
- UM-27Q1-036: Claude hält die Trennlinien zwischen den Plus/Minus-Feldern für Schmuck, Gemini verlangt 3 : 1.
- Kontraste, die Gemini nur geschätzt hat (`[Wahrscheinlich]`): UG-009 (UM-27Q1-035), UG-010 (UM-27Q1-036), UG-021 (UM-27Q1-062). Per Skript nachrechnen.
- Gemini hat einen Export ohne Commit geprüft: Ist ein Gemini-Fund im heutigen Code schon behoben, gilt er als `[ENTKRÄFTET]` mit Beleg.

---

## Gemeinsame Tabelle «Heute vs. Neu»

| ID | Quellen | Prio | Nachweis | Wo | Heute | Neu | Aufwand | Status |
|---|---|---|---|---|---|---|---|---|
| UM-27Q1-001 | UC-001 | P0 | C [Belegt] · T8 | Tab-Leiste · `styles.css` | Ab 150 % Schrift ist die Leiste breiter als der Bildschirm, «Mehr» ist weg. | Tabs gleich breit; passt ein Name nicht, nur das Symbol zeigen. | Mittel | [VERIFIZIERT] |
| UM-27Q1-002 | UC-016 / UG-023 | P1 (war P0) | C [Belegt] · T8 / G [Belegt] | Meldungen, alle Bildschirme · `Toast.jsx`, `styles.css` | Meldungen oben decken bis zu 5 s Bohne, Titel, Filter und «wartet auf Bewertung»; bei 200 % läuft der Text unter «Rückgängig» (bekannt: P1-08). | Meldung an eine Stelle, die nichts Antippbares deckt; kürzer, «Rückgängig» unter den Text. | Mittel | [VERIFIZIERT] |
| UM-27Q1-003 | UC-038 / UG-015 | P1 (war P0) | C [Wahrscheinlich] · Gerätetest / G [Belegt] | Bezug mit Tastatur · `styles.css`, `ShotScreen.jsx` | Mit offener Tastatur bleiben Tab-Leiste und Speichern-Leiste stehen (zusammen 126 px); Ertrag, Zeit und Notiz können darunter liegen (bekannt: P1-19, P1-20). | Tab-Leiste ausblenden, solange die Tastatur offen ist; das gewählte Feld frei über der Speichern-Leiste zeigen. | Mittel | [OFFEN – Gerätetest] |
| UM-27Q1-004 | UC-002 / UG-012 | P1 | C [Belegt] · T8 / G [Wahrscheinlich] | Bewerten · `RatingPicker.jsx`, `styles.css` | Fünf Noten in einer Reihe: bei grosser Schrift eng, bei 200 % ist «Top» ausserhalb der Karte (bekannt: P1-06). Gemini nennt im selben Fund die alten `.rate`-Regeln der 1–10-Skala (bekannt: P1-17, siehe UM-27Q1-079). | Fünf gleich breite Noten, sonst zwei Reihen. | C Mittel · G Klein | [VERIFIZIERT] |
| UM-27Q1-005 | UC-003 | P1 | C [Belegt] · T8 | Bezug, Standardrezept · `Stepper.jsx` | Zahlen abgeschnitten («18.» statt «18.0»). | Zahl immer ganz; bei grosser Schrift Felder untereinander. | Gross | [VERIFIZIERT] |
| UM-27Q1-006 | UC-004 / UG-001 | P1 | C [Belegt] · T8 / G [Belegt] | Bezug, Standardrezept · `styles.css` (`.stepper-label`), `ShotScreen.jsx` | Feldnamen in den Plus/Minus-Feldern werden gekürzt («Temperatu», «Temper…»). Claude: ab 130 % bei 360 px, bei 320 px schon bei 100 %. Gemini: schon bei normaler Schrift (bekannt: P1-02). | Name über der Zahl, darf zweizeilig sein, nie gekürzt; sonst Felder untereinander. | C Mittel · G Klein | [VERIFIZIERT] |
| UM-27Q1-007 | UC-005 | P1 | C [Belegt] · T8 | Zeilen-Karten · `styles.css` | Titel bricht mitten im Wort («Bewertun\|g»). | Nur zwischen Wörtern umbrechen, Wert rechts weicht nach unten. | Klein | [VERIFIZIERT] |
| UM-27Q1-008 | UC-006 | P2 (war P1) | C [Belegt] · T8 | Hinweiskarte · `CoachLine.jsx` | Bei 200 % «Bezu\|g wart\|et». | Knopf unter den Text, Umbruch nur zwischen Wörtern. | Mittel | [VERIFIZIERT] |
| UM-27Q1-009 | UC-007 | P2 (war P1) | C [Belegt] · T8 | Verlauf · `ShotRow.jsx` | Bei 200 % «Espress\|o». | Schild und Uhrzeit in eigene Zeile. | Mittel | [VERIFIZIERT] |
| UM-27Q1-010 | UC-008 | P1 | C [Belegt] · T8 | Vergleich · `CompareSheet.jsx` | «Ausgewo\|gen» ab 130 %. | Mittelspalte wächst mit, Umbruch nur zwischen Wörtern. | Klein | [VERIFIZIERT] |
| UM-27Q1-011 | UC-009 / UG-011 | P1 | C [Belegt] · T8 / G [Wahrscheinlich] | Umschalter · `Segmented.jsx`, `styles.css` | Beschriftungen in Umschaltern laufen bei grosser Schrift ineinander («GeschmackVerbrauch»), weil kein Umbruch erlaubt ist (bekannt: P1-04). | Zweizeilig erlaubt, sonst Liste mit Häkchen. | C Mittel · G Klein | [VERIFIZIERT] |
| UM-27Q1-012 | UC-010 | P1 | C [Belegt] · T8 | Speichern-Leiste · `styles.css` | Bei 200 % ragt Text aus den Knöpfen. | Bei grosser Schrift zwei Zeilen, Hauptknopf ganz breit. | Mittel | [VERIFIZIERT] |
| UM-27Q1-013 | UC-011 | P1 | C [Belegt] · T8 | Bezug-Fenster · `styles.css` | «Bewerten», «Bearbeiten» ab 130 % zu breit. | Löschen als Zeile ins Fenster, unten nur zwei Knöpfe. | Mittel | [VERIFIZIERT] |
| UM-27Q1-014 | UC-012 | P2 (war P1) | C [Belegt] · T8 | Bohnen-Seite · `BeanDetailScreen.jsx` | «Nur 18 g» bei 200 % halb ausserhalb. | Feste Aufteilung, bei grosser Schrift untereinander. | Klein | [VERIFIZIERT] |
| UM-27Q1-015 | UC-013 | P2 (war P1) | C [Belegt] · T8 | Bohnen-Seite · `styles.css` | «Sehr gut» läuft in die Nachbarzelle. | Wert zweizeilig, bei grosser Schrift 2 × 2 Zellen. | Klein | [VERIFIZIERT] |
| UM-27Q1-016 | UC-017 / UG-024 | P1 | C [Belegt] · T8 / G [Belegt] | Verlauf, Auswertung · `FilterBar.jsx`, `styles.css` | Der Bohnenfilter neben «Ich · Beide» schneidet den Namen ab («Alle Bohn…», «Fruchtige…») (bekannt: P1-03). | Bohnenfilter in eigene Zeile, ganzer Name. | C Mittel · G Klein | [VERIFIZIERT] |
| UM-27Q1-017 | UC-030 / UG-005 | P2 (war P1) | C [Belegt] / G [Belegt] | Auswertung «Ihr zwei im Vergleich» · `AnalysisCharts.jsx` | Yannic und Paloma nur über die Farbe unterschieden (bekannt: P1-10). Gemini zählt im selben Fund auch «Was trinken wir?» (siehe UM-27Q1-040) und die Monatsbalken dazu (verwandt: UM-27Q1-039). | Kürzel im Punkt oder Name am Punkt. | Mittel | [VERIFIZIERT] |
| UM-27Q1-018 | UC-031 / UG-004 | P2 (war P1) | C [Belegt] / G [Belegt] | Auswertung «So hast du die Packung eingestellt» · `AnalysisCharts.jsx` | Sauer, ausgewogen und bitter nur über die Punktfarbe unterschieden (bekannt: P1-09). | Dreieck, Kreis und Quadrat in Punkten und Legende. | C Mittel · G Klein | [VERIFIZIERT] |
| UM-27Q1-019 | UC-047 / UG-020 | P2 (war P1) | C [Belegt] / G [Belegt] | Bezug bearbeiten · `ShotScreen.jsx` | Zeitpunkt in der Zukunft: «Änderung speichern» sieht aktiv aus, tut beim Tippen aber still nichts. | Knopf gesperrt und zeigt den Grund, oder beim Tippen zum Fehler springen. | Klein | [VERIFIZIERT] |
| UM-27Q1-020 | UC-050 | P2 (war P1) | C [Belegt] / [Wahrscheinlich] · T8 | Prüffrage · `CheckPanel.jsx` | Fokus fällt ins Leere, die Frage wird nicht sicher vorgelesen. | Fokus auf «Korrigieren», danach zurück. | Klein | [VERIFIZIERT] |
| UM-27Q1-021 | UC-051 / UG-016 | P2 (war P1) | C [Belegt] · T8 / G [Belegt] | Alle Fenster · `Sheet.jsx` | Mit TalkBack oder Tab kommt man aus dem offenen Fenster in die Seite dahinter. Gemini nennt im selben Fund auch die fehlende Rückkehr des Fokus (siehe UM-27Q1-050). | Seite dahinter sperren, solange ein Fenster offen ist. | Mittel | [VERIFIZIERT] |
| UM-27Q1-022 | UC-054 | P2 (war P1) | C [Wahrscheinlich] · T8 | Plus/Minus · `Stepper.jsx` | Doppeltipp mit TalkBack zählt vermutlich nicht. | Auch auf «Klick» zählen, Scrollen verstellt weiter nichts. | Mittel | [OFFEN – Gerätetest] |
| UM-27Q1-023 | UC-056 | P2 (war P1) | C [Belegt] | Meldungen · `toastQueue.js` | «Rückgängig» verschwindet nach 5 s, auch mit Fokus darauf. | Frist hält an, solange «Rückgängig» den Fokus hat. | Klein | [VERIFIZIERT] |
| UM-27Q1-024 | UC-071 | P1 | C [Belegt] | Prüffrage · `App.jsx` | Zurücktaste schliesst die App, der Bezug ist weg. | Zurück schliesst nur die Frage. | Klein | [VERIFIZIERT] |
| UM-27Q1-025 | UC-076 | P1 | C [Belegt] · Frage 1 | Bezug, Hinweis · `coach.js` | Frische-Hinweis verdrängt «Bewerten» oft tagelang. | «Bewertung offen» vor die Frische (nur nach Entscheid). | Klein | [OFFEN – Entscheid] |
| UM-27Q1-026 | UG-003 | P2 (war P1) | G [Belegt] | Auswertung · `AnalysisCharts.jsx` | In «Wann kippt der Geschmack?» überlappen sich rechts die letzten beiden Achsenwerte (`1:3.0` und `1:3.2`). | Schrittweite der X-Achse so wählen oder den vorletzten Tick ausblenden, dass keine Zahlen ineinanderlaufen. | Klein | [VERIFIZIERT] |
| UM-27Q1-027 | UG-026 | P2 (war P1) | G [Belegt] | Bezug bearbeiten · `App.jsx`, `ShotScreen.jsx` | «Abbrechen» oder die Zurücktaste verwerfen Änderungen beim Bearbeiten eines Bezugs still *(bekannt: P3-15)*. Bei Claude nur Challenge-Frage 2, ohne eigene ID. | Wie bei allen anderen Formularen «Verworfen · Rückgängig» (5 s) anzeigen, wenn etwas geändert wurde. | Mittel | [OFFEN – Entscheid] |
| UM-27Q1-028 | UC-014 | P2 | C [Belegt] · T8 | Bezug-Fenster · `ShotDetailSheet.jsx` | Bei 200 % dritte Wertespalte abgeschnitten. | Gleich breite Spalten, bei grosser Schrift zwei. | Klein | [VERIFIZIERT] |
| UM-27Q1-029 | UC-015 | P3 (war P2) | C [Belegt] · T8 | Bezug, Ertrag · `ShotScreen.jsx` | «Ziel 36–45 g» bei 200 % abgeschnitten. | Zeile darf umbrechen. | Klein | [VERIFIZIERT] |
| UM-27Q1-030 | UC-018 / UG-025 | P2 | C [Belegt] · T8 / G [Wahrscheinlich] | Kopfzeile, Unterseiten · `App.jsx`, `SubPage.jsx`, `styles.css` | Seitentitel mit «…»: «Sicherung und Export» ab 130 %, bei 200 % auch «Bezug erfass…» (bekannt: P1-07). | Titel zweizeilig erlaubt, Kopfzeile wächst mit. | Klein | [VERIFIZIERT] |
| UM-27Q1-031 | UC-019 | P2 | C [Belegt] · T8 | Rangliste · `BeansScreen.jsx` | Bei 200 % Hinweis Wort für Wort, Karten zu breit. | Hinweis über ganze Breite, Rang über der Packung. | Mittel | zu prüfen |
| UM-27Q1-032 | UC-020 | P2 | C [Belegt] · T8 | Getränk-Fenster · `PrepSummary.jsx` | Getränkenamen ragen aus den Kacheln. | Bei grosser Schrift zwei Kacheln pro Reihe. | Klein | zu prüfen |
| UM-27Q1-033 | UC-021 | P2 | C [Belegt] · T8 | Datumsfeld · `DateField.jsx` | Bei 200 % nur «TT.MM» sichtbar. | «Heute» und Kalender unter das Feld. | Klein | zu prüfen |
| UM-27Q1-034 | UC-022 | P2 | C [Belegt] | Diagramme · `AnalysisCharts.jsx` | Schrift 9 bis 11 px. | Mindestens 12 px auf dem Bildschirm. | Mittel | zu prüfen |
| UM-27Q1-035 | UC-024 / UG-009 | P2 | C [Belegt] / G [Wahrscheinlich] | Formular-Felder · `styles.css` (`::placeholder`) | Beispieltext hell mit Deckkraft 0.85: Claude rechnet 4.27 : 1, Gemini schätzt unter 4.5 : 1 (bekannt: P1-11). | Volle Deckkraft (laut Claude 5.92 : 1). | Klein | zu prüfen |
| UM-27Q1-036 | UC-025 / UG-010 | P2 | C [Belegt] / G [Wahrscheinlich] | Formular-Felder · `styles.css` (`--line`) | Feldrand kaum sichtbar (Claude: 1.33 : 1). Gemini zählt die Trennlinien zwischen den Plus/Minus-Feldern dazu (bekannt: P1-12); Claude hält diese Linien für Schmuck ohne Kontrastpflicht. | Feldrand mindestens 3 : 1. | Klein | zu prüfen |
| UM-27Q1-037 | UC-026 | P2 | C [Belegt] | Schalter · `styles.css` | Schalter «aus» 2.05 : 1. | Mindestens 3 : 1. | Klein | zu prüfen |
| UM-27Q1-038 | UC-027 | P2 | C [Belegt] | Umschalter · `styles.css` | Gewählte Option kaum erkennbar (1.27 : 1). | Rand in der Hauptfarbe wie bei Chips. | Klein | zu prüfen |
| UM-27Q1-039 | UC-028 | P2 | C [Belegt] | Monatsbalken · `styles.css` | Balken von Paloma blass (1.94 : 1). (Gemini nennt die Monatsbalken in UM-27Q1-017 mit, dort wegen Farbe allein.) | Kräftiger oder Muster statt Blässe. | Klein | zu prüfen |
| UM-27Q1-040 | UC-029 | P2 | C [Belegt] | «Was trinken wir?» · `AnalysisCharts.jsx` | Personen nur über Farbe. (Gemini nennt das in UM-27Q1-017 mit.) | Zahl pro Person am Balken. | Mittel | zu prüfen |
| UM-27Q1-041 | UC-032 | P2 | C [Belegt] | «Note pro Getränk» · `AnalysisCharts.jsx` | Ohne Legende, andere Farben als die Notenschilder. | Farben der Notenschilder, Anteile als Zahl. | Mittel | zu prüfen |
| UM-27Q1-042 | UC-033 / UG-006 | P2 | C [Belegt] / G [Belegt] | Umschalter · `styles.css` (`.segmented button`) | 44 px hoch (bekannt: P1-13). | 48 px. | Klein | zu prüfen |
| UM-27Q1-043 | UC-034 / UG-007 | P2 | C [Belegt] / G [Belegt] | Hinweiskarte ✕ · `styles.css` (`.coach-x`) | 44 × 48 px (bekannt: P1-14). | 48 × 48 px. | Klein | zu prüfen |
| UM-27Q1-044 | UC-035 / UG-008 | P2 | C [Belegt] / G [Belegt] | «Warum? →» im Bohnen-Formular · `InfoLink.jsx`, `styles.css` (`.info-link`) | 44 px hoch. Gemini nennt im selben Fund auch die Namensvorschläge (siehe UM-27Q1-046). | 48 px. | Klein | zu prüfen |
| UM-27Q1-045 | UC-036 | P2 | C [Belegt] | «Warum?» beim Hinweis · `TipList.jsx` | 40 px hoch. | 48 px. | Klein | zu prüfen |
| UM-27Q1-046 | UC-037 | P2 | C [Belegt] | Namensvorschläge · `NameSuggest.jsx` | 44 px hoch. (Gemini nennt das in UM-27Q1-044 mit.) | 48 px. | Klein | zu prüfen |
| UM-27Q1-047 | UC-039 | P2 | C [Belegt] | Prüffrage · `styles.css` | Frage deckt Bewertung und Notiz. | Abstand unten an die Höhe der Frage koppeln. | Klein | zu prüfen |
| UM-27Q1-048 | UC-048 / UG-019 | P2 | C [Belegt] / G [Belegt] | Datumsfeld, Zeitpunkt · `DateField.jsx`, `ShotScreen.jsx` | Der Fehlertext beim Datum (laut Gemini auch beim Zeitpunkt in «Bezug bearbeiten») ist nicht mit dem Feld verknüpft und wird nicht vorgelesen. | Fehler mit dem Feld verknüpfen wie bei Preis und Gramm, damit er vorgelesen wird. | Klein | zu prüfen |
| UM-27Q1-049 | UC-049 / UG-022 | P2 | C [Belegt] / G [Belegt] | Anmelden · `LoginScreen.jsx` | Beim Warten nur ein grauer Knopf. Gemini: Der gesperrte Knopf sagt auch nicht, was fehlt. | «Anmelden …» während des Wartens; fehlende Eingabe nennen wie in den anderen Formularen. | Klein | zu prüfen |
| UM-27Q1-050 | UC-052 | P2 | C [Belegt] | Alle Fenster · `Sheet.jsx` | Nach dem Schliessen ist der Fokus weg. (Gemini nennt das in UM-27Q1-021 mit.) | Fokus zurück auf den Auslöser. | Klein | zu prüfen |
| UM-27Q1-051 | UC-053 | P2 | C [Belegt] | Unterseiten, Bohnen-Seite · `SubPage.jsx` | Neue Seite wird nicht angesagt. | Fokus auf den Titel, beim Zurück auf die Zeile. | Klein | zu prüfen |
| UM-27Q1-052 | UC-055 | P2 | C [Wahrscheinlich] · T8 | Plus/Minus · `Stepper.jsx` | Neuer Wert wird nicht angesagt. | Wert ansagen («Mahlgrad 14»). | Klein | zu prüfen |
| UM-27Q1-053 | UC-057 | P2 | C [Belegt] · T8 | Verlauf · `ShotRow.jsx` | Vorgelesen «Flat WhitePG». | Vorgelesen «Flat White, von Paloma». | Klein | zu prüfen |
| UM-27Q1-054 | UC-058 | P2 | C [Wahrscheinlich] · T8 | Verlauf · `ShotRow.jsx` | «18 → 42 g»: Pfeil wird schlecht vorgelesen. | Vorgelesen «18 g, Ertrag 42 g». | Klein | zu prüfen |
| UM-27Q1-055 | UC-059 | P2 | C [Belegt] | «Nur 18 g» · `de.js` | Vorlese-Name ohne den sichtbaren Text. | «Nur 18 g, nur Verbrauch». | Klein | zu prüfen |
| UM-27Q1-056 | UC-060 | P2 | C [Belegt] | Vergleich · `CompareSheet.jsx` | Tabelle ohne Spaltenköpfe. | Köpfe für beide Bezüge, sichtbar gleich. | Klein | zu prüfen |
| UM-27Q1-057 | UC-061 | P2 | C [Belegt] | Englisch · `i18n.jsx` | Seite bleibt als Deutsch markiert. | Sprache beim Wechsel mitsetzen. | Klein | zu prüfen |
| UM-27Q1-058 | UC-063 | P2 | C [Wahrscheinlich] · T8 | Hinweis nächster Bezug · `TipList.jsx` | Neuer Rat wird nicht angesagt. | Bereich immer da, nur Inhalt wechselt. | Klein | zu prüfen |
| UM-27Q1-059 | UC-064 | P2 | C [Belegt] | Wissen-Suche · `KnowledgeScreen.jsx` | Treffer werden nicht angesagt. | Trefferzahl ansagen. | Klein | zu prüfen |
| UM-27Q1-060 | UC-066 | P2 | C [Wahrscheinlich] · T8 | Einstieg · `OnboardingSheet.jsx` | Neue Karte wird nicht vorgelesen. | Fokus auf den Titel der Karte. | Klein | zu prüfen |
| UM-27Q1-061 | UC-067 / UG-017 | P2 | C [Belegt] / G [Belegt] | Seiten mit Leisten · `styles.css` | Fokus mit Tastatur rutscht unter Kopf-, Speichern- und Tab-Leiste; es ist kein Abstand für die Leisten beim Scrollen gesetzt. | Abstand für die Leisten beim Scrollen setzen. | Klein | zu prüfen |
| UM-27Q1-062 | UC-068 / UG-021 | P2 | C [Belegt] / G [Wahrscheinlich] | Zahlenfelder · `styles.css` (`.stepper-input:focus`) | Fokus im Zahlenfeld kaum sichtbar (Claude: 1.24 : 1; Gemini: dunkel vermutlich unter 3 : 1). | Rand in der Hauptfarbe. | Klein | zu prüfen |
| UM-27Q1-063 | UC-073 | P2 | C [Belegt] | Verlauf · `App.jsx` | Tab-Wechsel: Scroll-Stelle, «Ich» und Etappen weg. | Stand merken, solange die App offen ist. | Mittel | zu prüfen |
| UM-27Q1-064 | UC-075 | P2 | C [Belegt] | Wissen · `KnowledgeScreen.jsx` | Nach einem Kapitel wieder ganz oben. | Scroll-Stelle merken. | Klein | zu prüfen |
| UM-27Q1-065 | UC-077 | P2 | C [Belegt] | Auswertung · `AnalysisScreen.jsx` | Öffnet leer auf «Einstellen», ohne Knopf. | Ersten Bereich mit Inhalt zeigen; «Bewerten», wenn ein Bezug wartet. | Klein | zu prüfen |
| UM-27Q1-066 | UC-078 | P2 | C [Belegt] | Auswertung, Bohnen · `App.jsx` | Tab-Wechsel: Bereich, Person, Sortierung weg. | Stand merken, solange die App offen ist. | Mittel | zu prüfen |
| UM-27Q1-067 | UC-079 | P2 | C [Belegt] | Filter «Ich · Beide» · `FilterBar.jsx` | Steht da, auch wenn alles von einer Person ist. | Nur zeigen, wenn die andere Person vorkommt. | Klein | zu prüfen |
| UM-27Q1-068 | UC-080 | P2 | C [Belegt] · Frage 5 | Beispieldaten · `MoreScreen.jsx` | Bleiben nach dem echten Start und zählen mit. | Nach der ersten Bohne «Beispiele entfernen» anbieten. | Mittel | zu prüfen |
| UM-27Q1-069 | UC-081 | P2 | C [Belegt] | Meldung nach Speichern · `de.js` | Fast jedes Mal derselbe lange Satz. | Nur «Bezug gespeichert», Satz höchstens am Anfang. | Klein | zu prüfen |
| UM-27Q1-070 | UC-082 | P2 | C [Belegt] | Doppelte Namen, Vorschläge · `NameMerge.jsx` | Lange Namen mit «…», Ende und Anzahl fehlen. | Zweizeilig oder Liste mit Anzahl rechts. | Mittel | zu prüfen |
| UM-27Q1-071 | UC-083 | P2 | C [Belegt] · Frage 3 | Sprung zum Bezug · `App.jsx` | Zurücktaste schliesst nach dem Sprung die App. | Zurück führt dorthin, wo man herkam. | Klein | zu prüfen |
| UM-27Q1-072 | UG-002 | P2 | G [Belegt] | Bezug · `CoachLine.jsx`, `styles.css` | Der Aufklapp-Pfeil in der Hinweiskarte rutscht bei wenig Platz allein auf eine neue Zeile unter «Nach deiner Bewertung». | Text und Pfeil sauber in einer Flex-Zeile oder mit festem Abstand halten, damit der Pfeil nie einsam umbricht. | Klein | zu prüfen |
| UM-27Q1-073 | UG-018 | P2 | G [Belegt] | Datumsfeld · `DateField.jsx` | Kalender-Knopf hat `tabIndex={-1}` und ist per Tastatur nicht erreichbar. | `tabIndex={-1}` entfernen und Tastatur-Fokus am Kalender-Auslöser sichtbar machen. | Klein | zu prüfen |
| UM-27Q1-074 | UC-023 | P3 | C [Belegt] / [Wahrscheinlich] · T8 | Monatsbalken · `styles.css` | Jahr 11 px, feste Höhe. | 12 px, Höhe wächst mit. | Klein | zu prüfen |
| UM-27Q1-075 | UC-040 | P3 | C [Belegt] · T8 | Verlauf · `format.js` | Zeile beginnt mit «·». | «·» an den vorderen Teil binden. | Klein | zu prüfen |
| UM-27Q1-076 | UC-041 | P3 | C [Belegt] · T8 | Mehr, Profil · `styles.css` | Kürzel bei 200 % grösser als der Kreis. | Kreis wächst mit der Schrift. | Klein | zu prüfen |
| UM-27Q1-077 | UC-042 | P3 | C [Belegt] | Verlauf, Bohnen · `styles.css` | Uhrzeiten nicht bündig. | Gleich breite Ziffern. | Klein | zu prüfen |
| UM-27Q1-078 | UC-043 | P3 | C [Belegt] | `styles.css` | 70 feste Schriftgrössen, 15 px nicht in der Skala. | Nur Grössen aus der Skala. | Mittel | zu prüfen |
| UM-27Q1-079 | UC-044 | P3 | C [Belegt] | `styles.css` | Regeln und Dunkel-Farben doppelt. (Die alte `.rate`-Regel nennt Gemini in UM-27Q1-004 mit.) | Jede Regel einmal, Aussehen gleich. | Mittel | zu prüfen |
| UM-27Q1-080 | UC-045 / UG-013 | P3 | C [Belegt] / G [Belegt] | Farben · `styles.css`, `Drawings.jsx`, `theme.js` | Feste Farben ausserhalb der Farbliste (`#fff`, `#fffaf5`, `#9cc3cf`, `BAG_COLORS`); dunkel bleiben sie hell (bekannt: P1-15). | In die Farbliste aufnehmen, hell und dunkel. | Klein | zu prüfen |
| UM-27Q1-081 | UC-046 / UG-014 | P3 | C [Belegt] / G [Belegt] | Start, «Wer bist du?», Notiz · `styles.css` | `vh` statt `dvh` (`.splash`, `textarea`, `.who`): Die Höhe rechnet ohne Tastatur (bekannt: P1-16). | Mit der sichtbaren Höhe rechnen (`dvh`). | Klein | zu prüfen |
| UM-27Q1-082 | UC-062 | P3 | C [Belegt] | Umschalter, Chips · `Segmented.jsx` | Mit Tastatur jede Option ein Halt, Pfeile tun nichts. | Pfeiltasten wechseln, ein Halt pro Gruppe. | Mittel | zu prüfen |
| UM-27Q1-083 | UC-065 | P3 | C [Belegt] | Start · `App.jsx` | Beim Laden nichts zum Vorlesen. | «Barista lädt» unsichtbar ansagen. | Klein | zu prüfen |
| UM-27Q1-084 | UC-069 | P3 | C [Belegt] | Meldung, dunkel · `styles.css` | Fokus-Ring 1.81 : 1. | Ring in der Textfarbe der Meldung. | Klein | zu prüfen |
| UM-27Q1-085 | UC-070 | P3 | C [Belegt] | Bezug · `ShotScreen.jsx` | Scrollt weich trotz «Bewegung reduzieren». | Einstellung auch hier beachten. | Klein | zu prüfen |
| UM-27Q1-086 | UC-072 | P3 | C [Belegt] | Zwei Fenster · `Sheet.jsx` | Escape schliesst beide. | Nur das oberste schliessen. | Klein | zu prüfen |
| UM-27Q1-087 | UC-074 | P3 | C [Belegt] | Bohnenliste · `BeansScreen.jsx` | Nach der Bohnen-Seite wieder ganz oben. | Scroll-Stelle merken. | Klein | zu prüfen |

## Prüfung 5B: Belege pro Fund

**Messaufbau (eigene Nachmessung, unabhängig von Pass 1):** App frisch gebaut aus `50c536e` (`npx vite build`, `vite preview`), Chromium über Playwright, `locale: 'de-CH'`, Beispieldaten. Breiten 360 und 384 px, zusätzlich 320 bis 412 px für die Feldnamen. Grosse Schrift wie in Pass 1 nachgebildet: alle px-Schriftgrössen × 1.3, 1.5 oder 2 (so vergrössert das Android-WebView nur die Schrift). Das ist eine Nachbildung; am Handy bestätigt sie Test T8. Gemessen pro Baustein: Textbreite gegen Kastenbreite (`scrollWidth` > `clientWidth`), rechter Rand gegen Bildschirmrand, Wörter, die über zwei Zeilen laufen.
Skripte und Ausgaben (Projektdateien `audits-ux-2027q1/pass5/`): `v5b1.cjs` (Messung), `an5b1.py` (Auswertung), `v5b1.json` und `v5b1-auswertung.txt` (360/384 × 100/130/150/200 %), `v5b1-w.json` und `v5b1-w-auswertung.txt` (320 bis 412 px bei 100 %), `v5b1-sd.json` (Bezug-Fenster mit «Bewerten»), `probes5b.txt` (Achsen, Klick, Fokus), Bilder unter `shots/<Breite>-<Schrift>-<Zustand>.png`, Ausschnitte `um002-toast.png` und `um006-temperatur.png`.

**Wie die Prio angepasst wurde:** P0 nur, wenn eine Funktion ganz unerreichbar wird. Bleibt der Text lesbar oder gibt es einen zweiten Weg, eine Stufe tiefer. Was nur ab 200 % auftritt und nichts blockiert, ist P2. Die Tabelle oben bleibt in der alten Reihenfolge, damit die IDs stabil sind.

### Block 1 (UM-27Q1-001 bis UM-27Q1-015)

**UM-27Q1-001 · [VERIFIZIERT] · P0 (bleibt)**
- Code: `src/styles.css:242` `grid-template-columns: repeat(5, 1fr);`, die helle Pille rechnet fest mit Fünfteln (`src/styles.css:250`).
- Messung: Die Leiste ist bei 100 % und 130 % genau so breit wie der Bildschirm. Bei 150 % ist sie 387 px breit, «Mehr» liegt bei 331 bis 387 px, also auf 360 px nur noch knapp 30 px sichtbar. Bei 200 % 495 px breit, «Mehr» liegt bei 424 bis 495 px, ganz ausserhalb, «Auswertung» halb. Gleich bei 360 und 384 px.
- Korrektur zu Claude: Bei 150 % ist «Mehr» angeschnitten, erst bei 200 % ganz weg.
- Prio bleibt P0: Ohne «Mehr» kein Weg zu Sicherung, Geräten und Einstellungen. Gilt nur für grosse Schrift; ob Paloma oder Yannic so gross eingestellt haben, zeigt T8.

**UM-27Q1-002 · [VERIFIZIERT] · P1 (war P0)**
- Code: `src/styles.css:494` (Meldung fest oben), `src/styles.css:518` `.toast-body { flex: 1; min-width: 0; …}`, `src/components/Toast.jsx:25` bis `:35` (Text und «Rückgängig» in einer Reihe).
- Messung 360 px, «Nur 18 g»: Bei 100 % reicht die Meldung von 8 bis 123 px, die Bohnenzeile liegt bei 69 bis 152 px, die Kopfzeile bei 0 bis 56 px. Beide sind 5 s lang grösstenteils zugedeckt. Bei 200 % ist die Meldung 289 px hoch und deckt die ganze Bohnenzeile. Im Bild `um002-toast.png` läuft «gespeichert» in «Rückgängig» hinein.
- Ort ist ein Entscheid: «Meldungen erscheinen oben und verdecken keine Zahlen mehr» (`docs/entscheidungen.md:144`). Darum nur bauen: kürzer, «Rückgängig» unter den Text, sobald er zweizeilig wird. Einen neuen Ort nur nach Rückfrage.
- Prio P1 statt P0: Die Meldung ist nach 5 s weg, und es geht nichts verloren. Bei 200 % ist sie unlesbar.

**UM-27Q1-003 · [OFFEN – Gerätetest] · P1 (war P0)**
- Code belegt die Ursache: Tab-Leiste und Speichern-Leiste sind fest unten (`src/styles.css:238`, `:388` bis `:390`, zusammen 62 + 64 = 126 px, `:52` bis `:53`). Die App wird über der Tastatur kürzer (`MainActivity.java:26` und `:31`, Rand `ime`). Nichts blendet die Leisten bei offener Tastatur aus: Weder `visualViewport` noch `scroll-padding` kommen im Code vor (Suche in `src/` und `android/app/src/main`).
- Nicht am Code entscheidbar: Ob ein Feld wirklich unter den Leisten landet, hängt davon ab, wie weit das WebView beim Tippen scrollt. Nach «Korrigieren» scrollt die App das Ertragsfeld selbst in die Mitte (`src/screens/ShotScreen.jsx:387`).
- Gerätetest: Bezug öffnen, Notiz aufklappen und ins Notizfeld tippen; dann in «Ertrag» tippen; dann «Bezug speichern» ohne Wägen → «Korrigieren». Erwartet: Das Feld und die Schreibmarke sind jedes Mal ganz über der Speichern-Leiste zu sehen. Liegt etwas darunter, gilt der Fund.
- Prio P1: Man kann von Hand scrollen, aber es passiert im Kernablauf.

**UM-27Q1-004 · [VERIFIZIERT] · P1 (bleibt)**
- Code: `src/styles.css:333` `.rating { display: grid; grid-template-columns: repeat(5, 1fr); …}`.
- Messung: Bei 100 % und 130 % keine Note ausserhalb der Karte. Bei 200 % endet «Top» bei 408 px auf einem 360- oder 384-px-Bildschirm, der Regler darunter auch (Bewerten-Fenster und Bewertung im Bezug).
- Korrektur zu Gemini: Bei 130 % ist nichts abgeschnitten, erst bei 200 %. Die alten `.rate`-Regeln prüft UM-27Q1-079.
- Prio bleibt P1: Bei 200 % lässt sich die beste Note nicht wählen, und Bewerten ist der Kern der App.

**UM-27Q1-005 · [VERIFIZIERT] · P1 (bleibt)**
- Code: `src/styles.css:982` `.set-pair .step-btn { width: 44px; height: 44px; …}`, die schmaleren Tasten gelten nur unter 380 px (`:986` bis `:988`).
- Messung: Dosis «18.0» braucht bei 384 px und 130 % 60 px, das Feld hat 51 px. Bei 360 px und 200 % sind es 80 statt 56 px, bei 384 px und 200 % 92 statt 46 px. Im Standardrezept bei 384 px und 200 % auch «25», «36», «45» (54 statt rund 46 px). Bei 360 px und 130 % passt es.
- Prio bleibt P1: Eine halbe Zahl liest sich wie ein anderer Wert.

**UM-27Q1-006 · [VERIFIZIERT] · P1 (bleibt)** · Widerspruch geklärt: **Gemini hat recht**
- Code: `src/styles.css:970` `.stepper-label { … white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }`; unter 380 px `:990` (12 px, `text-overflow: clip`).
- Messung bei 100 % Schrift (`v5b1-w-auswertung.txt`): «Temperatur» braucht 73 px. Bei 384 px Breite hat das Feld 62 px, bei 393 px 67 px: Es steht «Temper…» (Bild `um006-temperatur.png`). Bei 412 px passt es (76 px). Von 340 bis 380 px passt es knapp, weil dort kleinere Tasten und 12 px Schrift gelten. Bei 320 px wird es hart abgeschnitten («Temperatu»).
- Bei 130 % auch bei 360 px abgeschnitten (88 statt 80 px). Im Standardrezept «Ertrag von» und «Ertrag bis» ab 130 % bei 384 px.
- Korrektur zu Claude: Nicht erst ab 130 %. Bei 384 und 393 px Breite schon bei normaler Schrift; das sind verbreitete Samsung- und Pixel-Breiten. Das passt zu Geminis Bildern vom Handy.
- Prio bleibt P1: täglich sichtbar, verstösst gegen «nie abkürzen» (`docs/entscheidungen.md:76`). Der Wert selbst bleibt lesbar.

**UM-27Q1-007 · [VERIFIZIERT] · P1 (bleibt)**
- Code: `src/styles.css:951` `.line-title { … overflow-wrap: anywhere; }`.
- Messung: «Bewertung» bricht im Wort bei 360 px ab 130 % (Bezug, Bezug bearbeiten), bei 384 px ab 150 %; «Zeitpunkt» ab 150 %, «Standardrezept» und «Espresso» (Bewerten-Fenster) bei 200 %.
- Prio bleibt P1: schon ab 130 %, und es verstösst gegen «nie trennen» (`docs/entscheidungen.md:76`).

**UM-27Q1-008 · [VERIFIZIERT] · P2 (war P1)**
- Code: `src/styles.css:1008` `.coach-value { … overflow-wrap: anywhere; }`.
- Messung: Bei 200 % bricht «Ein Bezug wartet» im Wort («Bezug» und «wartet» bei 360 px, «wartet» bei 384 px), auf der Bohnen-Seite auch «Stufe 15 · +2 · 22 s». Bei 130 % sauber.
- Prio P2: nur bei 200 %, der Knopf «Bewerten» bleibt bedienbar.

**UM-27Q1-009 · [VERIFIZIERT] · P2 (war P1)**
- Code: `src/styles.css:1111` `.shot-bean { … overflow-wrap: anywhere; }`, feste rechte Spalte `:1112`.
- Messung bei 200 % (360 und 384 px): «Espresso» im Titel, «Fruchtiger», «(Beispiel)» und «Haus-Blend» im Bohnennamen brechen im Wort. Bei 130 % sauber.
- Prio P2: nur bei 200 %, lesbar, Zeile bleibt antippbar.

**UM-27Q1-010 · [VERIFIZIERT] · P1 (bleibt)**
- Code: `src/styles.css:1142` `.cmp-row { display: grid; grid-template-columns: 1fr 104px 1fr; … overflow-wrap: anywhere; }`.
- Messung: «Ausgewogen» bricht bei 130 % auf beiden Seiten im Wort (360 und 384 px). Bei 150 % auch «Espresso» und «Temperatur», bei 200 % «Verhältnis» und «Mahlgrad».
- Prio bleibt P1: schon ab 130 %, gegen «nie trennen».

**UM-27Q1-011 · [VERIFIZIERT] · P1 (bleibt)**
- Code: `src/styles.css:846` `.segmented button { … white-space: nowrap; …}`.
- Messung ab 130 %: «Geschmack» 126 px Text in 107 px (360) bzw. 115 px (384), «Verbrauch» 112 in 107 px, «Für Paloma» 117 und «Von Paloma» 123 in 107 px, «Wie Handy» 115 in 97 px. Bei 200 % zusätzlich «Einstellen», «Für mich», «Einzeldosis», «Dunkel».
- Gemini hatte das nur vermutet ([Wahrscheinlich]); die Messung bestätigt es.
- Prio bleibt P1: Die Wörter laufen ineinander, schon ab 130 %.

**UM-27Q1-012 · [VERIFIZIERT] · P1 (bleibt)**
- Code: `src/styles.css:772` `.save-bar .btn { padding-inline: 14px; white-space: nowrap; min-width: 0; }`.
- Messung: Bei 200 % ist «Bezug speichern» 207 px Text in 170 px (360) bzw. 219 in 194 px (384); in der Prüffrage «Korrigieren» und «Stimmt so» je etwas breiter als ihr Knopf.
- Korrektur zu Claude («bei 130 % passt alles»): Beim Bearbeiten ragt «Änderung speichern» schon bei 130 % hinaus (189 in 175 px bei 360, 201 in 199 px bei 384).
- Prio bleibt P1: Der Hauptknopf im Kernablauf.

**UM-27Q1-013 · [VERIFIZIERT] · P1 (bleibt)**
- Code: `src/styles.css:723` `.sheet-foot .btn { min-width: 0; padding-inline: 10px; white-space: nowrap; }`.
- Messung (Bezug ohne Bewertung, unten drei Knöpfe): Bei 360 px und 130 % ist «Bewerten» 91 px Text in 88 px, «Bearbeiten» 99 in 88 px. Bei 200 % 104 und 115 px in je 68 px. Bei 384 px ragt «Bearbeiten» ab 130 % hinaus.
- Prio bleibt P1: schon ab 130 %, «Bewerten» ist ein Kernweg.

**UM-27Q1-014 · [VERIFIZIERT] · P2 (war P1)**
- Code: `src/styles.css:1191` `.bean-actions .btn { min-height: 52px; white-space: nowrap; }`.
- Messung: Rechter Rand von «Nur 18 g» bei 360 px: 344 px (100 %), 359 px (130 %, kein Rand mehr), 394 px (150 %), 467 px (200 %). Bei 384 px ab 150 % ausserhalb.
- Prio P2: Ab 150 % ist der halbe Knopf weg, aber «Nur 18 g» gibt es auch auf dem Bezug in der Speichern-Leiste.

**UM-27Q1-015 · [VERIFIZIERT] · P2 (war P1)**
- Code: `src/styles.css:1188` `.value-four dd { … font-size: 19px; … white-space: nowrap; }`.
- Messung: «Sehr gut» braucht bei 130 % 92 px, die Zelle hat 77 px (360) bzw. 102 in 83 px (384). Bei 200 % 139 bzw. 155 px. Das Wort läuft in die Zelle «Bezüge».
- Prio P2: Es wird nur etwas angezeigt, nichts ist blockiert. Die Note steht auch in der Liste.

### Block 2 (UM-27Q1-016 bis UM-27Q1-030)

Bei Funden, die nur mit TalkBack oder Tastatur spürbar sind, ist die Prio P2: Im Alltag von Yannic und Paloma ist keine solche Hilfe bekannt. Nutzt jemand TalkBack, gilt wieder P1.

**UM-27Q1-016 · [VERIFIZIERT] · P1 (bleibt)**
- Code: `src/styles.css:663` `.filter-bean-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }`, die Filterzeile bricht nicht um (`:850` im Verlauf, `:924` in der Auswertung, je `flex-wrap: nowrap`; Gemini hat das richtig gelesen).
- Messung: In der Auswertung schon bei 100 % «Fruchtiger…» (191 px Text in 127 px bei 360, in 151 px bei 384). Im Verlauf «Alle Bohn…» ab 130 % bei 360 px, ab 150 % bei 384 px.
- Prio bleibt P1: bei normaler Schrift sichtbar, und gerade bei gleichnamigen Bohnen fällt der Zusatz (Rösterei) weg (`docs/entscheidungen.md:19`).

**UM-27Q1-017 · [VERIFIZIERT] · P2 (war P1)**
- Code: `src/components/AnalysisCharts.jsx:280` und `:281` (zwei gleiche Kreise, nur `who-a`/`who-b`), Legende nur mit Farbpunkten `:288` und `:289`. Die Farben sind laut Kommentar für Farbsehschwäche ausgesucht (`src/styles.css:75`).
- Vorgelesen werden die Namen (`:269`), sichtbar nur die Farbe.
- Prio P2 statt P1 (Gemini): Es gibt eine Legende, und die Farben sind für Farbsehschwäche ausgesucht. Es bleibt ein Verstoss gegen «Farbe nie allein», aber ohne Folgen für die Bedienung.

**UM-27Q1-018 · [VERIFIZIERT] · P2 (war P1)**
- Code: `src/components/AnalysisCharts.jsx:58` (alle Punkte gleiche Kreise, nur die Farbklasse wechselt), Legende `:13` bis `:21` nur mit Farbpunkten. Vorgelesen werden nur Note und Änderung, nicht sauer oder bitter (`:50`).
- Prio P2 aus demselben Grund wie UM-27Q1-017.

**UM-27Q1-019 · [VERIFIZIERT] · P2 (war P1)**
- Code: `src/screens/ShotScreen.jsx:374` `if (whenFuture) return;`, der Knopf bleibt aktiv (`:517`), der Fehlertext steht nur in der aufklappbaren Zeile «Zeitpunkt» (`:435`).
- Prio P2: Es geht nichts verloren, und es kommt selten vor (eine Uhrzeit später als jetzt beim Bearbeiten).

**UM-27Q1-020 · [VERIFIZIERT] · P2 (war P1)**
- Code: Die Prüffrage ersetzt den Knopf «Bezug speichern» (`src/screens/ShotScreen.jsx:509` bis `:510`); `CheckPanel` setzt keinen Fokus (`src/components/CheckPanel.jsx:14` bis `:17` schaltet nur die Knöpfe nach 0.5 s frei, `:31` ohne Fokus).
- Messung (`probes5b.txt`, `focus5b.js`): Nach dem Tipp auf «Bezug speichern» liegt der Fokus auf `BODY`, die Frage steht in keinem Ansage-Bereich (`aria-live`).
- Prio P2: nur mit TalkBack spürbar. Ob TalkBack die Frage trotzdem vorliest, zeigt T8 («einmal mit TalkBack durch Bezug», `docs/backlog.md:47`).

**UM-27Q1-021 · [VERIFIZIERT] · P2 (war P1)**
- Code: `src/components/Sheet.jsx:82` setzt den Fokus beim Öffnen ins Fenster, sonst nichts. `:106` hat nur `aria-modal="true"`. Das Wort `inert` kommt in `src/` nicht vor. Damit führt die Tab-Taste nach dem letzten Knopf aus dem Fenster in die Seite dahinter.
- Prio P2: nur mit Tastatur oder TalkBack spürbar.

**UM-27Q1-022 · [OFFEN – Gerätetest] · P2 (war P1)**
- Code: Plus und Minus zählen nur über Zeiger-Ereignisse und Enter/Leertaste (`src/components/Stepper.jsx:52` bis `:56`, `:72`, `:88`), es gibt kein `onClick`.
- Messung (`probes5b.txt`, `click5b.js`): Ein reines `click()` lässt den Mahlgrad bei 13, Enter zählt auf 14.
- Nicht am Code entscheidbar: ob der Doppeltipp von TalkBack im Android-WebView als reiner Klick ankommt.
- Gerätetest: TalkBack ein, auf dem Bezug «Mahlgrad erhöhen» antippen und doppeltippen. Erwartet: Der Mahlgrad steigt um 1. Bleibt er stehen, gilt der Fund.
- Prio P2: nur mit TalkBack; die Zahl lässt sich auch eintippen.

**UM-27Q1-023 · [VERIFIZIERT] · P2 (war P1)**
- Code: `src/components/toastQueue.js:15` startet einen festen Zeitgeber, nichts hält ihn bei Fokus an. Beim Löschen läuft zusätzlich ein eigener Zeitgeber für das endgültige Löschen (`src/data/pendingDelete.js:49`, 5 s). Beide müssten anhalten, sonst nützt ein stehender Knopf nichts.
- Prio P2: nur mit TalkBack oder Tastatur spürbar. Die 5 s selbst sind entschieden (C1).

**UM-27Q1-024 · [VERIFIZIERT] · P1 (bleibt)**
- Code: Die Prüffrage meldet sich nicht als Ebene an (`pushLayer` nur in `Sheet.jsx`, `SubPage.jsx`, `BeanDetailScreen.jsx`). Auf dem Tab «Bezug» gibt die Zurücktaste darum `false` zurück (`src/App.jsx:182` bis `:189`), und dann folgt `App.exitApp()` (`src/platform/native.js:17`). Ein angefangener Bezug wird nicht zwischengespeichert (bekannt: P3-17).
- Das widerspricht der Regel «Jede neue Ebene meldet sich bei `pushLayer()` an» (`docs/entscheidungen.md:108`).
- Prio bleibt P1: eine natürliche Geste, und der eingestellte Bezug ist weg.

**UM-27Q1-025 · [OFFEN – Entscheid] · P1 (bleibt, nach Entscheid)**
- Code: `src/data/coach.js:12` `COACH_ORDER = ['plan', 'drift', 'start', 'fresh', 'rate', 'backup']`. Ein ✕ blendet die Frische für die ganze Packung aus (`src/screens/ShotScreen.jsx:325`, Claude hat das richtig gelesen).
- Die Reihenfolge ist entschieden: «Plan, Startvorschlag, Frische-Warnung, offene Bewertung, Backup» (`docs/entscheidungen.md:289`). Der Code tut also, was entschieden ist; ob das so bleiben soll, ist eine Frage an Yannic (Challenge-Frage 1 von Claude).

**UM-27Q1-026 · [VERIFIZIERT] · P2 (war P1)**
- Code: `src/components/AnalysisCharts.jsx:142`: Bei Schritten von 0.2 steht der letzte Wert immer am rechten Rand und wird darum rechtsbündig (`textAnchor="end"`) nach links geschoben.
- Skript (`probes5b.txt`, `ticks5b.js`, Achse in derselben Grösse wie in der App, 12 px): Bei einer Spanne von 0.8 und 1.0 kein Überlappen. Bei 1.2 überlappen «1:3.0» und «1:3.2» um 1.9 Einheiten, bei 1.4 um 7.3, bei 1.6 um 11.4. Das passt zu Geminis Bild.
- Prio P2: Nur in der Auswertung einer einzelnen Bohne mit breit gestreuten Verhältnissen. Die Aussage darunter (`figcaption`) bleibt lesbar.

**UM-27Q1-027 · [OFFEN – Entscheid] · P2 (war P1)**
- Code: Zurück und «Abbrechen» beenden das Bearbeiten ohne Meldung (`src/App.jsx:188`, `src/screens/ShotScreen.jsx:513`). `useDiscard` (die Meldung «Verworfen») gibt es nur in `RateSheet.jsx`, `BatchSheet.jsx`, `BeansScreen.jsx` und `MoreScreen.jsx`.
- Das ist so entschieden: «Zurücktaste beim Bearbeiten wirkt wie Abbrechen» (`docs/entscheidungen.md:43`). «Verworfen» gilt laut `docs/entscheidungen.md:13` nur für die dort genannten Fenster. Ob «Verworfen» auch hier kommen soll, ist Claudes Challenge-Frage 2.
- Prio P2: Der gespeicherte Bezug bleibt unverändert; verloren gehen nur die neuen Änderungen.

**UM-27Q1-028 · [VERIFIZIERT] · P2 (bleibt)**
- Code: `src/styles.css:1124` `.card.value-grid { … grid-template-columns: repeat(3, 1fr); … overflow: hidden; }`.
- Messung: Bei 200 % ist der Inhalt 399 px breit, die Karte 326 px (360) bzw. 350 px (384). «Ertrag 43 g» und «Verhältnis 1:2.4» enden bei 416 px und sind abgeschnitten. Bei 130 % passt alles.
- Prio bleibt P2: nur bei 200 %, Werte sind abgeschnitten.

**UM-27Q1-029 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/styles.css:993` `.yield-foot { display: flex; … }` ohne Umbruch.
- Messung: Bei 200 % ist die Zeile 367 px breit statt 326 px (360) bzw. 350 px (384); «Ziel 36–45 g» endet bei 384 px. Bei 100 % und 130 % passt es.
- Prio P3: nur bei 200 %, und das Ziel ist eine Nebeninfo; Ertrag und Verhältnis bleiben ganz.

**UM-27Q1-030 · [VERIFIZIERT] · P2 (bleibt)**
- Code: `src/styles.css:767` `.topbar .screen-title { … overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }`.
- Messung: «Sicherung und Export» ab 130 % gekürzt (294 px Text in 238 bzw. 262 px). Bei 200 % auch «Bezug erfassen», «Bezug bearbeiten», «Standardrezept». Bei 100 % passt alles.
- Gemini hatte das nur vermutet ([Wahrscheinlich]); die Messung bestätigt es. Geminis Beispiel «Konto und Abgleich» ist nicht nachgemessen.
- Prio bleibt P2: Man weiss trotzdem, wo man ist; verstösst aber gegen «nie abkürzen».

---

## Prüfstand 5B

Blöcke à höchstens 15 Funde, P0 zuerst. Nach jedem Block wird committet.

| Block | Master-IDs | Prio | Stand |
|---|---|---|---|
| 1 | UM-27Q1-001 bis UM-27Q1-015 | P0, P1 | erledigt (2026-12-31) |
| 2 | UM-27Q1-016 bis UM-27Q1-030 | P1, P2 | erledigt (2026-12-31) |
| 3 | UM-27Q1-031 bis UM-27Q1-045 | P2 | offen |
| 4 | UM-27Q1-046 bis UM-27Q1-060 | P2 | offen |
| 5 | UM-27Q1-061 bis UM-27Q1-075 | P2, P3 | offen |
| 6 | UM-27Q1-076 bis UM-27Q1-087 | P3 | offen |

Nächste ID für 5B: **UM-27Q1-031**.

Zählung (wird in 5B nachgeführt): `[VERIFIZIERT]` 26 · `[ENTKRÄFTET]` 0 · `[OFFEN – Gerätetest]` 2 · `[OFFEN – Entscheid]` 2 · zu prüfen 57.

---

## Explizit entkräftet

Block 1: kein Fund entkräftet. Korrigierte Teilaussagen (der Fund bleibt): UM-27Q1-001 (bei 150 % nur angeschnitten), UM-27Q1-004 (bei 130 % noch nichts abgeschnitten), UM-27Q1-006 (schon bei 100 % auf 384 und 393 px, nicht erst ab 130 %), UM-27Q1-012 (beim Bearbeiten schon ab 130 %).

Block 2: kein Fund entkräftet. Korrigierte Teilaussagen: keine. UM-27Q1-025 und UM-27Q1-027 tun, was entschieden ist (`docs/entscheidungen.md:289` und `:43`); sie sind darum nicht entkräftet, sondern offene Entscheide.

## Offene Gerätetests

*(folgt in Pass 5C)*

## Challenge-Fragen und offene Entscheide

*(folgt in Pass 5C)*

## PR-Pakete

*(folgt in Pass 5C)*

---

## Zuordnungs-Prüfung (Skript-Ausgabe)

Skript `mapcheck5a.py` (Projektdateien `audits-ux-2027q1/pass5/`), Aufruf `python3 -I mapcheck5a.py <Repo>`. Liest die Spalte «Quellen» und prüft, ob jede UC- und UG-ID aus beiden Rohfund-Anhängen genau einer Master-ID zugeordnet ist.

```
Master-Zeilen: 87 (eindeutig 87), UM-27Q1-001 bis UM-27Q1-087, lückenlos: True
Quell-IDs erwartet (aus beiden Rohfund-Anhängen): 109 (UC 83, UG 26)
Nicht zugeordnet: keine
Mehrfach zugeordnet: keine
Unbekannte IDs in «Quellen»: keine
Nach Prio geordnet (P0 zuerst): True
Anzahl pro Prio: P0: 3, P1: 24, P2: 46, P3: 14
Zusammengeführt (Claude und Gemini): 22 · nur Claude: 61 · nur Gemini: 4
Ergebnis: jede ID genau einmal zugeordnet
```
