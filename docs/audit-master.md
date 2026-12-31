# UX/UI-Audit · Master-Bericht · 2027-q1

Playbook: `docs/vorlagen/audit-playbook.md` (v4.1), Pass 5. Branch: `audit/ux-2027-q1`. App-Code: `main` = `50c536e` (seit dem Claude-Bericht unverändert).
Quellen: `docs/audit-claude.md` (Claude, UC-001 bis UC-083, geprüft auf `50c536e`) und `docs/audit-gemini.md` (Gemini, UG-001 bis UG-026, Export ohne Commit-Angabe, 131 Dateien, nur `src`; kann älter sein).

**Stand: Pass 5A, 5B und 5C erledigt (2026-12-31).** Belege pro Fund stehen unter «Prüfung 5B».

## Kurz gesagt

> **Stand 2026-12-31:** Yannic hat die Fragen beantwortet, gebaut ist alles mit P1 und P2, siehe «Nach dem Entscheid vom 2026-12-31» unten.

- Claude und Gemini haben zusammen 87 verschiedene Punkte gefunden. Jeder ist am heutigen Code nachgeprüft.
- **Status:** 78 bestätigt (`[VERIFIZIERT]`), 2 widerlegt (`[ENTKRÄFTET]`), 4 brauchen einen Test am Handy (`[OFFEN – Gerätetest]`), 3 brauchen deinen Entscheid (`[OFFEN – Entscheid]`).
- **Prio:** P0 1 · P1 13 · P2 27 · P3 44 · ohne Prio 2 (die widerlegten).
- Das Wichtigste: Bei sehr grosser Schrift verschwindet «Mehr» aus der Tab-Leiste (der einzige P0), und viele Wörter werden gekürzt oder getrennt. Das beruht auf einer Nachbildung im Browser und muss am Handy bestätigt werden (Gerätetest 5).
- Im Alltag stören am meisten: Die Zurücktaste schliesst an zwei Stellen die App, Meldungen decken oben Bohne und Filter zu, und Verlauf und Auswertung vergessen beim Tab-Wechsel ihren Stand.
- Die 36 bestätigten Punkte mit P0 bis P2 sind in 4 PR-Pakete aufgeteilt. Empfehlung: zuerst Paket 1 (Alltag). Die 42 bestätigten P3 sind «Feinschliff später».
- Für dich: 1 Vorfrage (TalkBack oder Tastatur?), 3 offene Entscheide und 5 Challenge-Fragen, siehe «Challenge-Fragen und offene Entscheide».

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
| UM-27Q1-031 | UC-019 | P3 (war P2) | C [Belegt] · T8 | Rangliste · `BeansScreen.jsx` | Bei 200 % Hinweis Wort für Wort, Karten zu breit. | Hinweis über ganze Breite, Rang über der Packung. | Mittel | [VERIFIZIERT] |
| UM-27Q1-032 | UC-020 | P2 | C [Belegt] · T8 | Getränk-Fenster · `PrepSummary.jsx` | Getränkenamen ragen aus den Kacheln. | Bei grosser Schrift zwei Kacheln pro Reihe. | Klein | [VERIFIZIERT] |
| UM-27Q1-033 | UC-021 | P2 | C [Belegt] · T8 | Datumsfeld · `DateField.jsx` | Bei 200 % nur «TT.MM» sichtbar. | «Heute» und Kalender unter das Feld. | Klein | [VERIFIZIERT] |
| UM-27Q1-034 | UC-022 | P2 | C [Belegt] | Diagramme · `AnalysisCharts.jsx` | Schrift 9 bis 11 px. | Mindestens 12 px auf dem Bildschirm. | Mittel | [VERIFIZIERT] |
| UM-27Q1-035 | UC-024 / UG-009 | P3 (war P2) | C [Belegt] / G [Wahrscheinlich] | Formular-Felder · `styles.css` (`::placeholder`) | Beispieltext hell mit Deckkraft 0.85: Claude rechnet 4.27 : 1, Gemini schätzt unter 4.5 : 1 (bekannt: P1-11). | Volle Deckkraft (laut Claude 5.92 : 1). | Klein | [VERIFIZIERT] |
| UM-27Q1-036 | UC-025 / UG-010 | P3 (war P2) | C [Belegt] / G [Wahrscheinlich] | Formular-Felder · `styles.css` (`--line`) | Feldrand kaum sichtbar (Claude: 1.33 : 1). Gemini zählt die Trennlinien zwischen den Plus/Minus-Feldern dazu (bekannt: P1-12); Claude hält diese Linien für Schmuck ohne Kontrastpflicht. | Feldrand mindestens 3 : 1. | Klein | [VERIFIZIERT] |
| UM-27Q1-037 | UC-026 | P2 | C [Belegt] | Schalter · `styles.css` | Schalter «aus» 2.05 : 1. | Mindestens 3 : 1. | Klein | [VERIFIZIERT] |
| UM-27Q1-038 | UC-027 | P2 | C [Belegt] | Umschalter · `styles.css` | Gewählte Option kaum erkennbar (1.27 : 1). | Rand in der Hauptfarbe wie bei Chips. | Klein | [VERIFIZIERT] |
| UM-27Q1-039 | UC-028 | P3 (war P2) | C [Belegt] | Monatsbalken · `styles.css` | Balken von Paloma blass (1.94 : 1). (Gemini nennt die Monatsbalken in UM-27Q1-017 mit, dort wegen Farbe allein.) | Kräftiger oder Muster statt Blässe. | Klein | [VERIFIZIERT] |
| UM-27Q1-040 | UC-029 | P3 (war P2) | C [Belegt] | «Was trinken wir?» · `AnalysisCharts.jsx` | Personen nur über Farbe. (Gemini nennt das in UM-27Q1-017 mit.) | Zahl pro Person am Balken. | Mittel | [VERIFIZIERT] |
| UM-27Q1-041 | UC-032 | P3 (war P2) | C [Belegt] | «Note pro Getränk» · `AnalysisCharts.jsx` | Ohne Legende, andere Farben als die Notenschilder. | Farben der Notenschilder, Anteile als Zahl. | Mittel | [VERIFIZIERT] |
| UM-27Q1-042 | UC-033 / UG-006 | P2 | C [Belegt] / G [Belegt] | Umschalter · `styles.css` (`.segmented button`) | 44 px hoch (bekannt: P1-13). | 48 px. | Klein | [VERIFIZIERT] |
| UM-27Q1-043 | UC-034 / UG-007 | P2 | C [Belegt] / G [Belegt] | Hinweiskarte ✕ · `styles.css` (`.coach-x`) | 44 × 48 px (bekannt: P1-14). | 48 × 48 px. | Klein | [VERIFIZIERT] |
| UM-27Q1-044 | UC-035 / UG-008 | P3 (war P2) | C [Belegt] / G [Belegt] | «Warum? →» im Bohnen-Formular · `InfoLink.jsx`, `styles.css` (`.info-link`) | 44 px hoch. Gemini nennt im selben Fund auch die Namensvorschläge (siehe UM-27Q1-046). | 48 px. | Klein | [VERIFIZIERT] |
| UM-27Q1-045 | UC-036 | P3 (war P2) | C [Belegt] | «Warum?» beim Hinweis · `TipList.jsx` | 40 px hoch. | 48 px. | Klein | [VERIFIZIERT] |
| UM-27Q1-046 | UC-037 | P3 (war P2) | C [Belegt] | Namensvorschläge · `NameSuggest.jsx` | 44 px hoch. (Gemini nennt das in UM-27Q1-044 mit.) | 48 px. | Klein | [VERIFIZIERT] |
| UM-27Q1-047 | UC-039 | P3 (war P2) | C [Belegt] | Prüffrage · `styles.css` | Frage deckt Bewertung und Notiz. | Abstand unten an die Höhe der Frage koppeln. | Klein | [VERIFIZIERT] |
| UM-27Q1-048 | UC-048 / UG-019 | P3 (war P2) | C [Belegt] / G [Belegt] | Datumsfeld, Zeitpunkt · `DateField.jsx`, `ShotScreen.jsx` | Der Fehlertext beim Datum (laut Gemini auch beim Zeitpunkt in «Bezug bearbeiten») ist nicht mit dem Feld verknüpft und wird nicht vorgelesen. | Fehler mit dem Feld verknüpfen wie bei Preis und Gramm, damit er vorgelesen wird. | Klein | [VERIFIZIERT] |
| UM-27Q1-049 | UC-049 / UG-022 | P3 (war P2) | C [Belegt] / G [Belegt] | Anmelden · `LoginScreen.jsx` | Beim Warten nur ein grauer Knopf. Gemini: Der gesperrte Knopf sagt auch nicht, was fehlt. | «Anmelden …» während des Wartens; fehlende Eingabe nennen wie in den anderen Formularen. | Klein | [VERIFIZIERT] |
| UM-27Q1-050 | UC-052 | P3 (war P2) | C [Belegt] | Alle Fenster · `Sheet.jsx` | Nach dem Schliessen ist der Fokus weg. (Gemini nennt das in UM-27Q1-021 mit.) | Fokus zurück auf den Auslöser. | Klein | [VERIFIZIERT] |
| UM-27Q1-051 | UC-053 | P3 (war P2) | C [Belegt] | Unterseiten, Bohnen-Seite · `SubPage.jsx` | Neue Seite wird nicht angesagt. | Fokus auf den Titel, beim Zurück auf die Zeile. | Klein | [VERIFIZIERT] |
| UM-27Q1-052 | UC-055 | P3 (war P2) | C [Wahrscheinlich] · T8 | Plus/Minus · `Stepper.jsx` | Neuer Wert wird nicht angesagt. | Wert ansagen («Mahlgrad 14»). | Klein | [VERIFIZIERT] |
| UM-27Q1-053 | UC-057 | – (war P2) | C [Belegt] · T8 | Verlauf · `ShotRow.jsx` | Vorgelesen «Flat WhitePG». | Vorgelesen «Flat White, von Paloma». | Klein | [ENTKRÄFTET] |
| UM-27Q1-054 | UC-058 | P3 (war P2) | C [Wahrscheinlich] · T8 | Verlauf · `ShotRow.jsx` | «18 → 42 g»: Pfeil wird schlecht vorgelesen. | Vorgelesen «18 g, Ertrag 42 g». | Klein | [OFFEN – Gerätetest] |
| UM-27Q1-055 | UC-059 | P3 (war P2) | C [Belegt] | «Nur 18 g» · `de.js` | Vorlese-Name ohne den sichtbaren Text. | «Nur 18 g, nur Verbrauch». | Klein | [VERIFIZIERT] |
| UM-27Q1-056 | UC-060 | P3 (war P2) | C [Belegt] | Vergleich · `CompareSheet.jsx` | Tabelle ohne Spaltenköpfe. | Köpfe für beide Bezüge, sichtbar gleich. | Klein | [VERIFIZIERT] |
| UM-27Q1-057 | UC-061 | P3 (war P2) | C [Belegt] | Englisch · `i18n.jsx` | Seite bleibt als Deutsch markiert. | Sprache beim Wechsel mitsetzen. | Klein | [VERIFIZIERT] |
| UM-27Q1-058 | UC-063 | P3 (war P2) | C [Wahrscheinlich] · T8 | Hinweis nächster Bezug · `TipList.jsx` | Neuer Rat wird nicht angesagt. | Bereich immer da, nur Inhalt wechselt. | Klein | [OFFEN – Gerätetest] |
| UM-27Q1-059 | UC-064 | P3 (war P2) | C [Belegt] | Wissen-Suche · `KnowledgeScreen.jsx` | Treffer werden nicht angesagt. | Trefferzahl ansagen. | Klein | [VERIFIZIERT] |
| UM-27Q1-060 | UC-066 | P3 (war P2) | C [Wahrscheinlich] · T8 | Einstieg · `OnboardingSheet.jsx` | Neue Karte wird nicht vorgelesen. | Fokus auf den Titel der Karte. | Klein | [VERIFIZIERT] |
| UM-27Q1-061 | UC-067 / UG-017 | P3 (war P2) | C [Belegt] / G [Belegt] | Seiten mit Leisten · `styles.css` | Fokus mit Tastatur rutscht unter Kopf-, Speichern- und Tab-Leiste; es ist kein Abstand für die Leisten beim Scrollen gesetzt. | Abstand für die Leisten beim Scrollen setzen. | Klein | [VERIFIZIERT] |
| UM-27Q1-062 | UC-068 / UG-021 | P3 (war P2) | C [Belegt] / G [Wahrscheinlich] | Zahlenfelder · `styles.css` (`.stepper-input:focus`) | Fokus im Zahlenfeld kaum sichtbar (Claude: 1.24 : 1; Gemini: dunkel vermutlich unter 3 : 1). | Rand in der Hauptfarbe. | Klein | [VERIFIZIERT] |
| UM-27Q1-063 | UC-073 | P2 | C [Belegt] | Verlauf · `App.jsx` | Tab-Wechsel: Scroll-Stelle, «Ich» und Etappen weg. | Stand merken, solange die App offen ist. | Mittel | [VERIFIZIERT] |
| UM-27Q1-064 | UC-075 | P3 (war P2) | C [Belegt] | Wissen · `KnowledgeScreen.jsx` | Nach einem Kapitel wieder ganz oben. | Scroll-Stelle merken. | Klein | [VERIFIZIERT] |
| UM-27Q1-065 | UC-077 | P3 (war P2) | C [Belegt] | Auswertung · `AnalysisScreen.jsx` | Öffnet leer auf «Einstellen», ohne Knopf. | Ersten Bereich mit Inhalt zeigen; «Bewerten», wenn ein Bezug wartet. | Klein | [VERIFIZIERT] |
| UM-27Q1-066 | UC-078 | P2 | C [Belegt] | Auswertung, Bohnen · `App.jsx` | Tab-Wechsel: Bereich, Person, Sortierung weg. | Stand merken, solange die App offen ist. | Mittel | [VERIFIZIERT] |
| UM-27Q1-067 | UC-079 | P3 (war P2) | C [Belegt] | Filter «Ich · Beide» · `FilterBar.jsx` | Steht da, auch wenn alles von einer Person ist. | Nur zeigen, wenn die andere Person vorkommt. | Klein | [VERIFIZIERT] |
| UM-27Q1-068 | UC-080 | P2 | C [Belegt] · Frage 5 | Beispieldaten · `MoreScreen.jsx` | Bleiben nach dem echten Start und zählen mit. | Nach der ersten Bohne «Beispiele entfernen» anbieten. | Mittel | [OFFEN – Entscheid] |
| UM-27Q1-069 | UC-081 | P2 | C [Belegt] | Meldung nach Speichern · `de.js` | Fast jedes Mal derselbe lange Satz. | Nur «Bezug gespeichert», Satz höchstens am Anfang. | Klein | [VERIFIZIERT] |
| UM-27Q1-070 | UC-082 | P3 (war P2) | C [Belegt] | Doppelte Namen, Vorschläge · `NameMerge.jsx` | Lange Namen mit «…», Ende und Anzahl fehlen. | Zweizeilig oder Liste mit Anzahl rechts. | Mittel | [VERIFIZIERT] |
| UM-27Q1-071 | UC-083 | P2 | C [Belegt] · Frage 3 | Sprung zum Bezug · `App.jsx` | Zurücktaste schliesst nach dem Sprung die App. | Zurück führt dorthin, wo man herkam. | Klein | [VERIFIZIERT] |
| UM-27Q1-072 | UG-002 | P3 (war P2) | G [Belegt] | Bezug · `CoachLine.jsx`, `styles.css` | Der Aufklapp-Pfeil in der Hinweiskarte rutscht bei wenig Platz allein auf eine neue Zeile unter «Nach deiner Bewertung». | Text und Pfeil sauber in einer Flex-Zeile oder mit festem Abstand halten, damit der Pfeil nie einsam umbricht. | Klein | [VERIFIZIERT] |
| UM-27Q1-073 | UG-018 | P3 (war P2) | G [Belegt] | Datumsfeld · `DateField.jsx` | Kalender-Knopf hat `tabIndex={-1}` und ist per Tastatur nicht erreichbar. | `tabIndex={-1}` entfernen und Tastatur-Fokus am Kalender-Auslöser sichtbar machen. | Klein | [VERIFIZIERT] |
| UM-27Q1-074 | UC-023 | P3 | C [Belegt] / [Wahrscheinlich] · T8 | Monatsbalken · `styles.css` | Jahr 11 px, feste Höhe. | 12 px, Höhe wächst mit. | Klein | [VERIFIZIERT] |
| UM-27Q1-075 | UC-040 | P3 | C [Belegt] · T8 | Verlauf · `format.js` | Zeile beginnt mit «·». | «·» an den vorderen Teil binden. | Klein | [VERIFIZIERT] |
| UM-27Q1-076 | UC-041 | P3 | C [Belegt] · T8 | Mehr, Profil · `styles.css` | Kürzel bei 200 % grösser als der Kreis. | Kreis wächst mit der Schrift. | Klein | [VERIFIZIERT] |
| UM-27Q1-077 | UC-042 | P3 | C [Belegt] | Verlauf, Bohnen · `styles.css` | Uhrzeiten nicht bündig. | Gleich breite Ziffern. | Klein | [VERIFIZIERT] |
| UM-27Q1-078 | UC-043 | P3 | C [Belegt] | `styles.css` | 70 feste Schriftgrössen, 15 px nicht in der Skala. | Nur Grössen aus der Skala. | Mittel | [VERIFIZIERT] |
| UM-27Q1-079 | UC-044 | P3 | C [Belegt] | `styles.css` | Regeln und Dunkel-Farben doppelt. (Die alte `.rate`-Regel nennt Gemini in UM-27Q1-004 mit.) | Jede Regel einmal, Aussehen gleich. | Mittel | [VERIFIZIERT] |
| UM-27Q1-080 | UC-045 / UG-013 | P3 | C [Belegt] / G [Belegt] | Farben · `styles.css`, `Drawings.jsx`, `theme.js` | Feste Farben ausserhalb der Farbliste (`#fff`, `#fffaf5`, `#9cc3cf`, `BAG_COLORS`); dunkel bleiben sie hell (bekannt: P1-15). | In die Farbliste aufnehmen, hell und dunkel. | Klein | [VERIFIZIERT] |
| UM-27Q1-081 | UC-046 / UG-014 | – (war P3) | C [Belegt] / G [Belegt] | Start, «Wer bist du?», Notiz · `styles.css` | `vh` statt `dvh` (`.splash`, `textarea`, `.who`): Die Höhe rechnet ohne Tastatur (bekannt: P1-16). | Mit der sichtbaren Höhe rechnen (`dvh`). | Klein | [ENTKRÄFTET] |
| UM-27Q1-082 | UC-062 | P3 | C [Belegt] | Umschalter, Chips · `Segmented.jsx` | Mit Tastatur jede Option ein Halt, Pfeile tun nichts. | Pfeiltasten wechseln, ein Halt pro Gruppe. | Mittel | [VERIFIZIERT] |
| UM-27Q1-083 | UC-065 | P3 | C [Belegt] | Start · `App.jsx` | Beim Laden nichts zum Vorlesen. | «Barista lädt» unsichtbar ansagen. | Klein | [VERIFIZIERT] |
| UM-27Q1-084 | UC-069 | P3 | C [Belegt] | Meldung, dunkel · `styles.css` | Fokus-Ring 1.81 : 1. | Ring in der Textfarbe der Meldung. | Klein | [VERIFIZIERT] |
| UM-27Q1-085 | UC-070 | P3 | C [Belegt] | Bezug · `ShotScreen.jsx` | Scrollt weich trotz «Bewegung reduzieren». | Einstellung auch hier beachten. | Klein | [VERIFIZIERT] |
| UM-27Q1-086 | UC-072 | P3 | C [Belegt] | Zwei Fenster · `Sheet.jsx` | Escape schliesst beide. | Nur das oberste schliessen. | Klein | [VERIFIZIERT] |
| UM-27Q1-087 | UC-074 | P3 | C [Belegt] | Bohnenliste · `BeansScreen.jsx` | Nach der Bohnen-Seite wieder ganz oben. | Scroll-Stelle merken. | Klein | [VERIFIZIERT] |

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

