# Funktions-Audit 2027-q1 · Master-Bericht (Claude + Gemini)

Playbook: `docs/vorlagen/functional-audit-playbook.md` (v4.1), Pass 5. Branch `audit/func-2027-q1`. Quellen: `docs/func-audit-claude.md` (FC-001 bis FC-079) und `docs/func-audit-gemini.md` (FG-001 bis FG-030, unverändert übernommen). Frische Claude-Session ohne Verlauf aus Pass 0 bis 4. Kein App-Code verändert.

Stand: **Pass 5 erledigt** (5A, 5B, 5C), 2026-12-30. Ergebnis: 77 [VERIFIZIERT], 2 [ENTKRÄFTET], 5 [OFFEN] (3 Entscheid, 2 Gerätetest). Nächster Schritt: Yannic beantwortet die Challenge-Fragen und wählt ein PR-Paket.

## Pass 5A: Zusammenführen

### ID-Vollständigkeit (Skript)

- Claude: 79 IDs im Anhang «Rohfunde», 79 im Backlog, keine Lücke von FC-001 bis FC-079, keine ID nur an einer Stelle. Kein «FORTSETZUNG AB».
- Gemini: 30 IDs im Anhang «Rohfunde», 30 im Backlog, keine Lücke von FG-001 bis FG-030. Kein «FORTSETZUNG AB»; der Bericht endet mit dem vollständigen Rohfund FG-030. Rohfunde-Anhang vorhanden, die Vollständigkeit ist damit beweisbar.
- Fehlende IDs, die als offene Einzeltreffer zu übernehmen wären: keine.

### Zusammengeführt (gleiche Datei und gleiche Ursache)

25 Gemini-Funde decken sich mit Claude-Funden, daraus werden 24 Master-Funde (FG-023 und FG-024 stecken beide in FC-054). 5 Gemini-Funde sind neu (FG-015, FG-017, FG-018, FG-027, FG-029). Total: 79 + 5 = **84 Master-Funde**. Bei unterschiedlicher Priorität gilt vorläufig die höhere (in der Spalte «Prio» steht dann, woher sie kommt).

Nicht zusammengeführt, obwohl gleiches Thema: FG-015 (CSV ohne «Sauer und bitter zugleich», Note ohne Skala) und FC-031/FG-012 (CSV-Verhältnis mit Punkt): gleiche Datei, andere Ursache. FG-017 (JSON-Sicherung ohne Handy-Einstellungen) und FC-040 (Sicherung im Handy ohne Rezept und Geräte): andere Funktion (`toBackupJson` gegen `makeSnapshot`). FG-027 (Geldformat in der Auswertung) und FC-023 (Kosten pro Tasse dreifach gerechnet): Anzeige gegen Rechnung.

### Master-Backlog

Sortiert nach vorläufiger Prio, dann nach Quelle. Status wird in Pass 5B gesetzt.

