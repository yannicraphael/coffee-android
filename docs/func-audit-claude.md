# Funktions-, Logik- und Wording-Audit (Claude) · 2027-q1

Playbook: `docs/vorlagen/functional-audit-playbook.md` (v4.1). Branch: `audit/func-2027-q1` ab `origin/main` (Commit `8443732`).
Stand: **Pass 4 erledigt** (2026-12-30), Steckbrief von Yannic bestätigt. Nächster Schritt: Pass 5 (braucht den Gemini-Bericht).
Fund-IDs `FC-001` ff. werden ab Pass 1 vergeben. Zuletzt vergebene ID: **FC-079**.


<!-- START STECKBRIEF FÜR GEMINI -->
## Bestätigter Domänen-Steckbrief (Barista, 2027-q1)
Bestätigt von Yannic am 2026-12-30. Massstab für alle Passes.
- **Haupt-Entitäten:** Bohne (mit Röstungen/Packungen), Bezug (auch «Nur Verbrauch» ohne Einstellungen), Gerät (Mühle, Maschine, Sieb), Standardrezept, Person (Yannic, Paloma), automatische Sicherung im Handy.
- **Kennzahlen:** Note in fünf Wörtern (1 Schlecht bis 5 Top, «gut» ab «Gut»), Regler sauer–bitter (0 = ausgewogen), Ratio Ertrag/Dosis, Fluss, Tage seit Röstung, Vorrat in g und Bezügen, Kosten pro Tasse/Monat/Jahr, Tassen pro Tag, Anteil «Sehr gut/Top».
- **Ziel-/Limit-Mechaniken:** Ertragsfenster Ristretto 1,0–1,7 × Dosis, Lungo 3,0–4,0 × Dosis, alle anderen Getränke (auch Americano und Milchgetränke) nach Standardrezept 36–45 g bei 18 g, Zeit 25 s ± 4. Vorrat knapp ab höchstens 3 Bezügen. Diagramme erst ab einer Mindestmenge.
- **Haupt-Listen & Perioden:** Verlauf (eine Karte pro Tag, in Etappen à 30 Tage), «Noch bewerten», Bohnenliste (Zuletzt · Beste), Röstungen, Beste Bezüge, Monatsbalken, Auswertung (Einstellen pro Bohne, Geschmack, Verbrauch).
- **Status-Übergänge:** Bezug: erfasst → bewertet (Note oder Regler) → bearbeitet → zum Löschen vorgemerkt (5 s Rückgängig) → gelöscht oder zurückgeholt. Ertrag: vorbelegt («noch nicht gewogen») → gewogen. Bohne: aktiv → Packung leer → neue Packung oder archiviert → gelöscht (mit Bezügen nur im Archiv). Startvorschlag: angeboten → übernommen oder «Nein danke» (pro Röstung).
- **Rollen:** Zwei gleichberechtigte Personen, kein Admin. Mit Konto ergibt sich die Person aus dem Konto, ohne Konto Wahl «Wer bist du?». «Für wen?»: Noten, Tassen, Kosten zählen beim Trinker, Einstellungen und Hinweise beim Macher.
- **Sync-Grenzen:** Offline-first. Firebase Firestore, Login mit E-Mail/Passwort, Registrierung gesperrt, nur zwei Konten. Abgeglichen: Bohnen, Bezüge, Geräte, gemeinsame Einstellungen. Nicht abgeglichen: Einstellungen pro Handy, Sicherungen.
- **Harte Invarianten:** Röstdatum nicht in der Zukunft (oder «unbekannt»); Tage seit Röstung ≥ 0; Vorrat nie unter 0 g: Wird mehr bezogen, als die Packung hatte, zeigt die App 0 g und die Packung gilt als leer (Abweichung kann vorkommen); Mahlgrad in den Grenzen der Mühle (1–60); Temperatur −4 bis +4; jeder Bezug gehört zu einer Röstung seiner Bohne; Note 1–5 oder leer.
- **Zeitgesteuertes & Hintergrund:** Sicherung im Handy etwa einmal pro Tag (7 bleiben), Datei in «Documents/Barista» einmal pro Woche (4 bleiben), Löschen wird nach 5 s oder beim Wechsel in den Hintergrund endgültig, Bildschirm bleibt am Bezug an, Sicherungs-Erinnerung, offene Bewertung 24 h auf dem Bezug. Keine Mitteilungen, kein Widget.
- **Tagesgrenze:** «Heute», Tageskarten, Tassen pro Tag und Tage seit Röstung wechseln um Mitternacht nach Handy-Uhr (Schweizer Zeit).
- **Kauf/Abo:** N/A. **Hardware:** N/A (keine Waage angebunden); Vibration. **Konfliktregel Offline-Sync:** Pro Eintrag gewinnt die neuere Änderung ganz (Zeitstempel der Handy-Uhr); Löschmarker gegen Einträge nach Zeitstempel.
- **Zielregionen & Sprachen:** de-CH (Schweizer Schreibweise «ss», Geld als «CHF 0.54») und Englisch, pro Handy wählbar. Nur Hochformat.
<!-- ENDE STECKBRIEF FÜR GEMINI -->

---

## Pass 4: Konsolidierter Bericht

Stand 2026-12-30, Branch `audit/func-2027-q1`. Grundlage: Pass 0 bis Pass 3 (Rohfunde im Anhang, Wortlaut unverändert), bestätigter Steckbrief, `docs/entscheidungen.md`, `docs/backlog.md`. Kein App-Code verändert.
Die P0- und P1-Funde habe ich im Code nachgeprüft. Die Stellen sind unverändert (`HistoryScreen.jsx` Abhängigkeiten von `groups`, `merge.js` Zeitstempel-Vergleich, `BatchExtras.jsx` `parseFloat`, `profile.js` `dir`, `de.js` `who.title` zweimal, `AnalysisScreen.jsx` `Steady` mit dem Fenster aus dem Rezept).

**Kurz:** 79 Funde (FC-001 bis FC-079), keiner entkräftet. Davon **1 × P0, 13 × P1, 34 × P2, 31 × P3**. Neue Fund-IDs vergibt Pass 4 keine.

### Pflicht-Output 1: Funktions- und Prüfmatrix

#### Abdeckung
- **Geprüfte Dateien:** 88 verschiedene (Pass 1: 59, Pass 2A: 31, Pass 2B: 44, Pass 3: 40, mit Überschneidungen). Darunter 85 in `src/`. Dazu `AndroidManifest.xml`, `MainActivity.java` und `e2e/app.spec.js`.
- **Bildschirme:** alle 8 (Bezug neu und bearbeiten, Verlauf, Bohnen, Bohnen-Seite, Auswertung, Mehr mit 5 Unterseiten, Wissen). Dazu der Rahmen: Ladefehler, Anmelden, «Wer bist du?», Einstieg.
- **Fenster:** Bohne wählen, Zubereitung, Neue Röstung, Bewerten, Bezug-Fenster, Vergleich, Nur Verbrauch, Packung leer?, Neue Bohne / Bohne bearbeiten, Gerät, Frühere Stände, Alle Daten löschen, Sicherung einlesen.
- **Zustand und Speicher:** `useBarista.js` (alle `actions.*`), `storage/*` (3), `pendingDelete.js`, `model.js` (Migration bis Schema 8).
- **Rechnen und Listen:** alle 21 Dateien in `src/data/`, dazu `when.js`, `startText.js`, `ShareBar.jsx`, `MonthBars.jsx`, `AnalysisCharts.jsx`.
- **Abgleich:** `useSync.js`, `firebase.js`, `merge.js`, `syncState.js`, `accounts.js`.
- **Sprachdateien:** `i18n/de.js`, `i18n/en.js` (je 802 Schlüssel), `knowledge/de.js`, `knowledge/en.js`, dazu ein Text-Scan über alle 63 JSX-Dateien.
- **Nicht einzeln gelesen** (22 Dateien, reine Anzeige- oder Hilfsbausteine): u. a. `Icon.jsx`, `Drawings.jsx`, `motion.js`, `press.js`, `sheetDrag.js`, `Segmented.jsx`, `FreshnessBadge.jsx`, `ratingText.js`, `haptics.js`, `theme.js`, `firebaseConfig.js`.
- **Tests:** 265 Unit-Tests und 12 Klicktests grün (Pass 0). Nachweis-Klicktests und Node-Skripte liegen ausserhalb des Repos unter `/tmp/audit/`.

#### Core-Journey-Matrix
| Journey | Start → Schritte → Ziel | Ergebnis | Fund-IDs |
|---|---|---|---|
| 1 Bezug erfassen | Bezug-Tab → Bohne/Startvorschlag → Werte → Ertrag → «Bezug speichern» → Verlauf, Vorrat, Hinweise | Teilweise | FC-001, FC-002, FC-013, FC-019, FC-020, FC-033, FC-036, FC-050, FC-070 |
| 2 Später bewerten | «Noch bewerten» / Verlauf → Note, Regler, Notiz → Plan → Hinweis auf dem Bezug | Teilweise | FC-012, FC-018, FC-048, FC-065 |
| 3 Neue Bohne / neue Packung | Bohnen → Neue Bohne (Röstdatum, Preis, Grösse) → erster Bezug; «Packung leer?» → neue Packung / Archiv | Fehlerhaft | FC-008, FC-010, FC-015, FC-018, FC-021, FC-038, FC-045, FC-047 |
| 4 Nur Verbrauch | «Nur 18 g» → Meldung mit Rückgängig → graue Zeile → ergänzen oder löschen | Teilweise | FC-002, FC-003, FC-006 |
| 5 Korrigieren und löschen | Verlauf → Bezug → Bearbeiten → zurück; Löschen mit 5 s Rückgängig; Bohne im Archiv löschen | Teilweise | FC-003, FC-005, FC-009, FC-011, FC-014, FC-028, FC-037 |
| 6 Zwei Handys | Anmelden → Bezug auf A → erscheint auf B → offline erfassen → abgleichen | Teilweise (am Handy nicht prüfbar, Gerätetest T1) | FC-004, FC-005, FC-006, FC-016, FC-063 |
| 7 Auswerten | Bohnen-Seite → «Zur Auswertung» → zurück; Tab Auswertung | Teilweise | FC-017, FC-022, FC-023, FC-024, FC-025, FC-026, FC-027, FC-029, FC-030, FC-035, FC-043, FC-044, FC-045, FC-060, FC-079 |
| 8 Sichern und zurückholen | Mehr → Sicherung speichern / einlesen / Frühere Stände / CSV; Ladefehler | Fehlerhaft | FC-004, FC-007, FC-031, FC-040, FC-052, FC-053, FC-054, FC-071 |
| 9 Einrichten | Mehr → Geräte, Standardrezept, Sprache, Hell/Dunkel, Doppelte Namen | Teilweise | FC-013, FC-032, FC-039, FC-056, FC-057, FC-063 |

#### Explizit entkräftet / Sauber gelöst
**Keine Fund-ID ist entkräftet.** Alle 79 stehen im Backlog. Im Code aktiv geprüft und in Ordnung:
- **Vorrat bei 0 g gekappt:** Die Zahl wird gedeckelt, das entspricht aber dem Steckbrief (Packung gilt als leer). Der Balken in der Bohnenliste stoppt bei 100 %, das betrifft nur die Anzeige.
- **Netto bei Löschen und Rückgängig:** Alle Zahlen rechnen aus `hidePending(...)`. Ein vorgemerkter Bezug fällt sofort heraus und kommt mit «Rückgängig» zurück.
- **«Nur 18 g»** zählt für Vorrat, Kosten, Tassen, Monate und Frische. Für Startvorschlag, Hinweise, Vergleich, Kurven, Noten und «Noch bewerten» zählt er nie (`fullShots`, `openToRate`, `compareCandidates`, `learnPool`).
- **«Für wen?»:** Kosten, Tassen und Noten zählen beim Trinker (`role: 'drink'`), Einstellen beim Macher. Vorrat und Nachbestellen gelten ohne Personenfilter. Ausnahme: «Beste Bezüge» auf der Bohnen-Seite (siehe Backlog).
- **Division durch 0:** Kein `NaN` und kein `Infinity` in der Anzeige (`costPerShot`, `ratio`, `stockLeft`, `cupsPerDay`, `costOutlook`, `share`, `mean`, `niceMax`, `steadiness`, `agingCurve`).
- **Datum und Zeit:** Tage seit Röstung, «Heute», «Gestern», Etappen, Monate und Jahr rechnen ab Mitternacht nach Handy-Uhr. Sommerzeit, Schaltjahr und Jahreswechsel geben keinen Fehler um einen Tag. Röstdatum ohne UTC-Umrechnung.
- **Locale:** Sicherung und Abgleich schreiben Zahlen über `JSON.stringify`, Geld steht als «CHF 0.54». Einzige Abweichung ist die CSV (siehe Backlog).
- **Kappungen der Hinweise:** Mahlgrad bleibt in den Grenzen der Mühle, Temperatur in −4 bis +4. Startvorschlag höchstens 3 Stufen, mit Faustregel höchstens 2.
- **Sicherung:** Export → Alles löschen → Import ergibt einen identischen Datenstand. Ältere Schemas 1 und 6 werden richtig umgerechnet, Schema 9 meldet «neuere Version».
- **Senden ist idempotent** (`setDoc` mit fester ID). Nach einer Zeitüberschreitung gibt es keine Doppelten.
- **Gelöschte oder fehlende IDs** in `intent` sind überall abgefangen. Der Rückweg über `trail` hat keine Schleife.
- **Texte:** 0 × «ß». DE und EN haben dieselben 802 Schlüssel und Platzhalter. Kein fester Text ausserhalb von `t()`. Durchgehend Du-Ansprache. Destruktive Dialoge nennen Objekt und Folge.
- **Pass-1-Vormerkung «vor 1 Tagen»:** entkräftet (`backup.ago.one` greift).
- **Doppeltipp auf «Bezug speichern» mit gewogenem Ertrag** speichert nur einmal (bewusst so, alter Prüfpunkt).

#### Blinde Flecken
- **Zwei Handys im echten Betrieb** (Gerätetest T1): Reihenfolge der Ereignisse, Aufblitzen bei FC-006, verzögerte Pushes. Geprüft wurde nur die reine Logik (`merge.js`).
- **Firebase:** Wie oft der Server von sich aus abmeldet (FC-016). Ob die Regel mit zwei Konto-IDs aktiv ist (T2).
- **Android:** Beenden der App im Hintergrund (FC-019), Tastatur nach «Korrigieren» (P1-19, P1-20), grosse Schrift (T8), «Documents/Barista» auf Android unter 11, Vibration.
- **Datenmenge** (T7), Dauer beim Start (T6).
- **Ohne Test:** `useBarista.js` und `useSync.js` haben keine eigenen Tests. Ihre Wirkung ist nur aus dem Code und aus Klicktests abgeleitet.
- **Gegenprüfung fehlt noch:** Der Gemini-Bericht liegt nicht vor (Pass 5).
- **Nicht gelesen:** 22 Anzeige-Bausteine (siehe Abdeckung).

### Pflicht-Output 2: Zahlen-, Listen- und Formel-Spiegel
Die Fälle heissen A = Leer, B = Normal, C = Extremwert, D = Gegenbewegung oder Grenze.

| Kennzahl / Liste | Klartext-Formel (was der Code rechnet oder filtert) | 4-Fälle-Check | Konsistenz über Screens | Fund-IDs |
|---|---|---|---|---|
| Vorrat (g, Bezüge) · `stockLeft` | Packungsgrösse minus alle Dosen dieser Packung (auch «Nur 18 g»), nie unter 0 g. Bezüge = abgerundet (Rest ÷ Dosis Standardrezept). | A ohne Grösse nichts, ohne Bezüge 250 g · 13 · B 142 g · 7 · C 270 auf 250 g → 0 g (Soll) · D löschen → netto 16 g | Liste «bald leer», Bohnen-Seite «leer» für dieselbe Lage | FC-002, FC-021, FC-038, FC-079 |
| Vorrat knapp · `stockLow` | Aktuelle Packung, nicht archiviert, höchstens 3 Bezüge | wie oben | «Packung leer?» richtet sich nicht danach | FC-008, FC-021 |
| Kosten pro Bezug · `costPerShot` | Preis ÷ Grösse × Dosis | A Preis 0 → nichts · B CHF 1.04 · C 18 Mio., kein Überlauf · D ohne Preis → Stern | Liste: aktuelle Packung × Standarddosis. Bezug: Packung des Bezugs × Dosis. Auswertung: ohne Ersatz-Packung | FC-023, FC-038 |
| Kosten pro Tasse (Kachel) · `insights` | Summe ÷ Bezüge mit Kosten, Trinker | wie oben | siehe Zeile darüber | FC-023 |
| Kosten Jahr / aufs Jahr · `costOutlook` | Jahr: Kalenderjahr. Hochrechnung: letzte min(90, Tage) Kalendertage ÷ Tage × 365, ab 28 Tagen | A nichts · B richtig · C nur alte Preise → «CHF 0*» · D 1. Januar richtig | – | FC-026 |
| Monatsbalken · `monthlySeries` | Höchstens 12 Monate bis heute, pro Trinker: Anzahl, Gramm, Kosten | D 31.12. 23:59 im Dezember, 1.1. 00:00 im Januar | Zweite Monatsrechnung `monthlySummary` | FC-024, FC-035 |
| Tassen pro Tag · `cupsPerDay` | Einträge der letzten min(30, Kalendertage) ÷ Tage, ab 7 Tagen | A unter 7 Tagen nichts · B richtig | «Wann nachbestellen» zählt 24-Stunden-Blöcke | FC-025 |
| Wann nachbestellen · `reorder` | Verbrauch pro Tag aus 30 × 24 h, Anteil der Bohne aus 14 × 24 h, leer am Tag heute + Rest ÷ Anteil | Karte erscheint bis zu einen Tag später als «pro Tag» | anderes Tagesmass | FC-025, FC-051, FC-079 |
| Tage seit Röstung · `daysSince` | Mitternacht des Bezugs minus Mitternacht des Röstdatums, Ortszeit, gerundet. Wird beim Speichern festgehalten | A unbekannt → nichts · B 10 · C Zukunft → −6 · D 23:59 → 1, 00:00 → 2, Sommerzeit und Schaltjahr richtig | Nach Korrektur auf dem anderen Handy alt, auch negativ möglich | FC-005, FC-015, FC-028 |
| Ertragsfenster · `yieldWindow` | Ristretto 1,0–1,7 × Dosis, Lungo 3,0–4,0 × Dosis, sonst Standardrezept 36–45 g im Verhältnis zur Dosis. Ränder auf 0,5 g gerundet | A ohne Dosis gilt die Rezept-Dosis · B 18 g → 36–45, 20 g → 40–50 · C Ristretto 30,6 g = «zu viel» · D 45,0 ok, 45,1 zu viel | Diagramm «Wie konstant» immer 36–45 g. Vorbelegter Ertrag kennt das Getränk nicht | FC-027, FC-033, FC-034, FC-036 |
| Fluss · `flowStatus` | Unter dem Fenster «low», darüber «high», sonst «ok». Ohne Ertrag «ok» | wie oben | – | FC-036 |
| Anteil «Sehr gut/Top» · `share` | Noten ≥ 4 ÷ alle Noten × 100, gerundet | 4 von 7 → 57 %. Leer erreicht die Rechnung nicht (Mindestmenge) | überall `rating >= 4` | – |
| Frische-Anteile · `ShareBar` | Jeder Teil einzeln gerundet | (2, 2, 3) → 101 %, (1, 1, 1) → 99 % | – | FC-030 |
| Note einer Bohne | Liste: Mittel direkt aufs Wort. Bohnen-Seite: erst auf 0,1, dann aufs Wort | 2,45 → Liste «Geht so», Bohnen-Seite «Gut» | Fünfmal kopiert | FC-022 |
| Startvorschlag nach Alter · `ageShift` | Faustregel ab 7 Tagen Unterschied 1 Stufe pro 10 Tage, höchstens 2. Mit Kurve: Kurve heute minus damals. Total höchstens 3 | B 2 feiner · C gekappt · D Kurve gröber → Text «feiner» | Text gegen Einstellung | FC-020 |
| Temperatur «Dein Rezept» · `recipeOf` | Median, `Math.round` | −1,5 → −1, 1,5 → 2 (immer wärmer) | – | FC-029 |
| Verlauf | Ohne vorgemerkte Löschung, Bohne UND Person («Ich» = gemacht oder getrunken). Sortiert nach Zeit absteigend. Tageskarte ab Mitternacht, Etappe 30 Tage mit mindestens 20 Bezügen | 0 Daten und 0 Treffer haben eigene Texte. Kein Bezug fällt zwischen zwei Etappen | «Heute» bleibt über Mitternacht stehen | FC-012 |
| Noch bewerten | Nur Bohnen-Filter, ohne «Nur Verbrauch», ohne Note und Regler, Trinker = ich, nicht von heute | – | Hinweis auf dem Bezug rechnet erst bei neuen Daten neu | FC-012 |
| Bohnenliste «Zuletzt» | Nicht archiviert. Nach letzter Nutzung, dann Röstdatum, dann angelegt | – | Bezug-Auswahl ordnet bei Gleichstand nach angelegt | FC-022, FC-047 |
| Bohnenliste «Beste» | Mit Archiv. Schnitt der besten 3 Noten, dann Anzahl. Unter 3 Noten «Noch zu wenig Noten» | – | Blass heisst hier «zu wenig Noten», in «Zuletzt» archiviert | FC-041, FC-069 |
| Röstungen | Röstdatum absteigend, die erste ist «aktuell». Löschen nur bei 0 Bezügen | – | – | – |
| Beste Bezüge (Bohnen-Seite) | Nur mit Note, «Ich» = gemacht oder getrunken. Note absteigend, dann neuer, höchstens 3 | – | Rangliste zählt beim Trinker | FC-043 |
| Bohnen-Auswahl beim Bezug | Nicht archiviert, Beispiel inklusive. Letzte Nutzung, dann angelegt | – | anders als die Bohnenliste. Beispielbohne vorgewählt | FC-037, FC-047 |
| Filter «Ich · Beide» + Bohne | UND-Verknüpfung, Bohnen mit mindestens 1 Bezug | Filter auf eine gelöschte Bohne → «Alle» | «Ich» meint je nach Ort etwas anderes. Zahl ungefiltert. Gleiche Namen | FC-043, FC-044, FC-045 |
| Vergleich-Auswahl | Gleiche Bohne, ohne «Nur Verbrauch». Neueste zuerst, vorgewählt der beste | – | Zeilen ohne Uhrzeit | FC-046 |
| Doppelte Namen | Rösterei und Herkunft, ohne Beispiel, häufigste zuerst | – | – | – |
| Frühere Stände | Höchstens 7, neueste zuerst. Holt nur Fehlendes zurück, mit neuem Zeitstempel | – | Neustart nach Ladefehler ohne Rezept und Geräte | FC-040 |
| Vorzeichen | Temperatur «+1» / «−1» / «Standard», Regler in Wörtern. In der CSV Zahlen | – | Kein technisches Vorzeichen im UI | FC-031 |

### Pflicht-Output 3: Backlog
Sortiert nach Prio, dann nach ID. «bekannt: …» = alte ID aus `docs/backlog.md` (Abschnitt G).