### Block 3 (UM-27Q1-031 bis UM-27Q1-045)

**Zusätzliche Messung für diesen Block** (Projektdateien `audits-ux-2027q1/pass5/`): `v5b3.cjs` (wie `v5b1.cjs`, andere Bausteine, dazu Höhe, gerenderte Diagramm-Schrift und Stil des Beispieltexts) mit Ausgabe `v5b3.json` (360/384 × 100/130/200 %); `date5b.cjs` mit `date5b.txt` (Platz im Röstdatum-Feld); `coachx5b.cjs` mit `coachx5b.txt` (Lage des ✕); `contrast5b.py` mit `contrast5b.txt` (alle Kontraste dieses Blocks aus den Farben in `src/styles.css`, Mischung und Deckkraft wie im Browser, Aufruf `python3 -I contrast5b.py <Pfad zu styles.css>`).

Massstab für Tippflächen: Projektregel 48 × 48 px (`ui-standards`, Zeile 9). Was oft gebraucht wird oder neben einem anderen Knopf liegt, bleibt P2; seltene Erklär-Links eine Stufe tiefer.

**UM-27Q1-031 · [VERIFIZIERT] · P3 (war P2, angeglichen in 5C)**
- Code: `src/styles.css:1164` `.rank-head { display: flex; … justify-content: space-between; … }`, der Filter darf nicht schrumpfen (`:1165` `flex: none`). In der Karte stehen Rang, Packung, Text und Pfeil in einer Reihe (`src/screens/BeansScreen.jsx:141` bis `:156`).
- Messung (`v5b3.json`, «Bohnen → Beste»): Bei 200 % bleiben für «Nach den besten 3 Noten» nur 98 px (360) bzw. 122 px (384), der Satz wird 203 bzw. 122 px hoch, also Wort für Wort. Die Schilder «24 Tage · Sweet Spot» enden bei 404 px (360) bzw. 433 px (384), ausserhalb des Bildschirms. Bei 100 % und 130 % passt alles.
- Prio in 5B: P2 (bleibt), nur bei 200 %; Rang und Name bleiben lesbar.
- **Angeglichen in 5C: P3.** Nach der Regel «nur bei 200 % → genau eine Stufe tiefer» (wie UM-27Q1-029 in Block 2 und Block 5) gehört der Fund eine Stufe unter seine Stufe aus 5A (P2).

**UM-27Q1-032 · [VERIFIZIERT] · P2 (bleibt)**
- Code: `src/styles.css:1026` `.drink-grid { … grid-template-columns: repeat(3, 1fr); … }`, Kachel mit 4 px Innenabstand seitlich und 14 px Schrift (`:1027` bis `:1029`).
- Messung (`v5b3.json`, Getränk-Fenster): Bei 360/130 % ist «Cappuccino» 9 px breiter als die Kachel (Inhalt 111 px in 102 px). Bei 384/130 % passt es. Bei 200 % sind alle fünf Namen breiter als ihre Kachel, z. B. «Americano» 148 px in 102 bzw. 110 px.
- Korrektur zu Claude: Bei 360/130 % ragt «Cappuccino» schon hinaus, es berührt nicht nur den Rand.
- Prio bleibt P2: Die Kacheln bleiben über das Tassenbild erkennbar.

**UM-27Q1-033 · [VERIFIZIERT] · P2 (bleibt)**
- Code: `src/styles.css:541` `.date-row input[type="text"] { flex: 1; min-width: 0; … }`, daneben «Heute» und Kalender in derselben Reihe (`src/components/DateField.jsx:81` bis `:96`).
- Skript (`date5b.txt`): Platz für den Text im Feld bei 360 px 103, 90, 81 und 62 px (100, 130, 150, 200 %). Ein Datum wie «31.12.2026» braucht 73, 95, 109 und 140 px. Bei 384 px: Platz 127, 114, 105, 86 px.
- Korrektur zu Claude: nicht erst bei 200 %. Das ganze Datum passt bei 360 px schon ab 130 % nicht mehr, bei 384 px ab 150 %. Bei 200 % sieht man nur noch rund vier Zeichen.
- Prio bleibt P2: Tippen, «Heute» und Kalender gehen; nur kontrollieren lässt sich das getippte Datum nicht.