| Master-ID | Quellen | Prio | Status | Kategorie | Wo | Heute | Soll | Aufwand |
|---|---|---|---|---|---|---|---|---|
| FM-27Q1-001 | FC-001 / FG-002 | P1 (vorher P0; FC P1, FG P0) | [VERIFIZIERT] | Verdrahtung | Bezug · `ShotScreen.jsx` `save`, `CheckPanel.jsx` | Zweiter schneller Tipp trifft «Stimmt so» und speichert den ungewogenen Ertrag | Prüffrage muss gelesen werden: Knöpfe erst nach etwa 0,5 s aktiv, oder «Stimmt so» nicht unter dem Finger | Klein |
| FM-27Q1-002 | FC-002 / FG-001 | P1 (vorher P0; FC P1, FG P0) | [VERIFIZIERT] | Daten | Bezug, Bohnen-Seite · `useQuickEntry.js` | Doppeltipp auf «Nur 18 g» speichert zwei Einträge. Vorrat und Kosten zählen 36 g | Zweiter Tipp innert 1 s zählt nicht | Klein |
| FM-27Q1-003 | FC-004 | P1 (vorher P0) | [VERIFIZIERT] | Sync | Mehr → Sicherung einlesen · `useBarista.js` `replaceAll`, `merge.js` `mergeRemote`, `more.importSyncHint` | Mit Abgleich verschwinden seither gelöschte Einträge nach dem Einlesen still wieder. Der Text verspricht, dass sie dazukommen | Je nach Frage 1: Fehlendes mit neuem Zeitstempel zurückholen wie «Frühere Stände», oder der Text sagt, dass Gelöschtes gelöscht bleibt | Mittel |
| FM-27Q1-004 | FC-005 / FG-007 | P1 (vorher P0; FC P1, FG P0) | [VERIFIZIERT] | Sync | Bohne bearbeiten · `useBarista.js` `saveBean` | Neu gerechnete Tage seit Röstung bekommen keinen neuen Zeitstempel und erreichen das andere Handy nicht | Geänderte Bezüge mit neuem `updatedAt`, dazu ein Test | Klein |
| FM-27Q1-005 | FC-003 | P2 (vorher P1) | [VERIFIZIERT] | Verdrahtung | Verlauf, Bohnen-Seite · `App.jsx` `onHidden`, `Toast.jsx` | «Rückgängig» bleibt nach vorzeitigem Löschen (Hintergrund) stehen und tut nichts. Eine neue Meldung verdrängt es still | Meldung geht mit dem Löschen weg oder wird «Gelöscht». Ein offenes «Rückgängig» wird nicht verdrängt | Mittel |
| FM-27Q1-006 | FC-006 / FG-003 | P3 (vorher P1; FC P3, FG P1) | [VERIFIZIERT] | Sync | Bezug, Bohnen-Seite · `useBarista.js` `removeQuick` | «Rückgängig» nach 1,2 s setzt einen Löschmarker. Beim anderen Handy blitzt der Eintrag kurz auf | 5 s vormerken wie beim Löschen, oder die Regel festhalten | Klein |
| FM-27Q1-007 | FC-011 / FG-004 | P2 (vorher P1; FC P2, FG P1) | [VERIFIZIERT] | Verdrahtung | Bezug bearbeiten · `App.jsx` `backRef` | Die Zurücktaste verwirft Änderungen still und landet in «Bezug erfassen» | Wie «Abbrechen» zurück an den Ausgangsort. Bei Änderungen kommt «Änderungen verworfen» mit «Rückgängig» | Klein |
| FM-27Q1-008 | FC-012 / FG-008 | P2 (vorher P1; FC P1, FG P2) | [VERIFIZIERT] | Listen | Verlauf · `HistoryScreen.jsx` `groups`, `ShotScreen.jsx` `unratedRecent` | Über Mitternacht oder morgens aus dem Hintergrund steht «Heute» über den Bezügen von gestern, bis zum Tab-Wechsel | Beim Zurückkommen in die App und um Mitternacht neu rechnen | Klein |
| FM-27Q1-009 | FC-015 / FG-009 | P1 | [VERIFIZIERT] | Daten | Neue Bohne, Bohne bearbeiten, Neue Röstung · `DateField.jsx`, `BeansScreen.jsx` `batchesValid` | Ein getipptes Röstdatum in der Zukunft wird angenommen. Die Tage seit Röstung werden negativ | Gleiche Grenze wie im Kalender, Speichern gesperrt, Hinweis unter dem Feld | Klein |
| FM-27Q1-010 | FC-020 | P1 | [VERIFIZIERT] | Semantik | Bezug, Startvorschlag · `profile.js` `ageShift`, `startText.js` | Mit eigener Kurve stellt der Vorschlag gröber ein, die Kurzzeile sagt «3 feiner» | Richtung aus dem Vorzeichen der Stufen, Test mit steigender Kurve | Klein |
| FM-27Q1-011 | FC-021 | P2 (vorher P1) | [VERIFIZIERT] | Zahlen | Bohnenliste, Bohnen-Seite · `BeansScreen.jsx` `card`, `BeanDetailScreen.jsx`, `extras.js` `stockLow` | Bei 0 g sagt die Liste «bald leer». Bei 10 g Rest sagt die Bohnen-Seite «leer» | 0 g = «leer», unter einer Dosis = «bald leer». Eine Regel in `stockLow` | Klein |
| FM-27Q1-012 | FC-022 | P2 (vorher P1) | [VERIFIZIERT] | Zahlen | Bohnenliste, Bohnen-Seite · `BeansScreen.jsx` `card`, `BeanDetailScreen.jsx` `avg` | Gleiche Noten, anders gerundet: Liste «Geht so», Bohnen-Seite «Gut». Mittelwert fünfmal kopiert | Eine Funktion «Note einer Bohne» in `src/data/`, nur einmal gerundet | Klein |
| FM-27Q1-013 | FC-023 | P2 (vorher P1) | [VERIFIZIERT] | Zahlen | Bohnenliste, Bezug-Fenster, Auswertung · 6 Stellen um `costPerShot` | Bei 20 g Dosis zeigt die Liste «CHF 1.04 pro Tasse», das Bezug-Fenster «CHF 1.16». Drei Rechenwege | Eine Funktion `shotCost`. Die Liste rechnet gleich oder sagt, dass sie mit der Standarddosis rechnet | Mittel |
| FM-27Q1-014 | FC-027 | P2 (vorher P1) | [VERIFIZIERT] | Zahlen | Auswertung «Wie konstant bist du?» · `AnalysisCharts.jsx` `Steady` | Das grüne Band ist immer 36–45 g. Bei 20 g Dosis ist 48 g auf dem Bezug «ok», im Diagramm ausserhalb | Band mit `yieldWindow` für Getränk und Dosis | Mittel |
| FM-27Q1-015 | FC-038 | P1 | [VERIFIZIERT] | Daten | Neue Bohne, Bohne bearbeiten, Neue Röstung · `BatchExtras.jsx` `NumField` | «1'000» wird zu 1 g, die Packung ist sofort leer, Kosten 18-mal zu hoch. «CHF 24.50» wird zu 0 | Tausendertrennzeichen entfernen. Text, der keine Zahl ist, ablehnen statt still kürzen | Klein |
| FM-27Q1-016 | FC-049 / FG-019 | P1 | [VERIFIZIERT] | Wording | «Wer bist du?», Mehr → Konto · `de.js`/`en.js` `who.title` doppelt | Die Überschrift heisst «Für wen?» | Eigener Schlüssel `whoami.title`. Der Sprachtest findet doppelte Schlüssel | Klein |
| FM-27Q1-017 | FC-053 / FG-020 | P2 (vorher P1; FC P2, FG P1) | [VERIFIZIERT] | Wording | Konto, Sicherung · `sync.unavailable`, `more.importSummary` | «Der Sync gibt es», «Es ersetzt» | «Den Abgleich gibt es», «Sie ersetzt» | Klein |
| FM-27Q1-018 | FC-007 | P2 | [VERIFIZIERT] | Verdrahtung | Bezug, Hinweis Sicherung · `ShotScreen.jsx` `coachItem` | «Jetzt sichern» öffnet nur die Liste «Mehr» | Öffnet das Teilen-Menü wie «Sicherung speichern», mindestens die Unterseite «Sicherung» | Klein |
| FM-27Q1-019 | FC-008 | P3 (vorher P2) | [VERIFIZIERT] | Verdrahtung | Bohnen-Seite · `BeanDetailScreen.jsx` | «Packung leer» steht immer da, auch bei 874 g Vorrat | Nur bei knappem oder unbekanntem Vorrat (Entscheid 2026-12-23), oder die Änderung festhalten (Frage 3) | Klein |
| FM-27Q1-020 | FC-009 | P2 | [VERIFIZIERT] | Verdrahtung | Bezug bearbeiten → Neue Bohne · `ShotScreen.jsx`, `BeansScreen.jsx` `save`, `App.jsx` `goTo` | Nach dem Anlegen der Bohne ist das Bearbeiten still beendet, die Änderungen sind weg | Zurück ins Bearbeiten mit der neuen Bohne, oder «Neue Bohne» dort weglassen | Mittel |
| FM-27Q1-021 | FC-010 | P2 | [VERIFIZIERT] | Verdrahtung | Neue Bohne / Bohne bearbeiten → «Warum?», Buch oben · `BeansScreen.jsx`, `InfoLink.jsx` | Wissen öffnen verwirft das Formular und die offene Bohnen-Seite | Zurück aus Wissen an dieselbe Stelle, mit dem Formular | Mittel |
| FM-27Q1-022 | FC-017 / FG-006 | P3 (vorher P2; FC P3, FG P2) | [VERIFIZIERT] | Verdrahtung | Verlauf, Auswertung nach Sprung · `App.jsx` `backRef` | Kein Zurück-Knopf. Ein Tipp auf einen Tab löscht den Rückweg | «Zurück» oben wie auf der Bohnen-Seite | Klein |
| FM-27Q1-023 | FC-018 / FG-005 | P3 (vorher P2; FC P3, FG P2) | [VERIFIZIERT] | Verdrahtung | Alle Fenster · `Sheet.jsx` `dismiss` | Wischen, ✕ oder Zurück verwirft Getipptes ohne Rückgängig | Meldung «Verworfen» mit «Rückgängig» | Mittel |
| FM-27Q1-024 | FC-024 / FG-011 | P3 (vorher P2; FC P3, FG P2) | [VERIFIZIERT] | Zahlen | Auswertung · `extras.js` `monthlySummary`, `trends.js` `monthlySeries` | Monate werden zweimal gezählt, die Zahlen sind heute gleich | In `monthlySeries` zusammenführen, `monthlySummary` und `daysAgo` entfernen | Klein |
| FM-27Q1-025 | FC-025 / FG-013 | P2 | [VERIFIZIERT] | Zahlen | Auswertung «Wann nachbestellen?» · `analysis.js` `reorder` | Zählt 24-Stunden-Blöcke statt Kalendertage. Die Karte erscheint bis zu einen Tag später | Eine gemeinsame Tages-Hilfe (Mitternacht nach Handy-Uhr) für alle fünf Stellen | Mittel |
| FM-27Q1-026 | FC-026 | P2 | [VERIFIZIERT] | Zahlen | Auswertung «aufs Jahr» · `trends.js` `costOutlook` | Ohne Preis in den letzten 90 Tagen steht «CHF 0*» | Ohne Kosten im Fenster keine Hochrechnung | Klein |
| FM-27Q1-027 | FC-028 | P2 | [VERIFIZIERT] | Zahlen | Bohne bearbeiten · `useBarista.js` `saveBean` | Liegt das korrigierte Röstdatum nach den Bezügen, werden die Tage seit Röstung negativ | Warnen oder die Bezüge der vorigen Packung zuordnen. Keine negativen Tage in Auswertungen | Mittel |
| FM-27Q1-028 | FC-030 / FG-010 | P2 | [VERIFIZIERT] | Zahlen | Auswertung, Frische-Anteile · `ShareBar.jsx` | Die Anteile ergeben 101 % oder 99 % | Grösster-Rest-Verfahren, Summe immer 100 % | Klein |
| FM-27Q1-029 | FC-031 / FG-012 | P2 | [VERIFIZIERT] | Daten | CSV · `exportImport.js` `toShotsCsv` | Dosis und Ertrag mit Komma, Verhältnis «1:2.2» mit Punkt | Verhältnis als Zahl mit Komma, Spalte «Verhältnis 1:x» | Klein |
| FM-27Q1-030 | FC-035 / FG-016 | P3 (vorher P2; FC P3, FG P2) | [VERIFIZIERT] | Zahlen | Auswertung, Monatsbalken · `MonthBars.jsx` | Über den Jahreswechsel steht zweimal «J» ohne Jahr | Jahreszahl beim ersten Monat eines Jahres | Klein |
| FM-27Q1-031 | FC-036 | P2 | [VERIFIZIERT] | Zahlen | Bezug, Hinweise · `coffee.js` `yieldWindow` | Die Ränder werden auf 0,5 g gerundet. Ristretto 30,6 g bei 18 g (genau 1,7 ×) gilt als «zu viel» | Mit dem ungerundeten Fenster vergleichen, nur die Anzeige runden | Klein |
| FM-27Q1-032 | FC-037 | P2 | [VERIFIZIERT] | Daten | Bezug, Mehr → Beispieldaten entfernen · `useBarista.js` `loadDemo`/`removeDemo`, `merge.js` | Ein echter Bezug auf der vorgewählten Beispielbohne bleibt ohne Bohne zurück, auch auf dem anderen Handy | Beispielbohne mit echten Bezügen behalten, oder mitlöschen und das vorher sagen. Nicht vorwählen | Mittel |
| FM-27Q1-033 | FC-039 | P2 | [VERIFIZIERT] | Verdrahtung | Mehr → Geräte · `MoreScreen.jsx` `pages.devices` | «Ausmustern» erscheint nur bei nicht aktiven Geräten, und deren Fenster lässt sich nicht öffnen | Jede Gerätezeile bearbeitbar. Ausgemusterte eingeklappt zeigen | Mittel |
| FM-27Q1-034 | FC-040 | P3 (vorher P2) | [VERIFIZIERT] | Daten | Ladefehler → Mit Sicherung weitermachen · `extras.js` `makeSnapshot`, `useBarista.js` `recover` | Rezept, Währung, aktive Geräte und Löschmarker fallen auf den Standard zurück. Neue Bezüge bekommen die falsche Mühle | Diese Felder in die Sicherung im Handy aufnehmen | Mittel |
| FM-27Q1-035 | FC-043 | P2 | [OFFEN – Entscheid] | Semantik | Bohnen-Seite «Beste Bezüge», Filter «Ich» · `BeanDetailScreen.jsx`, `extras.js` `beanRanking` | «Ich» heisst je nach Liste gemacht, getrunken oder beides. Unter «Ich» stehen auch Noten von Paloma | Für Listen mit Noten zählt der Trinker (`role: 'drink'`), oder bewusst festhalten (Frage 5) | Klein |
| FM-27Q1-036 | FC-047 | P3 (vorher P2) | [VERIFIZIERT] | Listen | Bezug → Bohne wählen · `ShotScreen.jsx` `activeBeans` | Bei Gleichstand anders sortiert als die Bohnenliste | `sortBeansByUse` auch hier | Klein |
| FM-27Q1-037 | FC-050 | P2 | [VERIFIZIERT] | Wording | Bezug, Prüfung · `CheckPanel.jsx` | «… die Note ist aber nur «1».» | Note als Wort wie bei `balanceHigh` | Klein |
| FM-27Q1-038 | FC-051 | P2 | [VERIFIZIERT] | Wording | Bezug, Auswertung, Wissen-Suche, Startvorschlag · `stock.line`, `refill.left`, `knowledge.glossaryHits`, `start.*` | «reicht für ca. 1 Bezüge», «noch 1 Tassen», «Damals 1 Tage» | Einzahl-Texte (Output 4) | Klein |
| FM-27Q1-039 | FC-052 | P2 | [VERIFIZIERT] | Wording | Mehr → Alle Daten löschen, Sicherung einlesen · `more.deleteAllText`, `more.importSummary` | «1 Bohnen und 1 Bezüge werden … gelöscht» | Textteile mit `snap.beans`/`snap.shots` bauen | Klein |
| FM-27Q1-040 | FC-054 / FG-023 / FG-024 | P2 | [VERIFIZIERT] | Wording | Sicherung einlesen, Konto · `more.importSyncHint`, `more.importSummary`, `sync.unavailable` | «Sync», «Cloud» und «Gerät» stehen für Abgleich, Server und Handy | «Abgleich», «Server», «Handy». EN «phone» | Klein |
| FM-27Q1-041 | FC-055 / FG-022 | P2 | [VERIFIZIERT] | Wording | Einstieg, Frische, Wissen · `fresh.young.text`, `intro.hint.title`, `knowledge/de.js` 108, 372, 390 | «Shot» statt «Bezug» | «Bezug» | Klein |
| FM-27Q1-042 | FC-056 / FG-026 | P2 | [VERIFIZIERT] | Wording | Standardrezept, Prüfung, Wissen · `more.targetTime`, `check.timeOdd` | «Startzeit», «Brühzeit» und «Zeit» für dasselbe | Überall «Zeit» | Klein |
| FM-27Q1-043 | FC-057 / FG-025 | P2 | [VERIFIZIERT] | Wording | Standardrezept, Hinweise, Auswertung, Wissen · `more.tempMin` u. a. | «Temp.», «Temp», «{n} T», «Min.», «mind.» | Ausschreiben. Reicht der Platz nicht, den Aufbau ändern | Klein |
| FM-27Q1-044 | FC-058 | P2 | [VERIFIZIERT] | Wording | Wissen · `knowledge/de.js` 11 Stellen, `en.js` 201, 409 | «Ausbeute» steht für Gramm und für Prozent | «Ertrag» für Gramm, «Extraktionsausbeute» für Prozent | Klein |
| FM-27Q1-045 | FC-059 | P2 | [VERIFIZIERT] | Wording | Wissen · `knowledge/de.js` 204, 422, `en.js` 202, 420 | «Zeit stoppen», «Stoppuhr» | «Zeit einstellen, Ertrag wägen» | Klein |
| FM-27Q1-046 | FC-060 | P2 | [VERIFIZIERT] | Semantik | Wissen, Bohnen-Seite · `knowledge/de.js` 109, `coffee.js` `FRESH_LIMITS` | Wissen nennt 7 bis 28 Tage. Die App sagt bei mittlerer Röstung ab Tag 22 «wird älter» | Eine Grenze (Frage 4), Text oder Code angleichen | Klein |
| FM-27Q1-047 | FC-061 | P2 | [VERIFIZIERT] | Wording | Hinweise, Auswertung, Wissen · `advice.yieldHigh/Low`, `why.advice.*`, Wissen 200 | «Dein Rezept» meint Ertragsziel, Standardrezept oder die Auswertung | Hinweise sagen «Ziel», das Wissen «Standardrezept der App» | Klein |
| FM-27Q1-048 | FC-062 | P2 | [VERIFIZIERT] | Wording | Anmelden · `LoginScreen.jsx`, `sync.err.network` | Roher Code «(auth/invalid-credential)». Ohne Konto steht «Die Änderungen werden später abgeglichen» | Code nicht zeigen, eigener Text beim Anmelden | Klein |
| FM-27Q1-049 | FC-063 | P2 | [VERIFIZIERT] | Wording | Mehr → Konto, Wissen · `sync.hint`, Wissen 467 | Nennt nur Bohnen, Bezüge, Mühle und Maschine. Standardrezept und Währung gehen auch mit | Alles nennen, was abgeglichen wird | Klein |
| FM-27Q1-050 | FC-066 / FG-021 | P3 (vorher P2 (FC P3, FG P2)) | [VERIFIZIERT] | Wording | Startvorschlag · `start.how.rule` | «Sie lernt mit» | «lernt die App mit» | Klein |
| FM-27Q1-051 | FC-068 | P2 | [VERIFIZIERT] | Wording | Startvorschlag «Wie kommt das?» · `start.how.own`, `profile.js` `bestShot` | Verschweigt, dass Espresso und «pur probiert» vor der Note zählen | Reihenfolge im Text nennen | Klein |
| FM-27Q1-052 | FC-070 | P2 | [VERIFIZIERT] | Wording | Bezug, Prüfung Dosis · `check.doseOdd` | «sonst nutzt ihr etwa 18 g», verglichen wird aber mit dem Standardrezept | «im Standardrezept stehen 18 g» | Klein |
| FM-27Q1-053 | FC-071 | P2 | [VERIFIZIERT] | Wording | Bezug, Hinweis Sicherung · `backup.never` | «Noch keine Sicherung», während Mehr automatische Sicherungen zeigt | «Du hast noch keine Sicherung als Datei gespeichert …» | Klein |
| FM-27Q1-054 | FC-075 / FG-028 | P3 (vorher P2 (FC P3, FG P2)) | [VERIFIZIERT] | Wording | Englisch, Mehr · `more.version` | «prototype 0.2» | «Barista» | Klein |
| FM-27Q1-055 | FC-079 | P2 | [VERIFIZIERT] | Wording | Bohnen-Seite, Auswertung · `stock.*`, `refill.left` | Der Rest der Packung heisst «Bezüge» und «Tassen» | Überall «Bezüge» (weitere Frage) | Klein |
| FM-27Q1-056 | FG-015 | P2 | [VERIFIZIERT] | Daten | CSV-Export (exportImport.js, toShotsCsv) | «Sauer und bitter zugleich» (`channel`) fehlt in der CSV; Spalte «Bewertung» nennt die 1–5-Skala nicht *(bekannt: P3-18)* | Eigene Spalte für `channel` ergänzen und Kopfzeile «Bewertung (1 bis 5)» präzisieren | Klein |
| FM-27Q1-057 | FG-017 | P3 (vorher P2) | [OFFEN – Entscheid] | Daten | Sicherung (exportImport.js, MoreScreen.jsx) | JSON-Sicherung enthält keine Handy-Einstellungen (`prefs`: Sprache, Theme, Vibration, Profil) *(bekannt: P2-06)* | Optional `prefs` mitsichern und beim Import gezielt wiederherstellen | Mittel |
| FM-27Q1-058 | FG-018 | – (vorher P2) | [ENTKRÄFTET] | Wording | Sicherung einlesen (exportImport.js, parseBackupJson) | Fehlermeldung bei fehlgeschlagener Migration heisst pauschal «beschädigt», ohne Ursache *(bekannt: P2-10)* | Konkreteren Hinweis auf den fehlerhaften Bereich/Grund ausgeben | Klein |
| FM-27Q1-059 | FG-027 | P3 (vorher P2) | [VERIFIZIERT] | Wording | Auswertung (AnalysisScreen.jsx) | Geld dreimal anders formatiert (`CHF 420`, `0.54` ohne Währung im Wert, `formatMoney`) *(bekannt: P3-11)* | Durchgängig `formatMoney` (`CHF 0.54`) verwenden | Klein |
| FM-27Q1-060 | FG-029 | – (vorher P2) | [ENTKRÄFTET] | Wording | Dial-in-Hinweis (de.js, en.js, advice.sourLow) | Empfiehlt weiterhin «WDT und Leveler nutzen», obwohl beide am 2026-12-27 gestrichen wurden | Neutral auf «Puck gleichmässiger vorbereiten» umformulieren (wie `advice.channel`) | Klein |
| FM-27Q1-061 | FC-013 | P3 | [VERIFIZIERT] | Verdrahtung | Bezug (neu) · `ShotScreen.jsx` `templateFor` | Ein offenes Formular übernimmt eine neue Mühle oder Person aus «Mehr» nicht | Vorlage neu laden, Bewertung und Notiz bleiben | Mittel |
| FM-27Q1-062 | FC-014 | P3 | [OFFEN – Entscheid] | Daten | Bezug bearbeiten · `ShotScreen.jsx`, `useBarista.js` `saveShot` | Datum, Uhrzeit und Packung lassen sich nicht ändern | Offen (Frage 2) | Mittel |
| FM-27Q1-063 | FC-016 | P3 | [OFFEN – Gerätetest] | Sync | ganze App · `App.jsx`, `useSync.js` | Meldet der Server ab, ersetzt der Anmelde-Bildschirm die App. Der angefangene Bezug ist weg | Hinweis unter dem Sync-Symbol, die App bleibt geladen | Mittel |
| FM-27Q1-064 | FC-019 | P3 | [OFFEN – Gerätetest] | Daten | Bezug · `ShotScreen.jsx` `form` | Ein angefangener Bezug übersteht nicht, dass Android die App beendet | Entwurf speichern (Idee I1), erst nach einem Gerätetest | Mittel |
| FM-27Q1-065 | FC-029 | P3 | [VERIFIZIERT] | Zahlen | Auswertung «Dein Rezept», «Temperatur pro Röstgrad» · `analysis.js` `recipeOf`, `tempByRoast` | Halbe Werte runden immer Richtung wärmer | Symmetrisch runden | Klein |
| FM-27Q1-066 | FC-032 | P3 | [VERIFIZIERT] | Zahlen | Standardrezept · `model.js` `defaultRecipe`, `coffee.js` `checkShot` | «± 4 s» wird gespeichert, aber nie benutzt. Die Prüfung nutzt 12–60 s | Feld entfernen oder benutzen (weitere Frage) | Klein |
| FM-27Q1-067 | FC-033 | P3 | [VERIFIZIERT] | Zahlen | Bezug · `ShotScreen.jsx` `templateFor` | Ristretto ohne passenden Bezug ist mit 41 g vorbelegt | Mitte von `yieldWindow` für das Getränk | Klein |
| FM-27Q1-068 | FC-034 / FG-014 | P3 | [VERIFIZIERT] | Zahlen | `coffee.js` `yieldWindow` | Ohne Rezept stürzt die Funktion ab. Heute ohne Wirkung | `recipe?.` mit Standardrezept als Ersatz | Klein |
| FM-27Q1-069 | FC-041 | P3 | [VERIFIZIERT] | Listen | Bohnen «Beste» · `BeansScreen.jsx`, `styles.css` | «Zu wenig Noten» sieht aus wie archiviert. Archivierte stehen ohne Kennzeichen da | Eigene Klasse, das Archiv in beiden Ansichten gleich kennzeichnen | Klein |
| FM-27Q1-070 | FC-042 | P3 | [VERIFIZIERT] | Semantik | Noten-Schild · `styles.css` `.score-*` | «Geht so» ist grau statt in der Farbe der Skala | `.score-2` ergänzen oder das Grau festhalten (weitere Frage) | Klein |
| FM-27Q1-071 | FC-044 | P3 | [VERIFIZIERT] | Listen | Verlauf, Bohnen-Filter · `HistoryScreen.jsx` `beanOptions` | Die Zahl hinter der Bohne zählt beide Personen | Zahl aus derselben Personen-Auswahl | Klein |
| FM-27Q1-072 | FC-045 | P3 | [VERIFIZIERT] | Listen | Filter in Verlauf und Auswertung, Bohne umbenennen · `beanOptions`, `BeansScreen.jsx` `dupe` | Gleichnamige Bohnen sind nicht zu unterscheiden. Beim Umbenennen keine Prüfung | Rösterei zeigen, beim Umbenennen gleich prüfen | Klein |
| FM-27Q1-073 | FC-046 | P3 | [VERIFIZIERT] | Listen | Vergleich · `CompareSheet.jsx` | Nur der Tag, keine Uhrzeit | Uhrzeit, wenn mehrere Bezüge am selben Tag stehen | Klein |
| FM-27Q1-074 | FC-048 | P3 | [VERIFIZIERT] | Daten | Notizen, Herkunft, Sorte · `ShotScreen.jsx` `doSave` u. a. | Eine Notiz aus Leerzeichen wird gespeichert und leer angezeigt. Keine Längengrenze | Trimmen, leere weglassen, Grenzen (Name 60, Notiz 500 Zeichen) | Klein |
| FM-27Q1-075 | FC-064 / FG-030 | P3 | [VERIFIZIERT] | Wording | `i18n/de.js`, `en.js` | 41 unbenutzte und 13 nie sichtbare Texte | Löschen (DE und EN). Der Sprachtest meldet unbenutzte | Klein |
| FM-27Q1-076 | FC-065 | P3 | [VERIFIZIERT] | Wording | Einstieg · `intro.hint.text` | «Mit einem Tipp ist er eingestellt», der Vorschlag ist aber schon vorbelegt | Text an den Ablauf anpassen | Klein |
| FM-27Q1-077 | FC-067 | P3 | [VERIFIZIERT] | Wording | Bohnen-Seite, Tendenzen · `profile.none`, `profile.noTendency`, `profile.basis` | Die Texte sagen «deine», auch beim Filter «Beide» | Neutral formulieren | Klein |
| FM-27Q1-078 | FC-069 | P3 | [VERIFIZIERT] | Wording | Bohnen «Beste» · `rank.none` | «3 bewerteten Bezügen», gezählt werden aber nur Noten | «3 Noten» | Klein |
| FM-27Q1-079 | FC-072 | P3 | [VERIFIZIERT] | Wording | Wissen · `knowledge/de.js` 17 Stellen | Wissen mit Komma, App mit Punkt | Eine Schreibweise (weitere Frage) | Klein |
| FM-27Q1-080 | FC-073 | P3 | [VERIFIZIERT] | Wording | Englisch · `rank.few` u. a. | «score» und «rating» gemischt | Überall «rating» | Klein |
| FM-27Q1-081 | FC-074 | P3 | [VERIFIZIERT] | Wording | Englisch · `coach.drift` u. a. | «Grind {n}» und «Step {n}» gemischt | Überall «Step» | Klein |
| FM-27Q1-082 | FC-076 | P3 | [VERIFIZIERT] | Wording | Englisch, viele Schlüssel, Wissen | Gerade und typografische Anführungszeichen gemischt, «Dialed» neben «dialled» | `“…”` und `’`, britische Schreibweise | Klein |
| FM-27Q1-083 | FC-077 | P3 | [VERIFIZIERT] | Wording | Wissen Englisch, Glossar · `knowledge/en.js` | «Kaliber» fehlt | «Basket size» ergänzen | Klein |
| FM-27Q1-084 | FC-078 | P3 | [VERIFIZIERT] | Wording | Wissen · `styles.css` `.k-kicker` u. a. | Beschriftungen in Grossbuchstaben | `text-transform` entfernen | Klein |