| ID | Prio | Nachweis | Kategorie | Wo (Screen · Datei) | Heute | Soll | Aufwand |
|---|---|---|---|---|---|---|---|
| FC-004 | P0 | [Belegt] | Sync | Mehr → Sicherung einlesen · `useBarista.js` `replaceAll`, `merge.js` `mergeRemote`, `more.importSyncHint` | Mit Abgleich verschwinden seither gelöschte Einträge nach dem Einlesen still wieder. Der Text verspricht, dass sie dazukommen | Je nach Frage 1: Fehlendes mit neuem Zeitstempel zurückholen wie «Frühere Stände», oder der Text sagt, dass Gelöschtes gelöscht bleibt | Mittel |
| FC-001 · bekannt: P2-01 | P1 | [Belegt] | Verdrahtung | Bezug · `ShotScreen.jsx` `save`, `CheckPanel.jsx` | Zweiter schneller Tipp trifft «Stimmt so» und speichert den ungewogenen Ertrag | Prüffrage muss gelesen werden: Knöpfe erst nach etwa 0,5 s aktiv, oder «Stimmt so» nicht unter dem Finger | Klein |
| FC-002 · bekannt: P2-02 | P1 | [Belegt] | Daten | Bezug, Bohnen-Seite · `useQuickEntry.js` | Doppeltipp auf «Nur 18 g» speichert zwei Einträge. Vorrat und Kosten zählen 36 g | Zweiter Tipp innert 1 s zählt nicht | Klein |
| FC-003 | P1 | [Belegt] | Verdrahtung | Verlauf, Bohnen-Seite · `App.jsx` `onHidden`, `Toast.jsx` | «Rückgängig» bleibt nach vorzeitigem Löschen (Hintergrund) stehen und tut nichts. Eine neue Meldung verdrängt es still | Meldung geht mit dem Löschen weg oder wird «Gelöscht». Ein offenes «Rückgängig» wird nicht verdrängt | Mittel |
| FC-005 · bekannt: P2-03 | P1 | [Belegt] | Sync | Bohne bearbeiten · `useBarista.js` `saveBean` | Neu gerechnete Tage seit Röstung bekommen keinen neuen Zeitstempel und erreichen das andere Handy nicht | Geänderte Bezüge mit neuem `updatedAt`, dazu ein Test | Klein |
| FC-012 | P1 | [Belegt] | Listen | Verlauf · `HistoryScreen.jsx` `groups`, `ShotScreen.jsx` `unratedRecent` | Über Mitternacht oder morgens aus dem Hintergrund steht «Heute» über den Bezügen von gestern, bis zum Tab-Wechsel | Beim Zurückkommen in die App und um Mitternacht neu rechnen | Klein |
| FC-015 · bekannt: P2-05 | P1 | [Belegt] | Daten | Neue Bohne, Bohne bearbeiten, Neue Röstung · `DateField.jsx`, `BeansScreen.jsx` `batchesValid` | Ein getipptes Röstdatum in der Zukunft wird angenommen. Die Tage seit Röstung werden negativ | Gleiche Grenze wie im Kalender, Speichern gesperrt, Hinweis unter dem Feld | Klein |
| FC-020 | P1 | [Belegt] | Semantik | Bezug, Startvorschlag · `profile.js` `ageShift`, `startText.js` | Mit eigener Kurve stellt der Vorschlag gröber ein, die Kurzzeile sagt «3 feiner» | Richtung aus dem Vorzeichen der Stufen, Test mit steigender Kurve | Klein |
| FC-021 | P1 | [Belegt] | Zahlen | Bohnenliste, Bohnen-Seite · `BeansScreen.jsx` `card`, `BeanDetailScreen.jsx`, `extras.js` `stockLow` | Bei 0 g sagt die Liste «bald leer». Bei 10 g Rest sagt die Bohnen-Seite «leer» | 0 g = «leer», unter einer Dosis = «bald leer». Eine Regel in `stockLow` | Klein |
| FC-022 | P1 | [Belegt] | Zahlen | Bohnenliste, Bohnen-Seite · `BeansScreen.jsx` `card`, `BeanDetailScreen.jsx` `avg` | Gleiche Noten, anders gerundet: Liste «Geht so», Bohnen-Seite «Gut». Mittelwert fünfmal kopiert | Eine Funktion «Note einer Bohne» in `src/data/`, nur einmal gerundet | Klein |
| FC-023 | P1 | [Belegt] | Zahlen | Bohnenliste, Bezug-Fenster, Auswertung · 6 Stellen um `costPerShot` | Bei 20 g Dosis zeigt die Liste «CHF 1.04 pro Tasse», das Bezug-Fenster «CHF 1.16». Drei Rechenwege | Eine Funktion `shotCost`. Die Liste rechnet gleich oder sagt, dass sie mit der Standarddosis rechnet | Mittel |
| FC-027 | P1 | [Belegt] | Zahlen | Auswertung «Wie konstant bist du?» · `AnalysisCharts.jsx` `Steady` | Das grüne Band ist immer 36–45 g. Bei 20 g Dosis ist 48 g auf dem Bezug «ok», im Diagramm ausserhalb | Band mit `yieldWindow` für Getränk und Dosis | Mittel |
| FC-038 | P1 | [Belegt] | Daten | Neue Bohne, Bohne bearbeiten, Neue Röstung · `BatchExtras.jsx` `NumField` | «1'000» wird zu 1 g, die Packung ist sofort leer, Kosten 18-mal zu hoch. «CHF 24.50» wird zu 0 | Tausendertrennzeichen entfernen. Text, der keine Zahl ist, ablehnen statt still kürzen | Klein |
| FC-049 · bekannt: P3-01 | P1 | [Belegt] | Wording | «Wer bist du?», Mehr → Konto · `de.js`/`en.js` `who.title` doppelt | Die Überschrift heisst «Für wen?» | Eigener Schlüssel `whoami.title`. Der Sprachtest findet doppelte Schlüssel | Klein |
| FC-007 | P2 | [Belegt] | Verdrahtung | Bezug, Hinweis Sicherung · `ShotScreen.jsx` `coachItem` | «Jetzt sichern» öffnet nur die Liste «Mehr» | Öffnet das Teilen-Menü wie «Sicherung speichern», mindestens die Unterseite «Sicherung» | Klein |
| FC-008 | P2 | [Belegt] | Verdrahtung | Bohnen-Seite · `BeanDetailScreen.jsx` | «Packung leer» steht immer da, auch bei 874 g Vorrat | Nur bei knappem oder unbekanntem Vorrat (Entscheid 2026-12-23), oder die Änderung festhalten (Frage 3) | Klein |
| FC-009 | P2 | [Belegt] | Verdrahtung | Bezug bearbeiten → Neue Bohne · `ShotScreen.jsx`, `BeansScreen.jsx` `save`, `App.jsx` `goTo` | Nach dem Anlegen der Bohne ist das Bearbeiten still beendet, die Änderungen sind weg | Zurück ins Bearbeiten mit der neuen Bohne, oder «Neue Bohne» dort weglassen | Mittel |
| FC-010 | P2 | [Belegt] | Verdrahtung | Neue Bohne / Bohne bearbeiten → «Warum?», Buch oben · `BeansScreen.jsx`, `InfoLink.jsx` | Wissen öffnen verwirft das Formular und die offene Bohnen-Seite | Zurück aus Wissen an dieselbe Stelle, mit dem Formular | Mittel |
| FC-011 · bekannt: P3-15 | P2 | [Belegt] | Verdrahtung | Bezug bearbeiten · `App.jsx` `backRef` | Die Zurücktaste verwirft Änderungen still und landet in «Bezug erfassen» | Wie «Abbrechen» zurück an den Ausgangsort. Bei Änderungen kommt «Änderungen verworfen» mit «Rückgängig» | Klein |
| FC-025 | P2 | [Belegt] | Zahlen | Auswertung «Wann nachbestellen?» · `analysis.js` `reorder` | Zählt 24-Stunden-Blöcke statt Kalendertage. Die Karte erscheint bis zu einen Tag später | Eine gemeinsame Tages-Hilfe (Mitternacht nach Handy-Uhr) für alle fünf Stellen | Mittel |
| FC-026 | P2 | [Belegt] | Zahlen | Auswertung «aufs Jahr» · `trends.js` `costOutlook` | Ohne Preis in den letzten 90 Tagen steht «CHF 0*» | Ohne Kosten im Fenster keine Hochrechnung | Klein |
| FC-028 | P2 | [Belegt] | Zahlen | Bohne bearbeiten · `useBarista.js` `saveBean` | Liegt das korrigierte Röstdatum nach den Bezügen, werden die Tage seit Röstung negativ | Warnen oder die Bezüge der vorigen Packung zuordnen. Keine negativen Tage in Auswertungen | Mittel |
| FC-030 · bekannt: P2-04 | P2 | [Belegt] | Zahlen | Auswertung, Frische-Anteile · `ShareBar.jsx` | Die Anteile ergeben 101 % oder 99 % | Grösster-Rest-Verfahren, Summe immer 100 % | Klein |
| FC-031 · bekannt: P3-18 | P2 | [Belegt] | Daten | CSV · `exportImport.js` `toShotsCsv` | Dosis und Ertrag mit Komma, Verhältnis «1:2.2» mit Punkt | Verhältnis als Zahl mit Komma, Spalte «Verhältnis 1:x» | Klein |
| FC-036 | P2 | [Belegt] | Zahlen | Bezug, Hinweise · `coffee.js` `yieldWindow` | Die Ränder werden auf 0,5 g gerundet. Ristretto 30,6 g bei 18 g (genau 1,7 ×) gilt als «zu viel» | Mit dem ungerundeten Fenster vergleichen, nur die Anzeige runden | Klein |
| FC-037 | P2 | [Belegt] | Daten | Bezug, Mehr → Beispieldaten entfernen · `useBarista.js` `loadDemo`/`removeDemo`, `merge.js` | Ein echter Bezug auf der vorgewählten Beispielbohne bleibt ohne Bohne zurück, auch auf dem anderen Handy | Beispielbohne mit echten Bezügen behalten, oder mitlöschen und das vorher sagen. Nicht vorwählen | Mittel |
| FC-039 | P2 | [Belegt] | Verdrahtung | Mehr → Geräte · `MoreScreen.jsx` `pages.devices` | «Ausmustern» erscheint nur bei nicht aktiven Geräten, und deren Fenster lässt sich nicht öffnen | Jede Gerätezeile bearbeitbar. Ausgemusterte eingeklappt zeigen | Mittel |
| FC-040 | P2 | [Belegt] | Daten | Ladefehler → Mit Sicherung weitermachen · `extras.js` `makeSnapshot`, `useBarista.js` `recover` | Rezept, Währung, aktive Geräte und Löschmarker fallen auf den Standard zurück. Neue Bezüge bekommen die falsche Mühle | Diese Felder in die Sicherung im Handy aufnehmen | Mittel |
| FC-043 | P2 | [Belegt] | Semantik | Bohnen-Seite «Beste Bezüge», Filter «Ich» · `BeanDetailScreen.jsx`, `extras.js` `beanRanking` | «Ich» heisst je nach Liste gemacht, getrunken oder beides. Unter «Ich» stehen auch Noten von Paloma | Für Listen mit Noten zählt der Trinker (`role: 'drink'`), oder bewusst festhalten (Frage 5) | Klein |
| FC-047 | P2 | [Belegt] | Listen | Bezug → Bohne wählen · `ShotScreen.jsx` `activeBeans` | Bei Gleichstand anders sortiert als die Bohnenliste | `sortBeansByUse` auch hier | Klein |
| FC-050 | P2 | [Belegt] | Wording | Bezug, Prüfung · `CheckPanel.jsx` | «… die Note ist aber nur «1».» | Note als Wort wie bei `balanceHigh` | Klein |
| FC-051 | P2 | [Belegt] | Wording | Bezug, Auswertung, Wissen-Suche, Startvorschlag · `stock.line`, `refill.left`, `knowledge.glossaryHits`, `start.*` | «reicht für ca. 1 Bezüge», «noch 1 Tassen», «Damals 1 Tage» | Einzahl-Texte (Output 4) | Klein |
| FC-052 | P2 | [Belegt] | Wording | Mehr → Alle Daten löschen, Sicherung einlesen · `more.deleteAllText`, `more.importSummary` | «1 Bohnen und 1 Bezüge werden … gelöscht» | Textteile mit `snap.beans`/`snap.shots` bauen | Klein |
| FC-053 · bekannt: P3-03 | P2 | [Belegt] | Wording | Konto, Sicherung · `sync.unavailable`, `more.importSummary` | «Der Sync gibt es», «Es ersetzt» | «Den Abgleich gibt es», «Sie ersetzt» | Klein |
| FC-054 · bekannt: P3-06, P3-07 | P2 | [Belegt] | Wording | Sicherung einlesen, Konto · `more.importSyncHint`, `more.importSummary`, `sync.unavailable` | «Sync», «Cloud» und «Gerät» stehen für Abgleich, Server und Handy | «Abgleich», «Server», «Handy». EN «phone» | Klein |
| FC-055 · bekannt: P3-05 | P2 | [Belegt] | Wording | Einstieg, Frische, Wissen · `fresh.young.text`, `intro.hint.title`, `knowledge/de.js` 108, 372, 390 | «Shot» statt «Bezug» | «Bezug» | Klein |
| FC-056 · bekannt: P3-09 | P2 | [Belegt] | Wording | Standardrezept, Prüfung, Wissen · `more.targetTime`, `check.timeOdd` | «Startzeit», «Brühzeit» und «Zeit» für dasselbe | Überall «Zeit» | Klein |
| FC-057 · bekannt: P3-08 | P2 | [Belegt] | Wording | Standardrezept, Hinweise, Auswertung, Wissen · `more.tempMin` u. a. | «Temp.», «Temp», «{n} T», «Min.», «mind.» | Ausschreiben. Reicht der Platz nicht, den Aufbau ändern | Klein |
| FC-058 | P2 | [Belegt] | Wording | Wissen · `knowledge/de.js` 11 Stellen, `en.js` 201, 409 | «Ausbeute» steht für Gramm und für Prozent | «Ertrag» für Gramm, «Extraktionsausbeute» für Prozent | Klein |
| FC-059 | P2 | [Belegt] | Wording | Wissen · `knowledge/de.js` 204, 422, `en.js` 202, 420 | «Zeit stoppen», «Stoppuhr» | «Zeit einstellen, Ertrag wägen» | Klein |
| FC-060 | P2 | [Belegt] | Semantik | Wissen, Bohnen-Seite · `knowledge/de.js` 109, `coffee.js` `FRESH_LIMITS` | Wissen nennt 7 bis 28 Tage. Die App sagt bei mittlerer Röstung ab Tag 22 «wird älter» | Eine Grenze (Frage 4), Text oder Code angleichen | Klein |
| FC-061 | P2 | [Belegt] | Wording | Hinweise, Auswertung, Wissen · `advice.yieldHigh/Low`, `why.advice.*`, Wissen 200 | «Dein Rezept» meint Ertragsziel, Standardrezept oder die Auswertung | Hinweise sagen «Ziel», das Wissen «Standardrezept der App» | Klein |
| FC-062 | P2 | [Belegt] | Wording | Anmelden · `LoginScreen.jsx`, `sync.err.network` | Roher Code «(auth/invalid-credential)». Ohne Konto steht «Die Änderungen werden später abgeglichen» | Code nicht zeigen, eigener Text beim Anmelden | Klein |
| FC-063 | P2 | [Belegt] | Wording | Mehr → Konto, Wissen · `sync.hint`, Wissen 467 | Nennt nur Bohnen, Bezüge, Mühle und Maschine. Standardrezept und Währung gehen auch mit | Alles nennen, was abgeglichen wird | Klein |
| FC-068 | P2 | [Belegt] | Wording | Startvorschlag «Wie kommt das?» · `start.how.own`, `profile.js` `bestShot` | Verschweigt, dass Espresso und «pur probiert» vor der Note zählen | Reihenfolge im Text nennen | Klein |
| FC-070 | P2 | [Belegt] | Wording | Bezug, Prüfung Dosis · `check.doseOdd` | «sonst nutzt ihr etwa 18 g», verglichen wird aber mit dem Standardrezept | «im Standardrezept stehen 18 g» | Klein |
| FC-071 | P2 | [Belegt] | Wording | Bezug, Hinweis Sicherung · `backup.never` | «Noch keine Sicherung», während Mehr automatische Sicherungen zeigt | «Du hast noch keine Sicherung als Datei gespeichert …» | Klein |
| FC-079 | P2 | [Belegt] | Wording | Bohnen-Seite, Auswertung · `stock.*`, `refill.left` | Der Rest der Packung heisst «Bezüge» und «Tassen» | Überall «Bezüge» (weitere Frage) | Klein |
| FC-006 · bekannt: P2-09 | P3 | [Belegt] | Sync | Bezug, Bohnen-Seite · `useBarista.js` `removeQuick` | «Rückgängig» nach 1,2 s setzt einen Löschmarker. Beim anderen Handy blitzt der Eintrag kurz auf | 5 s vormerken wie beim Löschen, oder die Regel festhalten | Klein |
| FC-013 | P3 | [Belegt] | Verdrahtung | Bezug (neu) · `ShotScreen.jsx` `templateFor` | Ein offenes Formular übernimmt eine neue Mühle oder Person aus «Mehr» nicht | Vorlage neu laden, Bewertung und Notiz bleiben | Mittel |
| FC-014 | P3 | [Belegt] | Daten | Bezug bearbeiten · `ShotScreen.jsx`, `useBarista.js` `saveShot` | Datum, Uhrzeit und Packung lassen sich nicht ändern | Offen (Frage 2) | Mittel |
| FC-016 | P3 | [Wahrscheinlich] | Sync | ganze App · `App.jsx`, `useSync.js` | Meldet der Server ab, ersetzt der Anmelde-Bildschirm die App. Der angefangene Bezug ist weg | Hinweis unter dem Sync-Symbol, die App bleibt geladen | Mittel |
| FC-017 · bekannt: P3-20 | P3 | [Belegt] | Verdrahtung | Verlauf, Auswertung nach Sprung · `App.jsx` `backRef` | Kein Zurück-Knopf. Ein Tipp auf einen Tab löscht den Rückweg | «Zurück» oben wie auf der Bohnen-Seite | Klein |
| FC-018 · bekannt: P3-16 | P3 | [Belegt] | Verdrahtung | Alle Fenster · `Sheet.jsx` `dismiss` | Wischen, ✕ oder Zurück verwirft Getipptes ohne Rückgängig | Meldung «Verworfen» mit «Rückgängig» | Mittel |
| FC-019 · bekannt: P3-17 | P3 | [Belegt] | Daten | Bezug · `ShotScreen.jsx` `form` | Ein angefangener Bezug übersteht nicht, dass Android die App beendet | Entwurf speichern (Idee I1), erst nach einem Gerätetest | Mittel |
| FC-024 | P3 | [Belegt] | Zahlen | Auswertung · `extras.js` `monthlySummary`, `trends.js` `monthlySeries` | Monate werden zweimal gezählt, die Zahlen sind heute gleich | In `monthlySeries` zusammenführen, `monthlySummary` und `daysAgo` entfernen | Klein |
| FC-029 | P3 | [Belegt] | Zahlen | Auswertung «Dein Rezept», «Temperatur pro Röstgrad» · `analysis.js` `recipeOf`, `tempByRoast` | Halbe Werte runden immer Richtung wärmer | Symmetrisch runden | Klein |
| FC-032 | P3 | [Belegt] | Zahlen | Standardrezept · `model.js` `defaultRecipe`, `coffee.js` `checkShot` | «± 4 s» wird gespeichert, aber nie benutzt. Die Prüfung nutzt 12–60 s | Feld entfernen oder benutzen (weitere Frage) | Klein |
| FC-033 | P3 | [Belegt] | Zahlen | Bezug · `ShotScreen.jsx` `templateFor` | Ristretto ohne passenden Bezug ist mit 41 g vorbelegt | Mitte von `yieldWindow` für das Getränk | Klein |
| FC-034 · bekannt: P2-11 | P3 | [Belegt] | Zahlen | `coffee.js` `yieldWindow` | Ohne Rezept stürzt die Funktion ab. Heute ohne Wirkung | `recipe?.` mit Standardrezept als Ersatz | Klein |
| FC-035 · bekannt: P3-19 | P3 | [Belegt] | Zahlen | Auswertung, Monatsbalken · `MonthBars.jsx` | Über den Jahreswechsel steht zweimal «J» ohne Jahr | Jahreszahl beim ersten Monat eines Jahres | Klein |
| FC-041 | P3 | [Belegt] | Listen | Bohnen «Beste» · `BeansScreen.jsx`, `styles.css` | «Zu wenig Noten» sieht aus wie archiviert. Archivierte stehen ohne Kennzeichen da | Eigene Klasse, das Archiv in beiden Ansichten gleich kennzeichnen | Klein |
| FC-042 | P3 | [Belegt] | Semantik | Noten-Schild · `styles.css` `.score-*` | «Geht so» ist grau statt in der Farbe der Skala | `.score-2` ergänzen oder das Grau festhalten (weitere Frage) | Klein |
| FC-044 | P3 | [Belegt] | Listen | Verlauf, Bohnen-Filter · `HistoryScreen.jsx` `beanOptions` | Die Zahl hinter der Bohne zählt beide Personen | Zahl aus derselben Personen-Auswahl | Klein |
| FC-045 | P3 | [Belegt] | Listen | Filter in Verlauf und Auswertung, Bohne umbenennen · `beanOptions`, `BeansScreen.jsx` `dupe` | Gleichnamige Bohnen sind nicht zu unterscheiden. Beim Umbenennen keine Prüfung | Rösterei zeigen, beim Umbenennen gleich prüfen | Klein |
| FC-046 | P3 | [Belegt] | Listen | Vergleich · `CompareSheet.jsx` | Nur der Tag, keine Uhrzeit | Uhrzeit, wenn mehrere Bezüge am selben Tag stehen | Klein |
| FC-048 | P3 | [Belegt] | Daten | Notizen, Herkunft, Sorte · `ShotScreen.jsx` `doSave` u. a. | Eine Notiz aus Leerzeichen wird gespeichert und leer angezeigt. Keine Längengrenze | Trimmen, leere weglassen, Grenzen (Name 60, Notiz 500 Zeichen) | Klein |
| FC-064 · bekannt: P3-02 | P3 | [Belegt] | Wording | `i18n/de.js`, `en.js` | 41 unbenutzte und 13 nie sichtbare Texte | Löschen (DE und EN). Der Sprachtest meldet unbenutzte | Klein |
| FC-065 · bekannt: P3-14 | P3 | [Belegt] | Wording | Einstieg · `intro.hint.text` | «Mit einem Tipp ist er eingestellt», der Vorschlag ist aber schon vorbelegt | Text an den Ablauf anpassen | Klein |
| FC-066 · bekannt: P3-04 | P3 | [Belegt] | Wording | Startvorschlag · `start.how.rule` | «Sie lernt mit» | «lernt die App mit» | Klein |
| FC-067 | P3 | [Belegt] | Wording | Bohnen-Seite, Tendenzen · `profile.none`, `profile.noTendency`, `profile.basis` | Die Texte sagen «deine», auch beim Filter «Beide» | Neutral formulieren | Klein |
| FC-069 | P3 | [Belegt] | Wording | Bohnen «Beste» · `rank.none` | «3 bewerteten Bezügen», gezählt werden aber nur Noten | «3 Noten» | Klein |
| FC-072 | P3 | [Belegt] | Wording | Wissen · `knowledge/de.js` 17 Stellen | Wissen mit Komma, App mit Punkt | Eine Schreibweise (weitere Frage) | Klein |
| FC-073 | P3 | [Belegt] | Wording | Englisch · `rank.few` u. a. | «score» und «rating» gemischt | Überall «rating» | Klein |
| FC-074 | P3 | [Belegt] | Wording | Englisch · `coach.drift` u. a. | «Grind {n}» und «Step {n}» gemischt | Überall «Step» | Klein |
| FC-075 | P3 | [Belegt] | Wording | Englisch, Mehr · `more.version` | «prototype 0.2» | «Barista» | Klein |
| FC-076 | P3 | [Belegt] | Wording | Englisch, viele Schlüssel, Wissen | Gerade und typografische Anführungszeichen gemischt, «Dialed» neben «dialled» | `“…”` und `’`, britische Schreibweise | Klein |
| FC-077 | P3 | [Belegt] | Wording | Wissen Englisch, Glossar · `knowledge/en.js` | «Kaliber» fehlt | «Basket size» ergänzen | Klein |
| FC-078 · bekannt: P3-10 | P3 | [Belegt] | Wording | Wissen · `styles.css` `.k-kicker` u. a. | Beschriftungen in Grossbuchstaben | `text-transform` entfernen | Klein |