**UM-27Q1-034 · [VERIFIZIERT] · P2 (bleibt)**
- Code: Die Diagramme rechnen mit 340 Einheiten Breite (`src/components/AnalysisCharts.jsx:8` `const W = 340;`, `src/components/GrindChart.jsx:27`) und werden auf die Kartenbreite verkleinert. Die Schrift steht in diesen Einheiten (`src/styles.css:437` Achse, `:913` `.chart .step-label { … font-size: 10.5px; }`, `:1268` `.tight` 9.5 px).
- Messung (`v5b3.json`, Feld `svg`, Schriftgrösse × Massstab): Bei 360 px Achsen 10.4 px, Bohnennamen in «Ihr zwei» 11.2 px, Änderungen im Einstellweg («27 s») 9.1 px, Bohnen-Seite 10.4 px. Bei 384 px 11.2, 12.2 und 9.8 px. `.tight` kam in den Beispieldaten nicht vor (wäre rund 8.2 px).
- Regel: «nichts unter 12 px» (`docs/entscheidungen.md:107`).
- Prio bleibt P2: bei normaler Schrift und in allen Diagrammen; die Werte stehen zusätzlich im Vorlesetext.

**UM-27Q1-035 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/styles.css:578` `::placeholder { color: var(--muted); opacity: 0.85; }`; in Formular-Karten ist das Feld `--bg` (`:1199`). Im Browser bestätigt: Feld `rgb(244, 236, 227)`, Beispieltext mit Deckkraft 0.85, 16 px (`v5b3.json`, Feld `ph`).
- Skript (`contrast5b.txt`): hell in Formular-Karten **4.25 : 1** (nötig 4.5), auf `--surface` 4.65 : 1; dunkel 6.08 und 5.41 : 1. Mit voller Deckkraft 5.92 : 1. Claudes 4.27 ist ein Rundungsunterschied.
- Gemini hatte nur geschätzt ([Wahrscheinlich]); die Rechnung bestätigt es, aber nur hell und nur in Formular-Karten (Neue Bohne, Bohne bearbeiten, Neue Röstung, Geräte).
- Prio P3: knapp unter der Grenze, und die Beschriftung über dem Feld sagt, was hineingehört. Der Beispieltext ist nur ein Zusatz.

**UM-27Q1-036 · [VERIFIZIERT] · P3 (war P2)**
- Code: Feldrand `src/styles.css:379` `border: 1px solid var(--line);`, in Formular-Karten Feldfläche `--bg` auf Karte `--surface` (`:1199`).
- Skript (`contrast5b.txt`): Rand gegen Feld hell 1.33 : 1, gegen Karte 1.50 : 1, Feldfläche gegen Karte 1.13 : 1; dunkel 1.82, 1.58 und 1.16 : 1. Nötig wären 3 : 1. Geminis Schätzung «unter 3 : 1» stimmt.
- WCAG 1.4.11 sauber angewandt: Die Regel gilt nur für das, was man braucht, um ein Bedienelement zu erkennen. Ein Textfeld erkennt man hier nur an Rand und Fläche, beide unter 3 : 1. Der Beispieltext hilft, fehlt aber zum Beispiel bei «Name» im Geräte-Formular (`src/screens/MoreScreen.jsx:274`) und verschwindet, sobald etwas drinsteht. Für den **Feldrand** gilt 1.4.11 also.
- **Trennlinien zwischen den Plus/Minus-Feldern** (`src/styles.css:978`, `:980`, 1.50 : 1 hell, 1.58 : 1 dunkel): Diese Linie braucht man nicht, um ein Bedienelement zu erkennen. Plus und Minus erkennt man am Zeichen (12.76 : 1 auf dem Kreis, `:963` bis `:964`), das Zahlenfeld an Name und Zahl (`:970`, `:971`). Die Linie trennt nur Gruppen, ist also Schmuck ohne Kontrastpflicht. Dieser Teil von Gemini ist entkräftet (siehe «Explizit entkräftet»); Claude hatte hier recht.
- Prio P3: Über jedem Feld steht eine Beschriftung, man findet das Feld also trotzdem; schwer wird es nur für Menschen, die schlecht sehen.

**UM-27Q1-037 · [VERIFIZIERT] · P2 (bleibt)**
- Code: `src/styles.css:1081` Schiene «aus» `background: color-mix(in srgb, var(--muted) 45%, var(--surface));`, weisser Knopf (`:1082`).
- Skript: «aus» hell 2.04 : 1 gegen die Karte, Knopf gegen Schiene 2.12 : 1; dunkel 2.51 und 6.43 : 1. «An» 7.54 bzw. 7.67 : 1.
- Prio bleibt P2: Ob etwas aus ist, sieht man nur am Schalter. Kein P1, weil die ganze Zeile antippbar ist und ihren Zustand vorliest (`src/components/SwitchRow.jsx:4`, `role="switch"`).

**UM-27Q1-038 · [VERIFIZIERT] · P2 (bleibt)**
- Code: `src/styles.css:848` `.seg-thumb { … background: var(--seg); … }`. Sonst zeigt nur die Textfarbe die Auswahl (`:847` `--fg` statt `--muted`), das Gewicht bleibt 700 (`:846`).
- Skript: gewählte Fläche gegen Schiene hell 1.27 : 1, dunkel 1.80 : 1; Textfarbe gewählt gegen nicht gewählt 2.42 bzw. 2.00 : 1. Beide Signale unter 3 : 1.
- Entscheid `docs/entscheidungen.md:141`: «Gewählt heisst überall: zarte Fläche und Rand in der Hauptfarbe.» Der Umschalter hat heute keinen solchen Rand. Claudes Vorschlag passt zum Entscheid und lässt die gleitende Fläche, wie sie ist.
- Prio bleibt P2: betrifft alle Umschalter; die Auswahl sieht man am Inhalt darunter, aber kaum am Umschalter selbst.

**UM-27Q1-039 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/styles.css:894` `.bar-part { … opacity: 0.6; }`, der gewählte Monat ist voll (`:896`).
- Skript: Paloma (`--who-b`) blass gegen die Karte hell 1.93 : 1, Yannic 3.17 : 1; dunkel 3.15 und 3.66 : 1. Zu tief ist nur Paloma im Hellen.
- Mit den Beispieldaten nicht sichtbar (Balken erst ab zwei Monaten, `src/components/MonthBars.jsx:2`), darum nur gerechnet.
- Prio P3: Für den gewählten Monat stehen die Werte pro Person als Zahl darüber (`src/components/MonthBars.jsx:39` bis `:45`); ein Tipp auf einen Monat zeigt sie.

**UM-27Q1-040 · [VERIFIZIERT] · P3 (war P2, angeglichen in 5C)**
- Code: `src/components/AnalysisCharts.jsx:251` Balkenteile nur mit Farbklasse, Legende `src/screens/AnalysisScreen.jsx:193`; die Zahl pro Person gibt es nur unsichtbar zum Vorlesen (`AnalysisCharts.jsx:253`).
- Skript: Die beiden Farben untereinander hell 2.35 : 1, dunkel 1.22 : 1 (gegen die Karte je über 3 : 1). Man unterscheidet sie nur am Farbton.
- Prio in 5B: P2 «wie» UM-27Q1-017: Legende vorhanden, Farben für Farbsehschwäche ausgesucht (`src/styles.css:75`), aber «Farbe nie allein» ist verletzt.
- **Angeglichen in 5C: P3.** UM-27Q1-017 ist mit genau dieser Begründung eine Stufe tiefer gegangen (von P1 auf P2). Hier wurde stattdessen dieselbe Stufe übernommen. Eine Stufe unter P2 aus 5A ist P3.

**UM-27Q1-041 · [VERIFIZIERT] · P3 (war P2)**
- Code: Verteilung in den Geschmacksfarben (`src/styles.css:1283` bis `:1287`, «Schlecht» = `--taste-sour`), Notenschilder anders (`:1096` «Schlecht» = `--bad`). In `DrinkBars` gibt es keine Legende (`src/components/AnalysisCharts.jsx:296` bis `:311`); die Fusszeile erklärt nur die Prozentzahl (`src/screens/AnalysisScreen.jsx:171`, Text «Anteil «Sehr gut» oder «Top»», `src/i18n/de.js:616`).
- Skript: gegen die Karte hell «Geht so» 2.41, «Gut» 1.50, «Sehr gut» 2.51 : 1; dunkel nur «Gut» 1.58 : 1 zu tief.
- Prio P3: Die Hauptaussage (Prozent rechts) ist lesbar. Der Balken darunter ist ein Zusatz, ohne Legende aber kaum zu deuten.

**UM-27Q1-042 · [VERIFIZIERT] · P2 (bleibt)**
- Code: `src/styles.css:846` `.segmented button { … min-height: 44px; … }`.
- Messung (`v5b3.json`, Verlauf): «Ich» und «Beide» je 66 × 44 px. WCAG 2.5.8 (24 px) erfüllt, Projektregel 48 px nicht.
- Prio bleibt P2: der häufigste Umschalter (Ich · Beide, Auswertung, Zuletzt · Beste).

**UM-27Q1-043 · [VERIFIZIERT] · P2 (bleibt)**
- Code: `src/styles.css:1014` `.coach-x { flex: none; width: 44px; height: 48px; … }`.
- Messung (`coachx5b.txt`, Bezug, 360 px): ✕ 44 × 48 px (298 bis 342 px), der Hinweis-Knopf daneben endet bei 294 px, nur 4 px Abstand. Wer das ✕ knapp verfehlt, trifft den Hinweis-Knopf.
- Prio bleibt P2: Das ✕ blendet zum Beispiel die Frische-Warnung für die ganze Packung aus (siehe UM-27Q1-025).

**UM-27Q1-044 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/styles.css:712` `.info-link { … min-height: 44px; … }`; `InfoLink` kommt nur im Bohnen-Formular vor (`src/screens/BeansScreen.jsx`).
- Messung (`v5b3.json`): 81 × 44 px. Die Namensvorschläge aus Geminis Fund sind UM-27Q1-046.
- Prio P3: seltener Erklär-Link in den Details, 44 statt 48 px.

**UM-27Q1-045 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/styles.css:1022` `.advice .why summary { min-height: 40px; … }`, die Grundregel sogar nur `min-height: 28px` (`:739`); gebraucht nur in `src/components/TipList.jsx:16`.
- Messung (`v5b3.json`, Bezug mit Regler): 57 × 40 px.
- Prio P3: klappt nur eine Erklärung auf, kein Arbeitsschritt.

### Block 4 (UM-27Q1-046 bis UM-27Q1-060)

**Zusätzliche Messung für diesen Block** (Projektdateien `audits-ux-2027q1/pass5/`): `a11y5b4.cjs` mit `a11y5b4.txt` (Prüffrage gegen Seitenende bei 100/130/200 %, Fokus nach Fenster, Unterseite, Bohne und «Weiter», Vorlese-Name von «Nur 18 g», Sprache nach «English») und `axname5b.cjs` mit `axname5b.txt` (Vorlese-Name der Verlauf-Zeilen direkt aus dem Accessibility-Baum von Chromium, so wie ihn auch das Android-WebView an TalkBack gibt).

Wie in Block 2: Was nur mit TalkBack, Tastatur oder Sprachsteuerung spürbar ist, geht eine Stufe tiefer (hier von P2 auf P3). Im Alltag von Yannic und Paloma ist keine solche Hilfe bekannt. Nutzt jemand TalkBack, gilt wieder P2.