### Gemeinsamer Klartext-Formel-Spiegel

Grundlage ist der Spiegel von Claude (Fund-IDs auf Master-IDs umgeschrieben). Was Gemini zusätzlich festhält, steht in der letzten Spalte.

Die Fälle heissen A = Leer, B = Normal, C = Extremwert, D = Gegenbewegung oder Grenze.

| Kennzahl / Liste | Klartext-Formel (was der Code rechnet oder filtert) | 4-Fälle-Check | Konsistenz über Screens | Fund-IDs |
|---|---|---|---|---|
| Vorrat (g, Bezüge) · `stockLeft` | Packungsgrösse minus alle Dosen dieser Packung (auch «Nur 18 g»), nie unter 0 g. Bezüge = abgerundet (Rest ÷ Dosis Standardrezept). | A ohne Grösse nichts, ohne Bezüge 250 g · 13 · B 142 g · 7 · C 270 auf 250 g → 0 g (Soll) · D löschen → netto 16 g | Liste «bald leer», Bohnen-Seite «leer» für dieselbe Lage | FM-27Q1-002, FM-27Q1-011, FM-27Q1-015, FM-27Q1-055 |
| Vorrat knapp · `stockLow` | Aktuelle Packung, nicht archiviert, höchstens 3 Bezüge | wie oben | «Packung leer?» richtet sich nicht danach | FM-27Q1-019, FM-27Q1-011 |
| Kosten pro Bezug · `costPerShot` | Preis ÷ Grösse × Dosis | A Preis 0 → nichts · B CHF 1.04 · C 18 Mio., kein Überlauf · D ohne Preis → Stern | Liste: aktuelle Packung × Standarddosis. Bezug: Packung des Bezugs × Dosis. Auswertung: ohne Ersatz-Packung | FM-27Q1-013, FM-27Q1-015 |
| Kosten pro Tasse (Kachel) · `insights` | Summe ÷ Bezüge mit Kosten, Trinker | wie oben | siehe Zeile darüber | FM-27Q1-013 |
| Kosten Jahr / aufs Jahr · `costOutlook` | Jahr: Kalenderjahr. Hochrechnung: letzte min(90, Tage) Kalendertage ÷ Tage × 365, ab 28 Tagen | A nichts · B richtig · C nur alte Preise → «CHF 0*» · D 1. Januar richtig | – | FM-27Q1-026 |
| Monatsbalken · `monthlySeries` | Höchstens 12 Monate bis heute, pro Trinker: Anzahl, Gramm, Kosten | D 31.12. 23:59 im Dezember, 1.1. 00:00 im Januar | Zweite Monatsrechnung `monthlySummary` | FM-27Q1-024, FM-27Q1-030 |
| Tassen pro Tag · `cupsPerDay` | Einträge der letzten min(30, Kalendertage) ÷ Tage, ab 7 Tagen | A unter 7 Tagen nichts · B richtig | «Wann nachbestellen» zählt 24-Stunden-Blöcke | FM-27Q1-025 |
| Wann nachbestellen · `reorder` | Verbrauch pro Tag aus 30 × 24 h, Anteil der Bohne aus 14 × 24 h, leer am Tag heute + Rest ÷ Anteil | Karte erscheint bis zu einen Tag später als «pro Tag» | anderes Tagesmass | FM-27Q1-025, FM-27Q1-038, FM-27Q1-055 |
| Tage seit Röstung · `daysSince` | Mitternacht des Bezugs minus Mitternacht des Röstdatums, Ortszeit, gerundet. Wird beim Speichern festgehalten | A unbekannt → nichts · B 10 · C Zukunft → −6 · D 23:59 → 1, 00:00 → 2, Sommerzeit und Schaltjahr richtig | Nach Korrektur auf dem anderen Handy alt, auch negativ möglich | FM-27Q1-004, FM-27Q1-009, FM-27Q1-027 |
| Ertragsfenster · `yieldWindow` | Ristretto 1,0–1,7 × Dosis, Lungo 3,0–4,0 × Dosis, sonst Standardrezept 36–45 g im Verhältnis zur Dosis. Ränder auf 0,5 g gerundet | A ohne Dosis gilt die Rezept-Dosis · B 18 g → 36–45, 20 g → 40–50 · C Ristretto 30,6 g = «zu viel» · D 45,0 ok, 45,1 zu viel | Diagramm «Wie konstant» immer 36–45 g. Vorbelegter Ertrag kennt das Getränk nicht | FM-27Q1-014, FM-27Q1-067, FM-27Q1-068, FM-27Q1-031 |
| Fluss · `flowStatus` | Unter dem Fenster «low», darüber «high», sonst «ok». Ohne Ertrag «ok» | wie oben | – | FM-27Q1-031 |
| Anteil «Sehr gut/Top» · `share` | Noten ≥ 4 ÷ alle Noten × 100, gerundet | 4 von 7 → 57 %. Leer erreicht die Rechnung nicht (Mindestmenge) | überall `rating >= 4` | – |
| Frische-Anteile · `ShareBar` | Jeder Teil einzeln gerundet | (2, 2, 3) → 101 %, (1, 1, 1) → 99 % | – | FM-27Q1-028 |
| Note einer Bohne | Liste: Mittel direkt aufs Wort. Bohnen-Seite: erst auf 0,1, dann aufs Wort | 2,45 → Liste «Geht so», Bohnen-Seite «Gut» | Fünfmal kopiert | FM-27Q1-012 |
| Startvorschlag nach Alter · `ageShift` | Faustregel ab 7 Tagen Unterschied 1 Stufe pro 10 Tage, höchstens 2. Mit Kurve: Kurve heute minus damals. Total höchstens 3 | B 2 feiner · C gekappt · D Kurve gröber → Text «feiner» | Text gegen Einstellung | FM-27Q1-010 |
| Temperatur «Dein Rezept» · `recipeOf` | Median, `Math.round` | −1,5 → −1, 1,5 → 2 (immer wärmer) | – | FM-27Q1-065 |
| Verlauf | Ohne vorgemerkte Löschung, Bohne UND Person («Ich» = gemacht oder getrunken). Sortiert nach Zeit absteigend. Tageskarte ab Mitternacht, Etappe 30 Tage mit mindestens 20 Bezügen | 0 Daten und 0 Treffer haben eigene Texte. Kein Bezug fällt zwischen zwei Etappen | «Heute» bleibt über Mitternacht stehen | FM-27Q1-008 |
| Noch bewerten | Nur Bohnen-Filter, ohne «Nur Verbrauch», ohne Note und Regler, Trinker = ich, nicht von heute | – | Hinweis auf dem Bezug rechnet erst bei neuen Daten neu | FM-27Q1-008 |
| Bohnenliste «Zuletzt» | Nicht archiviert. Nach letzter Nutzung, dann Röstdatum, dann angelegt | – | Bezug-Auswahl ordnet bei Gleichstand nach angelegt | FM-27Q1-012, FM-27Q1-036 |
| Bohnenliste «Beste» | Mit Archiv. Schnitt der besten 3 Noten, dann Anzahl. Unter 3 Noten «Noch zu wenig Noten» | – | Blass heisst hier «zu wenig Noten», in «Zuletzt» archiviert | FM-27Q1-069, FM-27Q1-078 |
| Röstungen | Röstdatum absteigend, die erste ist «aktuell». Löschen nur bei 0 Bezügen | – | – | – |
| Beste Bezüge (Bohnen-Seite) | Nur mit Note, «Ich» = gemacht oder getrunken. Note absteigend, dann neuer, höchstens 3 | – | Rangliste zählt beim Trinker | FM-27Q1-035 |
| Bohnen-Auswahl beim Bezug | Nicht archiviert, Beispiel inklusive. Letzte Nutzung, dann angelegt | – | anders als die Bohnenliste. Beispielbohne vorgewählt | FM-27Q1-032, FM-27Q1-036 |
| Filter «Ich · Beide» + Bohne | UND-Verknüpfung, Bohnen mit mindestens 1 Bezug | Filter auf eine gelöschte Bohne → «Alle» | «Ich» meint je nach Ort etwas anderes. Zahl ungefiltert. Gleiche Namen | FM-27Q1-035, FM-27Q1-071, FM-27Q1-072 |
| Vergleich-Auswahl | Gleiche Bohne, ohne «Nur Verbrauch». Neueste zuerst, vorgewählt der beste | – | Zeilen ohne Uhrzeit | FM-27Q1-073 |
| Doppelte Namen | Rösterei und Herkunft, ohne Beispiel, häufigste zuerst | – | – | – |
| Frühere Stände | Höchstens 7, neueste zuerst. Holt nur Fehlendes zurück, mit neuem Zeitstempel | – | Neustart nach Ladefehler ohne Rezept und Geräte | FM-27Q1-034 |
| Vorzeichen | Temperatur «+1» / «−1» / «Standard», Regler in Wörtern. In der CSV Zahlen | – | Kein technisches Vorzeichen im UI | FM-27Q1-029 |

Ergänzungen aus Gemini:

- **Tage seit Röstung:** Die App rechnet «heute» nicht neu, wenn sie über Mitternacht offen bleibt (FM-27Q1-008, Quelle FG-008, betrifft auch die Bohnen-Seite).
- **Kosten in der Auswertung:** Gleiche Formel, aber drei Schreibweisen für Geld (FM-27Q1-059, Quelle FG-027).
- **CSV-Export:** Alle Bezüge nach Zeit aufsteigend, Semikolon, Dezimalkomma, Verhältnis mit Punkt, ohne «Sauer und bitter zugleich», Note als Zahl ohne Skala (FM-27Q1-029, FM-27Q1-056).
- **«Wann nachbestellen» gegen «Tassen pro Tag»:** An Tag 7 kann eine Karte schon erscheinen, die andere noch nicht (FM-27Q1-025).