#### Neu eingestuft (mit Grund)
- **FC-004 P1 → P0:** Das ist der Weg, Gelöschtes per Datei zurückzuholen. Er scheitert still, und der Text bei «Daten ersetzen» verspricht das Gegenteil. Das ist irreführendes Wording bei einer destruktiven Aktion.
- **FC-003 P2 → P1:** Ein sichtbarer «Rückgängig»-Knopf tut nichts, der Bezug ist ohne Rückmeldung weg. Rückgängig ersetzt bei Barista die Rückfrage (C1).
- **FC-012 P2 → P1:** Das passiert jeden Morgen, wenn die App über Nacht im Hintergrund war. Die Überschrift widerspricht der Zeile, und die Tagesgrenze steht im Steckbrief.
- **FC-015 P2 → P1:** Die Prüfung widerspricht sich (der Kalender sperrt, das Tippen nicht) und verletzt eine harte Regel.
- **FC-021, FC-022, FC-023, FC-027 P2 → P1:** Zwei Bildschirme zeigen für dieselbe Lage verschiedene Zahlen oder Wörter (P1 laut Playbook). FC-021 widerspricht zudem dem Steckbrief (0 g = leer).
- **FC-038 P2 → P1:** Die Zahl wird still falsch («1'000» → 1 g), und «1'000» ist in der Schweiz die übliche Schreibweise.
- **FC-026, FC-028, FC-036 P3 → P2:** Randfälle mit falscher Zahl oder falschem Hinweis. FC-028 verletzt «Tage seit Röstung ≥ 0». Bei FC-036 meldet die App «zu viel» für einen Wert im bestätigten Fenster.
- **FC-030 P3 → P2:** Prozente ergeben nicht 100 %. Das ist ein Randfall wie im alten Backlog (P2-04).
- **FC-031 P3 → P2:** Die Schreibweise in der Exportdatei ist gemischt. Es ist kein Leak der Handy-Sprache, darum nicht P1.
- **FC-039, FC-040 P3 → P2:** Eine tote Funktion, und nach einem Neustart werden Bezüge still mit der falschen Mühle gespeichert.
- **FC-043 P3 → P2:** Widerspricht dem Steckbrief («Noten zählen beim Trinker»).
- **FC-047 P3 → P2:** Gleichstand in der Sortierung (Playbook-P2).
- **FC-052, FC-056, FC-057, FC-059, FC-061, FC-062, FC-063, FC-068, FC-070, FC-071, FC-079 P3 → P2:** Ein Begriff ist uneinheitlich, oder der Text sagt etwas anderes, als der Code tut (Playbook-P2).
- **Beibehalten:** FC-001, FC-002, FC-005 bleiben P1, obwohl sie im alten Audit P0 waren: Der Fehler ist sichtbar und lässt sich von Hand korrigieren. FC-049 bleibt P1, weil die Überschrift auf dem ersten Bildschirm etwas Falsches fragt.

### Pflicht-Output 4: Wording-Korrekturtabelle
| ID | Wo (Screen · Schlüssel) | Aktuelles Wording | Problem | Exakter Textvorschlag (DE · EN) |
|---|---|---|---|---|
| FC-004 | Sicherung einlesen · `more.importSyncHint` | «Mit Sync: Danach lädt die App alles aus der Cloud neu. … Was nur in der Sicherung steht, kommt dazu und geht auch ans andere Handy.» | Gelöschtes kommt nicht zurück. Gilt nur, wenn Frage 1 «Text ändern» ergibt | DE «Mit Abgleich: Danach lädt die App alles vom Server neu. Was dort neuer ist als in der Sicherung, bleibt erhalten. Was seither gelöscht wurde, bleibt gelöscht. Zurückholen kannst du es unter «Frühere Stände».» · EN «With sync: the app then reloads everything from the server. Anything newer there than in the backup is kept. Anything deleted since then stays deleted. You can bring it back under “Earlier versions”.» |
| FC-021 | Bohnenliste · `stock.empty`; Bohnen-Seite · `stock.emptyLong` | «bald leer» (auch bei 0 g) · «Packung ist laut Schätzung leer. Zeit, nachzukaufen.» (auch bei 10 g) | Zwei Wörter für dieselbe Lage | Bei 0 g: Liste DE «leer» · EN «empty», Seite bleibt `stock.emptyLong`. Unter einer Dosis: Liste bleibt «bald leer», Seite DE «Packung ist bald leer: Der Rest reicht nicht mehr für einen ganzen Bezug.» · EN «The bag is almost empty: not enough left for a full shot.» |
| FC-049 | «Wer bist du?», Konto · neuer Schlüssel `whoami.title` | «Für wen?» / «Who is it for?» | Doppelter Schlüssel, der zweite gewinnt | DE «Wer bist du?» · EN «Who are you?». `who.title` bleibt «Für wen?» für das Getränk-Fenster |
| FC-050 | Prüfung · `check.balanceLow` | «… die Note ist aber nur «1».» | Zahl statt Wort | Text bleibt, `{rating}` als Wort: DE «… die Note ist aber nur «Schlecht». Fehlt etwas anderes, zum Beispiel Körper oder Süsse?» · EN «… but the rating is only “Bad”. Is something else missing, such as body or sweetness?» |
| FC-051 | Bohne beim Bezug · `stock.line.one` (neu) | «Noch ca. 20 g, reicht für ca. 1 Bezüge» | Einzahl fehlt. Bei 0 Bezügen soll `stock.lineLeft` stehen | DE «Noch ca. {left} g, reicht für ca. 1 Bezug» · EN «About {left} g left, enough for about 1 shot» |
| FC-051 / FC-079 | Wann nachbestellen · `refill.left`, `refill.left.one` (neu) | «{g} g, noch {n} Tassen» | Einzahl fehlt, anderes Wort als beim Vorrat | DE «{g} g, noch {n} Bezüge» / «{g} g, noch 1 Bezug» · EN «{g} g, {n} shots left» / «{g} g, 1 shot left» (falls «Tassen» bleibt: DE «{g} g, noch 1 Tasse» · EN «{g} g, 1 cup left») |
| FC-051 | Wissen-Suche · `knowledge.glossaryHits.one` (neu) | «1 passende Begriffe» | Einzahl fehlt | DE «1 passender Begriff» · EN «1 matching term» |
| FC-051 | Startvorschlag · `start.day`, Anfang von `start.age.rule`, `start.age.curve`, `start.age.flat` | «Damals {d} Tage nach der Röstung, jetzt {n}.» | «Damals 1 Tage» | DE «Damals Tag {d} nach der Röstung, jetzt Tag {n}.» (bei `start.day` dahinter «Mit dem Alter ändert sich der Fluss etwas.») · EN «Back then day {d} after roasting, now day {n}.» («The flow changes a little with age.») |
| FC-052, FC-053, FC-054 | Alle Daten löschen · `more.deleteAllText` | «{beans} Bohnen und {shots} Bezüge werden von diesem Handy gelöscht. …» | «1 Bohnen und 1 Bezüge» | DE «{beans} und {shots} werden von diesem Handy gelöscht. Das lässt sich nicht rückgängig machen.» · EN «{beans} and {shots} will be deleted from this phone. This cannot be undone.» (Teile aus `snap.beans`/`snap.shots`) |
| FC-052, FC-053, FC-054 | Sicherung einlesen · `more.importSummary` | «Die Sicherung enthält {beans} Bohnen und {shots} Bezüge. Es ersetzt alle Daten auf diesem Gerät (…)» | Einzahl, «Es», «Gerät» | DE «Die Sicherung enthält {beans} und {shots}. Sie ersetzt alle Daten auf diesem Handy ({curBeans}, {curShots}).» · EN «The backup contains {beans} and {shots}. It replaces all data on this phone ({curBeans}, {curShots}).» |
| FC-053, FC-054 | Konto · `sync.unavailable` | «Der Sync gibt es nur in der installierten App, nicht in der Vorschau.» | Grammatik, «Sync» | DE «Den Abgleich gibt es nur in der installierten App, nicht in der Vorschau.» · EN bleibt «Sync only exists in the installed app, not in the preview.» |
| FC-055 | Frische · `fresh.young.text` | «… Shots laufen oft unruhig …» | «Shot» statt «Bezug» | DE «Viel CO₂ im Korn: Bezüge laufen oft unruhig, schäumig und schmecken eher sauer. Lieber noch ein paar Tage ruhen lassen.» · EN bleibt |
| FC-055 | Einstieg · `intro.hint.title` | «Hinweis für den nächsten Shot» | wie oben | DE «Hinweis für den nächsten Bezug» · EN bleibt «Hint for the next shot» |
| FC-055 | Wissen · `knowledge/de.js` 108, 372, 390 | «unruhige Shots», «eines guten Shots», «Drei Shots nebeneinander» | wie oben | DE «… liefern unruhige Bezüge mit grossen Blasen …», «Der Kern eines guten Espressos.», «Drei Bezüge nebeneinander: …» · EN bleibt |
| FC-056 | Standardrezept · `more.targetTime` | «Startzeit» / «Starting time» | Klingt nach Uhrzeit | DE «Zeit» · EN «Time» |
| FC-056 | Prüfung · `check.timeOdd` | «{time} s Brühzeit ist ungewöhnlich. Stimmt das?» | Drittes Wort für die Zeit | DE «{time} s Zeit ist ungewöhnlich. Stimmt das?» · EN «A time of {time} s is unusual. Is that right?» |
| FC-057 | Standardrezept · `more.tempMin`, `more.tempMax` | «Temp. tiefste», «Temp. höchste» | Abkürzung | DE «Tiefste Temperatur», «Höchste Temperatur» · EN «Lowest temperature», «Highest temperature» |
| FC-057 | Hinweis, Auswertung · `coach.startV.rule`, `path.temperature`, `recipe.temp` | «Temp {temp} · {time} s», «Temp {n}», «Temp» | Abkürzung | DE «Temperatur {temp} · {time} s», «Temperatur {n}», «Temperatur» · EN «Temperature {temp} · {time} s», «Temperature {n}», «Temperature» |
| FC-057 | Auswertung · `age.day`; Wissen · `knowledge.minutes`; `aging.need` | «{n} T», «{n} Min. Lesezeit», «mind. … mind.» | Abkürzung | DE «Tag {n}», «{n} Minuten lesen», «Alterungskurve: braucht mindestens 4 gute Bezüge über mindestens 6 Tage Ruhezeit.» · EN «Day {n}», «{n} minutes to read», bleibt |
| FC-058 | Wissen · `knowledge/de.js` 38, 160, 180, 188, 190, 200, 212, 218, 411, 459 | «36 g Ausbeute» | Die App sagt «Ertrag» | DE «Ertrag», z. B. 160 «Starte mit 18 g Mehl und 36 g Ertrag (1:2)», 411 «Temperatur −1, Zeit etwas kürzer, Mühle reinigen» · EN 409 «Temperature −1, slightly shorter time, clean the grinder» |
| FC-058 | Wissen · `knowledge/de.js` 203, `en.js` 201 | «18 bis 22 Prozent Ausbeute» | Prozent, nicht Gramm | DE «… 18 bis 22 Prozent Extraktionsausbeute …» · EN «… 18 to 22 percent extraction yield …» |
| FC-059 | Wissen · `knowledge/de.js` 422, 204, `en.js` 420, 202 | «Mahlgrad und Dosis notieren, abwiegen, Zeit stoppen», «die Waage und die Stoppuhr reichen» | Zeit wird eingestellt, keine Stoppuhr | DE «Mahlgrad, Dosis und Zeit einstellen, Ertrag wägen», «Deine Zunge und die Waage reichen für guten Espresso.» · EN «Set grind, dose and time, weigh the yield», «Your tongue and the scale are enough for good espresso.» |
| FC-060 | Wissen · `knowledge/de.js` 109, `en.js` 107 | «… 7 bis 28 Tage …» | Passt nicht zu `FRESH_LIMITS` (gilt, falls Frage 4 «Code» ergibt) | DE «Espresso schmeckt oft am besten etwa 1 bis 3 Wochen nach dem Rösten, helle Röstungen etwas später und länger, dunkle früher. Filterkaffee etwa 5 bis 30 Tage.» · EN «Espresso often tastes best about 1 to 3 weeks after roasting, light roasts a little later and longer, dark roasts earlier. Filter coffee about 5 to 30 days.» |
| FC-061 | Hinweis · `advice.yieldHigh`, `advice.yieldLow` | «Ausgewogen, aber mehr / weniger Ertrag als dein Rezept: …» | Gemeint ist das Ertragsziel | DE «Ausgewogen, aber mehr Ertrag als das Ziel: Zeit um 2 s kürzen.», «Ausgewogen, aber weniger Ertrag als das Ziel: Zeit um 2 s verlängern.» · EN «Balanced, but more yield than the target: make the time 2 s shorter.», «Balanced, but less yield than the target: make the time 2 s longer.» |
| FC-061 | Warum? · `why.advice.sourHigh`, `why.advice.bitterLow` | «… als im Rezept …» | wie oben | DE «… als im Ziel …» · EN «… than the target …» |
| FC-061 | Wissen · `knowledge/de.js` 200, `en.js` 199 | «Dein Rezept: 18 g Mehl, 36 bis 45 g Ausbeute …» | Feste Zahlen, auch wenn das Rezept geändert wurde | DE «Standardrezept der App, wenn du nichts änderst: 18 g Mehl, 36 bis 45 g Ertrag (1:2 bis 1:2,5), etwa 25 Sekunden.» · EN «The app’s default recipe unless you change it: 18 g of grounds, 36 to 45 g yield (1:2 to 1:2.5), about 25 seconds.» |
| FC-062 | Anmelden · `LoginScreen.jsx`, neu `login.err.network` | «… (auth/invalid-credential)», «Keine Verbindung. Die Änderungen werden später abgeglichen.» | Roher Code, ohne Konto wird nichts abgeglichen | Code nicht anzeigen. DE «Keine Verbindung. Prüfe das Internet und versuche es nochmals.» · EN «No connection. Check the internet and try again.» |
| FC-063 | Konto · `sync.hint` | «Bohnen, Bezüge, Mühle und Maschine werden … abgeglichen.» | Standardrezept und Währung fehlen | DE «Bohnen, Bezüge, Geräte, Standardrezept und Währung werden zwischen euren Handys abgeglichen. Ohne Netz läuft die App weiter und gleicht später ab.» · EN «Beans, shots, gear, the default recipe and currency are kept in step between your phones. Without a connection the app keeps working and syncs later.» |
| FC-063 | Wissen · `knowledge/de.js` 467 | «Ihr teilt Bohnen, Mühle und Maschine.» | wie oben | DE «Ihr teilt Bohnen, Geräte und Standardrezept. …» · EN «You share beans, gear and the default recipe. …» |
| FC-065 | Einstieg · `intro.hint.text` | «… Mit einem Tipp ist er eingestellt.» | Vorschlag ist schon vorbelegt | DE «Aus deiner Bewertung macht die App einen Vorschlag. Beim nächsten Bezug ist er schon eingestellt.» · EN «The app turns your rating into a suggestion. It is already set for your next shot.» |
| FC-066 | Startvorschlag · `start.how.rule` | «… Sie lernt mit, sobald du bewertest.» | «Sie» ist unklar | DE «Reine Faustregel, weil es noch keine ähnliche Bohne mit guten Bezügen gibt. Sobald du bewertest, lernt die App mit.» · EN «Pure rule of thumb, because there is no similar bean with good shots yet. The app learns as soon as you rate.» |
| FC-067 | Bohnen-Seite · `profile.none`, `profile.noTendency`, `profile.basis` | «… mit deinen Bewertungen», «Deine guten Bezüge …», «… deiner eigenen Bezüge …» | Bei «Beide» zählt auch die andere Person | DE «Noch kein guter Bezug (ab «Gut»). Das Profil entsteht mit den Bewertungen.», «Die guten Bezüge liegen nah am Standardrezept: keine auffällige Tendenz.», «Das sind Auswertungen der erfassten Bezüge und Faustregeln, keine Messungen.» · EN «No good shot yet (“Good” or better). The profile builds up with the ratings.», «The good shots are close to the default recipe: no noticeable tendency.», «These are evaluations of the logged shots and rules of thumb, not measurements.» |
| FC-068 | Startvorschlag · `start.how.own` | «Aus deinen bewerteten Bezügen dieser Bohne: höchste Note, bei Gleichstand der ausgewogenste Regler.» | Die Reihenfolge im Code ist eine andere | DE «Aus deinen Bezügen dieser Bohne ab «Gut»: zuerst Espresso und pur probierte, dann die höchste Note, bei Gleichstand der ausgewogenste Regler.» · EN «From your shots of this bean rated “Good” or better: espresso and tasted-on-its-own first, then the highest rating, with a tie the most balanced slider.» |
| FC-069 | Bohnen «Beste» · `rank.none` | «Noch keine Bohne mit 3 bewerteten Bezügen.» | Gezählt werden nur Noten | DE «Noch keine Bohne mit 3 Noten.» · EN «No bean with 3 ratings yet.» |
| FC-070 | Prüfung · `check.doseOdd` | «Dosis {dose} g, sonst nutzt ihr etwa {usual} g.» | `usual` ist das Standardrezept | DE «Dosis {dose} g, im Standardrezept stehen {usual} g.» · EN «Dose {dose} g, the default recipe says {usual} g.» |
| FC-071 | Hinweis Sicherung · `backup.never` | «Noch keine Sicherung. Die Daten liegen nur auf diesem Handy.» | Die automatische Sicherung läuft schon | DE «Du hast noch keine Sicherung als Datei gespeichert. Die Daten liegen nur auf diesem Handy.» · EN «You have not saved a backup file yet. Your data only lives on this phone.» |
| FC-072 | Wissen · `knowledge/de.js` 17 Stellen | «1:2,5», «18,0 g», «0,1 g» | Die App schreibt Punkt | Vorschlag: Punkt wie in der App: «1:2.5», «18.0 g», «0.1 g» (alle 17 Stellen). EN schreibt schon Punkt. Gilt erst nach der Antwort auf die Frage dazu |
| FC-073 | Englisch · `rate.missing`, `detail.noScore`, `rank.few`, `quick.hint`; Wissen 384, 421, 423 | «Slider or score missing», «no score», «Not enough scores yet», «… suggestions and scores.» | «score» neben «rating» | EN «Slider or rating missing», «no rating», «Not enough ratings yet», «Counts for stock, cost and cups, but not for suggestions and ratings.», Wissen «rating». DE bleibt «Note» |
| FC-074 | Englisch · `history.grindN`, `coach.startV`, `rate.values`, `coach.drift` | «Grind {n}», «Grind {grind} · …» | «Grind» neben «Step» | EN «Step {n}», «Step {grind} · {temp} · {time} s», «Step {grind} · {dose} → {out} g · {time} s», «Step {n}». Feldname bleibt «Grind». DE bleibt «Stufe» |
| FC-075 | Englisch, Mehr · `more.version` | «Barista · prototype 0.2» | Zweite, alte Versionsnummer | EN «Barista» (wie DE) |
| FC-076 | Englisch · `advice.good` u. a. (Liste in FC-076) | «Dialed in. …», «"balanced"» | Schreibweise und Anführungszeichen gemischt | EN «Dialled in. Keep the setting and use it as the reference for this bean.», überall `“…”` und `’`, «dialling» |
| FC-077 | Wissen Englisch, Glossar | fehlt | «Kaliber» fehlt | EN `['Basket size', 'Basket diameter in millimetres, for example 54 mm on Sage machines.']` |
| FC-064 | `i18n/de.js`, `en.js` (Liste in FC-064) | 41 unbenutzte, 13 nie sichtbare Texte | Verwaist | Löschen, DE und EN gleich |

### Pflicht-Output 5: Challenge-Fragen (noch kein Code)
1. **Sicherung einlesen (FC-004):** Wenn du mit Abgleich eine Sicherung einliest, soll sie dann auch Einträge zurückholen, die seither gelöscht wurden (wie «Frühere Stände»)? Oder bleibt Gelöschtes gelöscht, und der Text sagt das ehrlich?
2. **Bezug nachträglich datieren (FC-014):** Soll man beim Bearbeiten Datum und Uhrzeit eines Bezugs ändern können, zum Beispiel unter «Mehr Angaben», damit ein am nächsten Morgen nachgetragener Bezug am richtigen Tag zählt? Und soll man dabei die Packung wählen können?
3. **«Packung leer?» auf der Bohnen-Seite (FC-008, FC-021):** Soll die Zeile wie entschieden (2026-12-23) nur bei knappem oder unbekanntem Vorrat erscheinen, oder immer? Und soll in Liste und Bohnen-Seite gleich gelten: 0 g = «leer», unter einer Dosis = «bald leer»?
4. **Frische-Grenze (FC-060):** Gilt der Code (mittlere Röstung am besten bis Tag 21, danach «wird älter») oder das Wissen (Espresso 7 bis 28 Tage)? Danach wird das andere angepasst.
5. **«Ich» bei Noten (FC-043):** Sollen unter «Ich» bei «Beste Bezüge» und bei den Tendenzen auf der Bohnen-Seite nur Kaffees stehen, die du getrunken hast (wie in der Rangliste)? Oder auch die, die du für Paloma gemacht hast?

#### Weitere offene Fragen (weniger dringend)
- **FC-032 Zeit-Toleranz:** Soll «± 4 s» im Standardrezept wegfallen, oder soll die App eine Zeit ausserhalb von 21–29 s melden?
- **FC-042 «Geht so»:** Soll das Schild grau bleiben oder eine Farbe zwischen Rostrot und Crema bekommen?
- **FC-072 Komma oder Punkt:** Kommazahlen im Deutschen mit Punkt (wie die App heute, «1:2.5») oder mit Komma (wie das Wissen, «1:2,5»)?
- **FC-079 «Bezüge» oder «Tassen»:** Soll der Rest der Packung überall «Bezüge» heissen oder überall «Tassen»?
- **FC-006 Rückgängig bei «Nur 18 g»:** Soll es wie beim Löschen 5 s warten, oder bleibt das sofortige Löschen, und die Regel kommt in `entscheidungen.md`?

---

## Anhang: Rohfunde Pass 0–3

### Pass 0

#### 0.1 Aufräumen
- `git fetch origin` gemacht, Branch `audit/func-2027-q1` neu ab `origin/main` angelegt (gab es noch nicht). Nichts auf `main` gepusht.
- `docs/func-audit-master.md` gibt es nicht. Darum nichts nach Backlog oder Entscheidungen übertragen und nichts gelöscht.
- Kein App-Code verändert.

#### 0.2 Verbindliche Regeln aus der Doku
Gelesen: `docs/entscheidungen.md`, `docs/backlog.md`, `README.md`. **Nicht im Repo:** `CLAUDE.md` (liegt nur als Upload vor und ist noch die Vorlage für «SpendSense», Kotlin/Room; Barista bleibt React + Capacitor, Entscheid 2026-12-16) und `docs/ui-standards.md` (Upload ist die Compose-Vorlage). Als Ersatz gelten die «Regeln fürs Weiterbauen» in `docs/entscheidungen.md` (2026-12-30).

Geschäftsregeln (Auszug, alle `[Doku: docs/entscheidungen.md]`, wenn nicht anders vermerkt):
- An der Barista Touch ist die **Zeit der Hebel, der Ertrag der Messwert**. Hinweise richten sich nach dem Ertrag (2026-10-23).
- **Note in fünf Wörtern** (Schlecht · Geht so · Gut · Sehr gut · Top), «gut» ab «Gut». Alte 1–10-Noten werden umgerechnet (1–3, 4–5, 6–7, 8–9, 10), Schema 8 (2026-12-27).
- Bewertet ist ein Bezug, sobald Note **oder** Regler sauer–bitter gesetzt ist. Ohne Regler kein Hinweis (2026-12-16).
- Bei Milchgetränken nur die Note; Regler und «Sauer und bitter zugleich» erst mit «Espresso pur probiert» (2026-12-27).
- «Nur 18 g» (`quick: true`) zählt für Vorrat, Kosten, Tassen und Frische, **nie** für Startvorschlag, Hinweise, Vorlage, Vergleich, Kurven, Noten, «Noch bewerten» (2026-12-25).
- «Für wen?»: Noten, Tassen, Kosten beim **Trinker**, Einstellungen, Rezept und Hinweise beim **Macher** (2026-12-27).
- Lernen nur aus derselben Getränke-Gruppe und Mühle (2026-12-27).
- Startvorschlag nur, wenn er hilft (neue Bohne/Röstung oder letzter Bezug nicht gut). Reihenfolge: dein bester Bezug, der der anderen Person, ähnliche Bohne, Faustregel. Mahlgrad nach Bohnenalter angepasst, höchstens 3 Stufen (2026-12-17, 2026-12-23).
- Röstdatum ist Pflicht, darf aber «unbekannt» sein (`roastDate: null`); dann kein Frische-Hinweis, nicht in der Mahlgrad-Kurve (2026-12-16).
- Löschen ohne Rückfrage, 5 s «Rückgängig», erst danach echtes Löschen und Löschmarker. «Alle Daten löschen» mit Bestätigung, bei Sync ausgeblendet. Bohne mit Bezügen erst im Archiv löschbar (2026-12-16, 2026-12-23).
- Ladefehler überschreibt nie Daten (`LoadErrorScreen`), neuere Daten in älterer App werden nicht geladen (2026-12-23).
- Geld als «CHF 0.54». Deutsch in Schweizer Schreibweise, «…». Neue Texte immer in `de.js` und `en.js` (2026-12-16, 2026-12-30).
- Daten nur über `actions.*` ändern; `prefs` sind pro Handy und werden nicht abgeglichen (2026-12-30).

«Nicht umsetzen»-Grenzen (Auszug): keine Stoppuhr, kein Undo nach «Bezug speichern», keine Android-Shortcuts, keine Wartung, kein Wasser, keine Handy-Mitteilungen, kein Widget (F2), keine Fotos/Scans, kein Wischen zum Löschen, kein Herunterziehen zum Aktualisieren, kein eigener Bildschirm pro Bezug, kein «Nochmal so», kein Koffein/TDS, keine Milchtemperatur und Schaumstufe, keine WDT/Leveler-Erfassung, möglichst keine Erklärtexte.

#### 0.3 Erweiterter Domänen-Steckbrief (Entwurf; bestätigte Fassung steht zuoberst)
- **Haupt-Entitäten:** Bohne (mit Röstungen/Packungen `batches`), Bezug (`shots`, auch «Nur Verbrauch» mit `quick`), Gerät (Mühle, Maschine, Sieb), Standardrezept, Person (Yannic, Paloma), Sicherung (`snapshots`) `[Aus Code abgeleitet: data/model.js]`.
- **Kennzahlen:** Note (1–5), Regler sauer–bitter (`balance`, 0 = ausgewogen), Ratio Ertrag/Dosis, Fluss, Tage seit Röstung, Vorrat in g und Bezügen, Kosten pro Tasse/Monat/Jahr, Tassen pro Tag, Anteil «Sehr gut/Top» `[Doku: entscheidungen.md]`.
- **Ziel-/Limit-Mechaniken:** Ertragsfenster pro Getränk (Espresso 36–45 g bei 18 g; Ristretto 1,0–1,7; Lungo 3,0–4,0 × Dosis), Zeit 25 s ± 4 `[Aus Code abgeleitet: data/coffee.js DRINK_RATIOS, data/model.js defaultRecipe]`; Vorrat knapp ab ≤ 3 Bezügen `[Doku]`; Mindestmengen für Diagramme `[Doku: analysis.js MIN]`.
- **Haupt-Listen & Perioden:** Verlauf (Tageskarten, in Etappen à 30 Tage / ≥ 20 Bezüge), «Noch bewerten», Bohnenliste (Zuletzt · Beste), Röstungen, Beste Bezüge, Monatsbalken, Auswertung (Einstellen pro Bohne, Geschmack, Verbrauch) `[Doku]`.
- **Status-Übergänge:** Bezug: erfasst → bewertet (Note/Regler) → bearbeitet → vorgemerkt gelöscht (5 s) → gelöscht/zurückgeholt. Ertrag: vorbelegt («noch nicht gewogen») → berührt. Bohne: aktiv → Packung leer → neue Packung / archiviert → gelöscht. Startvorschlag: angeboten → übernommen / «Nein danke» (pro Röstung) `[Doku]`.
- **Rollen:** Zwei gleichberechtigte Personen, kein Admin. Person = Konto (`sync/accounts.js`), ohne Konto Wahl «Wer bist du?» `[Doku]`.
- **Sync-Grenzen:** Offline-first, Firebase Firestore (europe-west6), Login E-Mail/Passwort, Registrierung gesperrt, Regel auf zwei Konto-IDs. Abgeglichen: Bohnen, Bezüge, Geräte, gemeinsame Einstellungen (`meta/shared`); nicht: `prefs`, Sicherungen `[Doku + firestore.rules]`.
- **Harte Invarianten:** Röstdatum ≤ heute; Tage seit Röstung ≥ 0; Vorrat ≥ 0 g (Code kappt bei 0, `stockLeft`); Mahlgrad in den Grenzen der Mühle (1–60); Temperatur −4…+4; jeder Bezug gehört zu einer Röstung seiner Bohne; Note 1–5 oder leer `[Aus Code abgeleitet]`.
- **Zeitgesteuert & Hintergrund:** Sicherung im Handy etwa einmal pro Tag (20 h, 7 behalten); Datei in «Documents/Barista» einmal pro Woche (4 behalten); Vormerkung löscht nach 5 s oder beim Wechsel in den Hintergrund; Bildschirm bleibt am Bezug an (3 min); Sicherungs-Erinnerung 14/60 Tage; offene Bewertung 24 h auf dem Bezug. Keine Mitteilungen, kein Widget `[Doku]`.
- **Kauf/Abo:** N/A. **Hardware:** N/A (Bluetooth-Waage geparkt). Vibration über `@capacitor/haptics`.
- **Konfliktregel Offline-Sync:** Pro Eintrag gewinnt die neuere Änderung ganz (`updatedAt`, Uhr des Handys); Löschmarker gegen Einträge nach Zeitstempel `[Doku: backlog.md D/N3]`.
- **Regionen & Sprachen:** de-CH (Standard) und en, pro Handy wählbar. Nur Hochformat `[Doku]`.

**Fragen zum Steckbrief und Antworten von Yannic (2026-12-30):**
1. **Vorrat:** Werden mehr Gramm bezogen, als die Packung hatte, zeigt die App heute «0 g». Soll das so bleiben, oder soll sie sagen, dass die Packungsgrösse nicht stimmt? → **0 g bleibt**; eine Abweichung kann vorkommen, die Packung gilt dann als leer.
2. **Tagesgrenze:** Gilt für «Heute», Tageskarten, Tassen pro Tag und Tage seit Röstung immer Mitternacht nach Schweizer Zeit (Handy-Uhr)? → **Ja.**
3. **Ertragsfenster:** Sind die Fenster aus dem Code (Ristretto 1,0–1,7 × Dosis, Lungo 3,0–4,0 × Dosis, sonst das Standardrezept 36–45 g, auch für Americano und Milchgetränke) so gewollt? → **Ja.**

#### 0.4 Test-Status
- **Unit-Tests (Vitest):** 28 Dateien, **265 Tests, alle grün** (`npx vitest run`, 1,9 s).
- **Klicktest (Playwright, `e2e/app.spec.js`):** 6 Abläufe × hell/dunkel = **12 Tests, alle grün** (nach `vite build`, 31 s). Abläufe: alle Bildschirme öffnen; Bezug speichern, bewerten, löschen, zurückholen; Kaffee für Paloma; Americano mit «Sauer und bitter zugleich»; Flat White mit Proteinmilch; Flat White nur mit Note.
- **CI auf GitHub:** Builds starteten am 2026-12-30 nicht (Abrechnung/Ausgabenlimit), lokal laufen beide Testarten.
- **Offensichtliche Lücken** (ohne eigenen Test):
  - `data/useBarista.js` (alle `actions.*`: Speichern, Bewerten, Löschen, Archivieren, Zusammenführen, Demo, Alles löschen) — höchste Lücke, weil hier `updatedAt` und Löschmarker entstehen.
  - `sync/useSync.js` (Ablauf Anmelden, Senden, Empfangen, Neustart); nur die reinen Teile `merge.js`/`syncState.js` sind getestet.
  - `data/batchInfo.js`, `platform/files.js` (Wochendatei, Teilen), `platform/backStack.js` (Zurücktaste), `components/useQuickEntry.js` («Nur 18 g»), `components/ratingText.js`.
  - Klicktest: kein Ablauf für Bohne anlegen/bearbeiten/archivieren, Packung leer, Sicherung speichern/einlesen, CSV, Doppelte Namen, Vergleich, Auswertung mit Daten, Zurücktaste, Anmelden/«Ohne Konto weiter», Ladefehler-Bildschirm, Englisch.

#### 0.5 App-Inventar

**Einstieg und Rahmen** (`src/App.jsx`)
- Ladefehler → `LoadErrorScreen` (Daten sichern, neu starten, Sicherung zurückholen, leer weiter).
- Splash, solange Daten, Sprache oder das gespeicherte Konto laden.
- `LoginScreen` (mit Sync, nicht angemeldet; «Ohne Konto weiter» → `prefs.localOnly`).
- `WhoAmI` («Wer bist du?», nur ohne Konto).
- `OnboardingSheet` (Einstieg, bis `prefs.onboarded`; später unter Mehr erneut).
- Kopfzeile: Titel, Sync-Symbol (→ Mehr), Buch (→ Wissen). Tab-Leiste: `shot`, `history`, `beans`, `analysis`, `more`. Wissen ist eine Ebene über dem Tab (`intent.from`).
- Navigation über `goTo(tab, intent)`, Rückweg `trail` (Sprünge Bohnen-Seite ↔ Verlauf/Auswertung), Zurücktaste über `platform/backStack.js` + `native.js` (`backButton`, `pause`). Keine Deep Links, kein Widget, keine Mitteilungen (Manifest: nur Launcher, `INTERNET`).

**Bildschirme, Fenster, Unterseiten**
| Bildschirm | Datei | Parameter (`intent`) | Fenster / Unterseiten |
|---|---|---|---|
| Bezug (neu) | `screens/ShotScreen.jsx` | `bean`, Start-Werte aus «Als Start verwenden» | `BeanPicker` (Bohne wählen), `PrepSummary`-Fenster (Getränk, Dosierung, Milch, Für wen?), `BatchSheet` (+ Neue Röstung), `RateSheet`, Hinweis-Karte `CoachLine`, «Nur 18 g» |
| Bezug bearbeiten | `ShotScreen` mit `editShot` | `editFrom` (Rückkehr-Ziel) | wie oben; Ertrag gilt als gewogen |
| Verlauf | `screens/HistoryScreen.jsx` | `bean`, `from` | `FilterBar` (Ich · Beide, Bohne wählen), «Noch bewerten», `ShotDetailSheet` → `CompareSheet`, `RateSheet`, `QuickShotSheet` (Nur Verbrauch: löschen, zum Bezug ergänzen) |
| Bohnen | `screens/BeansScreen.jsx` | `bean` (öffnet Bohnen-Seite) | Liste Zuletzt · Beste, Archiv; Fenster Neue Bohne / Bohne bearbeiten (Sheet mit `NameSuggest`, `DateField`, `RoastScale`) |
| Bohnen-Seite | `screens/BeanDetailScreen.jsx` | `bean.id` | `BeanProfile`, `PackEmptySheet` (Packung leer?), `BatchSheet`, `ShotDetailSheet`, `FoldRow` Tendenzen/Röstungen, `GoRow` → Verlauf / Auswertung |
| Auswertung | `screens/AnalysisScreen.jsx` | `section` (`tune`/`taste`/`use`), `bean` | Einstellen: Rezept, Ertrag-Reaktion, Kipp-Punkt, Konstanz, Einstellweg; Geschmack: Packungsalter, Temperatur pro Röstgrad, Bohne wofür, Lohnt sich, Vergleich zu zweit, Note pro Getränk; Verbrauch: Was trinken wir, Nachbestellen, Tassen/Ausgaben, Monatsbalken |
| Mehr | `screens/MoreScreen.jsx` | – | Unterseiten (`SubPage`): `account` (`SyncSection`, Anmelden/Abmelden), `devices` (Gerät-Fenster), `recipe` (Standardrezept), `names` (`NameMerge`, nur bei Dubletten), `backup` (Sicherung speichern, einlesen, CSV, «Frühere Stände»-Fenster, Beispieldaten, «Alle Daten löschen»-Fenster); Einstellungen: Sprache, Hell/Dunkel, Vibration, Einstieg |
| Wissen | `screens/KnowledgeScreen.jsx` | `chapter` | Kapitel-Liste, Kapitel, Glossar (`SubPage`) |

Meldungen: `components/Toast.jsx` (oben, mit «Rückgängig»).

**Datenquellen und Logik**
- Zentraler Zustand: `data/useBarista.js` (`data`, `prefs`, `actions.*`, `snapshots`, `recover`).
- Speicher: `storage/storage.js` mit Schlüsseln `barista.data`, `barista.prefs`, `barista.sync`, `barista.data.broken`, `barista.snapshots`; Adapter `preferencesAdapter.js` (APK) und `localStorageAdapter.js` (Browser).
- Modell und Migration: `data/model.js` (Schema 8, `migrate`, `validateImport`, `demoData`).
- Rechnen: `coffee.js` (Ertragsfenster, Fluss, Rat, Vorrat, Frische), `profile.js` (Startvorschlag, Alter), `coach.js` (Hinweis-Auswahl, Ertrag wandert), `plan.js` (Plan nach Bewertung), `memory.js`, `analysis.js`, `trends.js`, `insights.js`, `beanStats.js`, `extras.js` (Vorrat knapp, Rangliste, Monate, Sicherungen), `compare.js`, `names.js`, `who.js`, `quick.js`, `batchInfo.js`, `historyPages.js`, `pendingDelete.js`, `format.js`.
- Sync: `sync/useSync.js`, `firebase.js` (Sammlungen `beans`, `shots`, `devices`, Dokument `meta/shared`, Abfrage `updatedAt > since`), `merge.js`, `syncState.js` (`fullPull`), `accounts.js`; Regeln `firestore.rules`.
- Export: `data/exportImport.js` (JSON-Sicherung, CSV der Bezüge, Wochendatei), `platform/files.js` (Teilen-Menü, «Documents/Barista»).
- Texte: `i18n/de.js`, `i18n/en.js`, Wissen `knowledge/de.js`, `knowledge/en.js`.
- Plattform: `platform/native.js`, `backStack.js`, `haptics.js`, `awake.js`, `theme.js`; Android `MainActivity.java`, `ThemePlugin.java`.

**Wichtigste Nutzerreisen (Core Journeys)**
1. **Bezug erfassen:** Bezug-Tab → Bohne/Startvorschlag → Mahlgrad, Dosis, Temperatur, Zeit → Ertrag wiegen → «Bezug speichern» → Verlauf, Vorrat und Hinweise aktualisiert.
2. **Später bewerten:** «Noch bewerten» oder Bezug im Verlauf → Note, Regler, Notiz → Plan für den nächsten Bezug → Hinweis-Karte auf dem Bezug.
3. **Neue Bohne / neue Packung:** Bohnen → «+ Neue Bohne» (Röstdatum Pflicht oder unbekannt, Preis, Grösse) → erster Bezug mit Startvorschlag; bzw. «Packung leer?» → neue Packung oder archivieren.
4. **Nur Verbrauch:** «Nur 18 g» (Bezug oder Bohnen-Seite) → Eintrag mit Rückgängig → graue Zeile im Verlauf → «Zum Bezug ergänzen» oder löschen.
5. **Korrigieren und löschen:** Verlauf → Bezug → Bearbeiten → Speichern zurück an den Ausgangsort; Löschen mit 5 s Rückgängig; Bohne im Archiv löschen.
6. **Zwei Handys:** Anmelden → Bezug auf Handy A → erscheint auf Handy B (Person über Konto, «Für wen?»), offline erfassen, später abgleichen.
7. **Auswerten:** Bohnen-Seite → «Zur Auswertung» → Einstellen der Bohne → zurück; Tab Auswertung mit Geschmack und Verbrauch.
8. **Daten sichern und zurückholen:** Mehr → Sicherung speichern (Teilen) / einlesen / Frühere Stände / CSV; Ladefehler-Bildschirm.
9. **Einrichten:** Mehr → Geräte, Standardrezept, Sprache, Hell/Dunkel, Doppelte Namen zusammenführen.

---

### Pass 1

Klick zu Wirkung, Seitenwechsel, Abgleich zwischen Bildschirmen, Einstiege vom Handy, Netz und Anmeldung, Hintergrund. Geprüft am 2026-12-30 auf `audit/func-2027-q1`, kein App-Code verändert.
Massstab: bestätigter Steckbrief (oben), `docs/entscheidungen.md`, `docs/backlog.md` (Abschnitt G). `CLAUDE.md` und `docs/ui-standards.md` gibt es im Repo nicht.

**Wie geprüft**
- Jede Interaktion im Code verfolgt: Knopf → Handler → `actions.*` in `useBarista` → `trackChanges` → Speicher und Sync, dazu Rückweg (`goTo`, `trail`, `pushLayer`).
- Nachweis-Klicktests (Playwright, Handygrösse 360 × 740, de-CH, Zürich-Zeit) in `/tmp/audit/tests/proof.spec.js`, ausserhalb des Repos. Sie laufen gegen den gebauten Stand (`vite build`). Kurz «Klicktest A» usw.
- Abgleich-Logik mit einem kleinen Node-Skript (`/tmp/audit/node/import-tomb.mjs`) gegen `sync/merge.js` geprüft.
- Unit-Tests danach weiterhin grün (265 von 265).
- Vor-Prüfung (Repo-Suche statt `AUTO-FUNC-PRESCAN`): Es gibt kein `TODO`/`FIXME` in `src/`, keinen leeren Klick-Handler und kein leeres `catch` ohne Grund. Alle `catch` haben einen Rückgabewert oder einen Kommentar. Force-Unwraps gibt es in JS nicht.

#### Funde

**FC-001 · Doppeltipp auf «Bezug speichern» bestätigt «Ertrag unverändert», ohne dass man die Frage liest** · `[Belegt]` · bekannt: P2-01
- Wo: Bezug · `src/screens/ShotScreen.jsx` `save`/`doSave` · `src/components/CheckPanel.jsx` `CheckPanel`
- Zitat: `onClick={() => !saved && save()}` und `<button type="button" className="btn primary" onClick={onOk}>{t('shot.check.ok')}</button>`
- Ist: Der erste Tipp öffnet die Prüffrage in der Speichern-Leiste. «Stimmt so» liegt genau dort, wo eben «Bezug speichern» war. Der zweite Tipp speichert also den ungewogenen Ertrag. Die Sperre `!saved` greift erst nach dem Speichern. Klicktest A: zwei Tipps im Abstand von 120 ms ergeben 11 → 12 Bezüge, und die Frage ist danach zu.
- Soll: Die Frage muss gelesen werden. Zum Beispiel nehmen die Knöpfe erst nach etwa 0,5 s Tipps an, oder «Stimmt so» liegt nicht unter dem Finger.
- Schweregrad: **P1**, im alten Audit P0. Der Ertrag ist der Messwert für alle Hinweise. Er lässt sich nachträglich bearbeiten, darum kein Datenverlust.

**FC-002 · Doppeltipp auf «Nur 18 g» speichert zwei Einträge** · `[Belegt]` · bekannt: P2-02
- Wo: Bezug und Bohnen-Seite · `src/components/useQuickEntry.js` (Rückgabefunktion von `useQuickEntry`)
- Zitat: `const id = actions.saveQuick(entry);`
- Ist: Jeder Tipp speichert sofort einen Eintrag, ohne Sperre. Klicktest B: zwei Tipps ergeben 0 → 2 Einträge «Nur Verbrauch». Die Meldung bietet «Rückgängig» nur für den letzten Eintrag an. Vorrat, Kosten und Tassen zählen 36 g statt 18 g.
- Soll: Ein zweiter Tipp innert etwa 1 s zählt nicht, oder er ersetzt die Meldung so, dass «Rückgängig» beide Einträge zurücknimmt.
- Schweregrad: **P1**, im alten Audit P0. Falscher Vorrat. Der Fehler lässt sich im Verlauf von Hand löschen.

**FC-003 · «Rückgängig» beim Löschen ist noch zu sehen, wirkt aber nicht mehr** · `[Belegt]`
- Wo: Verlauf, Bohnen-Seite, Bohne bearbeiten · `src/App.jsx` `AppBody` (`onHidden`, `requestDelete`) · `src/components/Toast.jsx` `show`
- Zitat: `const onHidden = () => { if (document.hidden) pd.current.flush(); };` und `if (pd.current.undo()) { haptic.light(); toast(t('toast.restored')); }`
- Ist, Fall 1: Geht die App kurz in den Hintergrund, zum Beispiel für einen Blick in eine Nachricht, wird das Löschen sofort ausgeführt. Das ist so gewollt. Die Meldung mit «Rückgängig» bleibt aber stehen. Ein Tipp darauf tut nichts: Es kommt keine Meldung, und der Bezug bleibt weg. Klicktest C: Knopf sichtbar, Tipp, 11 → 10 Bezüge, keine Rückmeldung.
- Ist, Fall 2: Die App zeigt immer nur eine Meldung auf einmal (`setToast(...)` ersetzt die alte). Kommt innert 5 s eine andere Meldung, zum Beispiel «Bewertung gespeichert» oder «Nur 18 g», verschwindet «Rückgängig». Das Löschen läuft trotzdem weiter.
- Soll: Wird das Löschen vorzeitig ausgeführt, verschwindet die Meldung mit «Rückgängig» mit, oder sie wird zu «Gelöscht». Eine neue Meldung darf ein offenes «Rückgängig» nicht stumm verdrängen.
- Schweregrad: **P2**

**FC-004 · Sicherung einlesen mit Abgleich bringt gelöschte Einträge nicht zurück, obwohl der Text es verspricht** · `[Belegt]`
- Wo: Mehr → Sicherung → Sicherung einlesen · `src/data/useBarista.js` `replaceAll` · `src/sync/merge.js` `mergeRemote` · Text `more.importSyncHint` in `src/i18n/de.js`
- Zitat: `} else if (!local.demo && stamp(local) <= (doc.updatedAt || 0)) {` und im Text: «Was nur in der Sicherung steht, kommt dazu und geht auch ans andere Handy.»
- Ist: `replaceAll` übernimmt die Einträge der Sicherung mit ihren alten Zeitstempeln. Danach lädt der Abgleich alles vom Server (`fullPull`), auch die Löschmarker. Ein Bezug, der nach der Sicherung gelöscht wurde, ist älter als sein Löschmarker und verschwindet beim Abgleich wieder. Das Node-Skript zeigt es: Bezug aus der Sicherung vom 1.12., auf dem Server am 20.12. gelöscht, nach dem Abgleich «noch da: false». Wer eine Sicherung einliest, um Gelöschtes zurückzuholen, sieht die Einträge kurz und verliert sie dann still. «Frühere Stände» macht es richtig und setzt einen neuen Zeitstempel (`restoreMissing`).
- Soll: Entweder holt das Einlesen Fehlendes wie «Frühere Stände» mit neuem Zeitstempel zurück, oder der Text sagt ehrlich, dass Gelöschtes gelöscht bleibt. Welche Variante gilt, muss Yannic entscheiden (Frage für Pass 4).
- Schweregrad: **P1**. Der Weg zum Zurückholen von Daten scheitert ohne Hinweis.

**FC-005 · Korrigiertes Röstdatum: neu gerechnete «Tage seit Röstung» kommen nicht ans andere Handy** · `[Belegt]` · bekannt: P2-03
- Wo: Bohne bearbeiten · `src/data/useBarista.js` `saveBean`
- Zitat: `return { ...s, batchId: batch?.id ?? null, daysSinceRoast: batch ? daysSince(batch.roastDate, s.createdAt) : null };`
- Ist: `saveBean` rechnet `daysSinceRoast` und `batchId` aller Bezüge der Bohne neu, setzt aber kein neues `updatedAt`. `pendingPushes` sendet nur Einträge mit neuerem Zeitstempel. Das andere Handy behält die alten Tage. Mahlgrad-Kurve, Startvorschlag nach Alter und Frische-Anteile rechnen dort mit falschen Werten.
- Soll: Geänderte Bezüge bekommen ein neues `updatedAt`, nur die wirklich geänderten. Dazu ein Test.
- Schweregrad: **P1**, im alten Audit P0. Die beiden Handys zeigen unterschiedliche Werte.

**FC-006 · «Rückgängig» bei «Nur 18 g» löscht sofort. Das andere Handy hat den Eintrag dann schon** · `[Belegt]` · bekannt: P2-09
- Wo: Bezug und Bohnen-Seite · `src/data/useBarista.js` `removeQuick`
- Zitat: `// «Nur Verbrauch» (data/quick.js). Rückgängig entfernt den Eintrag direkt, ohne Vormerkung.`
- Ist: Der Eintrag wird sofort gespeichert und nach 1,2 s gesendet (`useSync`, Sammelzeit). Wer «Rückgängig» nach mehr als 1,2 s tippt, erzeugt einen Löschmarker. Beim anderen Handy erscheint der Eintrag kurz und verschwindet wieder. Am Ende stimmen beide Handys, aber der Ablauf weicht von der Regel beim Löschen ab: Innert 5 s soll beim anderen Handy nichts passieren.
- Soll: Wie beim Löschen erst nach 5 s endgültig machen, oder bewusst so lassen und die Regel in `entscheidungen.md` ergänzen.
- Schweregrad: **P3**, im alten Audit P1. Kein Datenfehler, nur ein kurzes Aufblitzen.

**FC-007 · «Jetzt sichern» im Hinweis sichert nicht, sondern öffnet nur die Übersicht «Mehr»** · `[Belegt]`
- Wo: Bezug, Hinweis-Karte «Sicherung» · `src/screens/ShotScreen.jsx` (`coachItem`, Art `backup`)
- Zitat: `action: { label: t('backup.now'), onClick: () => goTo('more') },`
- Ist: `MoreScreen` bekommt kein `intent`. Der Knopf landet auf der Liste «Mehr», nicht auf der Unterseite «Sicherung», und er startet auch kein Teilen-Menü. Der Hinweis bleibt stehen, bis wirklich gesichert wurde.
- Soll: «Jetzt sichern» öffnet direkt das Teilen-Menü wie «Sicherung speichern» (`exportFile('json')`), oder mindestens die Unterseite «Sicherung».
- Schweregrad: **P2**

**FC-008 · «Packung leer» steht auf der Bohnen-Seite immer, auch bei vollem Vorrat** · `[Belegt]`
- Wo: Bohnen-Seite · `src/screens/BeanDetailScreen.jsx` (Karte unten)
- Zitat: `{!bean.archived && <GoRow icon="box" title={t('pack.title')} onClick={() => setPackOpen(true)} />}`
- Ist: Die Zeile hängt nur an «nicht archiviert». Klicktest F2: Bohne mit 874 g Vorrat, kein Hinweis «knapp», die Zeile «Packung leer» ist trotzdem da. Vor «Neues Aussehen, Paket 4» (Commit `bd8dd02`) galt `(low || !stock)`.
- Soll: Laut Entscheid 2026-12-23 («Weniger Doppeltes») erscheint «Packung leer?» nur bei knappem oder unbekanntem Vorrat. Falls Paket 4 das bewusst geändert hat, muss es in `entscheidungen.md` stehen.
- Schweregrad: **P2**

**FC-009 · «Neue Bohne» aus «Bezug bearbeiten» beendet das Bearbeiten still** · `[Belegt]`
- Wo: Bezug bearbeiten → Bohne wählen → Neue Bohne · `src/screens/ShotScreen.jsx` (`BeanPicker` mit `onNewBean`) · `src/screens/BeansScreen.jsx` `save` · `src/App.jsx` `goTo`
- Zitat: `onNewBean={() => goTo('beans', { newBean: true })}` und `if (id === 'shot' && opts) setEditShot(null);`
- Ist: Im Bearbeiten bietet die Bohnenauswahl «Neue Bohne» an. Nach dem Speichern der Bohne springt die App mit `useBean` zum Bezug. `goTo` beendet dabei das Bearbeiten, ohne zu fragen. Änderungen am Bezug sind weg. Die neue Bohne landet im neuen Formular, nicht im bearbeiteten Bezug. Klicktest E: Kopfzeile danach «Bezug erfassen», das Bearbeiten-Formular gibt es nicht mehr.
- Soll: Aus dem Bearbeiten kehrt «Neue Bohne» ins Bearbeiten zurück und setzt dort die neue Bohne. Oder das Bearbeiten bietet «Neue Bohne» gar nicht an (wie «+ Neue Röstung», das dort fehlt).
- Schweregrad: **P2**

**FC-010 · Wissen öffnen verwirft das Formular «Neue Bohne» und die offene Bohnen-Seite** · `[Belegt]`
- Wo: Bohnen → Neue Bohne / Bohne bearbeiten → Details → «Warum?» · `src/screens/BeansScreen.jsx` · `src/components/InfoLink.jsx` · `src/App.jsx` (Bildschirm wechselt über `tab`)
- Zitat: `<InfoLink goTo={goTo} chapter="beans" label={t('knowledge.why')} />`
- Ist: Der Link «Warum?» steht mitten im Formular. `goTo('knowledge')` wechselt den Tab. `BeansScreen` verschwindet und mit ihm alles Getippte. Zurück aus Wissen führt zur Bohnenliste. Klicktest D: Name und Rösterei getippt, «Warum?», zurück: Bildschirm «Bohnen», kein Formular, kein Name. Gleich bei einer offenen Bohnen-Seite oder Unterseite in Mehr: Das Buch oben öffnet Wissen, zurück führt zur Liste statt zur Seite. Nur der Bezug-Bildschirm bleibt erhalten, weil er immer geladen ist.
- Soll: Zurück aus Wissen kommt an dieselbe Stelle, mit dem Formular, wie es war. Oder Wissen öffnet sich als Ebene über dem Formular.
- Schweregrad: **P2**. Datenverlust bei der Eingabe, aber nur einige Felder.

**FC-011 · Zurücktaste im Bearbeiten verwirft die Änderungen still und landet im neuen Formular statt am Ausgangsort** · `[Belegt]` · bekannt: P3-15
- Wo: Bezug bearbeiten · `src/App.jsx` `backRef.current`
- Zitat: `if (editShot) { setEditShot(null); return true; }`
- Ist: «Abbrechen» führt über `endEdit` zurück an den Ausgangsort (`editFrom`, zum Beispiel Verlauf oder Bohnen-Seite). Die Zurücktaste ruft dagegen nur `setEditShot(null)` auf. Man bleibt auf «Bezug erfassen». Geänderte Werte sind ohne Meldung weg.
- Soll: Die Zurücktaste wirkt wie «Abbrechen» (zurück an den Ausgangsort). Hat man etwas geändert, kommt eine Meldung «Änderungen verworfen» mit «Rückgängig» (Vorschlag P3-15).
- Schweregrad: **P2**

**FC-012 · Bleibt die App über Mitternacht offen, steht im Verlauf «Heute» noch über den Bezügen von gestern** · `[Belegt]`
- Wo: Verlauf · `src/screens/HistoryScreen.jsx` (`useMemo` für `groups`)
- Zitat: `}, [data.shots, filter, person, stages, locale, t]);`
- Ist: Die Tagesüberschriften («Heute», «Gestern») entstehen in einem `useMemo`, das nur bei neuen Daten oder geändertem Filter neu rechnet, nicht bei einem neuen Tag. Klicktest G: Bezug um 23:57, Uhr auf 00:03 gestellt, Bezug geöffnet und geschlossen: Die Überschrift bleibt «Heute». Erst ein Tab-Wechsel zeigt «Gestern». Kommt die App morgens aus dem Hintergrund zurück, gilt dasselbe. Dabei rechnen die Zeilen («wartet» über `isToday`) schon neu. Zeile und Überschrift widersprechen sich dann. Auch die offenen Bewertungen im Bezug-Hinweis (`unratedRecent`, 24 h) rechnen erst bei neuen Daten neu.
- Soll: Laut Steckbrief wechselt «Heute» um Mitternacht nach Handy-Uhr. Beim Zurückkommen in die App und um Mitternacht neu rechnen.
- Schweregrad: **P2**

**FC-013 · Ein offenes Bezug-Formular übernimmt den Wechsel der Mühle oder der Person unter «Mehr» nicht** · `[Belegt]`
- Wo: Bezug (neu), nach Mehr → Geräte oder Mehr → Konto («Wer bist du?» ohne Konto) · `src/screens/ShotScreen.jsx` `templateFor` und die Effekte
- Zitat: `grind: plan?.grind ?? grindFrom?.grind ?? FALLBACK_GRIND,` und `}, [startBean, formBeanGone]); // eslint-disable-line react-hooks/exhaustive-deps`
- Ist: Die Vorlage (Mahlgrad von der aktiven Mühle, `maker`/`drinker` = ich) entsteht nur beim Wechsel der Bohne, nach dem Speichern oder nach einem neuen Plan. Wechselt man unter Mehr die Mühle, bleibt im Formular der Mahlgrad der alten Mühle stehen. Gespeichert wird er mit der neuen `grinderId`, und ein Mahlgrad ausserhalb der Grenzen der neuen Mühle wird nicht eingepasst. Wechselt man ohne Konto die Person, bleiben `maker` und `drinker` beim alten Namen. Der Bezug zählt dann für die falsche Person.
- Soll: Ändern sich die aktive Mühle oder `me`, lädt das neue Formular die Vorlage neu. Bewertung und Notiz bleiben dabei stehen (`keepOf`).
- Schweregrad: **P3**. Selten: neue Mühle, oder ein Handy ohne Konto wird geteilt.

**FC-014 · Zeitpunkt und Packung eines Bezugs lassen sich nicht korrigieren** · `[Belegt]`
- Wo: Bezug bearbeiten · `src/screens/ShotScreen.jsx` · `src/data/useBarista.js` `saveShot`
- Zitat: `createdAt: shot.createdAt || Date.now(),` und `const batch = (editShot && batches.find((b) => b.id === editShot.batchId)) || batches[0] || null;`
- Ist: Beim Bearbeiten gibt es kein Feld für Datum oder Uhrzeit. Ein Bezug, der erst am nächsten Morgen nachgetragen wird, zählt für den falschen Tag: Tageskarte, Tassen pro Tag, Tage seit Röstung. Die Packung lässt sich nur indirekt ändern: Ein Wechsel der Bohne nimmt immer deren neuste Packung. Man muss löschen und neu erfassen, und auch dann bleibt der Zeitpunkt «jetzt».
- Soll: Offen. Das ist eine Produktfrage (Entscheid «möglichst wenig Felder»). Vorschlag: Datum und Zeit beim Bearbeiten unter «Mehr Angaben». Frage für Pass 4.
- Schweregrad: **P3**

**FC-015 · Röstdatum in der Zukunft lässt sich eintippen, und «Speichern» ist dann aktiv** · `[Belegt]` · bekannt: P2-05
- Wo: Neue Bohne, Bohne bearbeiten, + Neue Röstung · `src/components/DateField.jsx` `onType`/`textToIso` · `src/screens/BeansScreen.jsx` `batchesValid`
- Zitat: `onChange(textToIso(next) || '');` und `editing.batches.every((b) => b.roastDate || b.roastUnknown);`
- Ist: Nur der Kalender beachtet `max`. Eingetippt prüft `textToIso` nur, ob das Datum gültig ist, nicht ob es nach heute liegt. `batchesValid` ist dann wahr. Das verletzt die Regel «Röstdatum nicht in der Zukunft» aus dem Steckbrief. Die Tage seit Röstung werden negativ.
- Soll: Dieselbe Grenze wie im Kalender. Speichern ist gesperrt, und unter dem Feld steht ein Hinweis.
- Schweregrad: **P2**, im alten Audit P1.

**FC-016 · Meldet der Server das Konto ab, geht der angefangene Bezug verloren** · `[Wahrscheinlich]`
- Wo: ganze App · `src/App.jsx` `App` · `src/sync/useSync.js` (`watchAuth`, Status `signedout`)
- Zitat: `const needLogin = sync.available && !prefs.localOnly && (!prefs.syncOn || sync.status === 'signedout');`
- Ist: Liefert Firebase mitten in der Arbeit «kein Benutzer», zum Beispiel nach einem Passwortwechsel am anderen Handy oder bei gesperrtem Konto, ersetzt der Anmelde-Bildschirm die ganze App (`AppBody`). Das immer geladene Bezug-Formular, ein offenes Bearbeiten und offene Fenster sind weg. Gespeicherte Daten bleiben erhalten, eine Vormerkung wird beim Abbauen noch ausgeführt. Wie oft Firebase so abmeldet, lässt sich am Code nicht sehen.
- Soll: Abmelden vom Server zeigt einen Hinweis unter dem Sync-Symbol, ohne die App abzubauen. Oder der Anmelde-Bildschirm legt sich über die App, die weiter geladen bleibt.
- Schweregrad: **P3**

**FC-017 · Nach einem Sprung von der Bohnen-Seite gibt es im Verlauf und in der Auswertung keinen Zurück-Knopf** · `[Belegt]` · bekannt: P3-20
- Wo: Verlauf und Auswertung nach «Alle Bezüge» oder «Zur Auswertung» · `src/App.jsx` `backRef.current` · `src/screens/HistoryScreen.jsx` · `src/screens/AnalysisScreen.jsx`
- Zitat: `if (trail.length && (tab === 'history' || tab === 'analysis')) { goBack(); return true; }`
- Ist: Zurück zur Bohnen-Seite geht nur mit der Zurücktaste oder -geste. Beide Bildschirme setzen nichts in `#page-slot`. Ein Tipp auf einen Tab löscht den Rückweg (`trail` wird leer).
- Soll: Nach einem Sprung steht oben «Zurück», wie auf der Bohnen-Seite.
- Schweregrad: **P3**, im alten Audit P2.

**FC-018 · Wischen, ✕ oder Zurück verwirft Getipptes in Fenstern ohne Rückfrage und ohne Rückgängig** · `[Belegt]` · bekannt: P3-16
- Wo: Neue Bohne / Bohne bearbeiten, Gerät, Sicherung einlesen (eingefügter Text), Bewerten (Notiz) · `src/components/Sheet.jsx` `dismiss` · `src/screens/BeansScreen.jsx` `close`
- Zitat: `const close = () => { setEditing(null); setIgnoreDupe(false); };`
- Ist: Jedes Schliessen ruft `onClose` sofort auf. Auch ein versehentliches Wischen am Griff löscht einen halb ausgefüllten Bohnen-Eintrag. Auf Tipp ausserhalb des Fensters gilt dasselbe.
- Soll: Hat man im Fenster etwas geändert, kommt nach dem Schliessen eine Meldung «Verworfen» mit «Rückgängig». Keine Rückfrage, passend zum Entscheid C1.
- Schweregrad: **P3**, im alten Audit P2.

**FC-019 · Ein angefangener Bezug übersteht nicht, dass Android die App beendet** · `[Belegt]` · bekannt: P3-17
- Wo: Bezug · `src/screens/ShotScreen.jsx` (Formular nur im Arbeitsspeicher)
- Zitat: `const [form, setForm] = useState(() =>`
- Ist: Das Formular liegt nur im React-Zustand. Weder `prefs` noch `storage` speichern einen Entwurf (Suche nach `draft`/`sessionStorage`: nur Stepper und BatchExtras, beide nur für die Eingabe). Wer an der Maschine zur Waage-App wechselt und Android beendet Barista im Hintergrund, sieht danach die Vorlage statt der eingestellten Werte.
- Soll: Offen, Idee I1 im Backlog. Gerätetest, ob das im Alltag vorkommt.
- Schweregrad: **P3**, im alten Audit P2.

#### Bewertung nach Punkten des Playbooks

1. **Tote, halbe und fehlerhafte Interaktionen:** FC-001, FC-002, FC-003, FC-007, FC-008, FC-015. Gesperrte und ausgeblendete Knöpfe sonst passend zur Regel: «Bewertung speichern» erst mit Note oder Regler, «Alle Daten löschen» nur ohne Sync, Bohne mit Bezügen erst im Archiv löschen, «Packung leer» und «Bezug erfassen» nicht bei archivierten Bohnen, «Doppelte Namen» nur bei Doppelten, Gerät ohne Namen nicht speicherbar, «Ausser Betrieb» nicht für das aktive Gerät.
2. **Seitenwechsel, Parameter, Rückweg, Einstiege vom Handy:**
   - `intent` mit gelöschter oder fehlender ID ist überall abgefangen: Bohnen-Seite schliesst sich, Verlauf-Filter fällt auf «Alle», Auswertung auf die zuletzt benutzte Bohne, `useBean` mit archivierter Bohne wird ignoriert, ein offenes Bearbeiten eines gelöschten Bezugs endet.
   - Rückweg Verlauf ↔ Bohnen-Seite ↔ Auswertung über `trail` ist ein Stapel ohne Schleife. Scrollposition und offener Bezug werden gemerkt.
   - Probleme gibt es bei FC-009, FC-010, FC-011 und FC-017.
   - Einstiege vom Handy: **N/A**. Das Manifest kennt nur den Start-Eintrag (Launcher), keine Deep Links, kein Widget, keine Mitteilungen. Die App fragt nie nach Berechtigungen. Die Datei in «Documents/Barista» braucht ab Android 11 keine. Auf älteren Geräten meldet Mehr `file.failed`, und ein abgebrochenes Teilen-Menü meldet «abgebrochen». Kein stummes Versagen gefunden.
3. **Abgleich zwischen Bildschirmen:**
   - Sprache, Hell/Dunkel, Währung, Standardrezept (Ertragsfenster) und Vibration wirken sofort überall. Sie stehen in den Abhängigkeiten (`t`, `locale`, `data.recipe`, `data.currency`) oder werden bei jedem Zeichnen neu gelesen.
   - Nicht sofort wirken Mühle und Person im offenen Formular (FC-013) und der Tageswechsel (FC-012).
   - Filter «Ich · Beide» und Bohne gehören je zu einem Bildschirm und fallen beim Tab-Wechsel auf «Alle» zurück. Keine Geister-Filter: Ein Filter auf eine gelöschte Bohne fällt auf «Alle», und «Filter aufheben» setzt beide zurück.
4. **Fehler korrigieren, Kaltstart, Nebenläufigkeit:**
   - Bezug bearbeiten mit Wechsel von Bohne, Getränk, Werten und «Für wen?» geht. «Nur Verbrauch» lässt sich zum Bezug ergänzen. Zeitpunkt und Packung lassen sich nicht ändern (FC-014).
   - Start ohne Daten: «Neue Bohne» und Beispieldaten auf dem Bezug, leere Seiten mit Knopf in Verlauf und Auswertung. Ein übersprungener Einstieg setzt `onboarded`.
   - Doppeltipp: siehe FC-001 und FC-002. «Bezug speichern» mit gewogenem Ertrag ist geschützt (bewusst so, alter Prüfpunkt, bestätigt). Löschen schliesst das Fenster sofort, ein zweiter Tipp löscht nichts. Doppelt «Daten ersetzen» hat keine Folge.
   - Veraltete Anfragen beim Bildschirmwechsel: **N/A**. Es gibt keine Abfragen pro Bildschirm. Alles kommt aus dem zentralen Zustand.
5. **Netz, Anmeldung, Abgleich:**
   - Senden ist idempotent: `setDoc` mit fester ID, ein Wiederholen nach Zeitüberschreitung (15 s) erzeugt keine Doppelten.
   - Nach einem Fehler sendet die App beim nächsten Datenstand oder Server-Ereignis erneut. Offline erfasste Einträge bleiben lokal die Wahrheit.
   - Abgelaufenes Token: Firebase erneuert es selbst. Eine Abmeldung durch den Server baut die App ab (FC-016).
   - Abgleich nach dem Einlesen einer Sicherung: siehe FC-004. Zurückgerechnete Tage: siehe FC-005. «Nur 18 g» mit Rückgängig: siehe FC-006.
   - Seitenweises Laden (Pagination): **N/A**, Firestore-Abfrage `updatedAt > since` ohne Seiten. Mehrere Browser-Tabs: **N/A**, nur die APK zählt, der Browser ist Vorschau.
   - Kauf und Abo: **N/A**.
6. **Zeitgesteuertes und Hintergrund:**
   - Sicherung im Handy: nur beim Start, wenn die letzte über 20 h alt ist (so entschieden). Datei in «Documents/Barista»: höchstens ein Versuch pro Start, bei Fehler beim nächsten Start wieder. Auch nach drei Monaten Pause gibt es genau eine neue Datei, nicht mehrere.
   - Vormerkung beim Löschen: wird nach 5 s, beim nächsten Löschen, bei `visibilitychange` und bei `pause` ausgeführt. Siehe dazu FC-003.
   - Bildschirm bleibt an: nur auf «Bezug», 3 min nach der letzten Berührung frei.
   - Sommerzeit und Zeitzone: `daysSince` rechnet von Mitternacht zu Mitternacht in Ortszeit und rundet. Kein Fehler um einen Tag gefunden (Zahlen genauer in Pass 2A).
   - Mitternacht: FC-012.
   - Keine Mitteilungen, darum kein «Mitteilungen abgelehnt».

#### Für spätere Passes vorgemerkt (ohne ID, gehört nicht zu Pass 1)
- Pass 2B (Kaskaden): «Beispieldaten entfernen» löscht nur Einträge mit `demo: true`. Ein eigener Bezug auf einer Beispiel-Bohne bleibt ohne Bohne zurück und wird abgeglichen, die Bohne aber nicht (`useBarista.js` `removeDemo`, `merge.js` überspringt `demo`).
- Pass 3 (Texte): Der Sicherungs-Hinweis nutzt `backup.ago` auch für 1 Tag («vor 1 Tagen»), obwohl `backup.ago.one` existiert. Der Anmelde-Bildschirm zeigt den rohen Firebase-Code in Klammern (`LoginScreen.jsx`).
- Tastatur (Guide 1, Gerätetest): P1-19 und P1-20 (Ertrag hinter der Tab-Leiste nach «Korrigieren») sind ohne Gerät nicht beurteilbar. `fix()` scrollt erst und fokussiert dann, die Tastatur kommt danach. `MainActivity.java` verkleinert die WebView ab Android 15 um die Tastatur.

#### Geprüfte Dateien (59)
`src/App.jsx`, `src/data/useBarista.js`, `src/data/pendingDelete.js`, `src/data/quick.js`, `src/data/historyPages.js`, `src/data/exportImport.js`, `src/data/who.js`, `src/data/extras.js` (Sicherungen, Vorrat knapp), `src/data/coach.js` (`backupDue`, `recentUnrated`, `pickCoach`), `src/data/coffee.js` (Datum, `daysSince`), `src/sync/useSync.js`, `src/sync/merge.js`, `src/sync/syncState.js`, `src/sync/firebase.js`, `src/sync/accounts.js`, `src/storage/storage.js`, `src/storage/preferencesAdapter.js`, `src/storage/localStorageAdapter.js`, `src/platform/backStack.js`, `src/platform/native.js`, `src/platform/awake.js`, `src/platform/files.js`, `src/screens/ShotScreen.jsx`, `src/screens/HistoryScreen.jsx`, `src/screens/BeansScreen.jsx`, `src/screens/BeanDetailScreen.jsx`, `src/screens/AnalysisScreen.jsx` (Verdrahtung, Filter, Auftrag), `src/screens/MoreScreen.jsx`, `src/screens/KnowledgeScreen.jsx` (Navigation), `src/components/Toast.jsx`, `src/components/Sheet.jsx`, `src/components/SubPage.jsx`, `src/components/GoRow.jsx`, `src/components/CheckPanel.jsx`, `src/components/useQuickEntry.js`, `src/components/QuickShotSheet.jsx`, `src/components/ShotDetailSheet.jsx`, `src/components/RateSheet.jsx`, `src/components/BeanPicker.jsx`, `src/components/PackEmptySheet.jsx`, `src/components/BatchSheet.jsx`, `src/components/DateField.jsx`, `src/components/Stepper.jsx`, `src/components/FilterBar.jsx`, `src/components/PrepSummary.jsx`, `src/components/CoachLine.jsx`, `src/components/InfoLink.jsx`, `src/components/NameMerge.jsx`, `src/components/MonthBars.jsx` (Klick), `src/components/when.js`, `src/components/LoginScreen.jsx`, `src/components/LoadErrorScreen.jsx`, `src/components/SyncSection.jsx`, `src/components/WhoAmI.jsx`, `src/components/OnboardingSheet.jsx`, `src/i18n/de.js` (betroffene Texte), `android/app/src/main/java/ch/yannic/barista/MainActivity.java`, `android/app/src/main/AndroidManifest.xml`, `e2e/app.spec.js` (als Vorlage für die Nachweis-Klicktests).

Zuletzt vergebene ID: **FC-019**

---

### Pass 2A

Zahlen, Formeln, Zeiten und Kappungen. Datum: 2026-12-30. Massstab: bestätigter Steckbrief, `docs/entscheidungen.md`, `docs/backlog.md` (G). Kein App-Code verändert.
Nachweis-Skripte (nicht im Repo): `/tmp/audit/2a/stress.mjs` und `/tmp/audit/2a/age.mjs`. Sie importieren die echten Funktionen aus `src/data/*.js` und laufen mit `TZ=Europe/Zurich node …`. Unit-Tests vorher und nachher: 265 grün.

#### 2A.1 Klartext-Formeln (was der Code buchstäblich rechnet)
| Kennzahl | Datei · Symbol | Klartext-Formel |
|---|---|---|
| Vorrat (g, Bezüge) | `data/coffee.js` · `stockLeft` | Packungsgrösse minus Summe aller Dosen mit dieser `batchId` (auch «Nur 18 g»), gerundet, nie unter 0. Bezüge = abgerundet (Rest ÷ Dosis aus dem Standardrezept). Ohne Packungsgrösse: nichts. |
| Vorrat knapp | `data/extras.js` · `stockLow` | Aktuelle Packung, nicht archiviert, Bezüge ≤ 3. |
| Kosten pro Bezug | `data/coffee.js` · `costPerShot` | Packungspreis ÷ Packungsgrösse × Dosis. Fehlt Preis, Grösse oder Dosis: nichts. |
| Kosten pro Tasse (Kachel) | `data/insights.js` · `insights` | Summe der Kosten ÷ Anzahl Bezüge **mit** Kosten (Trinker-Filter). |
| Kosten dieses Jahr / aufs Jahr | `data/trends.js` · `costOutlook` | Jahr: Summe aller Kosten mit Datum im laufenden Kalenderjahr. Aufs Jahr: Kosten der letzten min(90, Tage seit erstem Eintrag) Kalendertage ÷ Tage × 365, erst ab 28 Tagen. |
| Monatsbalken | `data/trends.js` · `monthlySeries` | Lückenlos höchstens 12 Monate bis heute, pro Monat und Trinker: Anzahl, Gramm, Kosten. |
| Tassen pro Tag | `data/trends.js` · `cupsPerDay` | Einträge der letzten min(30, Kalendertage seit erstem Eintrag) Tage ÷ diese Tage, auf 0,1. Unter 7 Tagen nichts. |
| Wann nachbestellen | `data/analysis.js` · `reorder` | Gramm der letzten min(30, Tage) × 24 h ÷ Tage = Verbrauch pro Tag; Anteil der Bohne aus den letzten 14 × 24 h; leer am Tag heute + abgerundet (Rest ÷ Anteil am Tagesverbrauch). |
| Tage seit Röstung | `data/coffee.js` · `daysSince` | (Mitternacht des Tages `at` − Mitternacht des Röstdatums) ÷ 24 h, gerundet, Ortszeit. Beim Speichern im Bezug festgehalten (`useBarista.js` `saveShot`), beim Bearbeiten der Bohne neu gerechnet (`saveBean`). |
| Ertragsfenster | `data/coffee.js` · `yieldWindow` | Ristretto 1,0–1,7 × Dosis, Lungo 3,0–4,0 × Dosis, sonst Standardrezept (36–45 g bei 18 g) im Verhältnis zur Dosis. Beide Ränder auf 0,5 g gerundet. Ohne Dosis gilt die Rezept-Dosis. |
| Fluss | `data/coffee.js` · `flowStatus` | Ertrag < unterer Rand = «low», > oberer Rand = «high», sonst «ok». Ohne Ertrag «ok». |
| Anteil «Sehr gut/Top» | `data/analysis.js` · `share` | Anzahl Noten ≥ 4 ÷ Anzahl Noten × 100, gerundet. |
| ShareBar (Frische-Anteile) | `components/ShareBar.jsx` | Jeder Teil einzeln gerundet: n ÷ Summe × 100. |
| Ø Note pro Bohne | `screens/BeansScreen.jsx` · `card`, `screens/BeanDetailScreen.jsx` | Liste: Mittel aller Noten, gerundet aufs Wort. Bohnen-Seite: Mittel auf 0,1, dann aufs Wort (siehe FC-022). |
| Startvorschlag nach Alter | `data/profile.js` · `ageShift`, `withAge` | Faustregel: ab 7 Tagen Unterschied 1 Stufe pro 10 Tage (gerundet), höchstens 2. Mit eigener Kurve: Kurvenwert heute − Kurvenwert damals (höchstens 7 Tage über die Messspanne). Insgesamt höchstens 3 Stufen, in den Grenzen der Mühle. |

#### 2A.2 Vier-Fälle-Stresstest (Ausgabe von `stress.mjs`)
**1 · Vorrat (`stockLeft`, Packung 250 g, Dosis 18 g)**
- A Leer: ohne Packungsgrösse `null` (Kachel «–», «Packung eintragen»). Ohne Bezüge `{ left: 250, shots: 13 }`.
- B Normal: 5 Bezüge + 1 × «Nur 18 g» → `{ left: 142, shots: 7, used: 108 }`. «Nur 18 g» zählt, wie entschieden.
- C Extrem: 15 × 18 g = 270 g → `{ left: 0, shots: 0, used: 270 }`. Kappung bei 0 g entspricht dem Steckbrief (Packung gilt als leer). Dosis 0 → `shots: null`. 13 × 18,5 g → 10 g Rest, 0 Bezüge.
- D Gegenbewegung: 14 Bezüge (252 g, 0 g Rest) → einer gelöscht → 16 g. Rechnet netto, weil `stockLeft` immer neu aus den vorhandenen Bezügen zählt und `hidePending` den vorgemerkten Bezug sofort weglässt.
- Ergebnis: Rechnung richtig. Abweichung nur in der Anzeige zwischen Liste und Bohnen-Seite: **FC-021**.

**2 · Kosten (`costPerShot`, `insights`, `monthlySeries`, `costOutlook`; CHF 14.50 für 250 g)**
- A Leer: Preis 0 → `null`, keine Kachel «pro Tasse».
- B Normal: 18 g → 1.044 (Anzeige «CHF 1.04»); 18,5 g → 1.073.
- C Extrem: CHF 1 000 000 für 1 g → 18 000 000, kein Überlauf, keine Kappung. Nur alte Bezüge mit Preis, die letzten 90 Tage ohne Preis → «aufs Jahr» **0** mit Stern: **FC-026**.
- D Grenze: Bezug am 31.12. 23:59 zählt im Dezember, Bezug am 1.1. 00:00 im Januar (`[[2026,11,1,1.04,false],[2027,0,2,1.04,true]]`). Am 1. Januar zeigt «dieses Jahr» nur den 1. Januar (richtig). Packung ohne Preis → Stern (`costPartial`).
- Ergebnis: Rechnung richtig. Kopierte Kosten-Logik mit drei verschiedenen Bedeutungen von «pro Tasse»: **FC-023**.

**3 · Tage seit Röstung (`daysSince`, TZ Europe/Zurich)**
- A Leer: Röstdatum unbekannt → `null`, kein Frische-Hinweis.
- B Normal: 20.12. → 30.12. 10:00 = 10.
- C Extrem: 400 Tage → «old». Röstung in der Zukunft → −6, «future» (Eingabe: FC-015).
- D Grenze: 23:59:59 → 1, 00:00 → 2 (Wechsel genau um Mitternacht Handy-Uhr, wie bestätigt). Sommerzeit Frühling (27.3. → 29.3.2027) = 2, Herbst (30.10. → 31.10.2027 23:30) = 1, Schaltjahr (28.2. → 1.3.2028) = 2, Jahreswechsel (31.12. → 1.1.) = 1. Kein Fehler um einen Tag.
- Ergebnis: Rechnung richtig. Negativ wird sie nur nach einer Korrektur des Röstdatums: **FC-028**. Fünf eigene Tages-Rechnungen: **FC-025**.

**4 · Ertragsfenster und Fluss (`yieldWindow`, `flowStatus`, Standardrezept 18 g / 36–45 g)**
- A Leer: Dosis 0 oder leer → Rezept-Dosis, 36–45 g. Ertrag 0 → «ok», kein Hinweis.
- B Normal: Espresso, Americano, Flat White 18 g → 36–45 g; Espresso 20 g → 40–50 g; Lungo 18 g → 54–72 g. Entspricht dem bestätigten Soll.
- C Extrem: Ristretto 18 g → 18–30,5 g. 30,6 g (genau 1,7 × 18) gilt als «zu viel»: **FC-036**. Ohne Rezept wirft die Funktion (bekannt, **FC-034**).
- D Grenze: 45,0 g → «ok», 45,1 g → «high», 35,9 g → «low». Die Grenze selbst zählt zum Fenster.
- Ergebnis: Fenster wie bestätigt. Abweichungen: Diagramm «Wie konstant» zeigt das ungeskalierte Fenster (**FC-027**), vorbelegter Ertrag kennt das Getränk nicht (**FC-033**).

**5 · Startvorschlag nach Bohnenalter (`ageShift`, `suggestStart`, `startText`)**
- A Leer: bester Bezug ohne Tage seit Röstung → `null`, keine Anpassung.
- B Normal: damals 10, heute 25 Tage (Faustregel) → 2 Stufen feiner, Text «2 feiner». Richtig.
- C Extrem: damals 5, heute 60 → höchstens 2 Stufen (Faustregel). Mit Kurve höchstens 3. Richtig gekappt.
- D Grenze/Gegenrichtung: 6 Tage Unterschied → keine Anpassung (Faustregel ab 7). Eigene Kurve steigt mit dem Alter (gröber): Vorschlag Stufe 10 → 13, Text sagt «3 feiner»: **FC-020**.

Anteil «Sehr gut/Top» (Zusatz, nur Rundung): 4 von 7 Noten → 57 %. Leere Gruppen erreichen die Rechnung nicht (Mindestmengen `MIN`). ShareBar: (2, 2, 3) → 29 + 29 + 43 = **101 %**, (1, 1, 1) → 99 %: **FC-030**.

#### 2A.3 Funde

##### FC-020 · Startvorschlag sagt «feiner», stellt aber gröber ein, wenn die eigene Mahlgrad-Kurve gröber zeigt · `[Belegt]` · P1
- **Datei · Symbol:** `src/data/profile.js` · `ageShift` (Text in `src/components/startText.js`).
- **Zitat:** `return { then: Number(then), now: nowDays, diff, steps, source, dir: diff > 0 ? 'finer' : 'coarser', finerIsLower };`
- **Ist:** Die Richtung `dir` kommt nur aus dem Alter (heute älter = «feiner»). Mit eigener Kurve kommen die Stufen aber aus der Kurve. Zeigt die Kurve, dass diese Bohne mit dem Alter gröber gut war, sind die Stufen negativ. `withAge` stellt dann gröber ein, `startText` schreibt `start.shift.${age.dir}` = «feiner». Nachweis `age.mjs`: bester Bezug bei 5 Tagen auf Stufe 10, Kurve +2,5 Stufen pro 10 Tage, heute 17 Tage → `grind: 13`, `steps: -3`, `dir: 'finer'` → Hinweis «3 feiner» bei Stufe 13 statt 10. Die Erklärung «Stufe 13 statt 10» stimmt, die Kurzzeile widerspricht ihr.
- **Soll:** Richtung aus dem Vorzeichen von `steps` (positiv = feiner), nicht aus dem Alter. Test mit steigender Kurve.

##### FC-021 · Leere Packung: Liste sagt «bald leer», Bohnen-Seite sagt «leer», auch bei 10 g Rest · `[Belegt]` · P2
- **Datei · Symbol:** `src/screens/BeansScreen.jsx` · `card`; `src/screens/BeanDetailScreen.jsx` (Zeile unter den Werten); `src/data/extras.js` · `stockLow`.
- **Zitat:** `{low ? (low.shots === 0 ? t('stock.empty') : t('stock.low', { n: low.shots }))`
- **Ist:** Beide Screens fragen `low.shots === 0` (Rest reicht für keinen ganzen Bezug, also 0 bis 17 g). Die Liste zeigt dann `stock.empty` = «bald leer» / «almost empty», die Bohnen-Seite `stock.emptyLong` = «Packung ist laut Schätzung leer». Fall C (270 g auf 250 g, 0 g Rest): Liste «bald leer», obwohl die Packung laut Steckbrief leer ist. Fall 10 g Rest: Bohnen-Seite «leer», obwohl 10 g da sind. Daneben steht die Kachel «Vorrat 0 g» bzw. «10 g».
- **Soll:** Eine Regel für beide Screens: 0 g = «leer» (Steckbrief), 1 g bis unter eine Dosis = «bald leer». Am besten in `stockLow` als Zustand statt in zwei Bildschirmen.

##### FC-022 · Note einer Bohne: Liste und Bohnen-Seite runden verschieden («Geht so» gegen «Gut») · `[Belegt]` · P2
- **Datei · Symbol:** `src/screens/BeansScreen.jsx` · `card`; `src/screens/BeanDetailScreen.jsx` · `avg`.
- **Zitat:** `Math.round((ratedAll.reduce((a, s) => a + s.rating, 0) / ratedAll.length) * 10) / 10`
- **Ist:** Dieselben Noten (alle Bezüge der Bohne, beide Personen). Die Liste rundet das Mittel direkt aufs Wort (`Math.round(score)`), die Bohnen-Seite rundet zuerst auf 0,1 und dann aufs Wort. 11 × «Geht so» + 9 × «Gut» = 2,45: Liste «Geht so», Bohnen-Seite «Gut». Die Mittelwert-Rechnung steht ausserdem fünfmal im Code (`BeansScreen` `card`, `BeanDetailScreen`, `extras.js` `beanRanking`, `insights.js` `avgRating`, `extras.js` `monthlySummary`), dazu `analysis.js` `pairCompare` mit derselben doppelten Rundung im Vorlesetext (`AnalysisCharts.jsx` `PairCompare`).
- **Soll:** Eine Funktion «Note einer Bohne als Wort» in `src/data/` mit einmaliger Rundung, von beiden Screens benutzt.

##### FC-023 · «Kosten pro Tasse» ist sechsmal kopiert und heisst dreierlei · `[Belegt]` · P2
- **Datei · Symbol:** `src/components/ShotDetailSheet.jsx`; `src/data/trends.js` · `costOf`; `src/data/insights.js` · `insights`; `src/data/extras.js` · `monthlySummary`; `src/data/analysis.js` · `beanValue`; `src/screens/BeansScreen.jsx` · `card`.
- **Zitat:** `const cost = costPerShot((bean?.batches || []).find((b) => b.id === shot.batchId) || currentBatch(bean), shot.dose);`
- **Ist:** Sechs Stellen suchen die Packung selbst und rufen `costPerShot`. Bohnenliste: aktuelle Packung × Dosis des Standardrezepts. Bezug-Detail: Packung des Bezugs, sonst die aktuelle, × Dosis des Bezugs. Auswertung: Packung des Bezugs ohne Ersatz, × Dosis des Bezugs; ohne Packung zählt der Bezug ohne Kosten (Stern). Bei 20 g Dosis und CHF 14.50 / 250 g zeigt die Liste «CHF 1.04 pro Tasse», das Detail «CHF 1.16». Heute meist gleich, weil `saveShot` und `saveBean` jedem Bezug eine vorhandene Packung geben.
- **Soll:** Eine Funktion `shotCost(beans, shot)` für Detail und Auswertung; die Liste sagt klar, dass sie mit der Standarddosis rechnet, oder nutzt dieselbe Regel.

##### FC-024 · Monate werden zweimal gezählt (`monthlySummary` neben `monthlySeries`) · `[Belegt]` · P3
- **Datei · Symbol:** `src/screens/AnalysisScreen.jsx`; `src/data/extras.js` · `monthlySummary`; `src/data/trends.js` · `monthlySeries`.
- **Zitat:** `const months = monthlySummary(data.shots, data.beans, { person });`
- **Ist:** Beide Funktionen gruppieren nach Monat und rechnen Anzahl und Kosten. Angezeigt wird aus `monthlySummary` nur die meistgenutzte Bohne (`monthExtra`). `monthlySummary` beachtet weder «nicht nach jetzt» noch die 12 Monate. Die Zahlen stimmen heute überein, weil `monthOf` über den Monatsschlüssel verbindet.
- **Soll:** Meistgenutzte Bohne in `monthlySeries` mitrechnen, `monthlySummary` (und das unbenutzte `extras.js` `daysAgo`) entfernen.

##### FC-025 · Fünf eigene Tages-Rechnungen; «Wann nachbestellen» zählt 24-Stunden-Blöcke statt Kalendertage · `[Belegt]` · P2
- **Datei · Symbol:** `src/data/analysis.js` · `reorder`; daneben `coffee.js` `daysSince`, `trends.js` `dayStart`/`daysBetween`, `historyPages.js` `startOfDay`, `components/when.js` `start`, `extras.js` `daysAgo`.
- **Zitat:** `const since = Math.floor((now - Math.min(...list.map((s) => s.createdAt))) / DAY) + 1;`
- **Ist:** Steckbrief: Tage wechseln um Mitternacht Handy-Uhr. `cupsPerDay` und `costOutlook` zählen Kalendertage, `reorder` 24-Stunden-Blöcke (auch für das 30-Tage- und das 14-Tage-Fenster). Fall: erster Eintrag 24.12. 23:00, jetzt 30.12. 08:00 → «pro Tag» zeigt 0,6 (7 Tage), «Wann nachbestellen» fehlt noch (6 Blöcke < 7). Die Karte erscheint bis zu einen Tag später, die Grundlage für «pro Tag» ist eine andere.
- **Soll:** Eine gemeinsame Tages-Hilfe (Mitternacht Ortszeit) für alle Stellen, `reorder` darauf umstellen.

##### FC-026 · «Aufs Jahr» zeigt CHF 0*, wenn die letzten 90 Tage keine Packung mit Preis haben · `[Belegt]` · P3
- **Datei · Symbol:** `src/data/trends.js` · `costOutlook`.
- **Zitat:** `perYear: since >= 28 ? Math.round((sum(recent) / days) * 365) : null,`
- **Ist:** `costOutlook` erscheint, sobald irgendein Bezug Kosten hat. Haben nur ältere Bezüge einen Preis und die letzten 90 Tage keinen, wird die Hochrechnung 0 und erscheint als «CHF 0*» (Fall C in `stress.mjs`: `perYear: 0, perYearPartial: true`).
- **Soll:** Ohne Kosten im Fenster keine Hochrechnung (`null`), oder nur aus Bezügen mit Kosten hochrechnen.

##### FC-027 · «Wie konstant bist du?» zeigt das Fenster für 18 g, auch bei anderer Dosis · `[Belegt]` · P2
- **Datei · Symbol:** `src/screens/AnalysisScreen.jsx` → `src/components/AnalysisCharts.jsx` · `Steady`.
- **Zitat:** `<Steady data={steady} min={data.recipe.yieldMin} max={data.recipe.yieldMax} />`
- **Ist:** Das grüne Band ist immer 36–45 g. Auf dem Bezug skaliert `yieldWindow` mit der Dosis: bei 20 g gilt 40–50 g. Ein Ertrag von 48 g bei 20 g ist auf dem Bezug «ok», im Diagramm ausserhalb. Zweite, ungeskalierte Fenster-Logik neben `yieldWindow`.
- **Soll:** Band mit `yieldWindow(drink, dose, recipe)` der gezeigten Einstellung rechnen (`steadiness` müsste Dosis und Getränk mitgeben).

##### FC-028 · Tage seit Röstung werden negativ, wenn das Röstdatum nach dem Bezug korrigiert wird · `[Belegt]` · P3
- **Datei · Symbol:** `src/data/useBarista.js` · `saveBean`.
- **Zitat:** `return { ...s, batchId: batch?.id ?? null, daysSinceRoast: batch ? daysSince(batch.roastDate, s.createdAt) : null };`
- **Ist:** Steckbrief: Tage seit Röstung ≥ 0. Wird das Röstdatum einer Packung auf einen Tag nach ihren Bezügen korrigiert (z. B. Bezug 20.12., Röstung neu 25.12.), speichert `saveBean` −5. Folgen: `freshShare` zählt «future» als «zu frisch», `ageShift` rechnet mit −5. Andere Ursache als FC-015 (dort geht es um ein Datum nach heute).
- **Soll:** Beim Speichern warnen («Es gibt Bezüge vor diesem Röstdatum») oder die Bezüge der vorigen Packung zuordnen. Mindestens keine negativen Tage in Auswertungen.

##### FC-029 · Halbe Temperaturwerte runden immer Richtung wärmer · `[Belegt]` · P3
- **Datei · Symbol:** `src/data/analysis.js` · `recipeOf`, `tempByRoast`.
- **Zitat:** `temp: Math.round(median(l)) + 0`
- **Ist:** Der Median einer geraden Anzahl kann x,5 sein. `Math.round` rundet halbe Werte nach oben: −1,5 → −1, 1,5 → 2. «Dein Rezept» und «Temperatur pro Röstgrad» zeigen dann bei Gleichstand immer die wärmere Stufe.
- **Soll:** Halbe Werte symmetrisch runden (vom Nullpunkt weg oder zur Mitte), oder bei Gleichstand beide Werte nennen.

##### FC-030 · Frische-Anteile ergeben 101 % oder 99 % · `[Belegt]` · P3 · bekannt: P2-04
- **Datei · Symbol:** `src/components/ShareBar.jsx` · `pct`.
- **Zitat:** `const pct = (n) => Math.round((n / sum) * 100);`
- **Ist:** Neu geprüft, unverändert: (2, 2, 3) → 29 + 29 + 43 = 101 %, (1, 1, 1) → 99 %.
- **Soll:** Grösster-Rest-Verfahren, damit die Summe immer 100 % ist.

##### FC-031 · CSV: Verhältnis mit Punkt zwischen Zahlen mit Komma · `[Belegt]` · P3 · bekannt: P3-18
- **Datei · Symbol:** `src/data/exportImport.js` · `toShotsCsv` (über `coffee.js` `formatRatio`).
- **Zitat:** `num(s.dose), num(s.yield), s.quick ? '' : formatRatio(s.yield / s.dose), s.time,`
- **Ist:** Neu geprüft: Dosis und Ertrag mit Dezimalkomma («18,0»), Verhältnis «1:2.2». Sonst kein Locale-Leak: Sicherung und Sync schreiben Zahlen mit `JSON.stringify` (immer Punkt), Geld in der App mit `formatMoney` («CHF 0.54»).
- **Soll:** Verhältnis in der CSV als Zahl mit Komma («2,2»), Spaltenname «Verhältnis 1:x».

##### FC-032 · «± 4 s» im Standardrezept wird nirgends benutzt · `[Belegt]` · P3
- **Datei · Symbol:** `src/data/model.js` · `defaultRecipe`; `src/data/coffee.js` · `checkShot`.
- **Zitat:** `return { dose: 18, yieldMin: 36, yieldMax: 45, time: 25, timeTolerance: 4 };`
- **Ist:** Der Steckbrief nennt «Zeit 25 s ± 4». `timeTolerance` wird gespeichert, aber nie gelesen (Suche in `src/`: nur `model.js`). Die Zeitprüfung nutzt feste 12–60 s (`time < 12 || time > 60`), unter Mehr ist ± 4 nicht einstellbar.
- **Soll:** Entscheid: Feld entfernen (die Zeit ist der Hebel, nicht der Messwert) oder wirklich für eine Zeit-Prüfung verwenden.

##### FC-033 · Vorbelegter Ertrag passt nicht zum Getränk (Ristretto mit 41 g) · `[Belegt]` · P3
- **Datei · Symbol:** `src/screens/ShotScreen.jsx` · `templateFor`.
- **Zitat:** `yield: plan?.yield ?? last?.yield ?? Math.round((r.yieldMin + r.yieldMax) / 2),`
- **Ist:** Ohne Bezug dieser Bohne steht als Ertrag die Mitte des Standardrezepts (41 g), auch bei Ristretto (Fenster 18–30,5 g) und Lungo (54–72 g). Gibt es nur einen Espresso dieser Bohne, kommt dessen Ertrag auch für einen Ristretto (`lastShotOf(mine, beanId)` ohne Getränke-Gruppe). Gemildert durch «noch nicht gewogen» beim Speichern.
- **Soll:** Ohne passenden Bezug die Mitte von `yieldWindow(drink, dose, recipe)`.

##### FC-034 · `yieldWindow` liest `recipe.yieldMin` ohne Schutz · `[Belegt]` · P3 · bekannt: P2-11
- **Datei · Symbol:** `src/data/coffee.js` · `yieldWindow`.
- **Zitat:** `return { min: round((recipe.yieldMin / base) * d), max: round((recipe.yieldMax / base) * d) };`
- **Ist:** Neu geprüft: Ohne Rezept wirft die Funktion (`stress.mjs`: «Cannot read properties of undefined»). Heute ohne Wirkung, weil `migrate` immer ein Rezept setzt.
- **Soll:** `recipe?.` mit Standardrezept als Ersatz.

##### FC-035 · Monatsbalken: Beschriftung ohne Jahr über den Jahreswechsel · `[Belegt]` · P3 · bekannt: P3-19
- **Datei · Symbol:** `src/components/MonthBars.jsx` · `name`.
- **Zitat:** `<span className="bar-label">{months.length > 6 ? name(m, 'narrow') : name(m, 'short')}</span>`
- **Ist:** Neu geprüft: Ab 7 Monaten steht nur der Anfangsbuchstabe («J F M …»), über den Jahreswechsel zweimal «J». Die Zahl darüber nennt den gewählten Monat mit Jahr, die Werte sind richtig zugeordnet (`monthIndex` = Jahr × 12 + Monat).
- **Soll:** Beim ersten Monat eines neuen Jahres die Jahreszahl unter den Balken.

##### FC-036 · Ränder des Ertragsfensters werden auf 0,5 g gerundet: 1,7 × 18 g gilt als «zu viel» · `[Belegt]` · P3
- **Datei · Symbol:** `src/data/coffee.js` · `yieldWindow`.
- **Zitat:** `const round = (n) => Math.round(n * 2) / 2;`
- **Ist:** Bestätigt ist Ristretto bis 1,7 × Dosis. Bei 18 g sind das 30,6 g. Der Rand wird auf 30,5 g gerundet, 30,6 g ergibt «high» und damit den Hinweis «zu viel Ertrag». Gleich am unteren Rand: 1,0 × 18,3 g = 18,3 g → Rand 18,5 g, 18,3 g ist «zu wenig». Die Waage zeigt 0,1 g.
- **Soll:** Mit dem ungerundeten Fenster vergleichen und nur für die Anzeige runden.

#### 2A.4 Geprüft und in Ordnung (keine Funde)
- **Vorrat bei 0 g gekappt** (`stockLeft`, `Math.max(0, …)`): Zahl-Deckelung, aber vom Steckbrief so bestätigt. Balken in der Liste bei 100 % gedeckelt (`Math.min(100, …)`): nur Anzeige, in Ordnung.
- **Netto bei Löschen und Rückgängig:** Vorrat, Kosten, Tassen und Monate rechnen immer aus `hidePending(realData, pending)`; der vorgemerkte Bezug fällt sofort aus allen Zahlen und kommt mit «Rückgängig» zurück.
- **«Nur 18 g»** zählt für Vorrat, Kosten, Tassen, Monate und Frische, nie für Startvorschlag, Rezept, Kurven und Noten (`fullShots` in allen Lern-Funktionen von `analysis.js` und `profile.js`; `beanValue` nimmt nur Bezüge mit Note).
- **Für wen?** Kosten, Tassen, Noten über `filterShots` mit `role: 'drink'` (Trinker), Einstellen mit `role: 'make'` (Macher). Vorrat und Nachbestellen ohne Personenfilter (richtig, die Packung gehört beiden).
- **Division durch 0:** `costPerShot`, `ratio`, `stockLeft` (Dosis 0), `cupsPerDay`/`costOutlook` (erst ab 7 bzw. 28 Tagen), `share` und `mean` (nur hinter Mindestmengen), `niceMax(0)` = 1, `steadiness` (n − 1 erst ab 3), `agingCurve` (`sxx` 0 abgefangen). Kein `NaN` in der Anzeige gefunden; ShareBar hätte bei Summe 0 `NaN %`, wird aber erst ab 5 Bezügen gezeigt.
- **Kappungen der Hinweise:** `applyAction` hält Mahlgrad in den Grenzen der Mühle und Temperatur in −4…+4; Startvorschlag höchstens 3 Stufen, Faustregel höchstens 2; Standardrezept-Ertrag «von» ≤ «bis» (`MoreScreen.jsx`).
- **Datum:** Tageskarten, «Heute», «Gestern» (`when.js`), Etappen (`historyPages.js`), Monate und Jahr (`trends.js`) rechnen in Ortszeit ab Mitternacht; Sommerzeit wird gerundet (`daysBetween`, `daysSince`). Röstdatum als `YYYY-MM-DD` ohne UTC-Umrechnung (`parseDate`). Wochenstart spielt keine Rolle (keine Wochen-Perioden).
- **Locale:** JSON-Sicherung und Sync ohne Geräte-Locale; Dateinamen mit fester Schreibweise (`backupFilesNext`). Einzige Abweichung: FC-031. Unterschiedliche Geldformate in der Auswertung (`formatMoney` «CHF 1234.50» gegen `money2` «1’234.50») sind Wording, bekannt als P3-11 (Pass 3).
- **Anteil «Sehr gut/Top»:** überall `rating >= 4` (`TOP_RATING`), «gut» überall `>= 3` (`GOOD_RATING`).

#### 2A.5 Fragen für Yannic (nicht dringend, können in Pass 4)
- FC-021: Soll die Bohnenliste ab 0 g «leer» sagen und unter einer Dosis «bald leer»?
- FC-032: Soll die Zeit-Toleranz ± 4 s wegfallen, oder soll die App eine Zeit ausserhalb 21–29 s melden?

#### Geprüfte Dateien (31)
`src/data/coffee.js`, `src/data/extras.js`, `src/data/trends.js`, `src/data/analysis.js`, `src/data/insights.js`, `src/data/beanStats.js`, `src/data/profile.js`, `src/data/coach.js`, `src/data/plan.js`, `src/data/memory.js` (Rechenteile), `src/data/quick.js`, `src/data/format.js`, `src/data/exportImport.js`, `src/data/batchInfo.js`, `src/data/historyPages.js`, `src/data/model.js` (Rezept, Noten-Umrechnung, Migration), `src/data/who.js`, `src/data/pendingDelete.js`, `src/data/useBarista.js` (`saveShot`, `saveBean`, `addBatch`), `src/screens/AnalysisScreen.jsx`, `src/screens/BeansScreen.jsx` (Karte), `src/screens/BeanDetailScreen.jsx` (Werte), `src/screens/ShotScreen.jsx` (Vorlage, Fenster, Hinweise), `src/screens/HistoryScreen.jsx` (Tagesgruppen), `src/screens/MoreScreen.jsx` (Standardrezept), `src/components/ShareBar.jsx`, `src/components/MonthBars.jsx`, `src/components/AnalysisCharts.jsx` (`Steady`, `PairCompare`), `src/components/startText.js`, `src/components/when.js`, `src/components/Stepper.jsx` (Kappung).

Zuletzt vergebene ID: **FC-036**

---

### Pass 2B

Listen-Logik, Entitäten-Semantik, CRUD-Kaskaden, Eingaben und Sicherung. Nur Code gelesen und reine Funktionen per Node-Skript aufgerufen (`/tmp/audit/2b/backup.mjs`, `/tmp/audit/2b/demo.mjs`, nicht im Repo). Kein App-Code verändert. `npx vitest run`: 265 Tests grün. Massstab: bestätigter Steckbrief, `docs/entscheidungen.md`, `docs/backlog.md` (G).

#### 2B.1 Klartext-Regeln der Haupt-Listen (für den Formel-Spiegel)
| Liste | Quelle und Filter | Sortierung und Gleichstand | Grenzen, Zähler, leere Liste |
|---|---|---|---|
| **Verlauf** (`HistoryScreen`, `historyPages.js`) | Alle Bezüge ohne vorgemerkte Löschung. Bohne UND Person; «Ich» = gemacht ODER getrunken (`role: 'any'`). Filter auf eine gelöschte Bohne fällt auf «Alle». | `createdAt` absteigend, kein zweiter Schlüssel (JS-Sortierung ist stabil, Reihenfolge in den Daten). | Tageskarte nach lokaler Mitternacht (`dayText`, Jahr erst ab 300 Tagen). Etappe = 30 Kalendertage ab dem neuesten noch nicht gezeigten Bezug, mindestens 20 Bezüge, immer ganze Tage: kein Bezug fällt zwischen zwei Etappen. Tageszähler «n Tassen» = volle Bezüge + «Nur Verbrauch» = sichtbare Einträge (ab 2 «Nur Verbrauch» eine Sammelzeile). 0 Daten: «Noch keine Bezüge»; 0 Treffer: «Keine Bezüge für diesen Filter» + «Filter aufheben». |
| **Noch bewerten** (Band, `openToRate`) | Alle Etappen, nur Bohnen-Filter (Personen-Filter wirkt nicht). Ohne «Nur Verbrauch», weder Note noch Regler noch Chip, Trinker = ich (ohne Abgleich auch: von mir erfasst), nicht von heute. | Neueste zuerst; Tippen öffnet den neuesten. | Bezüge von heute zeigen «wartet» in der Zeile, auch die der anderen Person. Kein Alterslimit. |
| **Bohnenliste «Zuletzt»** (`sortBeansByUse`) | Nicht archiviert; Archiv eingeklappt darunter, Zähler = Anzahl archivierte. | Letzter Bezug (auch «Nur Verbrauch», beide Personen) ↓, dann Röstdatum der aktuellen Packung ↓ (unbekannt zuletzt), dann angelegt ↓. | «n Bezüge» zählt «Nur Verbrauch» mit. Noten-Schild = gerundeter Schnitt aller Noten beider Personen (siehe FC-022). Nur Archiv: «Keine aktive Bohne». |
| **Bohnenliste «Beste»** (`beanRanking`) | Alle Bohnen inkl. Archiv; Beispielbohne nur mit Noten. «Ich» = getrunken. | Schnitt der besten 3 Noten (0,1) ↓, dann Anzahl Noten ↓, dann Reihenfolge in den Daten. Unter 3 Noten: «Noch zu wenig Noten», Anzahl ↓, dann angelegt ↓. | Umschalter nur, wenn irgendein Bezug eine Note hat. Keine Rangliste: «Noch keine Bohne mit 3 bewerteten Bezügen.» |
| **Röstungen** (`roastsWithCounts`, `batchesOf`) | Packungen der Bohne. | Röstdatum ↓ (unbekannt: Tag der Erfassung), dann erfasst ↓. Erste = «aktuell». | Zähler pro Röstung: alle Bezüge inkl. «Nur Verbrauch». Löschen nur bei 0 Bezügen und mehr als einer Röstung. |
| **Beste Bezüge** (Bohnen-Seite, `topShots`) | Bezüge der Bohne; «Ich» = gemacht ODER getrunken. Nur mit Note («Nur Verbrauch» hat nie eine). | Note ↓, dann neuer zuerst, höchstens 3. | 0: «Noch keine bewerteten Bezüge…» bzw. «Von dir gibt es noch keine…». |
| **Bohnen-Auswahl beim Bezug** (`ShotScreen` `activeBeans`) | Nicht archiviert (beim Bearbeiten auch die Bohne des Bezugs), Beispielbohnen inkl. | Letzter Bezug ↓, dann angelegt ↓ (anders als die Bohnenliste, FC-047). | Keine Bohne: «Bohne anlegen» oder «Beispieldaten ansehen». |
| **Filter Ich · Beide + Bohne** (`FilterBar`) | Bohnen mit mindestens 1 Bezug (Verlauf: auch «Nur Verbrauch» und Archiv; Auswertung: nur volle Bezüge). UND-Verknüpfung. | Wie Bohnenliste «Zuletzt». | Bohnen-Knopf erst ab 2 Bohnen, «Ich · Beide» nur zu zweit. «Ich» heisst je nach Ort Macher oder Trinker oder beides (FC-043). Zahl hinter der Bohne: FC-044. |
| **Vergleich-Auswahl** (`compareCandidates`) | Gleiche Bohne, ohne «Nur Verbrauch», ohne diesen Bezug, Beispiel nur mit Beispiel; alle Getränke, Personen, Mühlen. | Neueste zuerst. Vorgewählt: bester (Note ↓, neuer), ausser dieser ist mindestens so gut → der direkt davor → sonst der neueste. | 0: «Mit dieser Bohne gibt es noch keinen anderen Bezug.» Zeilen ohne Uhrzeit: FC-046. |
| **Doppelte Namen** (`duplicateGroups`) | Rösterei und Herkunft getrennt, ohne Beispielbohnen, Werte getrimmt, gezählt pro Bohne (inkl. Archiv). | Häufigste zuerst, dann zuletzt geändert. Gruppe = jeder Wert, der mit einem Wert der Gruppe «gleich gemeint» ist. Vorschlag = häufigster. | Zeile unter Mehr nur bei mindestens einer Gruppe, Zahl = Anzahl Gruppen. Seite schliesst sich, wenn keine mehr da sind. |
| **Frühere Stände** (`snapshots`, `missingFrom`) | Höchstens 7, ohne Beispieldaten. | Neueste zuerst. | «Heute fehlen» zählt Bohnen und Bezüge, deren ID heute fehlt (Geräte nicht). «Zurückholen» bringt nur Fehlendes; ein Bezug ohne Bohne bleibt weg. |
| **Auswertungs-Listen** (`analysis.js`) | Einstellen: Macher, nur volle Bezüge der Espresso-Gruppe. Geschmack und Verbrauch: Trinker. «Was trinken wir» auch «Nur Verbrauch». | Lohnt sich: Anteil «Sehr gut/Top» ↓, dann Kosten ↑, höchstens 5. Bohne wofür: zuletzt benutzt ↓, höchstens 3; Getränke darin Anteil ↓, Anzahl ↓. Was trinken wir: Anzahl ↓. Nachbestellen: Leer-Datum ↑. Ihr zwei: zuletzt ↓, höchstens 6. Note pro Getränk: Anzahl ↓. Temperatur: hell, mittel, dunkel. Gleichstand überall: Reihenfolge in den Daten. | Jede Karte erst ab `MIN`. Nachbestellen nur nicht archiviert, Packungsgrösse bekannt, in 14 Tagen benutzt, Rest ≥ Dosis. Keine Karte: «Noch zu wenig Noten». |

#### 2B.2 Entitäten-Semantik
- **Vorzeichen:** Temperatur als «+1»/«−1»/«Standard» (`signed`, `tempLabel`), Regler sauer–bitter in Wörtern (`tasteText`); in der CSV als Zahl (−2…+2, bekannt: P3-18). Kein technisches Vorzeichen leckt ins UI. Geprüft, in Ordnung.
- **Note-Schilder:** gleiche Komponente (`RatingBadge`) in Verlauf, Beste Bezüge, Vergleich, Bohnenliste. «Geht so» hat keine eigene Farbe (FC-042).
- **Personenfarben:** `who-a`/`who-b` nach Reihenfolge in `data.people`, auf allen Diagrammen gleich (`AnalysisScreen`, `PairCompare`, `MonthBars`). In Ordnung.
- **«Nur Verbrauch»:** eigene graue Zeile (`.quick-row`, Tasse halb durchsichtig), Sammelzeile ab 2 pro Tag. Zählt nirgends für Noten, Hinweise, Vergleich, Kurven, «Noch bewerten» (`fullShots`, `openToRate`, `compareCandidates`, `learnPool`, Filter auf `rating`). Steckbrief-Soll erfüllt.
- **Vorrat:** `stockLeft` kappt bei 0 g (Steckbrief: Packung gilt als leer). Wortwahl «bald leer» gegen «leer»: FC-021.
- **Blasse Packung:** heisst in «Zuletzt» archiviert, in «Beste» zu wenig Noten (FC-041).

#### 2B.3 CRUD und Kaskaden (geprüft)
- **Bezug:** anlegen/bearbeiten (`saveShot` behält unbekannte Felder, rechnet Tage seit Röstung neu), löschen mit 5 s Rückgängig (`pendingDelete.js`, Liste blendet sofort aus), «Zum Bezug ergänzen» entfernt `quick` (`completeQuick`). In Ordnung.
- **Bohne:** umbenennen wirkt überall (Bezüge zeigen per `beanId`); löschen mit Bezügen erst im Archiv, mit Rückgängig, Bezüge und `lastBeanId` gehen mit, Bohnen-Seite schliesst sich, Verlauf-Filter fällt auf «Alle». Archivieren: weg aus Bezug-Auswahl, Vorrat-Hinweis, Nachbestellen; bleibt in Rangliste und Auswertung. «Gleiche Bohne» beim Anlegen bietet «Röstung hinzufügen» an, auch für archivierte (holt sie zurück). Beim Umbenennen keine Prüfung (FC-045).
- **Röstung:** nur leere löschbar; Datum ändern rechnet Tage neu (Sync: FC-005).
- **Gerät:** umbenennen wirkt überall; ausmustern ist nicht erreichbar (FC-039). Löschen gibt es nicht, darum keine verwaisten Geräte-IDs.
- **Namen zusammenführen:** nur gleiche Schreibweisen, Rückgängig nur dort, wo noch der neue Wert steht, mit neuem Zeitstempel (gewinnt beim Abgleich). In Ordnung.
- **Beispieldaten entfernen:** lässt echte Bezüge auf einer Beispielbohne verwaist zurück (FC-037).
- **Alle Daten löschen / Sicherung einlesen:** verwirft eine offene Vormerkung, setzt den Abgleich neu auf. Mit Abgleich: FC-004.

#### 2B.4 Eingaben (geprüft)
- Bohnen- und Gerätename: nur Leerzeichen → «Name fehlt», getrimmt. Rösterei getrimmt; Herkunft, Sorte, Notizen nicht (FC-048). Keine Längengrenze in der ganzen App (`maxLength` fehlt überall). Emojis: Speichern, Sicherung und CSV unverändert (Skript); bei «Doppelte Namen» zählen nur Buchstaben und Ziffern, ein Name nur aus Emojis wird nie verglichen (in Ordnung).
- Zahlen in Steppern: Komma und Punkt gehen («18,5» → 18,5), «−» geht. Preis und Packungsgrösse: Komma geht, Tausendertrennzeichen nicht (FC-038).
- Datum: nur Ziffern, Trennzeichen setzt das Feld, zweistelliges Jahr wird 20xx, ungültig → «Datum prüfen». Zukunft: FC-015.

#### 2B.5 Sicherung, Import, Migration (Skript `backup.mjs`)
- **Export → Alle löschen → Import:** `toBackupJson` → `parseBackupJson` ergibt einen **identischen** Datenstand (`deepStrictEqual`): Bohnen mit zwei Röstungen (eine unbekannt), Preis, Grösse, Archiv, «Wieder kaufen», Shop-Link, Notiz mit Zeilenumbruch, `;`, `"`, Emoji; Bezüge mit Macher/Trinker, Milch, Regler, Chip, «pur», `quick`, `dosing: timed`, WDT/Leveler; eigene stufenlose Mühle als aktiv, ausgemusterte Mühle, Rezept 18,5 g, Währung EUR, Löschmarker, `metaUpdatedAt`, `lastBeanId`. Kein Daten- oder Summenverlust. Einstellungen pro Handy fehlen (bekannt: P2-06).
- **Ältere Sicherungen:** Schema 1 (deutsches Getränk, Röstdatum an der Bohne, Note 1–10, ohne Person) → `flatwhite`, Röstung `batch_o1`, Note 7 → 3, 10 → 5, Person Yannic. Schema 6 (leeres Röstdatum) → `roastDate: null`, Tage seit Röstung `null`, Note 9 → 4. Schema 9 → «neuere Version». Kaputte Bohne → «beschädigt». In Ordnung. Eine Schema-8-Note ohne `rs` wird nochmals umgerechnet (5 → 2); das entsteht nur durch einen alten Build (bekannt: P2-08).
- **CSV:** 25 Spalten in jeder Zeile, auch mit Zeilenumbruch, `;` und `"` in der Notiz (richtig in Anführungszeichen). «Nur Verbrauch» ohne Temperatur, Verhältnis und Zeit. Verhältnis mit Punkt (FC-031), Note als Zahl (bekannt: P3-18). Hinweis für Guide 3 (Sicherheit, ohne ID): Eine Notiz, die mit `=` beginnt, steht unverändert in der CSV und wird in Excel als Formel gelesen.
- **Sicherung im Handy nach Ladefehler:** FC-040.

#### 2B.6 Funde

##### FC-037 · «Beispieldaten entfernen» lässt echte Bezüge ohne Bohne zurück; die Beispielbohne ist beim ersten Bezug vorgewählt · `[Belegt]` · P2
- **Datei · Symbol:** `src/data/useBarista.js` · `loadDemo`, `removeDemo`; `src/sync/merge.js` · `pendingPushes`.
- **Zitat:** `beans: d.beans.filter((b) => !b.demo),`
- **Ist:** «Beispieldaten ansehen» (leerer Bezug-Bildschirm) setzt `lastBeanId` auf die Beispielbohne, das neue Formular wählt sie vor. Ein echter Bezug darauf bekommt kein `demo`. «Beispieldaten entfernen» löscht Beispielbohnen und Beispielbezüge, der echte Bezug bleibt mit `beanId: demo_bean_a` stehen. Nachweis `demo.mjs`: danach 0 Bohnen, Bezug `shot_real→demo_bean_a`, «Bohne vorhanden: false». Der Verlauf zeigt «Gelöschte Bohne», Bohnen-Filter und Bohnen-Seite kennen den Bezug nicht mehr. Mit Abgleich geht der Bezug zum anderen Handy, die Beispielbohne nie (`if (e.demo) continue;`); dort ist er von Anfang an ohne Bohne. Auch eine umbenannte Beispielbohne bleibt `demo` und verschwindet. `beanRanking` rechnet ausdrücklich mit echten Noten auf Beispielbohnen (`!b.demo || pool.some(…)`).
- **Soll:** Beispielbohne mit echten Bezügen beim Entfernen behalten (und `demo` wegnehmen) oder die Bezüge mitlöschen und das vorher sagen. Echte Bezüge nicht auf eine Beispielbohne vorwählen.

##### FC-038 · Packungsgrösse «1'000» wird zu 1 g, Packung ist sofort leer · `[Belegt]` · P2
- **Datei · Symbol:** `src/components/BatchExtras.jsx` · `NumField` `commit`.
- **Zitat:** `const n = parseFloat(String(text).replace(',', '.'));`
- **Ist:** `parseFloat` hört beim ersten Nicht-Ziffern-Zeichen auf. Geprüft: «1'000», «1’000», «1 000» → **1 g**; «CHF 24.50» → Preis 0 (fällt weg). Während des Tippens steht weiter «1'000» im Feld (`draft`), erst nach dem Verlassen zeigt es «1». Folge: Vorrat 0 g, «Packung leer», Kosten pro Tasse 18-mal zu hoch (24.50 / 1 g × 18). Gilt für «Neue Bohne», «Bohne bearbeiten» und «+ Neue Röstung».
- **Soll:** Apostroph, typografischen Apostroph und Leerzeichen als Tausendertrennzeichen entfernen; Text, der keine Zahl ist, ablehnen statt still kürzen.

##### FC-039 · «Ausmustern» für Geräte ist nicht erreichbar · `[Belegt]` · P3
- **Datei · Symbol:** `src/screens/MoreScreen.jsx` · `pages.devices`, Geräte-Fenster.
- **Zitat:** `{device.id && device.id !== data.active[device.kind] && (`
- **Ist:** «Bearbeiten» öffnet nur das aktive Gerät (`setDevice(structuredClone(cur))`), sonst gibt es nur «Neues Gerät». Der Knopf «Ausmustern»/«Reaktivieren» erscheint aber nur für ein nicht aktives Gerät. Kein Weg öffnet das Fenster für ein nicht aktives Gerät, darum lässt sich nichts ausmustern; ein altes Gerät bleibt für immer in der Auswahl. Ein schon ausgemustertes (z. B. aus einer Sicherung) ist ganz unsichtbar und lässt sich nicht reaktivieren.
- **Soll:** Jede Gerätezeile bearbeitbar, oder «Ausmustern» an der Zeile selbst. Ausgemusterte Geräte in einer eingeklappten Liste zeigen.

##### FC-040 · Neustart aus einer Sicherung im Handy setzt Standardrezept, Währung und aktive Geräte zurück · `[Belegt]` · P3
- **Datei · Symbol:** `src/data/extras.js` · `makeSnapshot`, `snapshotData`; `src/data/useBarista.js` · `recover`.
- **Zitat:** `return migrate({ ...emptyData(t), beans: snap.beans, shots: snap.shots, devices: snap.devices });`
- **Ist:** Die Sicherung im Handy enthält nur Bohnen, Bezüge und Geräte. Nach einem Ladefehler («Mit Sicherung weitermachen») kommen Rezept (18 g, 36–45 g, 25 s), Währung CHF und die aktiven Geräte aus `emptyData`. Hatte man eine eigene Mühle aktiv, steht wieder die Sage aktiv, und neue Bezüge werden mit der falschen Mühle gespeichert (Lernen nach Mühle). Auch die Löschmarker fehlen. Mit Abgleich holt `fullPull` die gemeinsamen Einstellungen zurück, ohne Abgleich bleiben sie verloren.
- **Soll:** `recipe`, `currency`, `active`, `people` und `tombstones` in die Sicherung aufnehmen und beim Neustart übernehmen.

##### FC-041 · Rangliste «Beste»: Bohnen mit wenig Noten sehen aus wie archiviert, archivierte stehen ohne Kennzeichen in der Rangliste · `[Belegt]` · P3
- **Datei · Symbol:** `src/screens/BeansScreen.jsx` · Rangliste; `src/styles.css` · `.bean-list.archived`.
- **Zitat:** `<ul className="bean-list archived">{ranking.few.map((r) => card(r.bean, r))}</ul>`
- **Ist:** Die Liste «Noch zu wenig Noten» nutzt die Klasse `archived` (`.bean-list.archived .bag { opacity: 0.55; }`), auch für die Bohne, die gerade in der Mühle ist. Archivierte Bohnen mit 3 Noten stehen dagegen voll farbig in der Rangliste; nur das fehlende Frische-Schild unterscheidet sie. Blass heisst so in «Zuletzt» archiviert, in «Beste» zu wenig Noten.
- **Soll:** Eigene Klasse für «zu wenig Noten» ohne Blässe; archivierte Bohnen in beiden Ansichten gleich kennzeichnen.

##### FC-042 · Noten-Schild «Geht so» hat keine Farbe · `[Belegt]` · P3
- **Datei · Symbol:** `src/styles.css` · `.score-1` bis `.score-5`; `src/components/RatingBadge.jsx`.
- **Zitat:** `.score-3 { background: var(--crema-soft); color: var(--crema-ink); }`
- **Ist:** Es gibt Stile für 1, 3, 4 und 5, nicht für 2. «Geht so» bekommt die Grundfarbe `.score` (grau, `--muted`) und bricht die Skala «Rostrot bis Grün» (Kommentar in `RatingBadge.jsx`, Entscheid 2026-12-27 Paket 3). `.score-2` gab es vor Commit `7deffa1`; ob das Weglassen Absicht war, steht nirgends.
- **Soll:** `.score-2` zwischen Rostrot und Crema, oder das Grau als Absicht in `docs/entscheidungen.md` festhalten.

##### FC-043 · «Ich» bedeutet je nach Liste Macher, Trinker oder beides; «Beste Bezüge» zeigt unter «Ich» Noten der anderen Person · `[Belegt]` · P3
- **Datei · Symbol:** `src/screens/BeanDetailScreen.jsx` · `shots`/`topShots`; `src/data/extras.js` · `beanRanking`; `src/data/analysis.js`.
- **Zitat:** `const shots = filterShots(own, { person, role: 'any' });`
- **Ist:** Derselbe Umschalter «Ich · Beide» heisst im Verlauf und auf der Bohnen-Seite «gemacht oder getrunken», in der Rangliste und unter Geschmack/Verbrauch «getrunken», unter Einstellen «gemacht». Auf der Bohnen-Seite stehen unter «Ich» bei «Beste Bezüge» darum auch Kaffees, die ich für Paloma gemacht und sie bewertet hat; die Rangliste derselben Bohne zählt diese Note für sie. Das widerspricht «Noten zählen beim Trinker» (Entscheid 2026-12-27).
- **Soll:** Für Listen mit Noten (Beste Bezüge, Mahlgrad-Kurve) `role: 'drink'`, oder bewusst entscheiden und festhalten.

##### FC-044 · Bohnen-Filter im Verlauf: Zahl hinter der Bohne passt nicht zum Filter «Ich» · `[Belegt]` · P3
- **Datei · Symbol:** `src/screens/HistoryScreen.jsx` · `beanOptions`.
- **Zitat:** `meta: t('beans.shots', { n: data.shots.filter((s) => s.beanId === b.id).length })`
- **Ist:** «12 Bezüge» zählt alle Bezüge beider Personen und «Nur Verbrauch». Mit «Ich» zeigt der Verlauf danach weniger Zeilen; eine Bohne, die nur Paloma benutzt hat, steht mit Zahl in der Auswahl und liefert «Keine Bezüge für diesen Filter».
- **Soll:** Zahl und Auswahl aus derselben Personen-Auswahl rechnen wie die Liste.

##### FC-045 · Gleichnamige Bohnen sind im Filter von Verlauf und Auswertung nicht zu unterscheiden; beim Umbenennen keine Doppelt-Prüfung · `[Belegt]` · P3
- **Datei · Symbol:** `src/screens/HistoryScreen.jsx` und `src/screens/AnalysisScreen.jsx` · `beanOptions`; `src/screens/BeansScreen.jsx` · `dupe`.
- **Zitat:** `const beanOptions = used.map((b) => ({ id: b.id, label: b.name }));`
- **Ist:** `findSameBean` lässt gleiche Namen bei verschiedener Rösterei zu, und `dupe` prüft nur beim Anlegen (`!editing.id`). Zwei «Milano» stehen im Filter als zwei gleiche Zeilen (Auswertung ohne jede Zusatzangabe, Verlauf nur mit Anzahl). Bohnenliste und Bezug-Auswahl zeigen die Rösterei.
- **Soll:** Rösterei im Filter mit anzeigen, wenn ein Name doppelt vorkommt; beim Umbenennen dieselbe Prüfung wie beim Anlegen.

##### FC-046 · Vergleich: Auswahl zeigt nur den Tag, mehrere Bezüge desselben Tages sehen gleich aus · `[Belegt]` · P3
- **Datei · Symbol:** `src/components/CompareSheet.jsx` · `date`.
- **Zitat:** `const date = (s) => dayText(t, locale, s.createdAt, { short: true });`
- **Ist:** Kopf und Auswahlliste nennen «Heute», «Gestern» oder «12.12.», ohne Uhrzeit. Beim Einstellen entstehen oft 3–4 Bezüge am selben Morgen; sie unterscheiden sich in der Liste nur über Werte und Note, im Kopf gar nicht («Heute» gegen «Heute»).
- **Soll:** Uhrzeit dazu (`whenText`), wenn am selben Tag mehrere Bezüge stehen.

##### FC-047 · Bohnen-Auswahl beim Bezug sortiert bei Gleichstand anders als die Bohnenliste · `[Belegt]` · P3
- **Datei · Symbol:** `src/screens/ShotScreen.jsx` · `activeBeans`; `src/data/beanStats.js` · `sortBeansByUse`.
- **Zitat:** `.sort((a, b) => lastUse(b.id) - lastUse(a.id) || (b.createdAt || 0) - (a.createdAt || 0)),`
- **Ist:** Die Bohnenliste ordnet noch nie benutzte Bohnen nach Röstdatum, die Auswahl beim Bezug nach Anlegedatum. Zwei neue Packungen stehen in den beiden Listen verschieden herum. Eine eigene Sortierfunktion statt `sortBeansByUse`.
- **Soll:** `sortBeansByUse` auch in der Bezug-Auswahl.

##### FC-048 · Notiz aus Leerzeichen wird gespeichert und als leere Notiz angezeigt; Freitext ohne Kürzen und ohne Längengrenze · `[Belegt]` · P3
- **Datei · Symbol:** `src/screens/ShotScreen.jsx` · `doSave`; `src/components/RateSheet.jsx`; `src/screens/BeansScreen.jsx` · `save`; `src/components/ShotDetailSheet.jsx`.
- **Zitat:** `{shot.note && <p className="shot-note"><Icon name="note" size={18} />{shot.note}</p>}`
- **Ist:** Notizen (Bezug, Bewerten, Bohne), Herkunft und Sorte werden nicht getrimmt. Eine Notiz «   » ist wahr: Das Bezug-Fenster zeigt Notiz-Symbol mit leerem Text, der Vergleich eine leere Zeile «Notiz» statt «–». Herkunft « Kenia» steht so auf der Bohnen-Seite. In der ganzen App gibt es kein `maxLength`; ein eingefügter langer Text landet ungekürzt in Daten, Abgleich und CSV.
- **Soll:** Beim Speichern trimmen und leere Notiz weglassen; vernünftige Längengrenzen (z. B. Name 60, Notiz 500 Zeichen).

#### 2B.7 Bekannt, neu geprüft, ohne neue ID
- P2-06 (Sicherung ohne Handy-Einstellungen): weiter so (`toBackupJson` speichert nur `data`).
- P2-08 (alter Build verfälscht Noten): `normalizeShot` rechnet jede Note ohne `rs` um, auch 5 → 2.
- P3-18 / FC-031 (CSV): Verhältnis mit Punkt, Note als Zahl, «Sauer und bitter zugleich» fehlt weiterhin.
- FC-004, FC-005, FC-014, FC-015, FC-021, FC-022 betreffen diese Listen auch; nicht doppelt gemeldet.

#### 2B.8 Fragen für Yannic (nicht dringend, können in Pass 4)
- FC-042: Soll «Geht so» grau bleiben?
- FC-043: Soll «Ich» auf der Bohnen-Seite bei «Beste Bezüge» nur deine getrunkenen Kaffees zeigen?

#### Geprüfte Dateien (44)
`src/App.jsx`, `src/data/model.js`, `src/data/exportImport.js`, `src/data/useBarista.js`, `src/data/extras.js`, `src/data/beanStats.js`, `src/data/quick.js`, `src/data/historyPages.js`, `src/data/who.js`, `src/data/batchInfo.js`, `src/data/coffee.js` (Röstungen, Vorrat, Kosten, Tage), `src/data/names.js`, `src/data/compare.js`, `src/data/analysis.js`, `src/data/pendingDelete.js`, `src/data/profile.js` (`learnPool`, `agingCurve`), `src/data/coach.js` (Filter), `src/data/plan.js` (Filter), `src/data/memory.js` (Filter), `src/sync/merge.js`, `src/screens/HistoryScreen.jsx`, `src/screens/BeansScreen.jsx`, `src/screens/BeanDetailScreen.jsx`, `src/screens/MoreScreen.jsx`, `src/screens/AnalysisScreen.jsx`, `src/screens/ShotScreen.jsx` (Auswahl, Vorlage, Speichern), `src/components/FilterBar.jsx`, `src/components/ShotRow.jsx`, `src/components/RatingBadge.jsx`, `src/components/RatingPicker.jsx`, `src/components/BeanPicker.jsx`, `src/components/CompareSheet.jsx`, `src/components/NameMerge.jsx`, `src/components/ShotDetailSheet.jsx`, `src/components/QuickShotSheet.jsx`, `src/components/Stepper.jsx`, `src/components/BatchExtras.jsx`, `src/components/DateField.jsx`, `src/components/BatchSheet.jsx`, `src/components/BeanProfile.jsx`, `src/components/useQuickEntry.js`, `src/components/when.js`, `src/i18n/i18n.jsx`, `src/styles.css` (Noten, Archiv, Personen, «Nur Verbrauch»). Dazu `src/i18n/de.js` (Texte der Listen).

Zuletzt vergebene ID: **FC-048**

---

### Pass 3

Wording, Bedeutungs-Wahrheit, Terminologie, Schweizer «ss» und Lokalisierung. Geprüft am 2026-12-30 auf `audit/func-2027-q1`, kein App-Code verändert.
Massstab: bestätigter Steckbrief (oben), `docs/entscheidungen.md` (inkl. «Bewusst so», «möglichst keine Erklärtexte», «Wörter nie trennen und nie abkürzen»), `docs/backlog.md` Abschnitt G.

**Wie geprüft**
- Alle Texte gelesen: `src/i18n/de.js` und `en.js` (je 621 Zeilen), `src/knowledge/de.js` und `en.js`. Zu jedem auffälligen Text die Stelle im Code verfolgt, die ihn füllt.
- Hilfsskripte in `/tmp/audit/3/` (nicht im Repo): `keys.mjs` (Schlüssel de/en, Dubletten im Quelltext, Platzhalter, ß, unbenutzte und fehlende Schlüssel), `plural.mjs` (Texte mit Zahl und Mehrzahl-Wort ohne `.one`), `render.mjs` (rendert Texte mit einer Kopie von `makeT` aus `i18n.jsx`), `terms.mjs` (Begriffe), `q.mjs` (Anführungszeichen), `kn.mjs` und `gl.mjs` (Wissen de/en: Kapitel, Blöcke, Zahlen, Glossar), `hard.mjs` (feste Texte in 63 JSX-Dateien).
- Einzahl-Regel der App: `makeT` nimmt `schlüssel.one` nur, wenn der Platzhalter `n` genau die Zahl 1 ist. Andere Platzhalter (`d`, `beans`, `shots`) bekommen nie eine Einzahl.

#### 3.1 Funde

##### FC-049 · Erster Bildschirm «Wer bist du?» heisst «Für wen?» · `[Belegt]` · P1 · bekannt: P3-01
- **Datei · Schlüssel:** `src/i18n/de.js` und `en.js` · `who.title` steht zweimal (Zeile 61 und 579); `src/components/WhoAmI.jsx`, `src/screens/MoreScreen.jsx` (Konto ohne Anmeldung).
- **Zitat:** `<h1>{t('who.title')}</h1>`
- **Ist:** Im Objekt gewinnt der zweite Eintrag. Der Start ohne Konto zeigt als Überschrift «Für wen?» (EN «Who is it for?»), darunter «Deine Bezüge tragen danach deinen Namen.» und zwei Namen. Gefragt ist aber, wer du bist. Dasselbe unter Mehr → Konto. `render.mjs`: `t('who.title')` → «Für wen?».
- **Soll:** Eigener Schlüssel für WhoAmI und Konto, `who.title` bleibt für das Getränk-Fenster. DE `'whoami.title': 'Wer bist du?'` · EN `'whoami.title': 'Who are you?'`. Der Sprachtest soll doppelte Schlüssel im Quelltext finden.

##### FC-050 · Prüfung «ausgewogen, aber schlecht» zeigt die Note als Zahl «1» · `[Belegt]` · P2
- **Datei · Schlüssel:** `src/components/CheckPanel.jsx` · `text`; `check.balanceLow`; `src/data/coffee.js` · `checkShot`.
- **Zitat:** `` default: return t(`check.${i.type}`, i); ``
- **Ist:** `checkShot` liefert `{ type: 'balanceLow', rating }` mit der Zahl. Nur `balanceHigh` übersetzt die Note mit `ratingWord`. Angezeigt wird: «Der Regler steht auf «ausgewogen», die Note ist aber nur «1».» Die App kennt Noten sonst nur als Wort.
- **Soll:** Fall `balanceLow` wie `balanceHigh` mit `ratingWord(t, i.rating)`. Text bleibt; angezeigt wird dann DE «… die Note ist aber nur «Schlecht». Fehlt etwas anderes, zum Beispiel Körper oder Süsse?» · EN «… but the rating is only “Bad”. Is something else missing, such as body or sweetness?».

##### FC-051 · Einzahl fehlt: «reicht für ca. 1 Bezüge», «noch 1 Tassen», «1 passende Begriffe», «Damals 1 Tage» · `[Belegt]` · P2
- **Datei · Schlüssel (vollständig):** `stock.line` (`src/data/batchInfo.js`, Bohne beim Bezug), `refill.left` (`src/screens/AnalysisScreen.jsx`, «Wann nachbestellen?»), `knowledge.glossaryHits` (`src/screens/KnowledgeScreen.jsx`, Suche), `start.day`, `start.age.rule`, `start.age.curve`, `start.age.flat` (`src/components/startText.js`, Platzhalter `d`).
- **Zitat:** `if (stock) lines.push(stock.shots != null ? t('stock.line', { left: stock.left, n: stock.shots }) : t('stock.lineLeft'`
- **Ist:** Keiner der vier Schlüssel hat `.one`; bei `start.*` heisst der Platzhalter `d`, eine Einzahl greift nie. Erreichbar: 20 g Rest bei 18 g Dosis → `stock.shots` 1; «Wann nachbestellen?» zeigt Bohnen ab 1 Dosis Rest (`x.left >= dose`); ein Suchwort mit einem Glossar-Treffer; ein bester Bezug vom ersten Tag nach der Röstung. `render.mjs`: «Noch ca. 20 g, reicht für ca. 1 Bezüge», «20 g, noch 1 Tassen», «1 passende Begriffe», «Damals 1 Tage nach der Röstung, jetzt 9.»; EN «enough for about 1 shots», «1 cups left», «1 matching terms», «Back then 1 days». Dazu bei 10 g Rest: «reicht für ca. 0 Bezüge».
- **Soll:**
  - `stock.line.one`: DE «Noch ca. {left} g, reicht für ca. 1 Bezug» · EN «About {left} g left, enough for about 1 shot». Bei 0 Bezügen `stock.lineLeft` zeigen.
  - `refill.left.one`: DE «{g} g, noch 1 Tasse» · EN «{g} g, 1 cup left».
  - `knowledge.glossaryHits.one`: DE «1 passender Begriff» · EN «1 matching term».
  - `start.day` ohne Mehrzahl: DE «Damals Tag {d} nach der Röstung, jetzt Tag {n}. Mit dem Alter ändert sich der Fluss etwas.» · EN «Back then day {d} after roasting, now day {n}. The flow changes a little with age.» Gleich der Anfang von `start.age.rule`, `start.age.curve`, `start.age.flat`: DE «Damals Tag {d} nach der Röstung, jetzt Tag {n}.» · EN «Back then day {d} after roasting, now day {n}.»

##### FC-052 · «1 Bohnen und 1 Bezüge werden gelöscht» · `[Belegt]` · P3
- **Datei · Schlüssel (vollständig):** `more.deleteAllText`, `more.importSummary` (`src/screens/MoreScreen.jsx`).
- **Zitat:** `<p>{t('more.deleteAllText', { beans: data.beans.length, shots: data.shots.length })}</p>`
- **Ist:** Die Platzhalter heissen `beans`, `shots`, `curBeans`, `curShots`, nie `n`, darum keine Einzahl. `render.mjs`: «1 Bohnen und 1 Bezüge werden von diesem Handy gelöscht.», «Die Sicherung enthält 1 Bohnen und 1 Bezüge. … (1 Bohnen, 0 Bezüge)». Gerade beim Löschen und Ersetzen soll die Zahl ruhig und richtig klingen.
- **Soll:** Die Teile mit den vorhandenen Schlüsseln `snap.beans`/`snap.shots` (haben `.one`) bauen und einsetzen. DE `'more.deleteAllText': '{beans} und {shots} werden von diesem Handy gelöscht. Das lässt sich nicht rückgängig machen.'`, `'more.importSummary': 'Die Sicherung enthält {beans} und {shots}. Sie ersetzt alle Daten auf diesem Handy ({curBeans}, {curShots}).'` · EN `'{beans} and {shots} will be deleted from this phone. This cannot be undone.'`, `'The backup contains {beans} and {shots}. It replaces all data on this phone ({curBeans}, {curShots}).'`

##### FC-053 · Grammatik: «Es ersetzt», «Der Sync gibt es» · `[Belegt]` · P2 · bekannt: P3-03
- **Datei · Schlüssel (vollständig):** `more.importSummary` (Zeile 105), `sync.unavailable` (Zeile 249).
- **Zitat:** `'sync.unavailable': 'Der Sync gibt es nur in der installierten App, nicht in der Vorschau.',`
- **Ist:** «Die Sicherung … Es ersetzt alle Daten» (Bezug auf «die Sicherung» ist weiblich) und «Der Sync gibt es» (Akkusativ fehlt, dazu «Sync» statt «Abgleich», siehe FC-054).
- **Soll:** `more.importSummary` wie in FC-052 («Sie ersetzt …»). DE `'sync.unavailable': 'Den Abgleich gibt es nur in der installierten App, nicht in der Vorschau.'` · EN bleibt «Sync only exists in the installed app, not in the preview.»

##### FC-054 · Abgleich heisst auch «Sync» und «Cloud»; das Handy heisst auch «Gerät», im Englischen ist «device» zugleich Mühle und Handy · `[Belegt]` · P2 · bekannt: P3-06, P3-07
- **Datei · Schlüssel (vollständig):** «Sync»: `more.importSyncHint` («Mit Sync»), `sync.unavailable`. «Cloud»: `more.importSyncHint`. «Gerät» für das Handy: `more.importSummary` («auf diesem Gerät»). Überall sonst heisst es «Abgleich» (`sync.title`, `sync.status.*`, `sync.hint` …) und «Handy» (13 Schlüssel, u. a. `more.onlyHere`, `more.deleteAllText`, `backup.never`). «Gerät» meint sonst Mühle oder Maschine (`more.devices`, `toast.deviceSaved`, `toast.deviceAdded`, `toast.deviceRetired`, `toast.deviceReactivated`, `more.editDevice`, `more.newDevice`, `more.addDevice`, `device.sgpNote`, Wissen-Schild «Deine Geräte»). EN: `more.importSummary` «on this device» neben «Device saved», «New device», «Edit device».
- **Zitat:** `'more.importSyncHint': 'Mit Sync: Danach lädt die App alles aus der Cloud neu.`
- **Ist:** Im Sicherungs-Fenster steht dreimal ein anderes Wort für «Abgleich» und «Handy», im Englischen ist «this device» nicht vom Gerät Mühle zu unterscheiden. (Ob der Text inhaltlich stimmt, siehe FC-004.)
- **Soll:** DE `'more.importSyncHint': 'Mit Abgleich: Danach lädt die App alles vom Server neu. Was dort neuer ist als in der Sicherung, bleibt erhalten. Was nur in der Sicherung steht, kommt dazu und geht auch ans andere Handy.'` (Inhalt nach Behebung von FC-004 anpassen). `more.importSummary` mit «auf diesem Handy» (FC-052). EN «on this phone» statt «on this device»; «cloud» → «server».

##### FC-055 · «Shot» statt «Bezug» in App und Wissen · `[Belegt]` · P2 · bekannt: P3-05
- **Datei · Schlüssel (vollständig):** `fresh.young.text` («Shots laufen oft unruhig»), `intro.hint.title` («Hinweis für den nächsten Shot»); `src/knowledge/de.js` Zeile 108 («unruhige Shots»), 372 («eines guten Shots»), 390 («Drei Shots nebeneinander»).
- **Zitat:** `'intro.hint.title': 'Hinweis für den nächsten Shot',`
- **Ist:** Die App sagt sonst überall «Bezug» (93 Schlüssel), der Einstieg und der Frische-Text sagen «Shot».
- **Soll:** DE `fresh.young.text`: «Viel CO₂ im Korn: Bezüge laufen oft unruhig, schäumig und schmecken eher sauer. Lieber noch ein paar Tage ruhen lassen.» `intro.hint.title`: «Hinweis für den nächsten Bezug». Wissen 108 «… liefern unruhige Bezüge mit grossen Blasen …», 372 «Der Kern eines guten Espressos.», 390 «Drei Bezüge nebeneinander: …». EN bleibt «shot».

##### FC-056 · Dieselbe Zeit heisst «Zeit», «Startzeit» und «Brühzeit» · `[Belegt]` · P3 · bekannt: P3-09
- **Datei · Schlüssel (vollständig):** `more.targetTime` («Startzeit», Standardrezept), `check.timeOdd` («Brühzeit»); Wissen `knowledge/de.js` Zeile 291 und 418 («Brühzeit»). Sonst «Zeit» (`shot.time`, `detail.time`, `change.time`, `csv.shotTime`). EN: «Starting time», «brew time».
- **Zitat:** `'more.targetTime': 'Startzeit', 'more.yieldFrom': 'Ertrag von', 'more.yieldTo': 'Ertrag bis',`
- **Ist:** «Startzeit» klingt nach Uhrzeit. Gemeint ist überall die eingestellte Zeit der Barista Touch.
- **Soll:** DE `more.targetTime` «Zeit», `check.timeOdd` «{time} s Zeit ist ungewöhnlich. Stimmt das?»; Wissen 291 «… nur Temperatur (−4 bis +4) und Zeit einstellen …», 418 «… Brühtemperatur (−4 bis +4) und Zeit …». EN `more.targetTime` «Time», `check.timeOdd` «A time of {time} s is unusual. Is that right?».

##### FC-057 · Abkürzungen gegen den Entscheid «nie abkürzen» · `[Belegt]` · P3 · bekannt: P3-08
- **Datei · Schlüssel (vollständig):** `more.tempMin` «Temp. tiefste», `more.tempMax` «Temp. höchste», `coach.startV.rule` «Temp {temp}», `path.temperature` «Temp {n}», `recipe.temp` «Temp», `age.day` «{n} T», `knowledge.minutes` «{n} Min. Lesezeit», `aging.need` «mind. … mind.» (nie sichtbar, FC-064), `common.daysShort` «{n} T» (unbenutzt). EN entsprechend «Temp», «{n} d», «min read».
- **Zitat:** `'more.tempMin': 'Temp. tiefste', 'more.tempMax': 'Temp. höchste',`
- **Ist:** Entscheid 2026-12-30: Wörter nie abkürzen, sonst ändert sich der Aufbau.
- **Soll:** DE «Tiefste Temperatur», «Höchste Temperatur», «Temperatur {temp} · {time} s», «Temperatur {n}», «Temperatur», «Tag {n}», «{n} Minuten lesen»; `aging.need` «… braucht mindestens 4 gute Bezüge über mindestens 6 Tage Ruhezeit.» EN «Lowest temperature», «Highest temperature», «Temperature {temp} · {time} s», «Temperature {n}», «Temperature», «Day {n}», «{n} minutes to read». Passt «Temperatur» nicht, Aufbau ändern (Entscheid), nicht kürzen.

##### FC-058 · Wissen sagt «Ausbeute» statt «Ertrag», und meint damit einmal Gramm, einmal Prozent · `[Belegt]` · P2
- **Datei · Stelle (vollständig):** `src/knowledge/de.js` Zeile 38, 160, 180, 188, 190, 200, 212, 218, 411, 459 («Ausbeute» = Gramm in der Tasse) und 203 («18 bis 22 Prozent Ausbeute» = Extraktionsausbeute). Die App sagt «Ertrag» (27 Schlüssel, z. B. `shot.yield`). EN Zeile 201 «18 to 22 percent yield», 409 «slightly shorter yield».
- **Zitat:** `['fact', 'Als guter Bereich gelten 18 bis 22 Prozent Ausbeute. Darunter schmeckt es oft sauer, darüber bitter.`
- **Ist:** Wer im Wissen «36 g Ausbeute» liest, findet in der App nur «Ertrag». Im selben Kapitel heisst «Ausbeute» zwei Zeilen später der Prozentwert. Zeile 411 «Ausbeute etwas kürzer» passt sprachlich nicht.
- **Soll:** DE an den 10 Gramm-Stellen «Ertrag» (z. B. 160 «Starte mit 18 g Mehl und 36 g Ertrag (1:2)»), 203 «… 18 bis 22 Prozent Extraktionsausbeute …», 411 «Temperatur −1, Zeit etwas kürzer, Mühle reinigen». EN 201 «… 18 to 22 percent extraction yield …», 409 «Temperature −1, slightly shorter time, clean the grinder».

##### FC-059 · Wissen sagt «Zeit stoppen» und «Stoppuhr»; an der Barista Touch wird die Zeit eingestellt · `[Belegt]` · P3
- **Datei · Stelle (vollständig):** `src/knowledge/de.js` Zeile 422 («Mahlgrad und Dosis notieren, abwiegen, Zeit stoppen»), 204 («die Waage und die Stoppuhr reichen»); `src/knowledge/en.js` Zeile 420 («time the shot»), 202 («the stopwatch»).
- **Zitat:** `'Mahlgrad und Dosis notieren, abwiegen, Zeit stoppen',`
- **Ist:** Entscheid 2026-10-23: An der Barista Touch ist die Zeit der Hebel, der Ertrag der Messwert. Die App hat bewusst keine Stoppuhr. Der Ablauf «in der App» beschreibt das Gegenteil.
- **Soll:** DE 422 «Mahlgrad, Dosis und Zeit einstellen, Ertrag wägen», 204 «Deine Zunge und die Waage reichen für guten Espresso.» EN 420 «Set grind, dose and time, weigh the yield», 202 «Your tongue and the scale are enough for good espresso.»

##### FC-060 · Wissen: bester Zeitraum «7 bis 28 Tage», die App sagt bei mittlerer Röstung ab Tag 22 «wird älter» · `[Belegt]` · P3
- **Datei · Stelle:** `src/knowledge/de.js` Zeile 109, `en.js` Zeile 107; `src/data/coffee.js` · `FRESH_LIMITS`.
- **Zitat:** `const FRESH_LIMITS = { light: [7, 12, 35, 50], medium: [4, 6, 21, 35], dark: [3, 4, 17, 28] };`
- **Ist:** Sweet Spot in der App: hell Tag 13–35, mittel 7–21, dunkel 5–17. Das Wissen nennt für Espresso pauschal 7 bis 28 Tage. An Tag 25 sagt die Bohnen-Seite «wird älter», das Wissen «am besten».
- **Soll:** DE «Espresso schmeckt oft am besten etwa 1 bis 3 Wochen nach dem Rösten, helle Röstungen etwas später und länger, dunkle früher. Filterkaffee etwa 5 bis 30 Tage.» EN «Espresso often tastes best about 1 to 3 weeks after roasting, light roasts a little later and longer, dark roasts earlier. Filter coffee about 5 to 30 days.» (Oder die Grenzen im Code anpassen; Frage für Pass 4.)

##### FC-061 · «Rezept» heisst dreierlei; das Wissen nennt «Dein Rezept» mit festen Zahlen · `[Belegt]` · P3
- **Datei · Schlüssel (vollständig):** `more.recipe` «Standardrezept» (Mehr); `recipe.title` «Dein Rezept» (Auswertung: Mitte der Bezüge «Sehr gut»/«Top»); `advice.yieldHigh`, `advice.yieldLow` («als dein Rezept»), `why.advice.sourHigh`, `why.advice.bitterLow` («als im Rezept») – gemeint ist das Ertragsfenster des Getränks (`flowStatus` → `yieldWindow`, bei Ristretto und Lungo gar nicht das Standardrezept); Wissen `knowledge/de.js` Zeile 200 (`device`, «Dein Rezept: 18 g Mehl, 36 bis 45 g Ausbeute …, etwa 25 Sekunden»), EN Zeile 199.
- **Zitat:** `'advice.yieldHigh': 'Ausgewogen, aber mehr Ertrag als dein Rezept: Zeit um 2 s kürzen.',`
- **Ist:** Die Ertrags-Hinweise vergleichen mit «Ziel {min}–{max} g» (`shot.window`), sagen aber «dein Rezept»; in der Auswertung heisst «Dein Rezept» etwas Drittes. Das Wissen nennt feste Werte, auch wenn das Standardrezept geändert wurde.
- **Soll:** DE `advice.yieldHigh` «Ausgewogen, aber mehr Ertrag als das Ziel: Zeit um 2 s kürzen.», `advice.yieldLow` «Ausgewogen, aber weniger Ertrag als das Ziel: Zeit um 2 s verlängern.», in `why.advice.sourHigh`/`bitterLow` «als im Rezept» → «als im Ziel». Wissen 200: «Standardrezept der App, wenn du nichts änderst: 18 g Mehl, 36 bis 45 g Ertrag (1:2 bis 1:2,5), etwa 25 Sekunden.» EN «… more yield than the target …», «… less yield than the target …», «than the target»; Wissen «The app’s default recipe unless you change it: 18 g of grounds, 36 to 45 g yield (1:2 to 1:2.5), about 25 seconds.» `recipe.title` bleibt (Entscheid 2026-12-27).

##### FC-062 · Anmelden: roher Firebase-Code in Klammern, «Die Änderungen werden später abgeglichen» ohne Konto · `[Belegt]` · P3
- **Datei · Schlüssel:** `src/components/LoginScreen.jsx`; `src/sync/useSync.js` · `signIn`; `sync.err.network`.
- **Zitat:** `<span className="muted small">({error.code})</span>`
- **Ist:** Ein falsches Passwort zeigt «E-Mail oder Passwort stimmen nicht. (auth/invalid-credential)». Ohne Code nimmt `signIn` die rohe Fehlermeldung (`err?.message`), auch Englisch. Ohne Netz steht beim Anmelden «Keine Verbindung. Die Änderungen werden später abgeglichen.»; es gibt aber noch kein Konto und nichts wird abgeglichen.
- **Soll:** Code nicht anzeigen (höchstens im Log). Eigener Text beim Anmelden: DE `'login.err.network': 'Keine Verbindung. Prüfe das Internet und versuche es nochmals.'` · EN `'No connection. Check the internet and try again.'`

##### FC-063 · Text zum Abgleich nennt nur Bohnen, Bezüge, Mühle und Maschine · `[Belegt]` · P3
- **Datei · Schlüssel:** `sync.hint` (`src/components/SyncSection.jsx`); `src/sync/merge.js` · `sharedMeta`; Wissen `knowledge/de.js` Zeile 467 («Ihr teilt Bohnen, Mühle und Maschine.»).
- **Zitat:** `return { recipe: d.recipe, currency: d.currency, active: d.active };`
- **Ist:** Auch Standardrezept, Währung und die gewählte Mühle/Maschine gehen ans andere Handy. Wer unter Mehr das Standardrezept ändert, ändert es für beide, der Text sagt das nicht.
- **Soll:** DE `sync.hint` «Bohnen, Bezüge, Geräte, Standardrezept und Währung werden zwischen euren Handys abgeglichen. Ohne Netz läuft die App weiter und gleicht später ab.» Wissen 467 «Ihr teilt Bohnen, Geräte und Standardrezept. …» EN «Beans, shots, gear, the default recipe and currency are kept in step between your phones. …», «You share beans, gear and the default recipe. …»

##### FC-064 · Verwaiste und nie sichtbare Texte (vollständige Liste) · `[Belegt]` · P3 · bekannt: P3-02
- **Datei:** `src/i18n/de.js`, `en.js`; `src/components/BeanProfile.jsx` (einziger Aufruf in `BeanDetailScreen.jsx` mit `showAging={false} showGrind={false} hideTitle`).
- **Zitat:** `<BeanProfile bean={bean} data={data} shots={shots} showAging={false} showGrind={false} hideTitle className="" />`
- **Ist:**
  - Nirgends benutzt (41, `keys.mjs`): `common.done`, `common.daysShort`, `common.and`, `tag.sauer`, `tag.bitter`, `tag.adstringierend`, `tag.duenn`, `tag.flach`, `tag.ausgewogen`, `tag.suess`, `tag.koerper`, `tag.fruchtig`, `tag.schokoladig`, `tag.nussig`, `shot.bean`, `shot.otherBeans`, `shot.otherBean`, `shot.sinceRoast`, `shot.grinderFallback`, `shot.recipe`, `shot.fast`, `shot.slow`, `shot.inWindow`, `shot.taste`, `shot.ratingMissing`, `shot.batch`, `toast.pickRating`, `toast.beanChanged`, `toast.syncLogin`, `detail.taste`, `detail.grindN`, `detail.noScore`, `beans.roasted`, `beans.roastsCount`, `history.toRate`, `open.text`, `open.text.one`, `plan.title`, `coach.plan`, `prep.title`, `sync.now`.
  - Erreichbar im Code, aber nie sichtbar (13): `aging.finer`, `aging.finer.one`, `aging.coarser`, `aging.coarser.one`, `aging.flat`, `aging.at`, `aging.need`, `profile.grind.finer`, `profile.grind.coarser`, `profile.pair.finerLonger`, `profile.pair.coarserShorter`, `profile.title`; dazu `check.balanceTag` (`checkShot` liefert keinen Typ `balanceTag` mehr, Stichwörter gibt es seit dem Regler nicht mehr).
  - Doppelt im Quelltext: `who.title` (FC-049).
- **Soll:** Löschen (DE und EN gleich), ausser ein Text soll wieder erscheinen. Der Sprachtest soll unbenutzte Schlüssel melden.

##### FC-065 · Einstieg verspricht «Mit einem Tipp ist er eingestellt»; der Vorschlag ist ohne Tipp schon vorbelegt · `[Belegt]` · P3 · bekannt: P3-14
- **Datei · Schlüssel:** `intro.hint.text`; `src/screens/ShotScreen.jsx` · `templateFor`.
- **Zitat:** `grind: plan?.grind ?? grindFrom?.grind ?? FALLBACK_GRIND,`
- **Ist:** Seit Entscheid 2026-12-23 (P2) entsteht der Plan nach der Bewertung automatisch und füllt das nächste Formular (`toast.planSaved` «Wird beim nächsten Bezug vorbelegt.»). Der Einstieg beschreibt noch den alten Knopf.
- **Soll:** DE «Aus deiner Bewertung macht die App einen Vorschlag. Beim nächsten Bezug ist er schon eingestellt.» · EN «The app turns your rating into a suggestion. It is already set for your next shot.»

##### FC-066 · «Sie lernt mit» ohne klares Bezugswort · `[Belegt]` · P3 · bekannt: P3-04
- **Datei · Schlüssel:** `start.how.rule`.
- **Zitat:** `Sie lernt mit, sobald du bewertest.`
- **Ist:** «Sie» liest sich als Faustregel oder als Höflichkeitsform. Die Faustregel lernt nicht, die App nimmt später den besten Bezug.
- **Soll:** DE «Reine Faustregel, weil es noch keine ähnliche Bohne mit guten Bezügen gibt. Sobald du bewertest, lernt die App mit.» · EN «Pure rule of thumb, because there is no similar bean with good shots yet. The app learns as soon as you rate.»

##### FC-067 · Bohnen-Seite, Tendenzen: Texte sagen «deine», gezählt wird unter «Beide» auch die andere Person · `[Belegt]` · P3
- **Datei · Schlüssel (vollständig):** `profile.none`, `profile.noTendency`, `profile.basis`; `src/screens/BeanDetailScreen.jsx` (`person` startet mit `'all'`, `shots = filterShots(own, { person, role: 'any' })`).
- **Zitat:** `const [person, setPerson] = useState(startAt?.person || 'all');`
- **Ist:** Standard ist «Beide». Dann rechnet «Tendenzen» mit den Bezügen beider, der Text sagt «mit deinen Bewertungen», «Deine guten Bezüge», «Auswertungen deiner eigenen Bezüge».
- **Soll:** Neutral, passt zu beiden Filtern: DE `profile.none` «Noch kein guter Bezug (ab «Gut»). Das Profil entsteht mit den Bewertungen.», `profile.noTendency` «Die guten Bezüge liegen nah am Standardrezept: keine auffällige Tendenz.», `profile.basis` «Das sind Auswertungen der erfassten Bezüge und Faustregeln, keine Messungen.» · EN «No good shot yet ("Good" or better). The profile builds up with the ratings.», «The good shots are close to the default recipe: no noticeable tendency.», «These are evaluations of the logged shots and rules of thumb, not measurements.»

##### FC-068 · «Wie kommt das?» beim besten Bezug verschweigt, dass Espresso und «pur probiert» vor der höheren Note kommen · `[Belegt]` · P3
- **Datei · Schlüssel:** `start.how.own`; `src/data/profile.js` · `bestShot`.
- **Zitat:** `return good.sort((a, b) => Number(tasteReliable(b)) - Number(tasteReliable(a))`
- **Ist:** Text: «höchste Note, bei Gleichstand der ausgewogenste Regler». Code: nur ab «Gut», zuerst Bezüge mit verlässlichem Geschmack (Entscheid 2026-12-27), erst dann die Note. Ein «Gut»-Espresso schlägt einen «Top»-Flat-White ohne «pur probiert».
- **Soll:** DE «Aus deinen Bezügen dieser Bohne ab «Gut»: zuerst Espresso und pur probierte, dann die höchste Note, bei Gleichstand der ausgewogenste Regler.» · EN «From your shots of this bean rated “Good” or better: espresso and tasted-on-its-own first, then the highest rating, with a tie the most balanced slider.»

##### FC-069 · «Noch keine Bohne mit 3 bewerteten Bezügen»: die Rangliste zählt nur Noten · `[Belegt]` · P3
- **Datei · Schlüssel:** `rank.none`; `src/data/extras.js` · `beanRanking`.
- **Zitat:** `const ratings = pool.filter((s) => s.beanId === b.id && s.rating).map((s) => s.rating).sort((x, y) => y - x);`
- **Ist:** «Bewertet» heisst in der App Note **oder** Regler (Entscheid 2026-12-16). Drei Bezüge nur mit Regler sind bewertet, zählen hier aber nicht. Der Hinweis daneben sagt richtig «Nach den besten 3 Noten».
- **Soll:** DE «Noch keine Bohne mit 3 Noten.» · EN «No bean with 3 ratings yet.»

##### FC-070 · Prüfung Dosis: «sonst nutzt ihr etwa {usual} g»; verglichen wird mit dem Standardrezept · `[Belegt]` · P3
- **Datei · Schlüssel:** `check.doseOdd`; `src/data/coffee.js` · `checkShot`.
- **Zitat:** `issues.push({ type: 'doseOdd', dose, usual: recipe.dose });`
- **Ist:** `usual` ist die Dosis des Standardrezepts, nicht eure gewohnte Dosis. Wer immer 20 g nimmt und das Rezept auf 18 g lässt, liest «sonst nutzt ihr etwa 18 g».
- **Soll:** DE «Dosis {dose} g, im Standardrezept stehen {usual} g.» · EN «Dose {dose} g, the default recipe says {usual} g.»

##### FC-071 · Sicherungs-Hinweis «Noch keine Sicherung», während die automatische Sicherung im Handy läuft · `[Belegt]` · P3
- **Datei · Schlüssel:** `backup.never` (`src/screens/ShotScreen.jsx`, Hinweis-Karte); daneben `snap.status`, `file.status` (Mehr → Sicherung).
- **Zitat:** `'backup.never': 'Noch keine Sicherung. Die Daten liegen nur auf diesem Handy.',`
- **Ist:** `backup.never` hängt nur an `prefs.lastBackupAt` (selbst gespeicherte Datei). Gleichzeitig zeigt Mehr «Automatische Sicherung im Handy: 3 Stände …» und evtl. die Wochendatei. Zwei Texte, ein Wort, Gegenteil.
- **Soll:** DE «Du hast noch keine Sicherung als Datei gespeichert. Die Daten liegen nur auf diesem Handy.» · EN «You have not saved a backup file yet. Your data only lives on this phone.»

##### FC-072 · Kommazahlen: Wissen mit Komma («1:2,5», «18,0 g»), App mit Punkt («1:2.5», «18.5») · `[Belegt]` · P3
- **Datei · Stelle (vollständig):** `src/knowledge/de.js` Zeile 38, 59 (4×), 129 (2×), 166, 167, 196, 197, 200, 222, 250, 251, 325, 351, 498 mit Komma. App: `formatRatio`, `Stepper` (`toFixed`), `toLocaleString('de-CH')` → Punkt.
- **Zitat:** `` return r ? `1:${r.toFixed(1)}` : '–'; ``
- **Ist:** Auf dem Bezug steht «1:2.5», im Wissen «1:2,5» für dieselbe Zahl. (Die CSV nutzt bewusst Komma für Excel, FC-031.)
- **Soll:** Eine Schreibweise. Vorschlag: Punkt wie in der App und bei Geld («CHF 0.54»), also im Wissen «0.1 g», «1:2.5», «18.0 g» usw. (alle 17 Stellen). EN schreibt schon Punkt. Frage für Pass 4, falls Komma gewünscht ist.

##### FC-073 · Englisch: Note heisst mal «rating», mal «score» · `[Belegt]` · P3
- **Datei · Schlüssel (vollständig):** «score»: `rate.missing`, `detail.noScore`, `rank.few`, `quick.hint`, `start.how.own`; Wissen `knowledge/en.js` Zeile 384, 421, 423. «rating»: `rank.score`, `rank.score.one`, `rank.hint`, `ana.few`, `drinks.title`, `chart.caption`, `check.balanceLow`. DE sagt überall «Note»; `rank.few` und `ana.few` sind auf Deutsch gleich, auf Englisch «Not enough scores yet» und «Not enough ratings yet».
- **Zitat:** `'rank.few': 'Not enough scores yet',`
- **Soll:** Überall «rating»: `rate.missing` «Slider or rating missing», `detail.noScore` «no rating», `rank.few` «Not enough ratings yet», `quick.hint` «Counts for stock, cost and cups, but not for suggestions and ratings.», `start.how.own` siehe FC-068; Wissen 384 «… whether rating and slider fit together, for example when the slider is on "Sour" and you give a high rating …», 421 «Taste, enter rating and the sour–bitter slider», 423 «Repeat until the rating is right …».

##### FC-074 · Englisch: die Mahlgrad-Zahl heisst «Grind {n}» und «Step {n}» · `[Belegt]` · P3
- **Datei · Schlüssel (vollständig):** «Grind»: `history.grindN`, `detail.grindN`, `coach.startV`, `rate.values`, `coach.drift`. «Step»: `path.grind`, `recipe.grind`, `steady.at`, `start.age.rule`, `start.age.curve`. DE sagt überall «Stufe».
- **Zitat:** `'coach.drift': 'Grind {n}',`
- **Soll:** Überall «Step»: `history.grindN` «Step {n}», `detail.grindN` «step {n}» (unbenutzt, FC-064), `coach.startV` «Step {grind} · {temp} · {time} s», `rate.values` «Step {grind} · {dose} → {out} g · {time} s», `coach.drift` «Step {n}». Beschriftung des Feldes bleibt «Grind».

##### FC-075 · Englisch: Versionszeile sagt «prototype 0.2» · `[Belegt]` · P3
- **Datei · Schlüssel:** `more.version` (`src/screens/MoreScreen.jsx`).
- **Zitat:** `<p className="muted small center">{t('more.version')} · {__APP_VERSION__} · Build {__BUILD__}</p>`
- **Ist:** DE «Barista · 1.x · Build n», EN «Barista · prototype 0.2 · 1.x · Build n». Zwei Versionsnummern, eine davon veraltet.
- **Soll:** EN `'more.version': 'Barista'` wie DE.

##### FC-076 · Englisch: Anführungszeichen und Schreibweise gemischt · `[Belegt]` · P3
- **Datei · Schlüssel (vollständig):** gerade `"…"`: `shot.templateRating`, `check.balanceLow`, `check.balanceTag`, `check.balanceHigh`, `start.own`, `start.similar`, `coach.startL.similar`, `coach.startL.similarAged`, `profile.best`, `profile.none`, `profile.needMore`, `month.top`; Wissen `knowledge/en.js` Zeile 117, 368, 381, 382, 384, 393, 458, 459. Typografisch `“…”`: `beans.dupe.title`, `beans.dupe.add`, `intro.log.text`, `snap.hint`, `file.status`, `file.failed`, `names.mergeBtn`, `names.mergedOne`, `names.merged`, `recipe.from`, `share.top`. Gerader Apostroph: `coach.startL.ownBy`, `coach.startL.ownByAged`, `start.by`, `rebuy.short.no`; typografisch: `shot.check.ok`, `intro.start`, `intro.log.text`. Britisch/amerikanisch: `path.title` «dialled», `advice.good` «Dialed», Wissen Zeile 41, 139, 398, 416, 452, 498 «dialing» (Sprache ist `en-GB`).
- **Zitat:** `'advice.good': 'Dialed in. Keep the setting and use it as the reference for this bean.',`
- **Soll:** Überall `“…”` und `’` wie im Deutschen «…» (ein Test prüft das schon für DE), britisch «Dialled in», «dialling».

##### FC-077 · Englisch, Wissen: Glossar ohne «Kaliber» · `[Belegt]` · P3
- **Datei · Stelle:** `src/knowledge/de.js` Glossar (38 Begriffe), `en.js` (36). Fehlt in EN: «Kaliber» (und «Kanalbildung», das in DE nur auf «Channeling» verweist, das ist in Ordnung).
- **Zitat:** `['Kaliber', 'Siebgrösse in Millimetern, z. B. 54 mm bei Sage.'],`
- **Ist:** Entscheid D3: Wissen auch auf Englisch gepflegt. Kapitel, Blöcke und Zahlen sind sonst gleich (`kn.mjs`).
- **Soll:** EN `['Basket size', 'Basket diameter in millimetres, for example 54 mm on Sage machines.']`.

##### FC-078 · Wissen: Beschriftungen in Grossbuchstaben · `[Belegt]` · P3 · bekannt: P3-10
- **Datei · Stelle:** `src/styles.css` `.k-kicker` (Kapitel-Zeile, Lesezeit), `.k-note-label` (Schilder «Faustregel», «Gesichert» …), `.k-row dt`; dazu `.tag-rule`.
- **Zitat:** `.k-kicker { font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;`
- **Ist:** Entscheid 2026-12-16: Beschriftungen normal geschrieben, nicht in Grossbuchstaben. Im Wissen steht «KAPITEL 3 VON 16 · 4 MIN. LESEZEIT» und «FAUSTREGEL».
- **Soll:** `text-transform` an diesen vier Stellen entfernen. Text bleibt.

##### FC-079 · Rest der Packung heisst in der Bohnenliste «Bezüge», unter «Wann nachbestellen?» «Tassen» · `[Belegt]` · P3
- **Datei · Schlüssel (vollständig):** «Bezüge»: `stock.low`, `stock.low.one`, `stock.lowLong`, `stock.lowLong.one`, `stock.line`; «Tassen»: `refill.left`.
- **Zitat:** `'refill.left': '{g} g, noch {n} Tassen',`
- **Ist:** Dieselbe Rechnung (Rest durch Dosis) heisst auf der Bohnen-Seite «Reicht noch für ca. 2 Bezüge», in der Auswertung «noch 2 Tassen». Entscheid 2026-12-25 setzt «Tassen» für die Auswertung, sagt aber nichts zum Vorrat.
- **Soll:** Beim Vorrat überall «Bezüge», weil es um Dosen aus der Packung geht: DE `refill.left` «{g} g, noch {n} Bezüge» (`.one` «{g} g, noch 1 Bezug») · EN «{g} g, {n} shots left» (`.one` «{g} g, 1 shot left»). Ersetzt den Vorschlag zu `refill.left` in FC-051, falls Yannic zustimmt.

#### 3.2 Geprüft und in Ordnung (keine Funde)
- **ß:** 0 Treffer in `i18n/de.js` und `knowledge/de.js` (`keys.mjs`, `grep`). Entscheid «Kein ß» bestätigt.
- **Schlüssel:** DE und EN haben dieselben 802 Schlüssel und dieselben Platzhalter; jeder `t('…')`-Aufruf mit festem Schlüssel hat einen Text. Keine fehlenden Übersetzungen, kein Rückfall auf Deutsch im Englischen.
- **Feste Texte im JSX:** `hard.mjs` über 63 JSX-Dateien: keine sichtbaren Texte ausserhalb von `t()` (nur «Build» in der Versionszeile, gleich in beiden Sprachen).
- **Pass-1-Vormerkung «vor 1 Tagen»:** entkräftet. `backup.ago` bekommt `n` als Zahl, `.one` greift («Letzte Sicherung gestern.»); der Hinweis erscheint ohnehin erst nach 14 Tagen, `backup.synced.ago` erst nach 60.
- **Pass-1-Vormerkung roher Firebase-Code:** bestätigt, siehe FC-062.
- **Du-Ansprache:** durchgehend «du»; «Sie/Ihr» nur als Fürwort (`bean.archived`, `file.status`, `pair.title`, Wissen), ausser FC-066.
- **Destruktive Texte:** «Wirklich alles löschen» mit Anzahl und «lässt sich nicht rückgängig machen», «Mit {n} Bezügen löschen», «Daten ersetzen», «Ja, leer beginnen», «Ja, zurückholen» nennen Objekt und Folge. Löschen von Bezug/Bohne: «Bezug gelöscht · Rückgängig» passt zur 5-s-Vormerkung (zur Wirkung FC-003).
- **«Kleiner = feiner»** (`chart.caption`): stimmt, `finerIsLower` lässt sich nirgends auf `false` stellen.
- **«Zurück zum Bezug»** auf der Bohnen-Seite: erscheint nur nach dem Sprung aus dem Bezug-Fenster im Verlauf und führt dorthin zurück.
- **«Wie gut war der {drink}?»:** nur bei Milchgetränken (`MILK_DRINKS`), alle männlich; «Andere» kommt dort nicht vor.
- **Prüf-Grenzen:** `ratioOdd` (< 1 oder > 4,5), `timeOdd` (< 12 oder > 60 s), `grindJump` (> 6 Stufen) nennen im Text keine Zahlen, die abweichen könnten.
- **Geld und Datum:** `formatMoney` → «CHF 0.54», kurze Daten mit `de-CH` «03.12.», `en-GB` «03/12». Zu den Bezeichnungen der Kosten siehe FC-023.
- **Wissen DE/EN:** gleiche Kapitel, gleiche Zahl an Blöcken, gleiche Zahlen in jedem Block (`kn.mjs`); Ausnahme Glossar (FC-077).

#### 3.3 Fragen für Yannic (nicht dringend, können in Pass 4)
- FC-060: Gilt die Frische-Grenze aus dem Code (mittel bis Tag 21) oder die aus dem Wissen (bis Tag 28)?
- FC-072: Kommazahlen im Deutschen mit Punkt (wie die App heute) oder mit Komma (wie das Wissen)?
- FC-079: Vorrat überall «Bezüge» oder überall «Tassen»?

#### Geprüfte Dateien (40)
`src/i18n/de.js`, `src/i18n/en.js`, `src/i18n/i18n.jsx`, `src/knowledge/de.js`, `src/knowledge/en.js`, `src/App.jsx`, `src/screens/ShotScreen.jsx`, `src/screens/HistoryScreen.jsx`, `src/screens/BeansScreen.jsx`, `src/screens/BeanDetailScreen.jsx`, `src/screens/AnalysisScreen.jsx`, `src/screens/MoreScreen.jsx`, `src/screens/KnowledgeScreen.jsx`, `src/components/WhoAmI.jsx`, `src/components/LoginScreen.jsx`, `src/components/SyncSection.jsx`, `src/components/CheckPanel.jsx`, `src/components/BalanceSlider.jsx`, `src/components/BeanProfile.jsx`, `src/components/GrindChart.jsx`, `src/components/TasteBlock.jsx`, `src/components/ShotDetailSheet.jsx`, `src/components/CompareSheet.jsx`, `src/components/PrepSummary.jsx`, `src/components/AnalysisCharts.jsx`, `src/components/startText.js`, `src/data/batchInfo.js`, `src/data/coffee.js`, `src/data/profile.js`, `src/data/analysis.js`, `src/data/trends.js`, `src/data/extras.js`, `src/data/model.js`, `src/data/useBarista.js`, `src/data/format.js`, `src/data/exportImport.js`, `src/sync/useSync.js`, `src/sync/merge.js`, `src/styles.css`, dazu der Text-Scan über alle 63 JSX-Dateien (`hard.mjs`, als eine Prüfung gezählt).

Zuletzt vergebene ID: **FC-079**

---

## ID-Prüfung (Skript-Ausgabe)
Skript `/tmp/audit/4/idcheck.py` (nicht im Repo). Es vergleicht alle IDs im Anhang «Rohfunde» mit der ersten Spalte des Backlogs und dem Abschnitt «Explizit entkräftet».

```
IDs im Anhang Rohfunde: 79 (FC-001 bis FC-079), Lücken in der Folge: keine
Zeilen im Backlog: 79, verschiedene IDs: 79, doppelt: keine
Pro Prio: P0 1, P1 13, P2 34, P3 31
IDs unter «Explizit entkräftet»: 0
Fehlen in Backlog und «Explizit entkräftet»: keine
Im Backlog, aber nicht im Anhang: keine
Ergebnis: VOLLSTÄNDIG
```