**UM-27Q1-046 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/styles.css:873` `.name-suggest .chip { flex: none; min-height: 44px; … }` setzt die Grundhöhe der Chips (`:313` `min-height: 48px`) herab.
- Nicht gerendert: Beispiel-Bohnen zählen für Vorschläge nicht mit (`src/data/names.js:91` `if (!v || b.demo) continue;`). Mit den Beispieldaten erscheint also nie ein Vorschlag; der Code ist aber eindeutig.
- Prio P3 wie UM-27Q1-044: selten (nur beim Erfassen einer Bohne), 44 statt 48 px.

**UM-27Q1-047 · [VERIFIZIERT] · P3 (war P2)**
- Code: Der Abstand unten rechnet fest mit der normalen Leiste (`src/styles.css:232` `padding-bottom: calc(var(--tabbar-h) + var(--savebar-h) + …)`, 64 px), die Prüffrage ist aber höher (`:556` bis `:559`).
- Messung (`a11y5b4.txt`, ganz nach unten gescrollt): Die Leiste mit der Frage ist 152, 196 und 246 px hoch (100, 130, 200 %). Die Notiz-Karte liegt 64, 108 und 158 px darunter. Gleich wie Claude.
- Prio P3: «Korrigieren» schliesst die Frage und springt selbst zum Ertrag oder zur Bewertung (`src/screens/ShotScreen.jsx:380` bis `:392`). Es gibt also einen zweiten Weg.

**UM-27Q1-048 · [VERIFIZIERT] · P3 (war P2)**
- Code: Datumsfeld mit `aria-invalid` (`src/components/DateField.jsx:83`), der Fehlertext hat aber keine ID und ist nicht verknüpft (`:98`). Beim Zeitpunkt in «Bezug bearbeiten» fehlt beides (`src/screens/ShotScreen.jsx:433` bis `:435`). So wie es sein soll, steht es in `src/components/BatchExtras.jsx:23` und `:27` (`aria-describedby`). Gemini hat beide Stellen richtig gelesen.
- Prio P3: nur mit TalkBack spürbar; der Fehler steht sichtbar unter dem Feld.

**UM-27Q1-049 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/components/LoginScreen.jsx:38` `disabled={busy || !email || !password}>{t('sync.login')}`: Während des Wartens bleibt der Text «Anmelden», nichts zeigt, dass etwas läuft. Andere Formulare sagen im gesperrten Knopf, was fehlt (`src/screens/BeansScreen.jsx:179`, «Name fehlt», «Röstdatum fehlt»).
- Prio P3: Anmelden kommt nur einmal pro Handy vor; Fehler werden angesagt (`:37`, `role="alert"`). Bei zwei beschrifteten Feldern ist auch klar, was fehlt.

**UM-27Q1-050 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/components/Sheet.jsx:82` setzt den Fokus beim Öffnen ins Fenster, merkt sich aber nicht, woher er kam; beim Schliessen (`:90` bis `:99`) wird der Fokus nicht zurückgegeben.
- Messung (`a11y5b4.txt`): dritte Zeile im Verlauf mit Enter geöffnet → Fokus im Fenster; nach Escape → `BODY`.
- Prio P3: nur mit TalkBack oder Tastatur spürbar.

**UM-27Q1-051 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/components/SubPage.jsx:14` `useLayoutEffect(() => { window.scrollTo(0, 0); enterPage(ref.current, 40); }, []);`. `enterPage` bewegt nur die Teile (`src/components/motion.js:16` bis `:24`), setzt keinen Fokus. Auch `src/screens/BeanDetailScreen.jsx` setzt keinen.
- Messung (`a11y5b4.txt`): nach «Geräte» und nach dem Öffnen einer Bohne liegt der Fokus auf `BODY`.
- Prio P3: nur mit TalkBack oder Tastatur spürbar.

**UM-27Q1-052 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/components/Stepper.jsx:69` bis `:88`: Gruppe mit Textfeld und zwei Knöpfen, kein `aria-live`, kein `spinbutton`. Der Name des Knopfs bleibt «Mahlgrad erhöhen» (`:86`), auch wenn sich die Zahl ändert. TalkBack sagt nur an, was sich am fokussierten Knopf oder in einem Ansage-Bereich ändert; beides passiert hier nicht. Darum am Code entscheidbar.
- Hängt mit UM-27Q1-022 zusammen (zählt der Doppeltipp überhaupt?); beides lässt sich im selben Handgriff bauen.
- Prio P3: nur mit TalkBack spürbar.

**UM-27Q1-053 · [ENTKRÄFTET] · – (war P2)**
- Behauptung: Vorgelesen werde «Flat WhitePG», Getränk und Kürzel seien ein Wort.
- Gegenbeweis: Das Kürzel ist ein eigener Block (`src/styles.css:1113` `.line-title .who-tag { display: inline-block; margin-left: 8px; … }`). Chromium trennt es darum mit einem Leerschlag. Der Accessibility-Baum (`axname5b.txt`) liefert «Flat White PG Haus-Blend (Beispiel) Stufe 12 · 18 → 41 g · 25 s Gut 06:05», ebenso «Espresso PG …».
- Bleibt: TalkBack sagt «P G» statt «Paloma». Die Kürzel YZ und PG sind aber entschieden (`docs/entscheidungen.md:320`), und beide kennen sie. Kein eigener Fund.

**UM-27Q1-054 · [OFFEN – Gerätetest] · P3 (war P2)**
- Code: `src/components/ShotRow.jsx` setzt «18 → 42 g» als normalen Text; ob «→» vorgelesen wird, hängt von der Sprachausgabe am Handy ab. Am Code nicht entscheidbar.
- Gerätetest: TalkBack ein, im Verlauf eine Zeile einmal antippen. Erwartet: Man hört beide Zahlen so, dass klar ist, welche die Dosis und welche der Ertrag ist (zum Beispiel «18 Pfeil nach rechts 42 Gramm»). Hört man nur «18 42 Gramm», gilt der Fund.
- Prio P3: nur mit TalkBack.

**UM-27Q1-055 · [VERIFIZIERT] · P3 (war P2)**
- Code: sichtbar `src/i18n/de.js:478` `'quick.button': 'Nur {g}\u00a0g'`, Vorlese-Name `:479` `'quick.aria': 'Nur Verbrauch erfassen: {g} g'`; benutzt in `src/screens/ShotScreen.jsx:515` und `src/screens/BeanDetailScreen.jsx:147`.
- Messung (`a11y5b4.txt`): sichtbar «Nur 18 g», Name «Nur Verbrauch erfassen: 18 g». Der sichtbare Text kommt im Namen nicht vor (WCAG 2.5.3).
- Prio P3: nur mit Sprachsteuerung (Voice Access) spürbar.

**UM-27Q1-056 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/components/CompareSheet.jsx:49` bis `:52` (Zeile mit Zelle, Zeilenkopf, Zelle), Tabelle `:76` ohne Spaltenköpfe; die Köpfe mit Datum und «Dieser Bezug» stehen ausserhalb (`:64`).
- Prio P3: nur mit TalkBack spürbar; sichtbar ist die Zuordnung klar.

**UM-27Q1-057 · [VERIFIZIERT] · P3 (war P2)**
- Code: `index.html:2` `<html lang="de">`; in `src/` setzt niemand `document.documentElement.lang` (Suche nach `documentElement.lang` ohne Treffer). Die App startet auf Englisch, wenn das Handy nicht Deutsch eingestellt ist (`src/i18n/i18n.jsx:15`).
- Messung (`a11y5b4.txt`): Nach «English» ist die Tab-Leiste englisch («Shot History Beans Analysis More»), `lang` bleibt `de`.
- Prio P3: nur mit Vorlesen und Englisch spürbar; beide nutzen Deutsch.

**UM-27Q1-058 · [OFFEN – Gerätetest] · P3 (war P2)**
- Code: `src/components/TipList.jsx:7` `if (!tips.length) return null;`, der Ansage-Bereich (`:9` `aria-live="polite"`) entsteht erst zusammen mit dem Hinweis. Ob TalkBack einen solchen Bereich ansagt, ist von Version zu Version verschieden; am Code nicht entscheidbar.
- Gerätetest: TalkBack ein, auf dem Bezug «Bewertung» öffnen und den Regler auf «Sauer» stellen. Erwartet: TalkBack sagt den Hinweis für den nächsten Bezug («Feiner mahlen» oder ähnlich) von sich aus an. Bleibt es still, gilt der Fund.
- Prio P3: nur mit TalkBack.

**UM-27Q1-059 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/screens/KnowledgeScreen.jsx:139` `{found.size === 0 && <p className="muted">{t('knowledge.none')}</p>}`; in der Datei gibt es kein `aria-live` und kein `role="status"`.
- Prio P3: nur mit TalkBack spürbar.

**UM-27Q1-060 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/components/OnboardingSheet.jsx:28` «Weiter» wechselt nur die Karte (`setI(i + 1)`), der Titel `:33` bekommt keinen Fokus und steht in keinem Ansage-Bereich.
- Messung (`a11y5b4.txt`): Titel wechselt von «Bezug in wenigen Tipps erfassen» zu «Bewerten, wenn er abgekühlt ist», der Fokus bleibt auf «Weiter», kein Ansage-Bereich. Claude hatte das nur vermutet; die Messung bestätigt es.
- Prio P3: nur mit TalkBack spürbar.

### Block 5 (UM-27Q1-061 bis UM-27Q1-075)

**Zusätzliche Messung für diesen Block** (Projektdateien `audits-ux-2027q1/pass5/`, App frisch gebaut aus dem heutigen Stand, gleicher Aufbau wie oben): `b5.cjs` mit `b5.txt` (Fokus unter den Leisten, Tab-Wechsel in Verlauf, Auswertung und Bohnen, Wissen, Auswertung mit einem einzigen unbewerteten Bezug, «Doppelte Namen», Zurücktaste nach Sprüngen, Tab-Folge im Datumsfeld, «·» am Zeilenanfang), `b5coach.cjs` mit `b5coach.txt` (Hinweis «Nach deiner Bewertung» mit Pfeil, 320 bis 412 px, 100 bis 200 %), `b5bars.cjs` mit `b5bars.txt` (Monatsbalken über den Jahreswechsel; dafür ist die Uhr des Browsers auf den 25. Januar 2027 gestellt), `contrast5b5.py` mit `contrast5b5.txt` (Fokus-Kontraste). Bilder: `shots/b5-um070-namen.png`, `shots/b5-um072-<Breite>-<Schrift>.png`, `shots/b5-um074-<Schrift>.png`.

Regel wie in Block 2 bis 4: Was nur mit TalkBack, Tastatur oder Sprachsteuerung, nur bei 200 % oder nur mit einem zweiten Weg spürbar ist, geht genau eine Stufe tiefer.

**UM-27Q1-061 · [VERIFIZIERT] · P3 (war P2)**
- Code: Speichern-Leiste und Tab-Leiste stehen fest unten (`src/styles.css:388` `position: fixed;`, `:390`), die Kopfzeile klebt oben (`:202` `position: sticky;`). In `src/styles.css` gibt es kein `scroll-padding` (Suche: 0 Treffer). Nur Sprungziele haben einen Abstand oben (`:866` `.jump-target { scroll-margin-top: … }`).
- Messung (`b5.txt`, 360 × 800, mit Tab durch die Seite): Auf dem Bezug ist «Bewertung» nur 17 von 60 px sichtbar, «Notiz» liegt **ganz** unter den Leisten (0 von 60 px). Im Verlauf liegen Bezug-Zeilen zu 12 bis 63 px unter der Tab-Leiste. Claude hatte bei «Notiz» noch 6 px gesehen; in dieser Messung ist sie ganz verdeckt (der App-Code ist gleich, der Unterschied kommt vom Scroll-Stand). Damit ist WCAG 2.4.11 (Fokus nicht verdeckt) nicht erfüllt.
- Gemini hat die Ursache richtig benannt (`html, body { margin: 0; }` in `src/styles.css:168`, kein `scroll-padding`).
- Prio P3: nur mit einer Tastatur spürbar. Was mit offener Bildschirmtastatur passiert, prüft schon der Gerätetest zu UM-27Q1-003.