### Gemeinsame Wording-Tabelle

Zeilen von Claude (IDs umgeschrieben), danach die Zeilen, die nur Gemini hat. Wo beide einen Vorschlag haben, steht der von Claude; abweichende Gemini-Vorschläge stehen unter der Tabelle.

| ID | Wo (Screen · Schlüssel) | Aktuelles Wording | Problem | Exakter Textvorschlag (DE · EN) |
|---|---|---|---|---|
| FM-27Q1-003 | Sicherung einlesen · `more.importSyncHint` | P1 (vorher «Mit Sync: Danach lädt die App alles aus der Cloud neu. … Was nur in der Sicherung steht, kommt dazu und geht auch ans andere Handy.») | [VERIFIZIERT] | DE «Mit Abgleich: Danach lädt die App alles vom Server neu. Was dort neuer ist als in der Sicherung, bleibt erhalten. Was seither gelöscht wurde, bleibt gelöscht. Zurückholen kannst du es unter «Frühere Stände».» · EN «With sync: the app then reloads everything from the server. Anything newer there than in the backup is kept. Anything deleted since then stays deleted. You can bring it back under “Earlier versions”.» |
| FM-27Q1-011 | Bohnenliste · `stock.empty`; Bohnen-Seite · `stock.emptyLong` | P2 (vorher «bald leer» (auch bei 0 g) · «Packung ist laut Schätzung leer. Zeit, nachzukaufen.» (auch bei 10 g)) | [VERIFIZIERT] | Bei 0 g: Liste DE «leer» · EN «empty», Seite bleibt `stock.emptyLong`. Unter einer Dosis: Liste bleibt «bald leer», Seite DE «Packung ist bald leer: Der Rest reicht nicht mehr für einen ganzen Bezug.» · EN «The bag is almost empty: not enough left for a full shot.» |
| FM-27Q1-016 | «Wer bist du?», Konto · neuer Schlüssel `whoami.title` | P1 (vorher «Für wen?» / «Who is it for?») | [VERIFIZIERT] | DE «Wer bist du?» · EN «Who are you?». `who.title` bleibt «Für wen?» für das Getränk-Fenster |
| FM-27Q1-037 | Prüfung · `check.balanceLow` | P2 (vorher «… die Note ist aber nur «1».») | [VERIFIZIERT] | Text bleibt, `{rating}` als Wort: DE «… die Note ist aber nur «Schlecht». Fehlt etwas anderes, zum Beispiel Körper oder Süsse?» · EN «… but the rating is only “Bad”. Is something else missing, such as body or sweetness?» |
| FM-27Q1-038 | Bohne beim Bezug · `stock.line.one` (neu) | P2 (vorher «Noch ca. 20 g, reicht für ca. 1 Bezüge») | [VERIFIZIERT] | DE «Noch ca. {left} g, reicht für ca. 1 Bezug» · EN «About {left} g left, enough for about 1 shot» |
| FM-27Q1-038 / FM-27Q1-055 | Wann nachbestellen · `refill.left`, `refill.left.one` (neu) | «{g} g, noch {n} Tassen» | Einzahl fehlt, anderes Wort als beim Vorrat | DE «{g} g, noch {n} Bezüge» / «{g} g, noch 1 Bezug» · EN «{g} g, {n} shots left» / «{g} g, 1 shot left» (falls «Tassen» bleibt: DE «{g} g, noch 1 Tasse» · EN «{g} g, 1 cup left») |
| FM-27Q1-038 | Wissen-Suche · `knowledge.glossaryHits.one` (neu) | P2 (vorher «1 passende Begriffe») | [VERIFIZIERT] | DE «1 passender Begriff» · EN «1 matching term» |
| FM-27Q1-038 | Startvorschlag · `start.day`, Anfang von `start.age.rule`, `start.age.curve`, `start.age.flat` | P2 (vorher «Damals {d} Tage nach der Röstung, jetzt {n}.») | [VERIFIZIERT] | DE «Damals Tag {d} nach der Röstung, jetzt Tag {n}.» (bei `start.day` dahinter «Mit dem Alter ändert sich der Fluss etwas.») · EN «Back then day {d} after roasting, now day {n}.» («The flow changes a little with age.») |
| FM-27Q1-039, FM-27Q1-017, FM-27Q1-040 | Alle Daten löschen · `more.deleteAllText` | «{beans} Bohnen und {shots} Bezüge werden von diesem Handy gelöscht. …» | «1 Bohnen und 1 Bezüge» | DE «{beans} und {shots} werden von diesem Handy gelöscht. Das lässt sich nicht rückgängig machen.» · EN «{beans} and {shots} will be deleted from this phone. This cannot be undone.» (Teile aus `snap.beans`/`snap.shots`) |
| FM-27Q1-039, FM-27Q1-017, FM-27Q1-040 | Sicherung einlesen · `more.importSummary` | «Die Sicherung enthält {beans} Bohnen und {shots} Bezüge. Es ersetzt alle Daten auf diesem Gerät (…)» | Einzahl, «Es», «Gerät» | DE «Die Sicherung enthält {beans} und {shots}. Sie ersetzt alle Daten auf diesem Handy ({curBeans}, {curShots}).» · EN «The backup contains {beans} and {shots}. It replaces all data on this phone ({curBeans}, {curShots}).» |
| FM-27Q1-017, FM-27Q1-040 | Konto · `sync.unavailable` | «Der Sync gibt es nur in der installierten App, nicht in der Vorschau.» | Grammatik, «Sync» | DE «Den Abgleich gibt es nur in der installierten App, nicht in der Vorschau.» · EN bleibt «Sync only exists in the installed app, not in the preview.» |
| FM-27Q1-041 | Frische · `fresh.young.text` | P2 (vorher «… Shots laufen oft unruhig …») | [VERIFIZIERT] | DE «Viel CO₂ im Korn: Bezüge laufen oft unruhig, schäumig und schmecken eher sauer. Lieber noch ein paar Tage ruhen lassen.» · EN bleibt |
| FM-27Q1-041 | Einstieg · `intro.hint.title` | P2 (vorher «Hinweis für den nächsten Shot») | [VERIFIZIERT] | DE «Hinweis für den nächsten Bezug» · EN bleibt «Hint for the next shot» |
| FM-27Q1-041 | Wissen · `knowledge/de.js` 108, 372, 390 | P2 (vorher «unruhige Shots», «eines guten Shots», «Drei Shots nebeneinander») | [VERIFIZIERT] | DE «… liefern unruhige Bezüge mit grossen Blasen …», «Der Kern eines guten Espressos.», «Drei Bezüge nebeneinander: …» · EN bleibt |
| FM-27Q1-042 | Standardrezept · `more.targetTime` | P2 (vorher «Startzeit» / «Starting time») | [VERIFIZIERT] | DE «Zeit» · EN «Time» |
| FM-27Q1-042 | Prüfung · `check.timeOdd` | P2 (vorher «{time} s Brühzeit ist ungewöhnlich. Stimmt das?») | [VERIFIZIERT] | DE «{time} s Zeit ist ungewöhnlich. Stimmt das?» · EN «A time of {time} s is unusual. Is that right?» |
| FM-27Q1-043 | Standardrezept · `more.tempMin`, `more.tempMax` | P2 (vorher «Temp. tiefste», «Temp. höchste») | [VERIFIZIERT] | DE «Tiefste Temperatur», «Höchste Temperatur» · EN «Lowest temperature», «Highest temperature» |
| FM-27Q1-043 | Hinweis, Auswertung · `coach.startV.rule`, `path.temperature`, `recipe.temp` | P2 (vorher «Temp {temp} · {time} s», «Temp {n}», «Temp») | [VERIFIZIERT] | DE «Temperatur {temp} · {time} s», «Temperatur {n}», «Temperatur» · EN «Temperature {temp} · {time} s», «Temperature {n}», «Temperature» |
| FM-27Q1-043 | Auswertung · `age.day`; Wissen · `knowledge.minutes`; `aging.need` | P2 (vorher «{n} T», «{n} Min. Lesezeit», «mind. … mind.») | [VERIFIZIERT] | DE «Tag {n}», «{n} Minuten lesen», «Alterungskurve: braucht mindestens 4 gute Bezüge über mindestens 6 Tage Ruhezeit.» · EN «Day {n}», «{n} minutes to read», bleibt |
| FM-27Q1-044 | Wissen · `knowledge/de.js` 38, 160, 180, 188, 190, 200, 212, 218, 411, 459 | P2 (vorher «36 g Ausbeute») | [VERIFIZIERT] | DE «Ertrag», z. B. 160 «Starte mit 18 g Mehl und 36 g Ertrag (1:2)», 411 «Temperatur −1, Zeit etwas kürzer, Mühle reinigen» · EN 409 «Temperature −1, slightly shorter time, clean the grinder» |
| FM-27Q1-044 | Wissen · `knowledge/de.js` 203, `en.js` 201 | P2 (vorher «18 bis 22 Prozent Ausbeute») | [VERIFIZIERT] | DE «… 18 bis 22 Prozent Extraktionsausbeute …» · EN «… 18 to 22 percent extraction yield …» |
| FM-27Q1-045 | Wissen · `knowledge/de.js` 422, 204, `en.js` 420, 202 | P2 (vorher «Mahlgrad und Dosis notieren, abwiegen, Zeit stoppen», «die Waage und die Stoppuhr reichen») | [VERIFIZIERT] | DE «Mahlgrad, Dosis und Zeit einstellen, Ertrag wägen», «Deine Zunge und die Waage reichen für guten Espresso.» · EN «Set grind, dose and time, weigh the yield», «Your tongue and the scale are enough for good espresso.» |
| FM-27Q1-046 | Wissen · `knowledge/de.js` 109, `en.js` 107 | P2 (vorher «… 7 bis 28 Tage …») | [VERIFIZIERT] | DE «Espresso schmeckt oft am besten etwa 1 bis 3 Wochen nach dem Rösten, helle Röstungen etwas später und länger, dunkle früher. Filterkaffee etwa 5 bis 30 Tage.» · EN «Espresso often tastes best about 1 to 3 weeks after roasting, light roasts a little later and longer, dark roasts earlier. Filter coffee about 5 to 30 days.» |
| FM-27Q1-047 | Hinweis · `advice.yieldHigh`, `advice.yieldLow` | P2 (vorher «Ausgewogen, aber mehr / weniger Ertrag als dein Rezept: …») | [VERIFIZIERT] | DE «Ausgewogen, aber mehr Ertrag als das Ziel: Zeit um 2 s kürzen.», «Ausgewogen, aber weniger Ertrag als das Ziel: Zeit um 2 s verlängern.» · EN «Balanced, but more yield than the target: make the time 2 s shorter.», «Balanced, but less yield than the target: make the time 2 s longer.» |
| FM-27Q1-047 | Warum? · `why.advice.sourHigh`, `why.advice.bitterLow` | P2 (vorher «… als im Rezept …») | [VERIFIZIERT] | DE «… als im Ziel …» · EN «… than the target …» |
| FM-27Q1-047 | Wissen · `knowledge/de.js` 200, `en.js` 199 | P2 (vorher «Dein Rezept: 18 g Mehl, 36 bis 45 g Ausbeute …») | [VERIFIZIERT] | DE «Standardrezept der App, wenn du nichts änderst: 18 g Mehl, 36 bis 45 g Ertrag (1:2 bis 1:2,5), etwa 25 Sekunden.» · EN «The app’s default recipe unless you change it: 18 g of grounds, 36 to 45 g yield (1:2 to 1:2.5), about 25 seconds.» |
| FM-27Q1-048 | Anmelden · `LoginScreen.jsx`, neu `login.err.network` | P2 (vorher «… (auth/invalid-credential)», «Keine Verbindung. Die Änderungen werden später abgeglichen.») | [VERIFIZIERT] | Code nicht anzeigen. DE «Keine Verbindung. Prüfe das Internet und versuche es nochmals.» · EN «No connection. Check the internet and try again.» |
| FM-27Q1-049 | Konto · `sync.hint` | P2 (vorher «Bohnen, Bezüge, Mühle und Maschine werden … abgeglichen.») | [VERIFIZIERT] | DE «Bohnen, Bezüge, Geräte, Standardrezept und Währung werden zwischen euren Handys abgeglichen. Ohne Netz läuft die App weiter und gleicht später ab.» · EN «Beans, shots, gear, the default recipe and currency are kept in step between your phones. Without a connection the app keeps working and syncs later.» |
| FM-27Q1-049 | Wissen · `knowledge/de.js` 467 | P2 (vorher «Ihr teilt Bohnen, Mühle und Maschine.») | [VERIFIZIERT] | DE «Ihr teilt Bohnen, Geräte und Standardrezept. …» · EN «You share beans, gear and the default recipe. …» |
| FM-27Q1-076 | Einstieg · `intro.hint.text` | P3 (vorher «… Mit einem Tipp ist er eingestellt.») | [VERIFIZIERT] | DE «Aus deiner Bewertung macht die App einen Vorschlag. Beim nächsten Bezug ist er schon eingestellt.» · EN «The app turns your rating into a suggestion. It is already set for your next shot.» |
| FM-27Q1-050 | Startvorschlag · `start.how.rule` | P3 (vorher «… Sie lernt mit, sobald du bewertest.») | [VERIFIZIERT] | DE «Reine Faustregel, weil es noch keine ähnliche Bohne mit guten Bezügen gibt. Sobald du bewertest, lernt die App mit.» · EN «Pure rule of thumb, because there is no similar bean with good shots yet. The app learns as soon as you rate.» |
| FM-27Q1-077 | Bohnen-Seite · `profile.none`, `profile.noTendency`, `profile.basis` | P3 (vorher «… mit deinen Bewertungen», «Deine guten Bezüge …», «… deiner eigenen Bezüge …») | [VERIFIZIERT] | DE «Noch kein guter Bezug (ab «Gut»). Das Profil entsteht mit den Bewertungen.», «Die guten Bezüge liegen nah am Standardrezept: keine auffällige Tendenz.», «Das sind Auswertungen der erfassten Bezüge und Faustregeln, keine Messungen.» · EN «No good shot yet (“Good” or better). The profile builds up with the ratings.», «The good shots are close to the default recipe: no noticeable tendency.», «These are evaluations of the logged shots and rules of thumb, not measurements.» |
| FM-27Q1-051 | Startvorschlag · `start.how.own` | P2 (vorher «Aus deinen bewerteten Bezügen dieser Bohne: höchste Note, bei Gleichstand der ausgewogenste Regler.») | [VERIFIZIERT] | DE «Aus deinen Bezügen dieser Bohne ab «Gut»: zuerst Espresso und pur probierte, dann die höchste Note, bei Gleichstand der ausgewogenste Regler.» · EN «From your shots of this bean rated “Good” or better: espresso and tasted-on-its-own first, then the highest rating, with a tie the most balanced slider.» |
| FM-27Q1-078 | Bohnen «Beste» · `rank.none` | P3 (vorher «Noch keine Bohne mit 3 bewerteten Bezügen.») | [VERIFIZIERT] | DE «Noch keine Bohne mit 3 Noten.» · EN «No bean with 3 ratings yet.» |
| FM-27Q1-052 | Prüfung · `check.doseOdd` | P2 (vorher «Dosis {dose} g, sonst nutzt ihr etwa {usual} g.») | [VERIFIZIERT] | DE «Dosis {dose} g, im Standardrezept stehen {usual} g.» · EN «Dose {dose} g, the default recipe says {usual} g.» |
| FM-27Q1-053 | Hinweis Sicherung · `backup.never` | P2 (vorher «Noch keine Sicherung. Die Daten liegen nur auf diesem Handy.») | [VERIFIZIERT] | DE «Du hast noch keine Sicherung als Datei gespeichert. Die Daten liegen nur auf diesem Handy.» · EN «You have not saved a backup file yet. Your data only lives on this phone.» |
| FM-27Q1-079 | Wissen · `knowledge/de.js` 17 Stellen | P3 (vorher «1:2,5», «18,0 g», «0,1 g») | [VERIFIZIERT] | Vorschlag: Punkt wie in der App: «1:2.5», «18.0 g», «0.1 g» (alle 17 Stellen). EN schreibt schon Punkt. Gilt erst nach der Antwort auf die Frage dazu |
| FM-27Q1-080 | Englisch · `rate.missing`, `detail.noScore`, `rank.few`, `quick.hint`; Wissen 384, 421, 423 | P3 (vorher «Slider or score missing», «no score», «Not enough scores yet», «… suggestions and scores.») | [VERIFIZIERT] | EN «Slider or rating missing», «no rating», «Not enough ratings yet», «Counts for stock, cost and cups, but not for suggestions and ratings.», Wissen «rating». DE bleibt «Note» |
| FM-27Q1-081 | Englisch · `history.grindN`, `coach.startV`, `rate.values`, `coach.drift` | P3 (vorher «Grind {n}», «Grind {grind} · …») | [VERIFIZIERT] | EN «Step {n}», «Step {grind} · {temp} · {time} s», «Step {grind} · {dose} → {out} g · {time} s», «Step {n}». Feldname bleibt «Grind». DE bleibt «Stufe» |
| FM-27Q1-054 | Englisch, Mehr · `more.version` | P3 (vorher «Barista · prototype 0.2») | [VERIFIZIERT] | EN «Barista» (wie DE) |
| FM-27Q1-082 | Englisch · `advice.good` u. a. (Liste in FM-27Q1-082) | P3 (vorher «Dialed in. …», «"balanced"») | [VERIFIZIERT] | EN «Dialled in. Keep the setting and use it as the reference for this bean.», überall `“…”` und `’`, «dialling» |
| FM-27Q1-083 | Wissen Englisch, Glossar | P3 (vorher fehlt) | [VERIFIZIERT] | EN `['Basket size', 'Basket diameter in millimetres, for example 54 mm on Sage machines.']` |
| FM-27Q1-075 | `i18n/de.js`, `en.js` (Liste in FM-27Q1-075) | P3 (vorher 41 unbenutzte, 13 nie sichtbare Texte) | [VERIFIZIERT] | Löschen, DE und EN gleich |
| FM-27Q1-056 | CSV-Export (`src/i18n/de.js`, `en.js`, `csv.rating`, neu `csv.channel`) | P2 (vorher `Bewertung` / `Rating` (Spalte `channel` fehlt)) | [VERIFIZIERT] | **DE:** `Bewertung (1 bis 5)` + neue Spalte `Sauer und bitter zugleich` · **EN:** `Rating (1 to 5)` + `Sour and bitter at once` | 
| FM-27Q1-058 | Sicherung einlesen (`src/i18n/de.js`, `en.js`, `err.broken`) | – (vorher `Die Datei ist beschädigt und lässt sich nicht einlesen.`) | [ENTKRÄFTET] | **DE:** `Die Datei lässt sich nicht einlesen ({reason}).` · **EN:** `The file could not be restored ({reason}).` | 
| FM-27Q1-059 | Auswertung (`src/screens/AnalysisScreen.jsx`, `cost.perYear`, `ins.perShot`) | P3 (vorher `CHF 420` (ohne `.00`), `0.54` (Währung nur im Label)) | [VERIFIZIERT] | **DE & EN:** `formatMoney(cost.perYear, data.currency)` (`CHF 420.00`) und `formatMoney(totals.avgCost, data.currency)` (`CHF 0.54`) | 
| FM-27Q1-060 | Dial-in-Hinweis (`src/i18n/de.js`, `en.js`, `advice.sourLow`) | – (vorher `… WDT und Leveler nutzen, Frische der Bohne prüfen …`) | [ENTKRÄFTET] | **DE:** `Sauer, obwohl wenig Wasser durchkommt: Wahrscheinlich Kanalbildung. Puck gleichmässiger vorbereiten, Frische der Bohne prüfen, noch nicht am Mahlgrad drehen.` · **EN:** `Sour even though little water gets through: probably channeling. Prepare the puck more evenly, check bean freshness, do not touch the grind yet.` | 

Abweichende Gemini-Vorschläge zu gemeinsamen Funden: FM-27Q1-042 (Quelle FG-026) schlägt für `check.timeOdd` EN «{time} s time is unusual» vor; Claude «A time of {time} s is unusual» ist natürlicher und gilt. FM-27Q1-050 (FG-021): «Die App lernt mit, sobald du bewertest» ist gleichwertig. FM-27Q1-040 (FG-023): Gemini «alle abgeglichenen Daten neu», Claude «alles vom Server neu»; massgebend ist der Text nach Frage FM-27Q1-003.

## Pass 5B: Prüfen

Jeder Fund wurde neu am Code geprüft, auch die Doppeltreffer. Zeilennummern beziehen sich auf den Stand dieses Branches (App-Code unverändert seit `main` 8443732). Bei Zahlen-Funden steht ein durchgerechneter Testfall. Die Prio ist an die reale Auswirkung angepasst; «Prio neu» begründet jede Änderung.

### Block 1: FM-27Q1-001 bis 015

**FM-27Q1-001 · [VERIFIZIERT] · P1** (Quellen FC-001 / FG-002)
`src/screens/ShotScreen.jsx:453` «Bezug speichern» steht rechts in der Leiste; `ShotScreen.jsx:446` ersetzt die Leiste sofort durch `CheckPanel` mit `onOk={doSave}`; `src/components/CheckPanel.jsx:24` «Stimmt so» ist der rechte Knopf, ohne Sperrzeit. Ein zweiter Tipp an derselben Stelle speichert also den ungewogenen Ertrag. Prio neu P1 statt P0 (Gemini): Kein Datenverlust, der Bezug lässt sich im Verlauf korrigieren.

**FM-27Q1-002 · [VERIFIZIERT] · P1** (FC-002 / FG-001)
`src/components/useQuickEntry.js:12-21` hat keine Sperre; `src/data/useBarista.js:124-127` vergibt pro Tipp eine neue ID. Testfall: Packung 250 g, zwei Tipps auf «Nur 18 g» → Vorrat 214 g statt 232 g, Kosten doppelt. Das «Rückgängig» der zweiten Meldung löscht nur den zweiten Eintrag. Prio neu P1 statt P0: Die zwei Einträge stehen sichtbar im Verlauf und lassen sich löschen.

**FM-27Q1-003 · [VERIFIZIERT] · P1** (FC-004)
`src/screens/MoreScreen.jsx:313` ruft `replaceAll`; danach lädt der Abgleich alles vom Server (`src/sync/syncState.js:4-7`). `src/sync/merge.js:51-57`: Ein Löschmarker vom Server entfernt den lokalen Eintrag, wenn dessen Zeitstempel älter ist. Testfall: Bezug X steht in der Sicherung (geändert 10.12.), am 20.12. gelöscht → Server hat «gelöscht, 20.12.» → nach dem Einlesen ist X wieder weg. `src/i18n/de.js:106` verspricht: «Was nur in der Sicherung steht, kommt dazu.» Prio neu P1 statt P0: Es geht nichts verloren, was nicht schon gelöscht war, die Datei bleibt unverändert, und «Frühere Stände» holt Gelöschtes zurück (`useBarista.js:191`). Wie es behoben wird, hängt an der Challenge-Frage.

**FM-27Q1-004 · [VERIFIZIERT] · P1** (FC-005 / FG-007)
`src/data/useBarista.js:154-158` rechnet `daysSinceRoast` neu, setzt aber kein `updatedAt`; `src/sync/merge.js:92-94` sendet nur Einträge mit neuerem Zeitstempel. Testfall: Röstdatum von 01.12. auf 05.12. korrigiert, Bezug vom 15.12. → hier 10 Tage, auf dem anderen Handy weiter 14 Tage. Prio neu P1 statt P0 (Gemini): zwei Handys zeigen verschiedene Zahlen, aber kein Datenverlust; die Bohne selbst kommt richtig an.

**FM-27Q1-005 · [VERIFIZIERT] · P2** (FC-003)
`src/App.jsx:105` löscht beim Wechsel in den Hintergrund endgültig; die Meldung hat einen eigenen Zeitgeber (`src/components/Toast.jsx:14-16`) und bleibt stehen. Ein Tipp auf «Rückgängig» ruft `pd.current.undo()`, das `false` liefert, und es passiert nichts (`App.jsx:115`). `Toast.jsx:13` ersetzt eine laufende Meldung ohne Rücksicht auf deren Knopf. Prio neu P2 statt P1: Das braucht einen Wechsel in den Hintergrund oder eine zweite Meldung innert 5 s; laut Playbook ist das feinere Undo-Absicherung.

**FM-27Q1-006 · [VERIFIZIERT] · P3** (FC-006 / FG-003)
`src/data/useBarista.js:123` sagt ausdrücklich «Rückgängig entfernt den Eintrag direkt, ohne Vormerkung»; `useBarista.js:129-131` und `src/sync/merge.js:24-28` setzen einen Löschmarker. Der Endzustand stimmt auf beiden Handys, das andere Handy sieht den Eintrag höchstens kurz. Prio neu P3 statt P1 (Gemini): bewusste Abwägung, die Frage dazu bleibt (weniger dringend).

**FM-27Q1-007 · [VERIFIZIERT] · P2** (FC-011 / FG-004)
`src/App.jsx:171` setzt bei der Zurücktaste nur `setEditShot(null)` statt `endEdit()` (`App.jsx:156`). Man landet in «Bezug erfassen» statt dort, wo man herkam. Dass die Änderungen weg sind, ist gleich wie beim Knopf «Abbrechen» (`ShotScreen.jsx:449`, auch ohne Rückfrage). Prio neu P2 statt P1 (Gemini): Der Fehler ist das falsche Ziel, nicht ein zusätzlicher Verlust.

**FM-27Q1-008 · [VERIFIZIERT] · P2** (FC-012 / FG-008)
`src/screens/HistoryScreen.jsx:58-67` rechnet die Tagesüberschriften («Heute») in `useMemo` ohne Datum; `HistoryScreen.jsx:129` rechnet «wartet» bei jedem Rendern neu. Nach Mitternacht steht in derselben Karte «Heute» über Bezügen, die nicht mehr als heute gelten. `src/screens/ShotScreen.jsx:179-182` rechnet den Bewertungs-Hinweis nur bei neuen Daten. Es gibt keinen Listener für die Rückkehr in die App ausser für den Bildschirm (`App.jsx:185`). Prio neu P2 statt P1: nur Anzeige, nach einem Tab-Wechsel richtig.

**FM-27Q1-009 · [VERIFIZIERT] · P1** (FC-015 / FG-009)
`src/components/DateField.jsx:27-37` (`textToIso`) prüft kein Höchstdatum, nur der Kalender hat `max`; `src/screens/BeansScreen.jsx:81` prüft nur, ob ein Datum da ist. Testfall: heute 30.12.2026, getippt 05.01.2027 → ein Bezug von heute bekommt −6 Tage seit Röstung. Widersprüchliche Prüfung (Kalender sperrt, Tippen nicht), darum P1.

**FM-27Q1-010 · [VERIFIZIERT] · P1** (FC-020)
`src/data/profile.js:110` kann `finer` negativ machen (Kurve zeigt gröber), `profile.js:120` setzt die Richtung trotzdem aus dem Altersunterschied. `src/components/startText.js:19-21` schreibt den Betrag mit dieser Richtung. Testfall: damals Tag 10, heute Tag 30, Kurve +3 Mühlenzahlen → `steps` −3, eingestellt wird Stufe +3 (gröber), der Text sagt «3 feiner». Vorzeichen-Bruch, P1 bleibt.

**FM-27Q1-011 · [VERIFIZIERT] · P2** (FC-021)
Gleiche Bedingung `low.shots === 0`: `src/screens/BeansScreen.jsx:145` zeigt «bald leer» (`de.js:411`), `src/screens/BeanDetailScreen.jsx:131` «Packung ist laut Schätzung leer» (`de.js:414`). Testfall: 10 g Rest, Dosis 18 g → 0 Bezüge → Liste «bald leer», Seite «leer»; bei 0 g sagt die Liste auch «bald leer» (Steckbrief: 0 g = leer). Prio neu P2 statt P1: Beide sagen «nachkaufen», nur das Wort weicht ab.

**FM-27Q1-012 · [VERIFIZIERT] · P2** (FC-022)
`src/screens/BeansScreen.jsx:121,132` rundet den Mittelwert direkt; `src/screens/BeanDetailScreen.jsx:83,95` rundet erst auf 0,1, dann aufs Wort. Testfall: 11 Noten mit Summe 27 (6 × «Geht so», 5 × «Gut») → 2,4545 → Liste «Geht so», Bohnen-Seite 2,5 → «Gut». Prio neu P2 statt P1: Randfall, nur bei Mittelwerten knapp unter ,5.