**UM-27Q1-062 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/styles.css:973` `.stepper-value .stepper-input:focus { outline: none; border: 0; background: var(--accent-soft); box-shadow: 0 0 0 3px var(--accent-soft); }`. Diese Regel ist stärker als der allgemeine Fokus-Ring (`:189` `:focus-visible { outline: 3px solid var(--crema); … }`). Es bleibt nur die zarte Fläche.
- Skript (`contrast5b5.py`, Gemini hatte nur geschätzt): Fläche `--accent-soft` gegen Karte `--surface` hell **1.24 : 1**, dunkel **1.21 : 1** (nötig 3 : 1). Gemini lag mit «dunkel unter 3 : 1» richtig, hell ist es genau so schwach. Vorschlag Rand in `--primary`: 7.54 und 7.67 : 1. Der Vorschlag von Gemini mit `--crema` reicht auch (4.46 und 7.67 : 1).
- Prio P3: nur mit einer Tastatur spürbar. Wer tippt, sieht die Bildschirmtastatur und den Strich im Feld.

**UM-27Q1-063 · [VERIFIZIERT] · P2 (bleibt)**
- Code: Der Verlauf wird nur gezeigt, solange sein Tab offen ist (`src/App.jsx:265` `{tab === 'history' && <HistoryScreen … />}`). Filter, Person und Etappen liegen im Verlauf selbst (`src/screens/HistoryScreen.jsx:44` bis `:46`) und sind beim Zurückkommen neu. Jeder Tab-Wechsel springt nach oben (`src/App.jsx:159` `window.scrollTo(0, 0);`). Nur ein Sprung mit Rückweg merkt sich den Stand (`src/screens/HistoryScreen.jsx:52` `here`).
- Messung (`b5.txt`): 598 px gescrollt und «Ich» gewählt, Tab «Bezug», zurück: oben und «Beide». «Ältere laden» gibt es mit den Beispieldaten nicht; am Code verliert es denselben Stand (`stages`, `:46`).
- Prio P2: im Alltag häufig (zwischen Bezug und Verlauf hin und her), kein zweiter Weg.

**UM-27Q1-064 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/screens/KnowledgeScreen.jsx:89` `if (!openId && wasOpen.current) { window.scrollTo(0, 0); enterPage(listRef.current, -28); }`.
- Messung (`b5.txt`): Liste 600 px gescrollt, «Druck, Vorinfusion und Profile» geöffnet, zurück: Scroll-Stelle 0.
- Prio P3: Wissen schlägt man selten nach, es geht nichts verloren. Gleiche Stufe wie die Bohnenliste (UM-27Q1-087).

**UM-27Q1-065 · [VERIFIZIERT] · P3 (war P2)**
- Code: Die Auswertung startet immer auf «Einstellen» (`src/screens/AnalysisScreen.jsx:28` `useState(intent?.section || 'tune')`). Die Leerseite dort hat keinen Knopf (`:125` `<EmptyState title={t('ana.few')} text={t('ana.tuneEmpty')} />`), obwohl die Leerseiten sonst einen Knopf haben (`src/components/EmptyState.jsx:1`, Kommentar «der Knopf direkt darunter»; ganz leere Auswertung `src/screens/AnalysisScreen.jsx:80` bis `:82`).
- Messung (`b5.txt`, eigene Bohne mit einem unbewerteten Bezug, ohne Beispieldaten): «Einstellen» und «Noch zu wenig Noten», 0 Knöpfe. «Verbrauch» zeigt im selben Zustand schon «Tassen 1», «18 g».
- Korrigiert: Claude schreibt, es sei die einzige Leerseite ohne Knopf. Auch «Geschmack» ist leer und ohne Knopf (`:174`; Messung: 0 Knöpfe).
- Prio P3: nur in den ersten Tagen, und «Verbrauch» steht direkt daneben im Umschalter (zweiter Weg).

**UM-27Q1-066 · [VERIFIZIERT] · P2 (bleibt)**
- Code: Auswertung und Bohnen werden beim Tab-Wechsel abgebaut (`src/App.jsx:266`, `:267`). Bereich und Person liegen in der Auswertung selbst (`src/screens/AnalysisScreen.jsx:26`, `:28`), Sortierung und Person in der Bohnenliste (`src/screens/BeansScreen.jsx:49`, `:50`); dort nur mit `restore` aus dem Wissen behalten (`:40`, `src/App.jsx:174`).
- Messung (`b5.txt`): Auswertung «Verbrauch · Ich» → Tab «Bezug» → zurück: «Einstellen · Beide». Bohnen «Beste» → Tab «Verlauf» → zurück: «Zuletzt».
- Prio P2: wie UM-27Q1-063, im Alltag häufig, kein zweiter Weg.