**FM-27Q1-013 · [VERIFIZIERT] · P2** (FC-023)
`src/screens/BeansScreen.jsx:117` aktuelle Packung × Standarddosis; `src/components/ShotDetailSheet.jsx:36` Packung des Bezugs (sonst aktuelle) × Dosis des Bezugs; `src/data/trends.js:20` und `src/data/insights.js:16` ohne Ersatz-Packung. Testfall: 250 g für CHF 14.50 → Liste CHF 1.04 (18 g), Bezug mit 20 g CHF 1.16. Prio neu P2 statt P1: Bei 18 g, wie Yannic dosiert, sind die Zahlen gleich.

**FM-27Q1-014 · [VERIFIZIERT] · P2** (FC-027)
`src/screens/AnalysisScreen.jsx:120` gibt `recipe.yieldMin/Max` als Band; die Gruppe in `src/data/analysis.js:122` hat eine eigene Dosis; `src/data/coffee.js:129-135` skaliert das Fenster mit der Dosis. Testfall: 20 g Dosis → auf dem Bezug ist 40–50 g «ok», im Diagramm ist das Band 36–45 g. Prio neu P2 statt P1: Bei 18 g ohne Wirkung.

**FM-27Q1-015 · [VERIFIZIERT] · P1** (FC-038)
`src/components/BatchExtras.jsx:10` `parseFloat` hört beim ersten Zeichen auf, das keine Zahl ist. Testfall: «1.000» (auf der Zifferntastatur tippbar) → 1 g, «1'000» → 1 g, «CHF 24.50» → 0. Die Packung ist sofort leer, die Kosten pro Tasse werden 1000-mal zu hoch. Stille falsche Zahl, P1 bleibt.


### Block 2: FM-27Q1-016 bis 030

**FM-27Q1-016 · [VERIFIZIERT] · P1** (FC-049 / FG-019)
`src/i18n/de.js:61` `'who.title': 'Wer bist du?'` und `de.js:579` `'who.title': 'Für wen?'` im selben Objekt; der zweite Eintrag gewinnt (ebenso `en.js:61/579`). `src/components/WhoAmI.jsx:12` und `src/screens/MoreScreen.jsx:103` zeigen damit «Für wen?». P1 bleibt: Der erste Bildschirm stellt die falsche Frage.

**FM-27Q1-017 · [VERIFIZIERT] · P2** (FC-053 / FG-020)
`de.js:105` «Es ersetzt alle Daten», `de.js:249` «Der Sync gibt es». Prio neu P2 statt P1 (Gemini): Grammatik, kein falscher Inhalt; `sync.unavailable` erscheint nur in der Browser-Vorschau, nie in der App.

**FM-27Q1-018 · [VERIFIZIERT] · P2** (FC-007)
`src/screens/ShotScreen.jsx:276` «Jetzt sichern» ruft nur `goTo('more')`. Der Knopf verspricht eine Handlung und öffnet eine Liste. P2 bleibt.

**FM-27Q1-019 · [VERIFIZIERT] · P3** (FC-008)
`src/screens/BeanDetailScreen.jsx:207` zeigt «Packung leer?» bei jeder nicht archivierten Bohne. `docs/entscheidungen.md:143` (2026-12-23): nur bei knappem oder unbekanntem Vorrat. Die Bedingung `(low || !stock)` fiel mit Commit `bd8dd02` («Neues Aussehen, Paket 4», 2026-12-27) weg, ohne neuen Entscheid. Prio neu P3 statt P2: Eine Zeile zu viel, nichts geht kaputt. Ob die Zeile bleiben soll, bleibt eine Frage.

**FM-27Q1-020 · [VERIFIZIERT] · P2** (FC-009)
`src/screens/ShotScreen.jsx:374` bietet beim Bearbeiten «Neue Bohne» an; `src/screens/BeansScreen.jsx:104` springt danach mit `goTo('shot', { useBean })`; `src/App.jsx:150` beendet bei einem Sprung mit Auftrag das Bearbeiten (`setEditShot(null)`). Die Änderungen am Bezug sind still weg, die neue Bohne landet im leeren Formular. P2 bleibt.

**FM-27Q1-021 · [VERIFIZIERT] · P2** (FC-010)
`src/screens/BeansScreen.jsx:217` «Warum?» ruft `goTo('knowledge')`; `src/App.jsx:245` zeigt `BeansScreen` nur bei `tab === 'beans'`, beim Wechsel zu Wissen wird es abgebaut, das Formular (`editing`) und die offene Bohnen-Seite sind weg; `App.jsx:161` kehrt mit `intent` null zurück. P2 bleibt.

**FM-27Q1-022 · [VERIFIZIERT] · P3** (FC-017 / FG-006)
`src/App.jsx:244,246` geben `HistoryScreen` und `AnalysisScreen` kein `goBack` (anders als `BeansScreen`, `App.jsx:245`); `App.jsx:141` leert den Rückweg bei jedem Tab-Tipp (`App.jsx:257`). Die Android-Zurücktaste führt zurück (`App.jsx:169`). Prio P3 statt P2 (Gemini): Auf Android geht der Weg zurück immer über die Zurücktaste.

**FM-27Q1-023 · [VERIFIZIERT] · P3** (FC-018 / FG-005)
`src/components/Sheet.jsx:41` `dismiss` schliesst ohne Prüfung auf Änderungen, ausgelöst durch Wischen (`:66`), Hintergrund (`:105`), ✕ (`:111`) und Zurücktaste (`:80`). Prio P3 statt P2 (Gemini): Verloren geht nur Getipptes, nichts Gespeichertes; Rückfragen sind laut Entscheid C1 nicht erwünscht, ein «Rückgängig» wäre eine Verbesserung.

**FM-27Q1-024 · [VERIFIZIERT] · P3** (FC-024 / FG-011)
`src/data/extras.js:58-65` (`monthlySummary`) und `src/data/trends.js:25-44` (`monthlySeries`) zählen die Monate zweimal; nur die zweite filtert `createdAt <= now` und begrenzt auf 12 Monate. Testfall: Ein Bezug vom anderen Handy mit 2 Minuten Uhr-Vorsprung fehlt kurz in den Balken, steht aber in den Monatsdetails. Heute gleiche Zahlen. Prio P3 statt P2 (Gemini): Code-Hygiene.

**FM-27Q1-025 · [VERIFIZIERT] · P2** (FC-025 / FG-013)
`src/data/analysis.js:227` zählt `Math.floor(ms / DAY) + 1`; `src/data/trends.js:13,50` zählt Kalendertage. Testfall: erster Bezug 23.12. 20:00, jetzt 29.12. 08:00 → «Tassen pro Tag» 7 Tage (erscheint), «Wann nachbestellen» 6 Tage (`MIN.reorderDays` 7, `analysis.js:11`) → erscheint erst am Abend. P2 bleibt.

**FM-27Q1-026 · [VERIFIZIERT] · P2** (FC-026)
`src/data/trends.js:66` verlangt nur irgendeinen Bezug mit Kosten; `:75` rechnet `sum(recent)` mit 0 für Bezüge ohne Preis. Testfall: Bohne mit Preis bis September, seit Oktober nur Bohnen ohne Preis → die letzten 90 Tage kosten 0 → `src/screens/AnalysisScreen.jsx:223` zeigt «CHF 0*». P2 bleibt (falsche Zahl, der Stern mildert).

**FM-27Q1-027 · [VERIFIZIERT] · P2** (FC-028)
`src/data/useBarista.js:157` rechnet nach einer Korrektur `daysSince(batch.roastDate, s.createdAt)` ohne Untergrenze; `src/data/coffee.js:69-75` liefert dann eine negative Zahl. Testfall: Bezug vom 10.12., Röstdatum der Packung auf 15.12. korrigiert → −5 Tage. `src/data/analysis.js:138` filtert ≥ 0 für «Wann eine Packung am besten ist», andere Stellen nicht. P2 bleibt (Invariante «≥ 0» verletzt).

**FM-27Q1-028 · [VERIFIZIERT] · P2** (FC-030 / FG-010)
`src/components/ShareBar.jsx:4` rundet jeden Teil einzeln. Testfall (2, 2, 3): 28,6 → 29, 28,6 → 29, 42,9 → 43 = 101 %; (1, 1, 1) = 99 %. P2 bleibt.

**FM-27Q1-029 · [VERIFIZIERT] · P2** (FC-031 / FG-012)
`src/data/exportImport.js:66` schreibt Zahlen mit Komma, `exportImport.js:82` das Verhältnis mit `formatRatio` (`src/data/coffee.js:105`, «1:2.2»). P2 bleibt: Eine Tabellen-App kann «1:2.2» als Uhrzeit lesen.

**FM-27Q1-030 · [VERIFIZIERT] · P3** (FC-035 / FG-016)
`src/components/MonthBars.jsx:59` beschriftet die Balken ohne Jahr; die Zeile über dem Diagramm nennt das Jahr (`MonthBars.jsx:27,34`, `year: 'numeric'`). Prio P3 statt P2 (Gemini): Das Jahr steht da, sobald man einen Balken antippt.

### Block 3: FM-27Q1-031 bis 045

**FM-27Q1-031 · [VERIFIZIERT] · P2** (FC-036)
`src/data/coffee.js:132-133` rundet die Ränder auf 0,5 g, `coffee.js:143` vergleicht mit dem gerundeten Rand. Testfall: Ristretto 18 g → Rand 1,7 × 18 = 30,6 g, gerundet 30,5 g; die Waage zeigt 30,6 g, eingetippt (das Feld behält eine Nachkommastelle, `src/components/Stepper.jsx:28`) → «zu viel», obwohl genau im bestätigten Fenster. P2 bleibt (Randfall).

**FM-27Q1-032 · [VERIFIZIERT] · P2** (FC-037)
`src/data/useBarista.js:234` macht die Beispielbohne zur zuletzt genutzten, `src/screens/ShotScreen.jsx:114` wählt sie darum vor. `useBarista.js:238-243` löscht Beispielbohnen und nur Beispiel-Bezüge; ein echter Bezug darauf bleibt ohne Bohne. `src/sync/merge.js:91` sendet Beispiel-Einträge nie, der echte Bezug geht aber ans andere Handy, dort ebenfalls ohne Bohne. P2 bleibt.

**FM-27Q1-033 · [VERIFIZIERT] · P2** (FC-039)
`src/screens/MoreScreen.jsx:128` öffnet «Bearbeiten» nur für das aktive Gerät; `MoreScreen.jsx:273` zeigt «Ausmustern» nur, wenn das Gerät nicht aktiv ist. Die Bedingungen schliessen sich aus, der Knopf erscheint nie. P2 bleibt.

**FM-27Q1-034 · [VERIFIZIERT] · P3** (FC-040)
`src/data/extras.js:98-104` speichert nur Bohnen, Bezüge und Geräte; `extras.js:108-109` füllt Rezept, Währung, aktive Geräte und Löschmarker aus `emptyData`. Prio neu P3 statt P2: Der Weg kommt nur nach einem Ladefehler vor, und mit Abgleich holt `src/sync/merge.js:75-77` Rezept, Währung und aktive Geräte vom Server zurück (lokaler Stand 0 ist älter). Ohne Abgleich bleibt der Fehler.

**FM-27Q1-035 · [OFFEN – Entscheid] · P2** (FC-043)
Belegt ist der Unterschied: `src/screens/BeanDetailScreen.jsx:57,61` nimmt für «Beste Bezüge» `role: 'any'` (gemacht oder getrunken), `src/data/extras.js:40` für die Rangliste den Standard `role: 'drink'` (`src/data/beanStats.js:21`). Offen ist die Absicht: «Beste Bezüge» dient auch als Vorlage für Einstellungen, und Einstellungen zählen laut Steckbrief beim Macher. Ob unter «Ich» nur Getrunkenes stehen soll, ist eine Challenge-Frage.

**FM-27Q1-036 · [VERIFIZIERT] · P3** (FC-047)
`src/screens/ShotScreen.jsx:111` sortiert nach letzter Nutzung, dann angelegt; `src/data/beanStats.js:15-17` dazwischen nach Röstdatum. Gleichstand gibt es nur bei noch nie genutzten Bohnen. Prio neu P3 statt P2: betrifft nur die Reihenfolge neuer Bohnen in der Auswahl.

**FM-27Q1-037 · [VERIFIZIERT] · P2** (FC-050)
`src/data/coffee.js:209` legt die Note als Zahl in den Hinweis; `src/components/CheckPanel.jsx:12` gibt sie im Standardfall unverändert an `de.js:136` weiter («die Note ist aber nur «1»»). `balanceHigh` nutzt `ratingWord` (`CheckPanel.jsx:11`). P2 bleibt.

**FM-27Q1-038 · [VERIFIZIERT] · P2** (FC-051)
Keine Einzahl-Schlüssel für `stock.line` (`de.js:369`, benutzt in `src/data/batchInfo.js:13`), `refill.left` (`de.js:616`, `src/screens/AnalysisScreen.jsx:206`), `knowledge.glossaryHits` (`de.js:123`, `src/screens/KnowledgeScreen.jsx:149`). `start.day` und `start.age.*` (`de.js:301,306-308`) nutzen `{d}`, die Einzahl-Regel greift nur bei `n` (`src/i18n/i18n.jsx:25`). Testfall: 20 g Rest, 18 g Dosis → «reicht für ca. 1 Bezüge». P2 bleibt.

**FM-27Q1-039 · [VERIFIZIERT] · P2** (FC-052)
`de.js:574` und `de.js:105` setzen Zahlen in feste Mehrzahl. Testfall: 1 Bohne, 1 Bezug → «1 Bohnen und 1 Bezüge werden … gelöscht». P2 bleibt.

**FM-27Q1-040 · [VERIFIZIERT] · P2** (FC-054 / FG-023 / FG-024)
`de.js:106` «Mit Sync … aus der Cloud», `de.js:105` «auf diesem Gerät», `de.js:249` «Der Sync». Die App sagt sonst «Abgleich» und «Handy». P2 bleibt.

**FM-27Q1-041 · [VERIFIZIERT] · P2** (FC-055 / FG-022)
`de.js:17` «Shots laufen oft unruhig», `de.js:231` «Hinweis für den nächsten Shot», `src/knowledge/de.js:108,372,390`. P2 bleibt.

**FM-27Q1-042 · [VERIFIZIERT] · P2** (FC-056 / FG-026)
`de.js:96` «Startzeit», `de.js:142` «Brühzeit», das Feld beim Bezug heisst «Zeit». P2 bleibt.

**FM-27Q1-043 · [VERIFIZIERT] · P2** (FC-057 / FG-025)
`de.js:102` «Temp. tiefste», `:314` «Temp {temp}», `:525` «Temp {n}», `:530` «{n} T», `:593` «Temp», `:121` «Min.», `:375` «mind.». `docs/entscheidungen.md:7`: «Wörter nie trennen … und nie abkürzen.» P2 bleibt.

**FM-27Q1-044 · [VERIFIZIERT] · P2** (FC-058)
`src/knowledge/de.js` nennt den Ertrag elfmal «Ausbeute» (u. a. Zeilen 38, 160, 200, 218, 459); Zeile 203 meint mit «Ausbeute» Prozent (Extraktion). Die App sagt «Ertrag». P2 bleibt.

**FM-27Q1-045 · [VERIFIZIERT] · P2** (FC-059)
`src/knowledge/de.js:204` «die Waage und die Stoppuhr reichen», `:422` «Zeit stoppen». Bei Yannic wird die Zeit an der Maschine eingestellt; die Stoppuhr ist ausdrücklich abgelehnt. P2 bleibt.

### Block 4: FM-27Q1-046 bis 060

**FM-27Q1-046 · [VERIFIZIERT] · P2** (FC-060)
`src/knowledge/de.js:109` «Espresso schmeckt oft am besten etwa 7 bis 28 Tage nach dem Rösten»; `src/data/coffee.js:87` mittlere Röstung `[4, 6, 21, 35]`, ab Tag 22 also «wird älter». Der Widerspruch ist belegt; welche Seite gilt, ist eine Challenge-Frage.

**FM-27Q1-047 · [VERIFIZIERT] · P2** (FC-061)
`de.js:280-281` «mehr / weniger Ertrag als dein Rezept», `de.js:283,287` «als im Rezept». Verglichen wird mit `yieldWindow` (`src/data/coffee.js:129-135`), das bei Ristretto und Lungo gar nicht aus dem Rezept kommt. P2 bleibt.

**FM-27Q1-048 · [VERIFIZIERT] · P2** (FC-062)
`src/components/LoginScreen.jsx:36` hängt den rohen Code an («(auth/invalid-credential)»). `src/sync/useSync.js:17` gibt bei Netzfehlern auch beim Anmelden `sync.err.network` zurück, `de.js:265` «Die Änderungen werden später abgeglichen» passt vor dem ersten Login nicht. P2 bleibt.

**FM-27Q1-049 · [VERIFIZIERT] · P2** (FC-063)
`de.js:248` nennt «Bohnen, Bezüge, Mühle und Maschine»; abgeglichen werden auch Standardrezept, Währung und aktive Geräte (`src/sync/merge.js:36-37` `sharedMeta`). P2 bleibt.

**FM-27Q1-050 · [VERIFIZIERT] · P3** (FC-066 / FG-021)
`de.js:320` «Reine Faustregel, … Sie lernt mit, sobald du bewertest.» Grammatisch bezieht sich «Sie» auf die Faustregel. Prio P3 statt P2 (Gemini): Man versteht, was gemeint ist.

**FM-27Q1-051 · [VERIFIZIERT] · P2** (FC-068)
`de.js:318` «höchste Note, bei Gleichstand der ausgewogenste Regler»; `src/data/profile.js:33-37` nimmt nur Bezüge ab «Gut» und sortiert zuerst nach `tasteReliable` (Espresso oder «pur probiert»), erst dann nach Note. Testfall: Cappuccino «Top» und Espresso «Gut» → der Vorschlag nimmt den Espresso. P2 bleibt.

**FM-27Q1-052 · [VERIFIZIERT] · P2** (FC-070)
`de.js:141` «sonst nutzt ihr etwa {usual} g»; `src/data/coffee.js:216` setzt `usual` auf `recipe.dose`, nicht auf die übliche Dosis aus den Bezügen. P2 bleibt.

**FM-27Q1-053 · [VERIFIZIERT] · P2** (FC-071)
`de.js:213` «Noch keine Sicherung», obwohl die automatische Sicherung im Handy läuft (`src/data/extras.js:98`, `snapshotDue`) und «Mehr» sie zeigt. Gemeint ist «keine Datei gespeichert». P2 bleibt.

**FM-27Q1-054 · [VERIFIZIERT] · P3** (FC-075 / FG-028)
`src/i18n/en.js:99` «Barista · prototype 0.2», `src/screens/MoreScreen.jsx:223` hängt Version und Build an. Prio P3 statt P2 (Gemini): nur Englisch, nur die Versionszeile.

**FM-27Q1-055 · [VERIFIZIERT] · P2** (FC-079)
Der Rest der Packung heisst `de.js:409` «noch ca. {n} Bezüge» und `de.js:616` «noch {n} Tassen» (`src/data/analysis.js:240` `cups` = Rest ÷ Dosis, gleiche Rechnung). Welches Wort gilt, ist eine Frage (5C). P2 bleibt.

**FM-27Q1-056 · [VERIFIZIERT] · P2** (FG-015, neu von Gemini)
`src/data/exportImport.js:67` hat keine Spalte für «Sauer und bitter zugleich» (`channel`); `exportImport.js:84` schreibt die Note als Zahl, `de.js:118` `csv.rating` «Bewertung» ohne Skala, während `de.js:210` beim Regler die Skala nennt. Ein Bezug mit `channel` sieht in der CSV aus wie «ausgewogen» oder leer. P2.

**FM-27Q1-057 · [OFFEN – Entscheid] · P3** (FG-017, neu von Gemini)
Belegt: `src/data/exportImport.js:7` speichert nur `data`, ohne Handy-Einstellungen. Ob das ein Fehler ist, ist offen: Der Steckbrief sagt «Nicht abgeglichen: Einstellungen pro Handy», das alte Backlog führt es als Idee I4 (`docs/backlog.md:156`). Challenge-Frage.

**FM-27Q1-058 · [ENTKRÄFTET]** (FG-018, neu von Gemini)
Gegenbeweis: `src/data/exportImport.js:15-20` und `src/data/model.js:143-146` melden fünf Ursachen einzeln (`de.js:108-111,448`: kein JSON, kein Objekt, nicht aus Barista, Bohnen/Bezüge fehlen, neuere Version). `err.broken` (`exportImport.js:22-24`) bleibt nur für den Rest, wenn die Daten selbst nicht lesbar sind. Ein genauerer Grund hilft dort nicht weiter.

**FM-27Q1-059 · [VERIFIZIERT] · P3** (FG-027, neu von Gemini; bei Claude nur als bekannt P3-11 erwähnt, ohne ID)
`src/screens/AnalysisScreen.jsx:53` `formatMoney` («CHF 1234.50», `src/data/format.js:13`), `AnalysisScreen.jsx:54,189,219` `money2` («1’234.50», Währung nur im Titel), `AnalysisScreen.jsx:223` «CHF 420» (bewusst auf Franken gerundet, `src/data/trends.js:75`). Prio P3 statt P2: Alle Werte sind richtig und lesbar, nur die Schreibweise wechselt.

**FM-27Q1-060 · [ENTKRÄFTET]** (FG-029, neu von Gemini)
Gegenbeweis: `docs/entscheidungen.md:100` sagt «WDT und Leveler werden nicht mehr **erfasst**: Leveler immer, WDT selten». Gestrichen wurde das Formularfeld, nicht die Technik. Der Rat in `de.js:272` bei Kanalbildung bleibt fachlich richtig. Kleine Idee ohne Fehler: «Leveler» weglassen, weil er ohnehin immer benutzt wird.

### Block 5: FM-27Q1-061 bis 075

**FM-27Q1-061 · [VERIFIZIERT] · P3** (FC-013)
`src/screens/ShotScreen.jsx:131-133` und `:138-146` laden die Vorlage nur bei neuer Bohne oder geändertem Plan neu, nie bei geänderter Mühle oder Person; `ShotScreen.jsx:61` hält `maker: me` vom Zeitpunkt der Vorlage. Gespeichert wird zwar mit der neuen Mühle (`:295`), aber mit dem Mahlgrad der alten Vorlage. P3 bleibt.

**FM-27Q1-062 · [OFFEN – Entscheid] · P3** (FC-014)
Belegt: `src/data/useBarista.js:110` behält `createdAt`, das Bearbeiten-Formular hat kein Datum. Ob man Datum, Uhrzeit und Packung ändern können soll, ist eine Produktfrage (Challenge-Frage).

**FM-27Q1-063 · [OFFEN – Gerätetest] · P3** (FC-016)
Belegt: `src/App.jsx:68,81` ersetzt die ganze App durch den Anmelde-Bildschirm, sobald der Status «signedout» ist; ein angefangener Bezug ist dann weg. Ob Firebase eine laufende Anmeldung je von selbst beendet, zeigt nur das Gerät. Test unten.

**FM-27Q1-064 · [OFFEN – Gerätetest] · P3** (FC-019)
Belegt: Das Formular lebt nur im Speicher (`ShotScreen.jsx` `useState(form)`, kein Entwurf in `storage`). Ob Android die App beim Wechsel zur Waage oder Kamera wirklich beendet, zeigt nur das Gerät. Test unten.

**FM-27Q1-065 · [VERIFIZIERT] · P3** (FC-029)
`src/data/analysis.js:66,180` runden den Median mit `Math.round`. Testfall: Median aus −2 und −1 = −1,5 → −1; aus 1 und 2 = 1,5 → 2. Halbe Werte gehen immer Richtung wärmer. P3 bleibt.

**FM-27Q1-066 · [VERIFIZIERT] · P3** (FC-032)
`timeTolerance: 4` steht nur in `src/data/model.js:75` und wird nirgends gelesen; `src/data/coffee.js:218` prüft 12–60 s. P3 bleibt (toter Wert).

**FM-27Q1-067 · [VERIFIZIERT] · P3** (FC-033)
`src/screens/ShotScreen.jsx:65` belegt den Ertrag ohne passenden Bezug mit der Mitte des Rezepts (36 + 45) ÷ 2 → 41 g, egal welches Getränk. Testfall: neue Bohne, Getränk Ristretto → 41 g vorbelegt, Fenster 18–30,5 g. P3 bleibt.

**FM-27Q1-068 · [VERIFIZIERT] · P3** (FC-034 / FG-014)
`src/data/coffee.js:134` liest `recipe?.dose`, Zeile 135 dann `recipe.yieldMin` ohne Schutz. Heute geben alle Aufrufer `data.recipe` mit, und `flowStatus` prüft vorher (`coffee.js:140`). P3 bleibt.

**FM-27Q1-069 · [VERIFIZIERT] · P3** (FC-041)
`src/screens/BeansScreen.jsx:278` gibt der Gruppe «Noch zu wenig Noten» die Klasse `archived` (blass wie das Archiv, `:300`); in der Rangliste zeigt `card` ein Archiv-Zeichen nur über «Wieder kaufen?» (`:137`). P3 bleibt.

**FM-27Q1-070 · [VERIFIZIERT] · P3** (FC-042)
`src/styles.css:1089-1093` hat `.score-1`, `-3`, `-4`, `-5`, aber keine `.score-2`; «Geht so» bleibt grau, obwohl `src/components/RatingBadge.jsx:1` sagt «Farbe steigt von Rostrot (Schlecht) bis Grün (Top)». P3 bleibt.

**FM-27Q1-071 · [VERIFIZIERT] · P3** (FC-044)
`src/screens/HistoryScreen.jsx:81` zählt hinter jeder Bohne alle Bezüge, unabhängig vom Filter «Ich». P3 bleibt.

**FM-27Q1-072 · [VERIFIZIERT] · P3** (FC-045)
`HistoryScreen.jsx:81` beschriftet nur mit `b.name`; `src/screens/BeansScreen.jsx:85` prüft Doppelte nur beim Anlegen (`!editing.id`). P3 bleibt.

**FM-27Q1-073 · [VERIFIZIERT] · P3** (FC-046)
`src/components/CompareSheet.jsx:25` zeigt nur den Tag (`dayText … short`), auch in der Auswahl (`:96`). Zwei Bezüge vom selben Morgen sehen gleich aus. P3 bleibt.

**FM-27Q1-074 · [VERIFIZIERT] · P3** (FC-048)
Kein `trim` beim Speichern der Notiz und kein `maxLength` im ganzen Code (Suche über `src/`); `src/components/ShotDetailSheet.jsx:70` zeigt eine Notiz aus Leerzeichen als leere Notiz mit Symbol. P3 bleibt.

**FM-27Q1-075 · [VERIFIZIERT] · P3** (FC-064 / FG-030)
Skript über `src/i18n/de.js` gegen alle Quelldateien (ohne Tests, mit dynamischen Präfixen wie `` `tag.${` ``): 41 von 802 Schlüsseln werden nie benutzt, u. a. `tag.*` (11), `shot.otherBeans`, `shot.ratingMissing`, `toast.pickRating`, `sync.now`. Deckt sich mit beiden Berichten. P3 bleibt.

### Block 6: FM-27Q1-076 bis 084

**FM-27Q1-076 · [VERIFIZIERT] · P3** (FC-065)
`de.js:232` «Mit einem Tipp ist er eingestellt»; `src/screens/ShotScreen.jsx:65-66` übernimmt den Plan (`prefs.next`) beim nächsten Bezug schon von selbst. P3 bleibt.

**FM-27Q1-077 · [VERIFIZIERT] · P3** (FC-067)
`de.js:343,354,357` «deinen Bewertungen», «Deine guten Bezüge», «deiner eigenen Bezüge»; beim Filter «Beide» zählen die Bezüge beider Personen (`src/screens/BeanDetailScreen.jsx:57`). P3 bleibt.

**FM-27Q1-078 · [VERIFIZIERT] · P3** (FC-069)
`de.js:407` «3 bewerteten Bezügen»; `src/data/extras.js:42` zählt nur Bezüge mit Note, ein Bezug nur mit Regler gilt sonst als bewertet. P3 bleibt.

**FM-27Q1-079 · [VERIFIZIERT] · P3** (FC-072)
`src/knowledge/de.js` schreibt Kommazahlen in 14 Zeilen mit Komma («1:2,5», «0,1 g»), die App mit Punkt (`src/data/coffee.js:105`). Welche Schreibweise gilt, ist eine weitere Frage. P3 bleibt.