**UM-27Q1-067 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/components/FilterBar.jsx:13` `const showPeople = people && people.length > 1 && me;`. Die App legt immer zwei Personen an (`src/data/model.js:73`, `:90`), die Bedingung ist also immer erfüllt. Der Kommentar oben in der Datei (`:1`, «nur wenn ihr zu zweit seid») sagt etwas anderes als der Code.
- Messung (`b5.txt`): Alle Bezüge von Yannic, trotzdem steht «Ich · Beide» zuoberst im Verlauf.
- Prio P3: Sobald beide Bezüge erfassen, ist der Umschalter sinnvoll. Leer ist er nur am Anfang oder wenn eine Person allein erfasst.

**UM-27Q1-068 · [OFFEN – Entscheid] · P2 (bleibt)**
- Am Code bestätigt: Entfernen gibt es nur unter Mehr (`src/screens/MoreScreen.jsx:244`, «Beispieldaten entfernen»). Nach «Bohne anlegen» kommt nur «Bohne angelegt» (`src/screens/BeansScreen.jsx:117`), ohne Angebot. Beim Entfernen bleibt eine Beispielbohne mit echten Bezügen stehen (`src/data/updates.js:37` bis `:41`).
- Warum ein Entscheid: Dass Beispielbohnen mit echten Bezügen bleiben, ist entschieden (`docs/entscheidungen.md:72`). Ob die App nach der ersten eigenen Bohne von sich aus «Beispiele entfernen» anbieten soll oder das bewusst nur unter Mehr bleibt, kann nur Yannic sagen. Das ist Challenge-Frage 5 im Claude-Bericht.
- Nicht selbst nachgemessen: Dass die neue Bohne mit dem Mahlgrad eines Beispiel-Bezugs startet (Messung von Claude, `flows/D-shot-long.png`).

**UM-27Q1-069 · [VERIFIZIERT] · P2 (bleibt)**
- Code: `src/screens/ShotScreen.jsx:352` wählt ohne Bewertung `'toast.shotSavedOpen'`, also `src/i18n/de.js:165` «Bezug gespeichert. Bewerten kannst du ihn nach dem Probieren.» Mit Bewertung nur «Bezug gespeichert» (`:36`).
- Später bewerten ist der gewollte Normalfall (Einstieg, Karte 2 «Bewerten, wenn er abgekühlt ist», `a11y5b4.txt`). Darum kommt der lange Satz fast jedes Mal. Das widerspricht «Wenig Hinweistexte» (`docs/entscheidungen.md:171`).
- Prio P2: jeden Tag, gegen einen klaren Wunsch von Yannic. Die längere Meldung deckt mehr zu (UM-27Q1-002).

**UM-27Q1-070 · [VERIFIZIERT] · P3 (war P2)**
- Code: Chips schreiben einzeilig und kürzen (`src/styles.css:322` bis `:324` `overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`). Die Anzahl steht am Ende (`src/components/NameMerge.jsx:36` `` label: `${v.value} (${v.count})` ``). Vorschläge zusätzlich höchstens 70 % breit (`src/styles.css:873`).
- Messung (`b5.txt`, Bild `shots/b5-um070-namen.png`, 360 px): «Kaffeerösterei Schwarzenbach am …» und «Kaffeeroesterei Schwarzenbach a…», Text 374 und 392 px, Chip 292 px. Ende und Anzahl fehlen. Gleich wie Claude.
- Prio P3: selten (nur unter Mehr → Doppelte Namen), und der Knopf darunter zeigt den gewählten Namen ganz («Alle als «Kaffeerösterei Schwarzenbach am Zürichsee»», im Bild). Das ist ein zweiter Weg.

**UM-27Q1-071 · [VERIFIZIERT] · P2 (bleibt)**
- Code: «Bezug erfassen» und «Übernehmen» geben keinen Rückweg mit (`src/screens/BeanDetailScreen.jsx:82` `goTo('shot', { useBean: bean.id })`, `:153`), ebenso die neue Bohne (`src/screens/BeansScreen.jsx:120`). Ohne `from` leert `goTo` den Rückweg (`src/App.jsx:150`). Auf dem Bezug liefert die Zurücktaste dann `false` (`:186` bis `:189`), und die App schliesst (`src/platform/native.js:17` `if (!onBack()) App.exitApp();`).
- Messung (`b5.txt`): Bohnen-Seite → «Bezug erfassen» → Zurück liefert `false`. Verlauf → Bezug → Bohne → Zurück liefert `true` und führt in den Verlauf.
- Kein Widerspruch zum Entscheid «neu angelegte Bohne lädt ins Formular» (`docs/entscheidungen.md:256`): Der sagt nichts über die Zurücktaste. Ob eine Bohne auf Vorrat überhaupt zum Bezug springen soll, bleibt Challenge-Frage 3. Der Fund gilt auch ohne diese Antwort, für «Bezug erfassen» und «Übernehmen».

**UM-27Q1-072 · [VERIFIZIERT] · P3 (war P2)**
- Code: Der Pfeil steht im selben Text wie der Grund (`src/components/CoachLine.jsx:19` `<span className="coach-label">{label}{detail && <Icon name="down" … />}</span>`, `src/styles.css:1011` `display: inline-block`). Nichts hält ihn am letzten Wort fest.
- Messung (`b5coach.txt`, Hinweis «Temperatur +2 → +3 · Nach deiner Bewertung»): Der Pfeil steht allein in einer neuen Zeile bei **384 und 393 px schon bei 100 %** (Bild `shots/b5-um072-384-100.png`), bei 360 px ab 130 %, bei 320 und 340 px ab 130 %, bei 412 px nur bei 200 %. Gemini hat das richtig gesehen.
- Prio P3: rein optisch. Der ganze Text ist der Knopf, das Aufklappen funktioniert.

**UM-27Q1-073 · [VERIFIZIERT] · P3 (war P2)**
- Code: `src/components/DateField.jsx:93` `<input type="date" className="date-native" … tabIndex={-1}`. Es ist das einzige Element im Kalender-Knopf (`:89` bis `:96`).
- Messung (`b5.txt`, Neue Bohne, Tab ab Röstdatum): «Heute» → «Röstdatum unbekannt» → nächstes Feld, der Kalender wird übersprungen.
- Prio P3: nur mit einer Tastatur spürbar, und das Datum lässt sich ins Feld tippen oder mit «Heute» setzen (zweiter Weg). TalkBack erreicht den Kalender trotzdem: Er steht mit dem Namen «Kalender öffnen» im Accessibility-Baum (`:91`).

**UM-27Q1-074 · [VERIFIZIERT] · P3 (bleibt)**
- Code: `src/styles.css:899` `.bar-year { height: 16px; line-height: 16px; font-size: 11px; … }`, Monat mit fester Höhe (`:897` `height: 24px; line-height: 24px;`). Regel «nichts unter 12 px» (`docs/entscheidungen.md:107`).
- Messung (`b5bars.txt`, Bild `shots/b5-um074-200.png`, Dezember und Januar): Jahr 11 px. Bei 200 % sind die Zeichen 26 px hoch im 16-px-Kasten; Monat und Jahr berühren sich (8 px Überlappung der Zeichenflächen), das Jahr ragt 5 px unter den Balkenbereich. Lesbar bleibt es. Claude hatte das nur vermutet.
- Prio P3: Die 11 px gelten schon bei normaler Schrift; der Rest ist nur bei 200 %.

**UM-27Q1-075 · [VERIFIZIERT] · P3 (bleibt)**
- Code: `src/data/format.js:7` `` export const joinParts = (parts) => parts.filter(Boolean).map(nb).join(' · '); ``: Vor dem «·» steht ein normales Leerzeichen, dort darf die Zeile umbrechen. Benutzt in `src/components/ShotRow.jsx:20`.
- Messung (`b5.txt`, Verlauf, 25 Zeilen): 360 px: bei 130 % beginnt 1 Zeile mit «·» («Stufe 13 · 18 → 42 g · 26 s»), bei 200 % 5. 384 px: bei 130 % keine, bei 200 % 1. Bei 100 % keine.
- Prio P3: schon ab 130 %, nur optisch.

### Block 6 (UM-27Q1-076 bis UM-27Q1-087)

**Zusätzliche Messung für diesen Block** (Projektdateien `audits-ux-2027q1/pass5/`): `b6.cjs` mit `b6.txt` (Kürzel-Kreis mit YZ und PG, Ziffernbreiten im Verlauf, `vh` gegen `dvh`, Tab-Halte in Note und Geschmack, Scrollen nach dem Speichern mit «Bewegungen reduzieren», Bohnenliste mit 14 Bohnen), `b6sheets.cjs` mit `b6sheets.txt` (zwei Fenster übereinander: Zurücktaste, ✕ und Escape), `contrast5b5.txt` (Fokus-Ring auf der Meldung). Bilder: `shots/b6-um076-<Person>-<Breite>-200.png`.

Alle Funde in diesem Block sind schon P3, die tiefste Stufe. Wo die Regel «eine Stufe tiefer» greifen würde, bleibt es darum bei P3.

**UM-27Q1-076 · [VERIFIZIERT] · P3 (bleibt)**
- Code: `src/styles.css:1267` `.who-initials.small { width: 38px; height: 38px; font-size: 14px; }`: Der Kreis ist fest, die Schrift wächst mit (benutzt in `src/screens/MoreScreen.jsx:203`).
- Messung (`b6.txt`): Bei 200 % ist die Schrift 28 px. «YZ» ist 34 px breit und passt noch knapp in den 38-px-Kreis. «PG» ist genau 38 px breit und stösst am Rand an (Bild `shots/b6-um076-p_pg-360-200.png`).
- Korrigiert: Claude schreibt, «YZ» sei breiter als der Kreis. Das stimmt nicht; nur «PG» füllt den Kreis ganz aus. Abgeschnitten wird nichts.
- Prio P3: nur bei 200 %, nur optisch.

**UM-27Q1-077 · [VERIFIZIERT] · P3 (bleibt)**
- Code: `src/styles.css:952` `.line-sub { … font-variant-numeric: tabular-nums; }` steht in DM Sans. Die Datei sagt selbst, dass DM Sans keine gleich breiten Ziffern hat (`:49`). Gleich breite Ziffern gibt es nur mit `.num` oder `.num-line` (`:626`, `:628`, Schrift Bricolage). Die Verlauf-Zeile nutzt beides nicht (`src/components/ShotRow.jsx:20` Werte, `:25` Uhrzeit).
- Messung (`b6.txt`): In der Schrift der Metazeile ist «1111» 19.8 px breit, «0000» 43.9 px. Die Uhrzeiten rechts sind 36.5 bis 39.3 px breit und beginnen an verschiedenen Stellen (289.7 bis 292.5 px).
- Regel: `docs/ui-standards.md` (Upload, Zeile 13) «Zahlen in Tabellen und Listen … tnum».
- Prio P3: nur optisch, man liest alles.

**UM-27Q1-078 · [VERIFIZIERT] · P3 (bleibt)**
- Code (Suche in `src/styles.css`): 70 feste px-Schriftgrössen, 36 mit Token `--fs-*`. 17-mal steht `font-size: 13px` fest statt `--fs-label`, 11-mal `15px`, eine Grösse, die in der Skala fehlt (`:78` bis `:81`: 16, 14, 13, 12 px). Beispiel `:319` in `.chip`. Gleiche Zahlen wie Claude.
- Regel: «Neue Stile verwenden nur noch diese Namen» (`docs/entscheidungen.md:302`).
- Prio P3: Aufräumen, für Yannic und Paloma nicht sichtbar.

**UM-27Q1-079 · [VERIFIZIERT] · P3 (bleibt)**
- Code (eigene Zählung der Regeln ausserhalb von `@media`): `.topbar-inner` steht dreimal (`src/styles.css:207`, `:581`, `:766`), `.shot-form` dreimal (`:301`, `:583`, `:783`), je zweimal `.sheet-head` (`:465`, `:602`), `.roast-pick` (`:734`, `:754`), `.drink-track` (`:922`, `:1246`), `.badge-row` (`:1101`, `:1162`), `.screen` (`:223`, `:582`), `.toast` (`:500`, `:604`), `.chips` (`:311`, `:585`). Die alte `.rate`-Regel (`:334`) wird von `.rating5 .rate` überschrieben (`:906`). Dunkel-Farben stehen zweimal (`:99` Media-Query, `:133` `data-theme`), die Röst-Farben in einem dritten Block (`:748` bis `:750`).
- Prio P3: Aufräumen, Aussehen bleibt gleich.

**UM-27Q1-080 · [VERIFIZIERT] · P3 (bleibt)**
- Code: `src/styles.css:931` `.cup-water { fill: #9cc3cf; }`, `:932` `#e9cfae`, `:933` `.cup-foam { fill: #fff; }`, `:1071` Regler-Knopf `#fffaf5`, `:1082` Schalter-Knopf `#fff`; `src/components/Drawings.jsx:38` `BAG_COLORS`, `:52` und `:55` Etikett `#fffaf5`; `src/platform/theme.js:6` `COLORS` als Kopie von `--bg` (gleiche Werte wie `src/styles.css:20` und `:100`). Gemini und Claude haben dieselben Stellen.
- Regel: `docs/ui-standards.md` (Upload, Zeile 7) «Farbrollen zentral im Theme definieren».
- Dunkel bleiben diese Farben hell. Beim Schalter-Knopf ist das unproblematisch (6.43 : 1 gegen die Schiene, Block 3), bei Milchschaum ist Weiss die Farbe der Sache selbst. Es ist also vor allem Aufräumen.
- Prio P3.

**UM-27Q1-081 · [ENTKRÄFTET] · – (war P3)**
- Behauptung (Claude und Gemini): `vh` rechne mit der Höhe ohne Tastatur, `dvh` mit der sichtbaren Höhe. Darum sollen `.splash`, `textarea` und `.who` auf `dvh` wechseln.
- Gegenbeweis: Die drei Stellen gibt es (`src/styles.css:234` `60vh`, `:383` `max-height: 40vh`, `:642` `min-height: 90vh`). Aber `dvh` unterscheidet sich von `vh` nur durch ein- und ausfahrende Browser-Leisten (Adresszeile). Die Tastatur verändert beide Werte gleich oder keinen, je nach Einstellung des Fensters. Die App läuft nur im WebView ohne Browser-Leiste (`capacitor.config.json`, `"webDir": "dist"`; `firebase.json` hat kein Hosting), und `index.html:5` setzt kein `interactive-widget`. Messung (`b6.txt`): `vh`, `dvh`, `svh` und `lvh` sind alle 800 px. Der Wechsel auf `dvh` ändert in dieser App also nichts.
- Bleibt: Ob das Notizfeld mit offener Tastatur ganz sichtbar bleibt, ist eine Frage der Tastatur-Behandlung. Die prüft schon der Gerätetest zu UM-27Q1-003.

**UM-27Q1-082 · [VERIFIZIERT] · P3 (bleibt)**
- Code: `src/components/Segmented.jsx:6` meldet eine Auswahlgruppe (`role="radiogroup"`), jede Option ist aber ein normaler Knopf ohne Pfeiltasten (`:9`). Gleich in `src/components/RatingPicker.jsx:8` bis `:10` und `src/components/BalanceSlider.jsx:36` bis `:39`; in keiner der vier Dateien gibt es `onKeyDown` oder `tabIndex`.
- Messung (`b6.txt`, Bezug mit offener Bewertung): Note 5 Tab-Halte, Geschmack 5 Tab-Halte, zusammen 10.
- Prio P3: nur mit einer Tastatur spürbar.

**UM-27Q1-083 · [VERIFIZIERT] · P3 (bleibt)**
- Code: Beim Laden und beim Warten auf das Konto steht nur die Bohne da (`src/App.jsx:60` bis `:62` und `:74` bis `:76`), und die ist für Vorlesen ausgeblendet (`src/components/BeanIcon.jsx:4` `aria-hidden="true"`). Kein Text, kein `role="status"`.
- Prio P3: nur mit TalkBack spürbar, und meist nur kurz.

**UM-27Q1-084 · [VERIFIZIERT] · P3 (bleibt)**
- Code: Fokus-Ring überall in `--crema` (`src/styles.css:189`), die Meldung hat die Fläche `--fg` (`:504`).
- Skript (`contrast5b5.txt`): Ring gegen Meldung hell 3.62 : 1, **dunkel 1.81 : 1** (nötig 3 : 1). Vorschlag Ring in `--bg`: 14.32 und 16.06 : 1. Zum Vergleich: Ring gegen Seite und Karte sonst 3.95 bis 8.86 : 1.
- Prio P3: nur mit einer Tastatur und nur dunkel.

**UM-27Q1-085 · [VERIFIZIERT] · P3 (bleibt)**
- Code: `src/screens/ShotScreen.jsx:359` `window.scrollTo({ top: 0, behavior: 'smooth' })`, `:387` und `:391` `scrollIntoView({ behavior: 'smooth', … })`, ohne Prüfung. Die anderen Bewegungen prüfen die Einstellung (`src/components/motion.js:4`, `src/components/Sheet.jsx:12`). Die CSS-Regel (`src/styles.css:530` bis `:532`) stoppt nur Animationen und Übergänge, nicht Scrollen aus dem Code.
- Messung (`b6.txt`, «Bewegungen reduzieren» an): Nach «Bezug speichern» läuft die Seite in 12 Schritten von 142 px auf 0, also weich.
- Prio P3: kurz, und nur für Menschen, die «Bewegungen reduzieren» eingeschaltet haben.

**UM-27Q1-086 · [VERIFIZIERT] · P3 (bleibt)**
- Code: Jedes offene Fenster hört selbst auf Escape (`src/components/Sheet.jsx:78` `const onKey = (e) => e.key === 'Escape' && dismissRef.current();`). Die Zurücktaste schliesst nur das oberste (`src/platform/backStack.js:13` bis `:16` `closeTopLayer`).
- Messung (`b6sheets.txt`, «Flat White» und darüber «Vergleich»): Zurücktaste und ✕ schliessen nur «Vergleich», Escape schliesst beide.
- Prio P3: nur mit einer Tastatur spürbar.

**UM-27Q1-087 · [VERIFIZIERT] · P3 (bleibt)**
- Code: `src/screens/BeansScreen.jsx:268` `onBack={() => { … else { setPageId(null); window.scrollTo(0, 0); } }}`. Beim Öffnen merkt sich die Liste die Stelle nicht (`:140` `onClick={() => setPageId(b.id)}`).
- Messung (`b6.txt`, 14 Bohnen): 700 px gescrollt, «Testbohne 5» geöffnet, zurück: Scroll-Stelle 0.
- Prio P3: Mit zwei bis vier Bohnen fällt es kaum auf. Erst mit vielen Bohnen sucht man die Stelle wieder.

---

## Prüfstand 5B

Blöcke à höchstens 15 Funde, P0 zuerst. Nach jedem Block wird committet.

| Block | Master-IDs | Prio | Stand |
|---|---|---|---|
| 1 | UM-27Q1-001 bis UM-27Q1-015 | P0, P1 | erledigt (2026-12-31) |
| 2 | UM-27Q1-016 bis UM-27Q1-030 | P1, P2 | erledigt (2026-12-31) |
| 3 | UM-27Q1-031 bis UM-27Q1-045 | P2 | erledigt (2026-12-31) |
| 4 | UM-27Q1-046 bis UM-27Q1-060 | P2 | erledigt (2026-12-31) |
| 5 | UM-27Q1-061 bis UM-27Q1-075 | P2, P3 | erledigt (2026-12-31) |
| 6 | UM-27Q1-076 bis UM-27Q1-087 | P3 | erledigt (2026-12-31) |

Pass 5B ist abgeschlossen: alle 87 Funde haben einen Status. Pass 5C hat danach zwei Prio angeglichen (siehe «Angleichung der Prio»); die Zählung nach Status bleibt gleich.

Zählung (Ende 5B): `[VERIFIZIERT]` 78 · `[ENTKRÄFTET]` 2 · `[OFFEN – Gerätetest]` 4 · `[OFFEN – Entscheid]` 3 · zu prüfen 0 (zusammen 87).

---

## Explizit entkräftet

Block 1: kein Fund entkräftet. Korrigierte Teilaussagen (der Fund bleibt): UM-27Q1-001 (bei 150 % nur angeschnitten), UM-27Q1-004 (bei 130 % noch nichts abgeschnitten), UM-27Q1-006 (schon bei 100 % auf 384 und 393 px, nicht erst ab 130 %), UM-27Q1-012 (beim Bearbeiten schon ab 130 %).

Block 2: kein Fund entkräftet. Korrigierte Teilaussagen: keine. UM-27Q1-025 und UM-27Q1-027 tun, was entschieden ist (`docs/entscheidungen.md:289` und `:43`); sie sind darum nicht entkräftet, sondern offene Entscheide.

Block 3: kein ganzer Fund entkräftet. Entkräftete Teilaussage (der Fund bleibt): **UM-27Q1-036, Teil von Gemini (UG-010): Trennlinien zwischen den Plus/Minus-Feldern brauchen 3 : 1.** Gegenbeweis: Die Linien (`src/styles.css:978`, `:980`) braucht man nicht, um ein Bedienelement zu erkennen; Plus und Minus erkennt man am Zeichen (12.76 : 1, `src/styles.css:963` bis `:964`), das Zahlenfeld an Name und Zahl (`:970`, `:971`). WCAG 1.4.11 verlangt hier keinen Kontrast. Korrigierte Teilaussagen: UM-27Q1-032 (bei 360/130 % ragt «Cappuccino» schon hinaus), UM-27Q1-033 (Datum passt schon ab 130 % bei 360 px nicht mehr, nicht erst bei 200 %), UM-27Q1-035 (nur hell und nur in Formular-Karten, 4.25 statt 4.27 : 1).

Block 4: **UM-27Q1-053 entkräftet** (Quelle UC-057). Behauptung: vorgelesen werde «Flat WhitePG». Gegenbeweis: Das Kürzel ist ein eigener Block (`src/styles.css:1113` `display: inline-block`); der Accessibility-Baum von Chromium liefert «Flat White PG Haus-Blend (Beispiel) …» mit Leerschlag (`axname5b.txt`). Dass «PG» statt «Paloma» kommt, ist entschieden (`docs/entscheidungen.md:320`). Korrigierte Teilaussagen: keine; UM-27Q1-060 hatte Claude nur vermutet, die Messung bestätigt es.

Block 5: kein Fund entkräftet. Korrigierte Teilaussagen (der Fund bleibt): UM-27Q1-061 («Notiz» lag in der eigenen Messung ganz unter den Leisten, nicht nur bis auf 6 px; WCAG 2.4.11 ist damit nicht erfüllt), UM-27Q1-065 (auch die Leerseite «Geschmack» hat keinen Knopf, nicht nur «Einstellen»), UM-27Q1-072 (bei 384 und 393 px schon bei normaler Schrift). UM-27Q1-068 ist nicht entkräftet, sondern ein offener Entscheid (Challenge-Frage 5).

Block 6: **UM-27Q1-081 entkräftet** (Quellen UC-046 / UG-014, bekannt: P1-16). Behauptung: `vh` rechne ohne Tastatur, `dvh` mit der sichtbaren Höhe. Gegenbeweis: `dvh` unterscheidet sich von `vh` nur durch Browser-Leisten; die App läuft im WebView ohne solche Leiste (`capacitor.config.json`), `index.html:5` setzt kein `interactive-widget`, gemessen sind `vh` und `dvh` gleich (800 px, `b6.txt`). Der Wechsel auf `dvh` ändert nichts; die Tastatur prüft der Gerätetest zu UM-27Q1-003. Korrigierte Teilaussage: UM-27Q1-076 («YZ» passt bei 200 % noch in den Kreis, nur «PG» stösst an).

## Angleichung der Prio (Pass 5C)

**Auftrag:** In Block 1, 2, 5 und 6 ging ein Fund bei Abschwächung **genau eine Stufe** unter seine Stufe aus 5A. Block 3 und 4 sollten darauf geprüft werden, ob dort Funde pauschal auf P3 gesetzt wurden.

**Ergebnis der Prüfung:** Alle 30 Funde in Block 3 und 4 (UM-27Q1-031 bis UM-27Q1-060) hatten in 5A die Stufe P2 (nachgeprüft im Stand `38f57bb`). Jeder Fund, der dort auf P3 steht, ist also genau eine Stufe tiefer gegangen. Ein pauschales P3 über zwei Stufen gibt es nicht. Uneinheitlich waren zwei Funde in die andere Richtung: Sie erfüllen die Regel für «eine Stufe tiefer», sind aber auf P2 geblieben.

| ID | vorher | jetzt | Begründung |
|---|---|---|---|
| UM-27Q1-031 | P2 (bleibt) | P3 (war P2) | Tritt nur bei 200 % auf, Rang und Name bleiben lesbar. «Nur bei 200 %» heisst sonst überall eine Stufe tiefer (zum Beispiel UM-27Q1-029). |
| UM-27Q1-040 | P2 (bleibt) | P3 (war P2) | Gleiche Begründung wie UM-27Q1-017 (Legende vorhanden, Farben für Farbsehschwäche ausgesucht). UM-27Q1-017 ging damit eine Stufe tiefer, UM-27Q1-040 hatte nur dieselbe Stufe übernommen. |

Geprüft und **so gelassen:** UM-27Q1-032 (ragt schon bei 130 % hinaus, nicht nur bei 200 %), UM-27Q1-033 (ab 130 %), UM-27Q1-034 (bei normaler Schrift; der Vorlesetext hilft nur mit TalkBack), UM-27Q1-037, UM-27Q1-038, UM-27Q1-042, UM-27Q1-043 (gelten bei normaler Bedienung, kein zweiter Weg).

Hinweis ausserhalb von Block 3 und 4 (nicht geändert): UM-27Q1-028 in Block 2 tritt auch nur bei 200 % auf und ist auf P2 geblieben. Nach derselben Regel wäre es P3. Es bleibt vorerst P2, weil dort Werte abgeschnitten werden (nicht nur eine Nebeninfo wie bei UM-27Q1-029).

## Offene Gerätetests

Für das 15-Minuten-Geräte-Gate (Guide 3). Gut zusammen mit T8 bei Paloma (Samsung) machbar, siehe `docs/backlog.md` Abschnitt C. Gilt ein Test als «Fund bestätigt», bleibt die Prio wie angegeben.

1. **Tastatur verdeckt Felder (UM-27Q1-003, P1)**
   - Schritt: Tab «Bezug» öffnen. Notiz aufklappen und ins Notizfeld tippen. Danach in «Ertrag» tippen. Danach «Bezug speichern» ohne Ertrag, dann «Korrigieren».
   - Erwartet: Das Feld und die Schreibmarke sind jedes Mal ganz über der Speichern-Leiste zu sehen.
   - Liegt etwas darunter: Fund bestätigt. Dann kommt der Vorschlag von Claude und Gemini zum Zug: Tab-Leiste ausblenden, solange die Tastatur offen ist.
2. **TalkBack: Plus und Minus (UM-27Q1-022, P2)**
   - Schritt: TalkBack einschalten. Auf dem Bezug «Mahlgrad erhöhen» antippen, dann doppeltippen.
   - Erwartet: Der Mahlgrad steigt um 1.
   - Bleibt er stehen: Fund bestätigt.
3. **TalkBack: Pfeil im Verlauf (UM-27Q1-054, P3)**
   - Schritt: TalkBack an. Im Verlauf eine Zeile einmal antippen und zuhören.
   - Erwartet: Man hört, welche Zahl die Dosis und welche der Ertrag ist (zum Beispiel «18 Pfeil nach rechts 42 Gramm»).
   - Hört man nur «18 42 Gramm»: Fund bestätigt.
4. **TalkBack: Hinweis für den nächsten Bezug (UM-27Q1-058, P3)**
   - Schritt: TalkBack an. Auf dem Bezug «Bewertung» öffnen und den Regler auf «Sauer» stellen.
   - Erwartet: TalkBack sagt den Hinweis («Feiner mahlen» oder ähnlich) von sich aus an.
   - Bleibt es still: Fund bestätigt.
5. **Grosse Schrift am Handy (T8, übergreifend)**
   - Warum: Alle Funde zur Schrift bei 130, 150 und 200 % beruhen auf einer Nachbildung im Browser (alle px-Schriftgrössen mal Faktor). Das betrifft UM-27Q1-001, 002, 004 bis 016, 028 bis 033, 047, 072 und 074 bis 076, darunter den einzigen P0.
   - Schritt: Am Handy Einstellungen → Anzeige → Schriftgrösse ganz nach rechts (grösste Stufe). App neu öffnen und anschauen:
     - Tab-Leiste: Sind alle fünf Tabs da, auch «Mehr»?
     - Bezug: Steht «Temperatur» ganz da? Sind Zahlen wie «18.0» ganz zu sehen? Ist «Top» in der Bewertung innerhalb der Karte? Passt der Text in die Knöpfe der Speichern-Leiste?
     - Nach dem Speichern: Läuft die Meldung in «Rückgängig» hinein?
     - Verlauf: Ist der Bohnenfilter ganz lesbar? Brechen Wörter mitten im Wort um (zum Beispiel «Espress» und «o»)?
     - Mehr → Sicherung und Export: Ist der Titel ganz lesbar?
   - Danach dasselbe einmal mit einer mittleren Stufe (etwa 130 %).
   - Erwartet laut Nachbildung: Bei der grössten Stufe ist «Mehr» weg, und mehrere Wörter sind gekürzt oder getrennt. Sieht es am Handy besser aus, werden die betroffenen Funde tiefer gestuft oder gestrichen.

## Challenge-Fragen und offene Entscheide

Zusammengefasst aus den Challenge-Punkten von Claude (`docs/audit-claude.md`, Pflicht-Output 2) und Gemini (`docs/audit-gemini.md`, Pflicht-Output 2), ohne Dopplung. Woher jede Frage kommt, steht in Klammern.

### Vorab eine Frage an Yannic

**F0 · Nutzt jemand von euch TalkBack oder eine Tastatur am Handy?** Viele Funde sind eine Stufe tiefer, weil sie nur mit TalkBack, Tastatur oder Sprachsteuerung spürbar sind (zum Beispiel UM-27Q1-020, 021, 023, 048, 050 bis 052, 055 bis 062 und 073). Nutzt jemand eine dieser Hilfen, gehen diese Punkte wieder eine Stufe hoch.

### Offene Entscheide (Status `[OFFEN – Entscheid]`)

**E1 · Bewerten vor Frische? (UM-27Q1-025; Claude Frage 1)** Auf dem Bezug steht höchstens ein Hinweis. Heute kommt «Sehr frisch» oder «Alte Röstung» vor «Bewertung offen». Bei einer sehr frischen oder alten Packung sieht man darum tagelang kein «Bewerten». Soll «Bewertung offen» vor die Frische rücken? Die Frische bleibt in der Bohnenzeile sichtbar.
- Dazu ein Widerspruch: Laut Entscheid vom 2026-12-16 blendet ✕ einen Hinweis «bis zum nächsten Bezug oder zur nächsten Bohne» aus (`docs/entscheidungen.md:289`). Seit O3 (2026-12-25, `docs/backlog.md:14`) blendet ✕ die Frische aber **für die ganze Packung** aus (`src/screens/ShotScreen.jsx:325`). Das mildert E1: Wer die Frische einmal wegtippt, sieht danach «Bewerten». In `docs/entscheidungen.md` fehlt diese Änderung. Soll sie dort nachgetragen werden?

**E2 · «Verworfen» auch beim Bearbeiten? (UM-27Q1-027; Claude Frage 2, Gemini UG-026)** Wer «Bezug bearbeiten» mit «Abbrechen» oder der Zurücktaste verlässt, verliert seine Änderungen heute ohne Meldung (so entschieden, `docs/entscheidungen.md:43`). Bei Fenstern kommt 5 Sekunden «Verworfen» mit «Rückgängig». Soll das auch hier kommen, wenn etwas geändert wurde?

**E3 · Beispieldaten nach dem echten Start (UM-27Q1-068; Claude Frage 5)** Nach der ersten eigenen Bohne bleiben die Beispiele in Verlauf, Rangliste und Kosten. Soll die Meldung «Bohne angelegt» einmal «Beispiele entfernen» anbieten, oder bleibt das bewusst nur unter Mehr?

### Challenge-Fragen (höchstens 5)

**C1 · Grosse Schrift: vor oder nach T8 bauen? (UM-27Q1-001 und alle Schrift-Funde; Claude Frage 4)** Alle Schrift-Funde beruhen auf der Nachbildung, auch der einzige P0 («Mehr» ab 150 % weg). Sollen sie vor dem Gerätetest 5 gebaut werden oder erst danach? Und ist eine Tab-Leiste, die bei Platzmangel nur noch Symbole zeigt, für dich in Ordnung?

**C2 · Wo sollen Meldungen stehen? (UM-27Q1-002; Gemini Frage 2)** Oben decken sie 5 Sekunden lang Bohne und Filter zu. Entschieden ist «oben» (`docs/entscheidungen.md:144`). Bleibt es oben, nur kürzer und mit «Rückgängig» unter dem Text? Oder soll die Meldung als schmales Band direkt über der Speichern-Leiste erscheinen?

**C3 · Plus/Minus-Felder und Bewertung bei grosser Schrift (UM-27Q1-004, 005, 006; Gemini Fragen 1 und 3)** «Temperatur» passt nicht zwischen Plus und Minus, und die fünf Noten werden eng. Was ist dir lieber: Name über der Zahl (darf zweizeilig sein) und Noten in zwei Reihen (3 und 2)? Oder bei grosser Schrift alles untereinander, also längere Seite?

**C4 · Neue Bohne und die Zurücktaste (UM-27Q1-071; Claude Frage 3)** Eine Bohne, die man im Tab Bohnen anlegt, springt sofort ins Bezug-Formular. Danach schliesst die Zurücktaste die App. Der Rückweg wird ohnehin gebaut (Paket 1). Offen ist nur: Soll eine Bohne, die man auf Vorrat anlegt, überhaupt zum Bezug springen?

**C5 · «Farbe nie allein» in den Diagrammen (UM-27Q1-017, 018, 040; Gemini Frage 4)** Personen und sauer, ausgewogen, bitter unterscheiden sich heute nur über die Farbe. Reichen Formen (Dreieck, Kreis, Quadrat) und Kürzel (YZ, PG) an den Punkten, oder wirkt dir das zu unruhig?

Nicht als eigene Frage übernommen: Gemini Frage 5 (Tab-Leiste bei offener Tastatur ausblenden). Sie hängt am Gerätetest 1 und ist dort als Folge eingetragen.

## PR-Pakete

Alle verifizierten Funde mit P0 bis P2 (36), in vier kleine Pakete aufgeteilt. Funde mit `[OFFEN]` gehören in kein Paket, bis der Test oder der Entscheid da ist. Kommt ein Gerätetest positiv zurück, wandert der Fund ins passende Paket (UM-27Q1-003 ins Paket 1, UM-27Q1-022 ins Paket 4).

| Paket | Master-IDs | Worum es geht | Aufwand |
|---|---|---|---|
| **1 · Alltag: Zurücktaste, Meldungen, Stand merken** | UM-27Q1-002, 019, 024, 063, 066, 069, 071 (7) | Zurück führt nie mehr aus der App, Meldungen sind kurz und decken weniger zu, und Verlauf, Auswertung und Bohnen merken sich ihren Stand beim Tab-Wechsel. | Mittel |
| **2 · Grosse Schrift: Leisten, Felder, Knöpfe** | UM-27Q1-001, 004, 005, 006, 011, 012, 013, 033 (8) | Tab-Leiste, Bewertung, Plus/Minus-Felder, Umschalter, Speichern-Leiste, Knöpfe im Bezug-Fenster und Datumsfeld bleiben bei grosser Schrift ganz bedienbar. | Gross |
| **3 · Grosse Schrift: Texte nie kürzen oder im Wort trennen** | UM-27Q1-007, 008, 009, 010, 014, 015, 016, 028, 030, 032 (10) | Titel, Werte, Filter und Seitentitel umbrechen nur zwischen Wörtern und werden nie mit «…» gekürzt. | Mittel |
| **4 · Gut sehen, gut tippen, gut vorlesen** | UM-27Q1-017, 018, 020, 021, 023, 026, 034, 037, 038, 042, 043 (11) | Diagramme mit Zweitsignal und lesbarer Schrift, klarere Schalter und Umschalter, 48 px Tippflächen und Fenster, die den Fokus richtig führen. | Mittel |

**Empfehlung:** Zuerst **Paket 1**. Es wirkt jeden Tag bei normaler Schrift, braucht keinen Gerätetest und enthält zwei P1 (UM-27Q1-002 und 024: Zurück in der Prüffrage löscht den Bezug). Bei UM-27Q1-002 vorher C2 klären oder nur «kürzer und Rückgängig unter den Text» bauen. Danach Gerätetest 5 (grosse Schrift) machen und dann **Paket 2** mit dem einzigen P0 (UM-27Q1-001), ausser du entscheidest bei C1, es schon vorher zu bauen. **Paket 3** passt direkt hinter Paket 2. **Paket 4** zuletzt; F0 entscheidet, wie dringend die Fokus-Punkte darin sind.

### Feinschliff später (verifiziert, P3)

UM-27Q1-029, 031, 035, 036, 039, 040, 041, 044, 045, 046, 047, 048, 049, 050, 051, 052, 055, 056, 057, 059, 060, 061, 062, 064, 065, 067, 070, 072, 073, 074, 075, 076, 077, 078, 079, 080, 082, 083, 084, 085, 086, 087.

Grob sortiert: Grosse Schrift (029, 031, 047, 072, 074, 075, 076), Kontrast und Farbe (035, 036, 039, 040, 041, 062, 084), Tippflächen (044, 045, 046), Vorlesen, Tastatur und Bewegung (048 bis 052, 055 bis 057, 059 bis 061, 073, 082, 083, 085, 086), Alltag (064, 065, 067, 070, 087), Aufräumen im Code (077 bis 080).

---

## Nach dem Entscheid vom 2026-12-31

Yannic: kein TalkBack, keine externe Tastatur, keine Sprachsteuerung, kein Vorlesen, Schriftgrösse bleibt normal; alles andere nach Empfehlung (`docs/entscheidungen.md`, 2026-12-31).

- **Gebaut (25):** UM-27Q1-002, 003, 006, 016, 017, 018, 019, 024, 025, 026, 027, 034, 037, 038, 042, 043, 063, 064, 065, 066, 067, 068, 069, 071, 087. Dazu die offenen Entscheide nach Empfehlung (025, 027, 068 ja) und der Vorschlag zur Bildschirmtastatur (003; Test am Handy steht in `docs/backlog.md`, Abschnitt H).
- **Später, P3 (17):** UM-27Q1-035, 036, 039, 040, 041, 044, 045, 046, 047, 049, 070, 072, 077, 078, 079, 080, 085. Liste in `docs/backlog.md`, Abschnitt H.
- **[ENTKRÄFTET] durch Entscheid (43):** UM-27Q1-001, 004, 005, 007, 008, 009, 010, 011, 012, 013, 014, 015, 020, 021, 022, 023, 028, 029, 030, 031, 032, 033, 048, 050, 051, 052, 054, 055, 056, 057, 058, 059, 060, 061, 062, 073, 074, 075, 076, 082, 083, 084, 086. Sie treten nur bei grosser Schrift, mit TalkBack, externer Tastatur oder Vorlesen auf. Die Gerätetests 2 bis 5 entfallen damit.
- **Schon vorher entkräftet (2):** UM-27Q1-053, 081.

## Zuordnungs-Prüfung (Skript-Ausgabe)

Stand Pass 5C. Skript `idcheck5c.py` (Projektdateien `audits-ux-2027q1/pass5/`, Vorlage `idcheck5b.py`), Aufruf `python3 -I idcheck5c.py <Repo>`, Ausgabe auch in `idcheck5c.txt`. Es liest Prio-Angaben wie «P3 (war P2)» oder «– (war P2)» und Zellen mit «\|». Es prüft: Jede UC- und UG-ID aus beiden Rohfund-Anhängen ist genau einer Master-ID zugeordnet. Jeder offene Gerätetest steht unter «Offene Gerätetests», jeder offene Entscheid unter «Challenge-Fragen». Jeder verifizierte Fund mit P0 bis P2 steht in genau einem PR-Paket, jeder verifizierte P3 unter «Feinschliff später». Die Ausgabe von `mapcheck5a.py` aus Pass 5A ist damit ersetzt (sie las nur Prio ohne «(war …)»).

```
Master-Zeilen: 87 (eindeutig 87), lückenlos 001 bis 087: True
Quell-IDs aus den Anhängen: 109 (UC 83, UG 26)
Nicht zugeordnet: keine · mehrfach: keine · unbekannt: keine
Status: [VERIFIZIERT] 78 · [ENTKRÄFTET] 2 · [OFFEN – Gerätetest] 4 · [OFFEN – Entscheid] 3 · andere 0
Prio (aktuell): P0 1 · P1 13 · P2 27 · P3 44 · – 2
Prio × Status:
  P0: [VERIFIZIERT] 1 · [ENTKRÄFTET] 0 · [OFFEN – Gerätetest] 0 · [OFFEN – Entscheid] 0
  P1: [VERIFIZIERT] 11 · [ENTKRÄFTET] 0 · [OFFEN – Gerätetest] 1 · [OFFEN – Entscheid] 1
  P2: [VERIFIZIERT] 24 · [ENTKRÄFTET] 0 · [OFFEN – Gerätetest] 1 · [OFFEN – Entscheid] 2
  P3: [VERIFIZIERT] 42 · [ENTKRÄFTET] 0 · [OFFEN – Gerätetest] 2 · [OFFEN – Entscheid] 0
  –: [VERIFIZIERT] 0 · [ENTKRÄFTET] 2 · [OFFEN – Gerätetest] 0 · [OFFEN – Entscheid] 0
Zeilen mit «(war …)»: 48 (tiefer 48, höher 0)
Gerätetests im Abschnitt: fehlen keine
Offene Entscheide unter Challenge-Fragen: fehlen keine
  Paket «1 · Alltag: Zurücktaste, Meldungen, Stand merken»: 7 IDs
  Paket «2 · Grosse Schrift: Leisten, Felder, Knöpfe»: 8 IDs
  Paket «3 · Grosse Schrift: Texte nie kürzen oder im Wort trennen»: 10 IDs
  Paket «4 · Gut sehen, gut tippen, gut vorlesen»: 11 IDs
Verifiziert P0–P2: 36 · in Paketen 36 · fehlen keine · doppelt keine · gehören nicht hinein keine
Verifiziert P3: 42 · unter «Feinschliff später» 42 · fehlen keine · gehören nicht hinein keine
Ergebnis: alles stimmt
```