**FM-27Q1-080 · [VERIFIZIERT] · P3** (FC-073)
`src/i18n/en.js:382,383,408` «score», sonst «rating». P3 bleibt.

**FM-27Q1-081 · [VERIFIZIERT] · P3** (FC-074)
`en.js:51,313,543` «Grind {n}», sonst «Step». P3 bleibt.

**FM-27Q1-082 · [VERIFIZIERT] · P3** (FC-076)
`en.js:22` «Dialed in», `en.js:523` «dialled in»; in `en.js` stehen gerade und typografische Anführungszeichen nebeneinander. P3 bleibt.

**FM-27Q1-083 · [VERIFIZIERT] · P3** (FC-077)
Das Glossar hat `src/knowledge/de.js:486` «Kaliber», im englischen Wissen fehlt der Begriff. P3 bleibt.

**FM-27Q1-084 · [VERIFIZIERT] · P3** (FC-078)
`src/styles.css:678,688,699` (Wissen) und `:218,370` schreiben Beschriftungen in Grossbuchstaben; `docs/entscheidungen.md:211` hat das für Feldbeschriftungen abgeschafft. P3 bleibt.

## Pass 5C: Abschluss

### Ergebnis in Zahlen
84 Master-Funde geprüft: **77 [VERIFIZIERT]** (P0 0, P1 8, P2 37, P3 32), **2 [ENTKRÄFTET]**, **5 [OFFEN]** (3 Entscheid, 2 Gerätetest).
Kein Fund bleibt P0. Die drei P0 von Gemini (FG-001, FG-002, FG-007) und der P0 von Claude (FC-004) sind echt, aber ohne Datenverlust und von Hand korrigierbar; darum P1. Gemini hat viele Wording-Punkte eine Stufe höher eingestuft, Claude einige Randfälle; die Prio richtet sich jetzt nach der Wirkung im Alltag (18 g Dosis, Android-Zurücktaste, Abgleich an).

### Explizit entkräftet
- **FM-27Q1-058 (FG-018) «Fehlermeldung nennt keine Ursache»:** Es gibt schon fünf eigene Meldungen (`src/data/exportImport.js:15-20`, `src/data/model.js:143-146`, `de.js:108-111,448`). «Beschädigt» bleibt nur für den Rest. Geprüft 2026-12-30.
- **FM-27Q1-060 (FG-029) «Rat zu WDT und Leveler widerspricht dem Entscheid»:** Laut `docs/entscheidungen.md:100` werden WDT und Leveler nur nicht mehr **erfasst**, der Leveler ist immer im Einsatz. Der Rat bei Kanalbildung bleibt richtig. Geprüft 2026-12-30.

### Challenge-Fragen (die fünf wichtigsten)
1. **Sicherung einlesen (FM-27Q1-003):** Wenn du mit Abgleich eine Sicherung einliest, soll sie auch Einträge zurückholen, die seither gelöscht wurden (wie «Frühere Stände»)? Oder bleibt Gelöschtes gelöscht, und der Text sagt das ehrlich?
2. **«Ich» bei «Beste Bezüge» (FM-27Q1-035):** Sollen unter «Ich» auf der Bohnen-Seite nur Kaffees stehen, die du getrunken hast (wie in der Rangliste)? Oder auch die, die du für Paloma gemacht hast, weil sie als Vorlage für die Einstellung dienen?
3. **Frische-Grenze (FM-27Q1-046):** Gilt der Code (mittlere Röstung am besten bis Tag 21, dann «wird älter») oder das Wissen (Espresso 7 bis 28 Tage)? Das andere wird angepasst.
4. **Bezug nachträglich datieren (FM-27Q1-062):** Soll man beim Bearbeiten Datum, Uhrzeit und Packung eines Bezugs ändern können, damit ein am nächsten Morgen nachgetragener Bezug am richtigen Tag zählt?
5. **Handy-Einstellungen in der Sicherung (FM-27Q1-057):** Sollen Sprache, Hell/Dunkel und «Wer bin ich» in die Sicherungsdatei, damit ein Handywechsel einfacher geht? Oder bleiben sie bewusst pro Handy?

Weniger dringend (jeweils eine kurze Antwort genügt):
- **FM-27Q1-019** «Packung leer?» immer zeigen (heute) oder nur bei knappem oder unbekanntem Vorrat (Entscheid vom 2026-12-23)?
- **FM-27Q1-055** Der Rest der Packung heisst überall «Bezüge» oder überall «Tassen»?
- **FM-27Q1-079** Kommazahlen im Deutschen mit Punkt wie die App («1:2.5») oder mit Komma wie das Wissen («1:2,5»)?
- **FM-27Q1-066** «± 4 s» im Standardrezept streichen, oder soll die App eine Zeit ausserhalb von 21–29 s melden?
- **FM-27Q1-070** «Geht so» grau lassen oder eine eigene Farbe?
- **FM-27Q1-006** Rückgängig bei «Nur 18 g» wie Löschen 5 s vormerken, oder bleibt es sofort, und die Regel kommt in `entscheidungen.md`?
- **FM-27Q1-023** Beim Schliessen eines Fensters mit Getipptem: Meldung «Verworfen» mit «Rückgängig» (keine Rückfrage, Entscheid C1)?
- **FM-27Q1-043** Gilt «nie abkürzen» auch für sehr enge Diagramm-Achsen («Temp», «{n} T»)?

## Offene Gerätetests
Für das 15-Minuten-Geräte-Gate (Guide 3), auf Yannics Handy mit Abgleich an.

| ID | Testschritt | Erwartet (heutiges Verhalten laut Code) |
|---|---|---|
| FM-27Q1-063 | Bezug halb ausfüllen, nicht speichern. In der Firebase-Konsole das Konto kurz deaktivieren (oder auf einem zweiten Gerät das Passwort ändern), dann zurück in die App und 1 Minute warten. | Laut Code: Die App wechselt zum Anmelde-Bildschirm, der halbe Bezug ist weg. Kommt das nie vor, ist der Fund erledigt. |
| FM-27Q1-064 | Bezug halb ausfüllen, dann Kamera, Browser und zwei weitere grosse Apps öffnen und 5 Minuten benutzen. Zurück zu Barista. | Laut Code: Startet die App neu (Splash), ist das Formular leer. Bleibt sie offen, sind die Werte noch da und der Fund ist im Alltag selten. |

Nicht neu, aber weiterhin offen (aus dem Projekt): Zwei-Handy-Test des Abgleichs. Dabei gleich FM-27Q1-004 prüfen: Röstdatum auf Handy A korrigieren, auf Handy B die Tage seit Röstung eines alten Bezugs ansehen (erwartet heute: alter Wert).

## PR-Pakete
Alle verifizierten P0–P2 (45 Funde) in vier kleinen Paketen. Die P3-Punkte (32) sind Aufräumarbeit und kommen nach `docs/backlog.md`, sobald das Audit gemergt ist.

### Paket 1: Daten und Eingaben stimmen (P1 zuerst)
**Stand 2026-12-30: gebaut** (Branch `claude/project-thread-mv71om`), Tests in `src/data/__tests__/paket1.test.js` und `e2e/app.spec.js`. Antworten auf die Challenge-Fragen: `docs/entscheidungen.md`, Eintrag 2026-12-30.
FM-27Q1-001, 002, 004, 009, 010, 015, 027, 032.
Kurz: Doppeltipps auf «Bezug speichern» und «Nur 18 g» abfangen, neu gerechnete Tage seit Röstung abgleichen, kein Röstdatum in der Zukunft, Startvorschlag-Text folgt der wirklichen Richtung, «1.000» und «1'000» als Zahl lesen, keine negativen Tage, Beispieldaten nicht vorwählen und echte Bezüge nicht verwaisen lassen.
Pflicht-Regressionstests: zweiter Tipp innert 1 s speichert nichts (Vitest mit `useQuickEntry`, Playwright für «Stimmt so»); `saveBean` setzt `updatedAt` an geänderten Bezügen und `pendingPushes` liefert sie; `textToIso` lehnt morgen ab; `ageShift` mit steigender Kurve ergibt `dir: 'coarser'`; `NumField` liest «1'000», «1.000» und «24.50»; `daysSince` nach Korrektur nie unter 0; `removeDemo` mit echtem Bezug auf der Beispielbohne.

### Paket 2: Gleiche Zahl auf jedem Bildschirm
**Stand 2026-12-31: gebaut** (Branch `claude/project-thread-mv71om`), Tests in `src/data/__tests__/paket2.test.js`.
FM-27Q1-011, 012, 013, 014, 025, 026, 028, 029, 031, 056.
Kurz: eine Regel für «leer / bald leer», eine Funktion «Note einer Bohne», eine Funktion «Kosten pro Bezug», Band im Diagramm aus `yieldWindow`, eine Tages-Hilfe für alle Tageszählungen, keine Hochrechnung ohne Kosten, Prozente ergeben 100, Rand des Ertragsfensters ungerundet vergleichen, CSV mit Komma im Verhältnis und mit Spalte «Sauer und bitter zugleich».
Pflicht-Regressionstests: die Testfälle aus Block 1 bis 3 als Vitest (10 g Rest; 11 Noten mit Summe 27; 20 g Dosis bei CHF 14.50; Band 40–50 g; 23.12. 20:00 bis 29.12. 08:00; 90 Tage ohne Preis; (2, 2, 3) → 100 %; Ristretto 30,6 g = ok; CSV-Zeile mit `channel`).

### Paket 3: Navigation, Rückgängig und Sicherung
**Stand 2026-12-31: gebaut** (Branch `claude/project-thread-mv71om`), Tests in `src/data/__tests__/paket3.test.js` und `e2e/app.spec.js`.
FM-27Q1-003 (nach Frage 1), 005, 007, 008, 018, 020, 021, 033.
Kurz: Text oder Verhalten beim Einlesen mit Abgleich, «Rückgängig» verschwindet nach endgültigem Löschen, Zurücktaste beendet das Bearbeiten wie «Abbrechen», «Heute» rechnet beim Zurückkommen neu, «Jetzt sichern» öffnet die Sicherung, «Neue Bohne» und «Warum?» verwerfen nichts, «Ausmustern» erreichbar.
Pflicht-Regressionstests: Playwright für Zurücktaste im Bearbeiten (landet im Verlauf), «Warum?» im Bohnen-Formular und zurück (Formular noch da), «Ausmustern» bei einem zweiten Gerät; Vitest für `mergeRemote` nach `replaceAll` je nach Antwort auf Frage 1 und für `createPendingDelete` nach `flush` (kein totes «Rückgängig»).

### Paket 4: Texte
**Stand 2026-12-31: gebaut** (Branch `claude/project-thread-mv71om`), dazu FM-27Q1-079 (Punkt im Wissen) nach Yannics Entscheid. Tests in `src/data/__tests__/paket4.test.js`.
FM-27Q1-016 (P1), 017, 037, 038, 039, 040, 041, 042, 043, 044, 045, 046 (nach Frage 3), 047, 048, 049, 051, 052, 053, 055 (nach der Frage dazu).
Kurz: «Wer bist du?» bekommt einen eigenen Schlüssel, Einzahl-Texte, «Abgleich» und «Handy» statt «Sync», «Cloud», «Gerät», «Bezug» statt «Shot», eine Bezeichnung für die Zeit, nichts abgekürzt, «Ertrag» im Wissen, keine Stoppuhr im Wissen, ehrliche Texte zu Rezept, Anmeldung, Abgleich und Sicherung. Die genauen Vorschläge stehen in der gemeinsamen Wording-Tabelle.
Pflicht-Regressionstests: Sprachtest findet doppelte Schlüssel in `de.js` und `en.js`; Test für Einzahl bei `stock.line`, `refill.left`, `knowledge.glossaryHits`, `more.deleteAllText`, `more.importSummary`; Suche nach «Shot», «Sync», «Cloud», «Gerät», «Temp» in deutschen Texten ergibt 0 Treffer.

## Pakete 5 bis 8: die übrigen offenen Punkte
Geschnitten am 2026-12-31, nach Nutzen im Alltag. Nicht gebaut werden FM-27Q1-006 (Rückgängig bleibt sofort) und 070 («Geht so» bleibt grau), weil Yannic es so will. Die Gerätetests 063 und 064 macht Yannic am Handy.

### Paket 5: Bezug datieren, Sicherung, Eingaben
**Stand 2026-12-31: gebaut** (Branch `claude/project-thread-mv71om`), Tests in `src/data/__tests__/paket5.test.js` und `e2e/app.spec.js`.
FM-27Q1-062, 057, 034, 074, 061, 067, 068.
Kurz: Beim Bearbeiten lassen sich Datum, Uhrzeit und Röstung ändern (nicht in der Zukunft). Sprache, Hell/Dunkel, Vibration und Person kommen in die Sicherungsdatei. Die Sicherung im Handy behält Rezept, Währung, aktive Geräte, Personen und Löschmarker. Notizen und kurze Felder werden getrimmt und begrenzt (500 und 80 Zeichen). Ein offenes Formular übernimmt eine neue Mühle oder Person. Ristretto und Lungo bekommen die Mitte ihres eigenen Fensters vorbelegt. `yieldWindow` stürzt ohne Rezept nicht ab.

### Paket 6: Bohnen und Auswertung
**Stand 2026-12-31: gebaut** (Branch `claude/project-thread-mv71om`), Tests in `src/data/__tests__/paket6.test.js`.
FM-27Q1-035 (nach Entscheid: «Ich» = nur selbst getrunkene), 019 (nach Entscheid: «Packung leer?» nur bei knapp oder leer), 036, 069, 071, 072, 065, 059, 024, 030, 073.

### Paket 7: Fenster und Zurück
**Stand 2026-12-31: gebaut** (Branch `claude/project-thread-mv71om`), Tests in `src/components/__tests__/discard.test.js` und `e2e/app.spec.js`.
FM-27Q1-023 (nach Entscheid: «Verworfen» mit «Rückgängig»), 022.

### Paket 8: Texte und Englisch
**Stand 2026-12-31: gebaut** (Branch `claude/project-thread-mv71om`), Tests in `src/data/__tests__/paket8.test.js`. Damit sind alle Funde ausser 006 und 070 (bewusst so gelassen) und den Gerätetests 063 und 064 erledigt.
FM-27Q1-066 (nach Entscheid: «± 4 s» fällt weg, keine Meldung), 050, 076, 077, 078, 054, 080, 081, 082, 083, 084, 075.
