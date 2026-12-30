# Funktions-, Logik-, Listen- & Wording-Audit (Gemini – 2027-q1)

## Pflicht-Output 1: End-to-End Funktions- & Prüfmatrix

### Abdeckungs-Übersicht

* **Geprüfte Screens & Ansichten:** `App.jsx` (Splash, Tab-Navigation, `trail`, `backRef`, `pendingDelete`), `ShotScreen.jsx`, `HistoryScreen.jsx`, `BeansScreen.jsx`, `BeanDetailScreen.jsx`, `AnalysisScreen.jsx`, `MoreScreen.jsx` (inkl. SubPages `account`, `devices`, `recipe`, `names`, `backup`), `KnowledgeScreen.jsx`, `LoginScreen.jsx`, `LoadErrorScreen.jsx`, `ErrorBoundary.jsx`, `WhoAmI.jsx`.

* **Geprüfte Sheets & Komponenten:** `BeanPicker.jsx`, `PrepSummary.jsx`, `BatchSheet.jsx`, `RateSheet.jsx`, `ShotDetailSheet.jsx`, `CompareSheet.jsx`, `QuickShotSheet.jsx`, `PackEmptySheet.jsx`, `OnboardingSheet.jsx`, `FilterBar.jsx`, `CheckPanel.jsx`, `CoachLine.jsx`, `DateField.jsx`, `Stepper.jsx`, `BatchExtras.jsx`, `BalanceSlider.jsx`, `TasteBlock.jsx`, `MonthBars.jsx`, `ShareBar.jsx`, `AnalysisCharts.jsx`, `GrindChart.jsx`, `NameMerge.jsx`, `SyncSection.jsx`, `Toast.jsx`, `Sheet.jsx`, `SubPage.jsx`.

* **Geprüfte Daten-, Speicher-, Sync- & Plattform-Module:** `useBarista.js`, `model.js`, `coffee.js`, `coach.js`, `memory.js`, `plan.js`, `profile.js`, `analysis.js`, `trends.js`, `insights.js`, `extras.js`, `beanStats.js`, `quick.js`, `who.js`, `names.js`, `compare.js`, `historyPages.js`, `pendingDelete.js`, `batchInfo.js`, `format.js`, `exportImport.js`, `storage.js`, `localStorageAdapter.js`, `preferencesAdapter.js`, `useSync.js`, `firebase.js`, `merge.js`, `syncState.js`, `accounts.js`, `native.js`, `awake.js`, `backStack.js`, `files.js`, `haptics.js`, `theme.js`.

* **Geprüfte Sprach- & Wissensdateien:** `src/i18n/de.js`, `src/i18n/en.js`, `src/i18n/i18n.jsx`, `src/knowledge/de.js`, `src/knowledge/en.js`.

### Core-Journey-Matrix

| Journey | Start -> Schritte -> Ziel | Ergebnis | Fund-IDs | 
| ----- | ----- | ----- | ----- | 
| **1. Bezug erfassen & bewerten** | `ShotScreen` -> Bohne/Getränk wählen -> Werte via Stepper -> Ertrag wiegen -> «Bezug speichern» (ggf. `CheckPanel`) -> sofort oder via `RateSheet` bewerten -> Plan für nächsten Bezug | Teilweise | `FG-002`, `FG-008`, `FG-014`, `FG-029` | 
| **2. «Nur Verbrauch» erfassen & ergänzen** | `ShotScreen` / `BeanDetailScreen` -> «Nur 18 g» -> Toast mit 5 s Rückgängig -> `HistoryScreen` -> `QuickShotSheet` -> «Zum Bezug ergänzen» oder Löschen | Fehlerhaft | `FG-001`, `FG-003` | 
| **3. Bezug bearbeiten & abbrechen** | `HistoryScreen` / `BeanDetailScreen` -> `ShotDetailSheet` -> «Bearbeiten» -> `ShotScreen` (`editShot`) -> Ändern & Speichern oder Zurücktaste | Fehlerhaft | `FG-004` | 
| **4. «Für wen?» zu zweit** | `ShotScreen` -> `PrepSummary` -> «Für Paloma» / «Von Paloma» -> Speichern -> Trinker bewertet auf seinem Handy, Macher erhält Einstell-Plan | OK | – | 
| **5. Bohnen-Lebenszyklus** | `BeansScreen` -> «Neue Bohne» (Datum/Duplikat) -> Bezüge -> Vorrat knapp -> `PackEmptySheet` -> neue Packung oder Archiv -> Löschen (5 s Rückgängig) | Teilweise | `FG-005`, `FG-007`, `FG-009` | 
| **6. Auswertung & Sprung-Navigation** | `BeanDetailScreen` -> «Alle Bezüge» / «Einstellweg» -> `HistoryScreen` / `AnalysisScreen` -> Filter & Diagramme -> Zurück via `trail` | Teilweise | `FG-006`, `FG-008`, `FG-010`, `FG-011`, `FG-013`, `FG-016`, `FG-027` | 
| **7. Offline-Sync & Konfliktlösung** | Offline erfassen/ändern/löschen -> `useSync` / `merge.js` -> Firestore-Abgleich (Last-Write-Wins, Tombstones, `fullPull`) | Teilweise | `FG-003`, `FG-007` | 
| **8. Sicherung, Export & Notfall-Rettung** | `MoreScreen` -> JSON/CSV-Export, wöchentliches `Documents/Barista`, «Frühere Stände» zurückholen, JSON-Import, `LoadErrorScreen` | Teilweise | `FG-012`, `FG-015`, `FG-017`, `FG-018` | 
| **9. Erststart ohne Konto & Einstellungen** | `LoginScreen` -> «Ohne Konto weiter» -> `WhoAmI` -> `MoreScreen` (Geräte, Standardrezept, Sprache, Theme, Version) | Fehlerhaft | `FG-005`, `FG-019`, `FG-020`, `FG-024`, `FG-025`, `FG-026`, `FG-028` | 

### Explizit entkräftet / Sauber gelöst

* **Pre-Scan `[Empty Handler]` (3 Stellen) & `[Empty Catch]` (10 Stellen):** Alle geprüften Stellen sind bewusste optionale Default-Callbacks bzw. sichere Plattform-Fallbacks ohne Datenverlustrisiko.

* **Pre-Scan `[SZ]` (2 Stellen) & `[Plural Hack]` (23 Stellen):** Kein «ß» in sichtbaren UI-Texten; alle 23 Treffer sind JS-Arrow-Functions, Pluralisierung erfolgt sauber über `.one`-Schlüssel.

* **Pre-Scan `[Clamping / Capping]` (55 Stellen):** Alle 55 Stellen sind entweder visuelle SVG-/Balken-Deckelungen oder domänengerechte Grenzen (z. B. Vorrat `>= 0`, Mühle `1–60`, Temperatur `−4..+4`, Altersanpassung max. `±3`).

* **CRUD-Kaskaden & Migration:** `deleteBean` räumt Bezüge und `lastBeanId` sauber auf (Löschen mit Bezügen erst im Archiv); `migrate()` hebt Schema 1–7 idempotent auf Schema 8; `validateImport` blockiert fremde Dateien und neuere Schema-Versionen.

* **Plattform-Verhalten:** `pendingDelete` flusht bei `visibilitychange` und Android `pause`; `awake.js` gibt den Bildschirm nach 3 Min. Inaktivität oder Tab-Wechsel frei; `fullPull` schützt nach Reset/Import vor dem Überschreiben neuerer Server-Daten.

### Blinde Flecken

* **Maskierter Wert & Live-Firebase:** `src/sync/firebaseConfig.js` (1 Wert maskiert) sowie das Live-Verhalten von Firestore/Auth (inkl. aktiver Regeln in der Firebase-Konsole, Gerätetest `T2`) und echtem Zwei-Handy-Sync (`T1`) sind statisch nicht prüfbar.

* **Nativer Android-Container:** `android/` (z. B. `MainActivity.java`, `ThemePlugin.java`, Capacitor-Plugins `Filesystem`, `Share`, `Haptics`, `KeepAwake`, `StatusBar`) ist nicht Teil dieses Funktions-Exports und nur am Gerät verifizierbar (`T4`–`T8`).

* **Laufzeit-Tests:** Im Chat-Modus wurden keine `vitest`- oder `playwright`-Läufe ausgeführt; die Auswertung basiert auf `TEST-COVERAGE-INDEX` und statischer Code-Analyse.

## Pflicht-Output 2: Seitenübergreifender Zahlen-, Listen- & Klartext-Formel-Spiegel

| Kennzahl / Liste | Klartext-Formel (Was der Code buchstäblich rechnet/filtert) | 4-Fälle-Check (Leer / Normal / >100% / Gegenbewegung) | Konsistenz über Screens | Fund-IDs | 
| ----- | ----- | ----- | ----- | ----- | 
| **Vorrat (`stockLeft`, `stockLow`)** | `left = max(0, round(grams - sum(dose dieser batchId)))`; `shots = floor(left / dose)`; knapp wenn `!archived && shots <= 3`. | Leer: `null` / 250 g · Normal: 70 g (3 Bezüge) · >100%: 0 g (leer, gemäss Steckbrief) · Gegenbewegung: `hidePending` passt sofort an. | Konsistent (`BeanPicker`, `BeansScreen`, `BeanDetailScreen`, `AnalysisScreen`). | – | 
| **Ertragsfenster (`yieldWindow`, `flowStatus`)** | Ristretto: `[1.0, 1.7] × dose`; Lungo: `[3.0, 4.0] × dose`; sonst `[yieldMin, yieldMax] / recipe.dose × dose` (auf 0.5 g gerundet). | Leer: `dose=0` -> Fallback 18 g; `recipe=null` -> TypeError · Normal: 36–45 g · Extrem: skaliert · Grenze: inklusiv `[min, max]`. | Konsistent (`ShotScreen`, `coffee.js`, `RateSheet`), aber ungeschützter Zugriff auf `recipe`. | `FG-014` | 
| **Kosten pro Tasse & Hochrechnung (`costPerShot`, `costOutlook`)** | `costPerShot = (price / grams) × dose`. `costOutlook`: Kalenderjahr-Summe + ab 28 Tagen `round(sum(letzte min(90, since) Tage) / days × 365)`. | Leer: `null` (keine Div/0) · Normal: `CHF 1.08` · Extrem: korrekt · Grenze: lokales `getFullYear()`. | Formel konsistent, aber Geldformatierung in `AnalysisScreen` weicht von `formatMoney` ab. | `FG-027` | 
| **Tage seit Röstung (`daysSince`)** | `round((lokale Mitternacht heute - parseDate(roastDate)) / 86400000)`. `null` bei unbekanntem Datum. | Leer: `null` · Normal: ≥ 0 · Extrem: Zukunft per Tastatur erlaubt -> `< 0` · Gegenbewegung: kein Auto-Update über Mitternacht; Sync fehlt nach Edit. | Invariante `≥ 0` bei Tastatureingabe verletzt; Sync-Drift nach Korrektur. | `FG-007`, `FG-008`, `FG-009` | 
| **Frische-Anteile (`freshShare` + `ShareBar`)** | Ab 5 Bezügen mit bekanntem Röstdatum: `early` (`young`/`resting`), `sweet`, `late` (`aging`/`old`); `ShareBar`: `round(n / sum × 100) %`. | Leer: `< 5` -> `null` · Normal: 100 % · Rundung: 99 % oder 101 % möglich · Gegenbewegung: `future` (`< 0` Tage) landet in `early`. | `ShareBar` rundet unabhängig; `future`-Randfall. | `FG-009`, `FG-010` | 
| **Monats-Balken & -Details (`monthlySeries` vs. `monthlySummary`)** | `monthlySeries`: lückenlos max. 12 Monate, filtert `createdAt <= now`. `monthlySummary`: nur Monate mit Bezügen, ohne `<= now`-Filter. | Leer: `[]` · Normal: deckungsgleich · Extrem: Uhr-Abweichung -> Differenz · Grenze: Jahreswechsel ohne Jahr auf Achse. | Duplizierte Logik in `trends.js` und `extras.js` mit abweichendem `<= now`-Filter. | `FG-011`, `FG-016` | 
| **Wann nachbestellen (`reorder`) vs. Tassen/Tag (`cupsPerDay`)** | `cupsPerDay`: `daysBetween` (Mitternacht-gerundet, ab 7 Tagen). `reorder`: `Math.floor((now - minCreatedAt) / DAY) + 1` (ab 7 Tagen). | Leer: `null` · Normal: konsistent · Grenze: an Tag 7 (abends vs. morgens) unterschiedliche Schwelle. | Abweichende Tageszählung zwischen `trends.js` und `analysis.js`. | `FG-013` | 
| **Verlauf-Liste (`HistoryScreen`)** | Filter `person` (`role: 'any'`) & `bean`, sortiert `createdAt` absteigend, 30-Tage-Etappen (mind. 20, ganze Tage), pro Tag `full` + `quick`-Gruppe. | Leer: `EmptyState` · Normal: stabil · Extrem: Paginierung bricht nie einen Tag · Gegenbewegung: kein Auto-Update über Mitternacht. | Konsistent; fehlender sichtbarer Zurück-Knopf nach Sprung. | `FG-006`, `FG-008` | 
| **«Noch bewerten» (`openToRate` / `recentUnrated`)** | `!quick && !isRated && ratesIt(me)`. Verlauf-Band: `!isToday` (heutige als «wartet» in Zeile). Bezug-Coach: `< 24 h`. | Leer: ausgeblendet · Normal: korrekt · Gegenbewegung: nach Bewertung sofort entfernt. | Konsistent zwischen `ShotScreen` und `HistoryScreen`. | – | 
| **Bohnenliste «Zuletzt» / «Beste» (`BeansScreen`)** | «Zuletzt»: aktiv/Archiv getrennt, Sort `lastUse` desc, `roastDate` desc, `createdAt` desc. «Beste»: aktiv+Archiv, `≥ 3` Noten nach Ø Top-3 desc. | Leer: `EmptyState` / `rank.none` · Normal: stabil mit Tie-Breaker · Gegenbewegung: `pendingDelete` blendet sofort aus. | Konsistent. | – | 
| **CSV-Export (`toShotsCsv`)** | Alle Bezüge `createdAt` asc; Semikolon-getrennt, Dezimalkomma via `num()`, Ratio via `formatRatio()` (Punkt), ohne `channel`. | Leer: nur Kopfzeile · Normal: Umlaute via BOM OK, aber Ratio mit Punkt & `channel` fehlt. | Abweichung bei Dezimaltrennzeichen und fehlendem `channel`-Feld. | `FG-012`, `FG-015` | 

## Pflicht-Output 3: Priorisiertes Funktions-, Logik- & Wording-Backlog

| ID | Prio | Nachweis | Kategorie | Wo (Screen & Datei) | Heute (Ist-Verhalten) | Soll (Beabsichtigtes Verhalten) | Aufwand | 
| ----- | ----- | ----- | ----- | ----- | ----- | ----- | ----- | 
| `FG-001` | **P0** | `[Belegt]` | Daten | Bezug & Bohnen-Seite (`ShotScreen.jsx`, `BeanDetailScreen.jsx`, `useQuickEntry.js`) | Zwei schnelle Tipps auf «Nur 18 g» speichern zwei Einträge; «Rückgängig» löscht nur den zweiten *(bekannt: P2-02)* | Kurze Sperre (z. B. 1 s Cooldown) nach Tipp auf «Nur 18 g», damit Doppeltipps ignoriert werden | Klein | 
| `FG-002` | **P0** | `[Belegt]` | Verdrahtung | Bezug (`ShotScreen.jsx`, `CheckPanel.jsx`) | Doppeltipp auf «Bezug speichern» trifft sofort «Stimmt so» im `CheckPanel` und speichert ungewichteten Ertrag ungelesen *(bekannt: P2-01)* | «Korrigieren» rechts platzieren oder Tipps im `CheckPanel` für \~0,5 s sperren | Klein | 
| `FG-007` | **P0** | `[Belegt]` | Sync | Bohne bearbeiten (`useBarista.js`, `actions.saveBean`) | Korrigiertes Röstdatum berechnet `daysSinceRoast` der Bezüge lokal neu, erhöht aber deren `updatedAt` nicht; Sync überträgt es nicht *(bekannt: P2-03)* | Bei geändertem `daysSinceRoast` bzw. `batchId` auch `updatedAt: Date.now()` am Bezug setzen | Klein | 
| `FG-003` | **P1** | `[Belegt]` | Sync | Bezug & Bohnen-Seite (`useQuickEntry.js`, `useBarista.js`) | «Nur Verbrauch» schreibt sofort in die Daten; «Rückgängig» löscht direkt (kann im Sync schon hochgeladen sein) *(bekannt: P2-09)* | 5-Sekunden-Verzögerung bzw. Vormerkung analog `pendingDelete`, bevor der Sync sendet | Mittel | 
| `FG-004` | **P1** | `[Belegt]` | Verdrahtung | Bezug bearbeiten (`App.jsx`, `backRef.current`) | Android-Zurücktaste setzt `editShot` still auf `null` (Änderungen verloren) und landet auf `shot`-Tab statt `editFrom` *(bekannt: P3-15)* | `endEdit()` aufrufen und bei ungespeicherten Änderungen warnen oder «Änderungen verworfen · Rückgängig» anbieten | Klein | 
| `FG-009` | **P1** | `[Belegt]` | Zahlen | Bohne / Röstung (`DateField.jsx`, `textToIso`) | Zukünftiges Röstdatum lässt sich per Tastatur eintippen (`max` nur am Kalender-Input), erzeugt negative `daysSinceRoast` *(bekannt: P2-05)* | `max`-Grenze auch in `textToIso` prüfen und zukünftige Daten als ungültig ablehnen | Klein | 
| `FG-019` | **P1** | `[Belegt]` | Wording | Erststart & Konto (`de.js`, `en.js`, `WhoAmI.jsx`, `MoreScreen.jsx`) | Schlüssel `who.title` doppelt definiert; «Für wen?» überschreibt «Wer bist du?» *(bekannt: P3-01)* | Eigene Schlüssel für «Wer bist du?» und «Für wen?» trennen; Test auf Dubletten erweitern | Klein | 
| `FG-020` | **P1** | `[Belegt]` | Wording | Konto & Import (`de.js`, `sync.unavailable`, `more.importSummary`) | Grammatikfehler «Der Sync gibt es» und «Es ersetzt alle Daten» *(bekannt: P3-03)* | Korrigieren zu «Den Abgleich gibt es» und «Sie ersetzt alle Daten» | Klein | 
| `FG-005` | **P2** | `[Belegt]` | Daten | Bohne & Gerät (`BeansScreen.jsx`, `MoreScreen.jsx`, `Sheet.jsx`) | Wischen, ✕, Hintergrund-Tipp oder Zurücktaste verwirft getippte Eingaben in Formularen ohne Schutz *(bekannt: P3-16)* | Bei geänderten Formularfeldern Bestätigung oder Rückgängig anbieten | Mittel | 
| `FG-006` | **P2** | `[Belegt]` | Verdrahtung | Verlauf & Auswertung (`App.jsx`, `HistoryScreen.jsx`, `AnalysisScreen.jsx`) | Nach Sprung von der Bohnen-Seite fehlt ein sichtbarer Zurück-Knopf auf dem Bildschirm (nur Android-Zurücktaste geht) *(bekannt: P3-20)* | `goBack` auch an `HistoryScreen` und `AnalysisScreen` übergeben und in Kopfzeile anzeigen | Klein | 
| `FG-008` | **P2** | `[Belegt]` | Listen | Verlauf, Bezug, Bohnen-Seite (`HistoryScreen.jsx`, `ShotScreen.jsx`, `BeanDetailScreen.jsx`) | Bleibt die App über Mitternacht offen, aktualisieren sich «Heute», Tageskarten und «Tage seit Röstung» nicht von selbst | Tageswechsel-Hook (Mitternachts-Timer + `visibilitychange`) auslösen | Mittel | 
| `FG-010` | **P2** | `[Belegt]` | Zahlen | Auswertung (`ShareBar.jsx`, `pct`) | Einzeln gerundete Prozentanteile ergeben je nach Zahlen 99 % oder 101 % *(bekannt: P2-04)* | Grösste-Reste-Verfahren (Largest Remainder) nutzen, damit die Summe immer 100 % ergibt | Klein | 
| `FG-011` | **P2** | `[Belegt]` | Zahlen | Auswertung (`trends.js`, `extras.js`, `AnalysisScreen.jsx`) | Duplizierte Monats-Aggregation (`monthlySeries` filtert `createdAt <= now`, `monthlySummary` nicht) | Einheitliche Berechnungsquelle für Monatsbalken und Monatsdetails verwenden | Klein | 
| `FG-012` | **P2** | `[Belegt]` | Zahlen | CSV-Export (`exportImport.js`, `toShotsCsv`) | Verhältnis (`formatRatio`) wird mit Dezimalpunkt (`1:2.2`) statt Dezimalkomma wie die übrigen Zahlen geschrieben *(bekannt: P3-18)* | Auch das Verhältnis in der CSV mit Dezimalkomma formatieren | Klein | 
| `FG-013` | **P2** | `[Belegt]` | Zahlen | Auswertung (`analysis.js`, `reorder` vs. `trends.js`, `cupsPerDay`) | `reorder` zählt Tage per `Math.floor(ms / DAY) + 1`, `cupsPerDay` per Kalendertag (`daysBetween`) | Einheitliche `daysBetween`-Funktion für alle Tageszählungen verwenden | Klein | 
| `FG-015` | **P2** | `[Belegt]` | Daten | CSV-Export (`exportImport.js`, `toShotsCsv`) | «Sauer und bitter zugleich» (`channel`) fehlt in der CSV; Spalte «Bewertung» nennt die 1–5-Skala nicht *(bekannt: P3-18)* | Eigene Spalte für `channel` ergänzen und Kopfzeile «Bewertung (1 bis 5)» präzisieren | Klein | 
| `FG-016` | **P2** | `[Belegt]` | Listen | Auswertung (`MonthBars.jsx`) | Monatsbalken zeigen über den Jahreswechsel kein Jahr auf der Achse *(bekannt: P3-19)* | Bei Jahreswechsel (Januar) das Jahr kurz an der Achse vermerken | Klein | 
| `FG-017` | **P2** | `[Belegt]` | Daten | Sicherung (`exportImport.js`, `MoreScreen.jsx`) | JSON-Sicherung enthält keine Handy-Einstellungen (`prefs`: Sprache, Theme, Vibration, Profil) *(bekannt: P2-06)* | Optional `prefs` mitsichern und beim Import gezielt wiederherstellen | Mittel | 
| `FG-018` | **P2** | `[Belegt]` | Wording | Sicherung einlesen (`exportImport.js`, `parseBackupJson`) | Fehlermeldung bei fehlgeschlagener Migration heisst pauschal «beschädigt», ohne Ursache *(bekannt: P2-10)* | Konkreteren Hinweis auf den fehlerhaften Bereich/Grund ausgeben | Klein | 
| `FG-021` | **P2** | `[Belegt]` | Wording | Startvorschlag (`de.js`, `start.how.rule`) | «Sie lernt mit» hat ein unklares Bezugswort *(bekannt: P3-04)* | Umformulieren zu «Die App lernt mit, sobald du bewertest.» | Klein | 
| `FG-022` | **P2** | `[Belegt]` | Wording | Einstieg, Frische, Wissen (`de.js`, `knowledge/de.js`) | Einzelne Stellen nutzen «Shot»/«Shots» statt «Bezug»/«Bezüge» *(bekannt: P3-05)* | Durchgängig auf «Bezug»/«Bezüge» vereinheitlichen | Klein | 
| `FG-023` | **P2** | `[Belegt]` | Wording | Konto & Import (`de.js`) | «Sync», «Abgleich» und «Cloud» werden für dasselbe Konzept gemischt *(bekannt: P3-06)* | Einheitlich «Abgleich» verwenden | Klein | 
| `FG-024` | **P2** | `[Belegt]` | Wording | Import (`de.js`, `more.importSummary`) | Verwendet «Gerät» statt «Handy» *(bekannt: P3-07)* | Einheitlich «Handy» verwenden | Klein | 
| `FG-025` | **P2** | `[Belegt]` | Wording | Geräte, Rezept, Auswertung (`de.js`, `en.js`) | Abkürzungen «Temp.», «Temp», «{n} T» entgegen Entscheid vom 2026-12-30 *(bekannt: P3-08)* | Ausschreiben («Temperatur», «Tag {n}» / «{n} Tage») oder Layout anpassen | Klein | 
| `FG-026` | **P2** | `[Belegt]` | Wording | Rezept, Prüfung, Bezug (`de.js`) | «Zeit», «Startzeit» und «Brühzeit» gemischt *(bekannt: P3-09)* | Einheitlich «Zeit» (oder «Brühzeit») verwenden | Klein | 
| `FG-027` | **P2** | `[Belegt]` | Wording | Auswertung (`AnalysisScreen.jsx`) | Geld dreimal anders formatiert (`CHF 420`, `0.54` ohne Währung im Wert, `formatMoney`) *(bekannt: P3-11)* | Durchgängig `formatMoney` (`CHF 0.54`) verwenden | Klein | 
| `FG-028` | **P2** | `[Belegt]` | Wording | Mehr (`en.js`, `more.version`) | Englische Versionszeile lautet `'Barista · prototype 0.2'`, wodurch `0.2.0` doppelt erscheint | Auf `'Barista'` kürzen wie in `de.js` | Klein | 
| `FG-029` | **P2** | `[Belegt]` | Wording | Dial-in-Hinweis (`de.js`, `en.js`, `advice.sourLow`) | Empfiehlt weiterhin «WDT und Leveler nutzen», obwohl beide am 2026-12-27 gestrichen wurden | Neutral auf «Puck gleichmässiger vorbereiten» umformulieren (wie `advice.channel`) | Klein | 
| `FG-014` | **P3** | `[Belegt]` | Zahlen | Kaffee-Logik (`coffee.js`, `yieldWindow`) | `recipe.yieldMin`/`yieldMax` ohne `?.` wirft TypeError bei fehlendem `recipe` *(bekannt: P2-11)* | Optional Chaining und sichere Fallbacks (`36`, `45`) ergänzen | Klein | 
| `FG-030` | **P3** | `[Belegt]` | Wording | Übersetzungen (`de.js`, `en.js`) | Verwaiste Schlüssel aus alten Versionen (z. B. `tag.*`, `csv.tags`, `check.balanceTag`) *(bekannt: P3-02)* | Unbenutzte Schlüssel entfernen und Test darauf prüfen lassen | Klein | 

### ID-Prüfung (Gemini)

* **Alle vergebenen IDs:** `FG-001`, `FG-002`, `FG-003`, `FG-004`, `FG-005`, `FG-006`, `FG-007`, `FG-008`, `FG-009`, `FG-010`, `FG-011`, `FG-012`, `FG-013`, `FG-014`, `FG-015`, `FG-016`, `FG-017`, `FG-018`, `FG-019`, `FG-020`, `FG-021`, `FG-022`, `FG-023`, `FG-024`, `FG-025`, `FG-026`, `FG-027`, `FG-028`, `FG-029`, `FG-030`.

* **Fehlende IDs (weder im Backlog noch unter «Explizit entkräftet»):** keine.

## Pflicht-Output 4: Terminologie- & Wording-Korrekturtabelle

| ID | Wo (Screen & Datei/Key) | Aktuelles Wording | Problem / Abweichung zum Code | Exakter Textvorschlag (DE + EN) | 
| ----- | ----- | ----- | ----- | ----- | 
| `FG-015` | CSV-Export (`src/i18n/de.js`, `en.js`, `csv.rating`, neu `csv.channel`) | `Bewertung` / `Rating` (Spalte `channel` fehlt) | Zahl 1–5 ohne Skalen-Hinweis; «Sauer und bitter zugleich» fehlt in der CSV | **DE:** `Bewertung (1 bis 5)` + neue Spalte `Sauer und bitter zugleich` · **EN:** `Rating (1 to 5)` + `Sour and bitter at once` | 
| `FG-018` | Sicherung einlesen (`src/i18n/de.js`, `en.js`, `err.broken`) | `Die Datei ist beschädigt und lässt sich nicht einlesen.` | Nennt keine Ursache bei fehlgeschlagener Migration | **DE:** `Die Datei lässt sich nicht einlesen ({reason}).` · **EN:** `The file could not be restored ({reason}).` | 
| `FG-019` | Erststart & Konto (`src/i18n/de.js`, `en.js`, `who.title` -> neu `who.meTitle` o. ä.) | `Für wen?` / `Who is it for?` (überschreibt `Wer bist du?`) | Schlüssel `who.title` doppelt; `WhoAmI` und `MoreScreen` zeigen falschen Titel | **DE:** `who.meTitle`: `Wer bist du?` (`who.title` bleibt `Für wen?`) · **EN:** `who.meTitle`: `Who are you?` (`who.title` bleibt `Who is it for?`) | 
| `FG-020` | Konto (`src/i18n/de.js`, `sync.unavailable`) | `Der Sync gibt es nur in der installierten App, nicht in der Vorschau.` | Grammatikfehler («Der Sync» statt Akkusativ) + Terminologie «Sync» | **DE:** `Den Abgleich gibt es nur in der installierten App, nicht in der Vorschau.` · **EN:** unverändert | 
| `FG-020` / `FG-024` | Import (`src/i18n/de.js`, `en.js`, `more.importSummary`) | `Die Sicherung enthält … Es ersetzt alle Daten auf diesem Gerät …` | Falsches Genus («Es» statt «Sie») und «Gerät» statt «Handy» | **DE:** `Die Sicherung enthält {beans} Bohnen und {shots} Bezüge. Sie ersetzt alle Daten auf diesem Handy ({curBeans} Bohnen, {curShots} Bezüge).` · **EN:** `… on this phone …` | 
| `FG-021` | Startvorschlag (`src/i18n/de.js`, `start.how.rule`) | `… Sie lernt mit, sobald du bewertest.` | Unklares Bezugswort («Sie» statt «Die App») | **DE:** `Reine Faustregel, weil es noch keine ähnliche Bohne mit guten Bezügen gibt. Die App lernt mit, sobald du bewertest.` · **EN:** `… The app learns as soon as you rate.` | 
| `FG-022` | Einstieg & Frische (`src/i18n/de.js`, `intro.hint.title`, `fresh.young.text`) | `Hinweis für den nächsten Shot` / `Shots laufen oft unruhig …` | Terminologie-Bruch «Shot» statt «Bezug» | **DE:** `Hinweis für den nächsten Bezug` / `Bezüge laufen oft unruhig …` · **EN:** unverändert (`shot` ist dort Standard) | 
| `FG-023` | Import (`src/i18n/de.js`, `more.importSyncHint`) | `Mit Sync: Danach lädt die App alles aus der Cloud neu.` | Mischt «Sync» und «Cloud» statt einheitlich «Abgleich» | **DE:** `Mit Abgleich: Danach lädt die App alle abgeglichenen Daten neu.` · **EN:** `With sync: the app then reloads all synced data.` | 
| `FG-025` | Geräte, Rezept, Auswertung (`src/i18n/de.js`, `en.js`, `more.tempMin`/`Max`, `recipe.temp`, `coach.startV.rule`, `path.temperature`, `age.day`) | `Temp. tiefste`, `Temp. höchste`, `Temp`, `Temp {temp}`, `Temp {n}`, `{n} T` | Abkürzungen entgegen Entscheid vom 2026-12-30 | **DE:** `Tiefste Temperatur`, `Höchste Temperatur`, `Temperatur`, `Temperatur {temp}`, `Temperatur {n}`, `Tag {n}` · **EN:** `Lowest temperature`, `Highest temperature`, `Temperature`, `Temperature {temp}`, `Temperature {n}`, `Day {n}` | 
| `FG-026` | Standardrezept & Prüfung (`src/i18n/de.js`, `en.js`, `more.targetTime`, `check.timeOdd`) | `Startzeit` / `{time} s Brühzeit ist ungewöhnlich.` | Mischt «Zeit», «Startzeit» und «Brühzeit» für dasselbe Feld | **DE:** `Zeit` / `{time} s Zeit ist ungewöhnlich. Stimmt das?` · **EN:** `Time` / `{time} s time is unusual. Is that right?` | 
| `FG-027` | Auswertung (`src/screens/AnalysisScreen.jsx`, `cost.perYear`, `ins.perShot`) | `CHF 420` (ohne `.00`), `0.54` (Währung nur im Label) | Weicht vom Steckbrief-Format `CHF 0.54` ab | **DE & EN:** `formatMoney(cost.perYear, data.currency)` (`CHF 420.00`) und `formatMoney(totals.avgCost, data.currency)` (`CHF 0.54`) | 
| `FG-028` | Mehr (`src/i18n/en.js`, `more.version`) | `Barista · prototype 0.2` | Hängt in `MoreScreen.jsx` zusätzlich `· 0.2.0 · Build …` an (doppelt) | **DE:** `Barista` (OK) · **EN:** `Barista` | 
| `FG-029` | Dial-in-Hinweis (`src/i18n/de.js`, `en.js`, `advice.sourLow`) | `… WDT und Leveler nutzen, Frische der Bohne prüfen …` | WDT und Leveler wurden am 2026-12-27 aus dem Alltag gestrichen | **DE:** `Sauer, obwohl wenig Wasser durchkommt: Wahrscheinlich Kanalbildung. Puck gleichmässiger vorbereiten, Frische der Bohne prüfen, noch nicht am Mahlgrad drehen.` · **EN:** `Sour even though little water gets through: probably channeling. Prepare the puck more evenly, check bean freshness, do not touch the grind yet.` | 
| `FG-030` | Übersetzungen (`src/i18n/de.js`, `en.js`) | `tag.*`, `csv.tags`, `check.balanceTag`, `shot.otherBeans`, `shot.ratingMissing`, `toast.pickRating`, `sync.now` u. a. | Verwaiste Schlüssel aus alten Versionen | Unbenutzte Schlüssel aus `de.js` und `en.js` entfernen | 

## Pflicht-Output 5: Produkt- & Logik-Challenge-Fragen (noch kein Code!)

1. **«Nur Verbrauch» und Sync-Verzögerung (`FG-003`):** Soll «Nur 18 g» künftig wie das Löschen 5 Sekunden lokal vorgemerkt werden (erst danach gespeichert und synchronisiert), oder genügt es, wenn «Rückgängig» den Eintrag sofort wieder löscht und per Löschmarker abgleicht?

2. **Formular-Schutz beim Schliessen von Sheets (`FG-004`, `FG-005`):** Beim Bearbeiten eines Bezugs verwirft die Android-Zurücktaste Änderungen still; ebenso das Wegwischen von «Neue Bohne» / «Gerät bearbeiten». Soll hier ein «Änderungen verworfen · Rückgängig»-Toast erscheinen oder eine kurze Rückfrage vor dem Verwerfen?

3. **Sicherung beim Handy-Umzug (`FG-017`):** Sollen lokale Handy-Einstellungen (`prefs` wie Sprache, Hell/Dunkel, Vibration, Profil ohne Konto) optional in die JSON-Sicherung aufgenommen werden, oder sollen sie bewusst strikt pro Handy getrennt bleiben?

4. **Abkürzungen in engen Diagrammen/Karten (`FG-025`):** Der Entscheid vom 2026-12-30 sagt «Wörter nie trennen und nie abkürzen». Gilt das auch für sehr enge Achsen und Kacheln wie `Temp` in `RecipeCard` / `PackPath` und `{n} T` in `PackAge`, oder sind dort kurze Bezeichnungen aus Platzgründen ausdrücklich erlaubt?

5. **Tageswechsel bei offener App (`FG-008`):** Kommt es im Alltag vor, dass die App über Mitternacht im Hintergrund offen bleibt, sodass sich ein automatischer Mitternachts-Refresh für «Heute» und «Tage seit Röstung» lohnt, oder reicht das aktuelle Verhalten (Aktualisierung bei nächster Aktion/Neustart)?

## Anhang: Rohfunde Pass 1–3

## Pass 1: Klick-zu-Wirkung, Seiten-Übergänge, State-Sync, OS-Einstiege & Netzwerk/Auth-Resilienz

### Auswertung `AUTO-FUNC-PRESCAN` (Pass-1-Regeln)

* **`[TODO / FIXME / HACK]` (0 Treffer)**, **`[Force-Unwrap Kotlin/Swift]` (0 Treffer)**, **`[Non-Null Assertion Dart/TS]` (0 Treffer):** Geprüft, kein Fund.

* **`[Empty Handler]` (3 Treffer):** `src/data/pendingDelete.js:29` (`onChange = () => {}`), `src/platform/native.js:9` (`onPause = () => {}`) und `src/sync/firebase.js:19` (`onReady = () => {}`) sind optionale Default-Callbacks. Geprüft: kein Fund.

* **`[Empty Catch]` (10 Treffer):** Alle 10 Stellen (`src/components/DateField.jsx:118`, `src/platform/files.js:44`, `src/platform/haptics.js:12`, `src/platform/haptics.js:21`, `src/platform/native.js:30`, `src/platform/native.js:42`, `src/platform/theme.js:24`, `src/platform/theme.js:32`, `src/storage/preferencesAdapter.js:16`, `src/sync/useSync.js:140`) sind bewusste Fallbacks für optionale Plattform-/Browser-APIs ohne Datenverlustrisiko. Geprüft: kein Fund.

### Funde Pass 1

#### `FG-001` · `[Belegt]` · Doppel-Klick auf «Nur 18 g» speichert zwei Einträge *(bekannt: P2-02)*

* **Wo:** `src/screens/ShotScreen.jsx` (`ShotScreen`, `.quick-btn`) und `src/screens/BeanDetailScreen.jsx` (`BeanDetailScreen`, `quick(...)`)

* **Zitat:**
  `onClick={() => quick({ bean, dose: form.dose, drink: form.drink, maker: form.maker, drinker: form.drinker })}` (`ShotScreen.jsx`)

* **Auswirkung:** Weder der Knopf noch `useQuickEntry` besitzen eine Sperre oder einen kurzen Cooldown. Zwei schnelle Tipps auf «Nur 18 g» legen zwei separate «Nur Verbrauch»-Einträge an und ziehen die Dosis doppelt vom Vorrat ab; «Rückgängig» im Toast entfernt dann nur den zweiten Eintrag.

#### `FG-002` · `[Belegt]` · Doppeltipp auf «Bezug speichern» bestätigt «Ertrag unverändert» ungelesen *(bekannt: P2-01)*

* **Wo:** `src/screens/ShotScreen.jsx` (`ShotScreen`, `.save-bar`) & `src/components/CheckPanel.jsx` (`CheckPanel`)

* **Zitat:**
  `<button type="button" className="btn primary" onClick={onOk}>{t('shot.check.ok')}</button>` (`CheckPanel.jsx`)

* **Auswirkung:** Ist der Ertrag noch nicht berührt (`yieldTouched === false`), ersetzt der erste Tipp auf «Bezug speichern» die Knöpfe in `.save-bar` sofort durch `CheckPanel`. Dort liegt der primäre Knopf «Stimmt so» (`onOk`) rechts an derselben Bildschirmposition wie zuvor «Bezug speichern». Ein versehentlicher Doppeltipp bestätigt die Plausibilitätsfrage ungelesen und speichert den ungewichteten Ertrag.

#### `FG-003` · `[Belegt]` · «Rückgängig» bei «Nur Verbrauch» löscht direkt statt 5 s Vormerkung *(bekannt: P2-09)*

* **Wo:** `src/components/useQuickEntry.js` (`useQuickEntry`) & `src/data/useBarista.js` (`actions.saveQuick`, `actions.removeQuick`)

* **Zitat:**
  `action: { label: t('common.undo'), onClick: () => { actions.removeQuick(id); haptic.light(); toast(t('quick.undone')); } }` (`useQuickEntry.js`)

* **Auswirkung:** «Nur Verbrauch» schreibt sofort in die echten Daten (`saveQuick`). Der Sync-Timer in `useSync.js` lädt Änderungen nach 1,2 s hoch. Tippt der Nutzer innerhalb der 5-Sekunden-Frist (aber nach > 1,2 s) auf «Rückgängig», löscht `removeQuick` den Eintrag direkt und erzeugt einen Löschmarker – der Eintrag war also bereits kurzzeitig auf dem anderen Handy sichtbar, statt wie beim regulären Löschen (`pendingDelete`) erst nach 5 s wirksam zu werden.

#### `FG-004` · `[Belegt]` · Android-Zurücktaste beim Bezug-Bearbeiten verwirft Änderungen still und landet auf falschem Tab *(bekannt: P3-15, erweitert)*

* **Wo:** `src/App.jsx` (`AppBody`, `backRef.current`)

* **Zitat:**
  `if (editShot) { setEditShot(null); return true; }` (`App.jsx`)

* **Auswirkung:** Beim Bearbeiten eines Bezugs aus dem Verlauf oder der Bohnen-Seite führt die Android-Zurücktaste nicht `endEdit()` aus, sondern setzt lediglich `editShot` auf `null`. Dadurch gehen ungespeicherte Änderungen ohne Warnung oder Rückgängig verloren, und der Nutzer landet auf dem leeren/neuen `shot`-Tab statt auf dem Ausgangs-Tab (`editFrom`, z. B. Verlauf).

#### `FG-005` · `[Belegt]` · Schliessen von Formular-Sheets verwirft getippte Eingaben still *(bekannt: P3-16)*

* **Wo:** `src/screens/BeansScreen.jsx` (`BeansScreen`, `close`) & `src/screens/MoreScreen.jsx` (`MoreScreen`, `setDevice(null)`)

* **Zitat:**
  `const close = () => { setEditing(null); setIgnoreDupe(false); };` (`BeansScreen.jsx`)

* **Auswirkung:** Wischen nach unten, Tippen auf den dunklen Hintergrund, ✕ oder die Android-Zurücktaste schliesst die Formulare «Neue Bohne», «Bohne bearbeiten» und «Gerät bearbeiten» sofort, ohne Schutz vor versehentlichem Verlust bereits eingetippter Daten.

#### `FG-006` · `[Belegt]` · Kein sichtbarer Zurück-Knopf auf Verlauf/Auswertung nach Sprung von Bohnen-Seite *(bekannt: P3-20)*

* **Wo:** `src/screens/HistoryScreen.jsx` (`HistoryScreen`) & `src/screens/AnalysisScreen.jsx` (`AnalysisScreen`)

* **Zitat:**
  `{tab === 'history' && <HistoryScreen clearIntent="{clearIntent}" intent="{intent}" onEdit="{startEdit}" {...screenProps}/>}` (`App.jsx`)

* **Auswirkung:** Springt man von `BeanDetailScreen` über «Alle Bezüge» oder «Einstellweg und was gewirkt hat» in den Verlauf oder die Auswertung, speichert `App.jsx` den Rückweg in `trail` für die Android-Zurücktaste, reicht `goBack` aber nicht an `HistoryScreen` oder `AnalysisScreen` weiter. Auf dem Bildschirm selbst fehlt ein sichtbarer Zurück-Knopf.

#### `FG-007` · `[Belegt]` · Korrigiertes Röstdatum aktualisiert `updatedAt` der Bezüge nicht – Sync überträgt es nicht *(bekannt: P2-03)*

* **Wo:** `src/data/useBarista.js` (`actions.saveBean`)

* **Zitat:**
  `return { ...s, batchId: batch?.id ?? null, daysSinceRoast: batch ? daysSince(batch.roastDate, s.createdAt) : null };` (`useBarista.js`)

* **Auswirkung:** Ändert man beim Bearbeiten einer Bohne das Röstdatum, berechnet `saveBean` zwar `daysSinceRoast` aller zugehörigen Bezüge lokal neu, erhöht aber deren `updatedAt` nicht. `pendingPushes` in `src/sync/merge.js` erkennt diese Bezüge daher nicht als geändert (`pushed[key] < ts` ist falsch), sodass das andere Handy dauerhaft die alten «Tage seit Röstung» behält.

#### `FG-008` · `[Belegt]` · Bleibt die App über Mitternacht offen, aktualisieren sich Tagesgrenzen nicht automatisch

* **Wo:** `src/screens/HistoryScreen.jsx` (`HistoryScreen`, `groups`), `src/screens/ShotScreen.jsx` (`freshDays`) & `src/screens/BeanDetailScreen.jsx` (`days`)

* **Zitat:**
  `const k = dayText(t, locale, s.createdAt);` (`HistoryScreen.jsx`)

* **Auswirkung:** «Heute»/«Gestern» im Verlauf (`isToday`, `dayText`) sowie «Tage seit Röstung» (`daysSince`) werden nur beim Rendern mit `Date.now()` berechnet; es gibt keinen Mitternachts-Timer oder `visibilitychange`-Re-Render für Datumswechsel. Bleibt die App über Mitternacht geöffnet, stimmen «Heute», Tageskarten und «Tage seit Röstung» erst nach einer Nutzerinteraktion oder einem Neustart.

### Bedingte Prüfungen Pass 1 (Status)

* **OS-Einstiege (Deep Links / Berechtigungen):** Keine Deep Links, Push-Mitteilungen oder Widgets vorhanden (gemäss Steckbrief). Fehler beim Schreiben in `Documents/Barista` auf älteren Android-Versionen werden abgefangen und unter Mehr → Sicherung gemeldet (`file.failed`).

* **Netzwerk-, Auth- & Sync-Resilienz:** Firebase Auth + Firestore offline-first sauber entkoppelt; `fullPull` nach `resetAll`/`replaceAll` verhindert Überschreiben neuerer Server-Daten. `lastSync` wird bei jedem `onReady`/`onDocs` in `prefs` geschrieben (bekannt: `O5 Schritt 1` in `docs/backlog.md`).

* **Kauf & Abo:** N/A (gemäss Steckbrief).

* **Zeitgesteuertes & Hintergrund:** Snapshots (1×/Tag, max. 7) und `Documents/Barista` (1×/Woche, max. 4) holen nach langer Pause genau einmal nach; `pendingDelete` flusht bei `visibilitychange` und Android `pause`; `awake.js` gibt den Bildschirm nach 3 Min. Inaktivität oder Tab-Wechsel frei.

## Pass 2A: Zahlen-Konsistenz, Arithmetik, Clamping, 4-Fälle-Stresstest & Formel-Spiegel

### Auswertung `AUTO-FUNC-PRESCAN` (Pass-2A-Regeln)

* **`[Implizite Locale (Zahl/Datum)]` (0 Treffer):** Keine impliziten Locale-Formatierungen im Pre-Scan; manueller Check von `exportImport.js` ergab jedoch eine inkonsistente Punkt-/Komma-Serialisierung in der CSV (`FG-012`).

* **`[Clamping / Capping]` (55 Treffer):** Alle 55 Stellen wurden geprüft:

  * **Visuelle Deckelungen & SVG-Achsen (OK):** `AnalysisCharts.jsx` (Achsen), `GrindChart.jsx` (Achsen), `MonthBars.jsx` (Skala), `BeansScreen.jsx:144` (`Math.min(100, ...)` für `.stock-bar`), `Sheet.jsx:39` / `sheetDrag.js:18` (Drag-Offset).

  * **Gewollte Domänen-Grenzen (OK):** `Stepper.jsx:28` (Eingabegrenzen), `coffee.js:188,192,194,195` (Mühlen-/Temperatur-/Zeitgrenzen), `coffee.js:277` (`Math.max(0, ...)` für Vorrat gemäss Steckbrief), `profile.js:108,117,119,130` (Altersanpassung max. ±3 Stufen), `MoreScreen.jsx:142,143` (`yieldMin <= yieldMax`), `sync/*` (Zeitstempel-Monotonie).

### Funde Pass 2A

#### `FG-009` · `[Belegt]` · Zukünftiges Röstdatum per Tastatur möglich – verletzt Invariante «Tage seit Röstung ≥ 0» *(bekannt: P2-05)*

* **Wo:** `src/components/DateField.jsx` (`textToIso`, `DateField`)

* **Zitat:**
  `if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;` (`DateField.jsx`)

* **Auswirkung:** Das Prop `max={todayIso()}` wird nur an `<input type="date">` weitergereicht, aber nicht in `textToIso` geprüft. Tippt man ein zukünftiges Datum ein (z. B. morgen), wird es akzeptiert und gespeichert. `daysSince()` liefert dann negative Werte (`< 0`), was die harte Invariante aus dem Steckbrief verletzt.

#### `FG-010` · `[Belegt]` · Prozentanteile in `ShareBar` können 99 % oder 101 % ergeben *(bekannt: P2-04)*

* **Wo:** `src/components/ShareBar.jsx` (`ShareBar`, `pct`)

* **Zitat:**
  `const pct = (n) => Math.round((n / sum) * 100);` (`ShareBar.jsx`)

* **Auswirkung:** Jeder der drei Anteile («zu frisch», «Sweet Spot», «zu alt») wird einzeln gerundet. Bei z. B. 1 / 1 / 1 Bezügen ergibt das 33 % + 33 % + 33 % = 99 %, bei 2 / 2 / 2 mit anderer Verteilung (z. B. 1 / 3 / 3 → 14 % + 43 % + 43 % = 100 %, aber 5 / 5 / 5 → 99 %, oder 3 / 3 / 2 → 38 % + 38 % + 25 % = 101 %) stimmt die Summe nicht mit 100 % überein.

#### `FG-011` · `[Belegt]` · Duplizierte Monats-Aggregation mit unterschiedlicher Zeitgrenze

* **Wo:** `src/data/extras.js` (`monthlySummary`) & `src/data/trends.js` (`monthlySeries`) & `src/screens/AnalysisScreen.jsx`

* **Zitat:**
  `const list = filterShots(shots, { person }).filter((s) => s.createdAt <= now);` (`trends.js`)

* **Auswirkung:** `AnalysisScreen.jsx` ruft für dieselbe Monatskarte sowohl `monthlySeries` (`trends.js`) als auch `monthlySummary` (`extras.js`) auf. Beide gruppieren Bezüge nach Monat und rechnen Kosten/Tassen neu, aber `monthlySeries` schliesst Einträge mit `createdAt > now` aus, während `monthlySummary` diese einschliesst. Bei leicht vorgehender Uhr des anderen Handys können Balken und Monats-Zusatzzeile voneinander abweichen.

#### `FG-012` · `[Belegt]` · CSV-Export mischt Dezimalpunkt (Ratio) mit Dezimalkomma *(bekannt: P3-18, Teil Zahlen)*

* **Wo:** `src/data/exportImport.js` (`toShotsCsv`)

* **Zitat:**
  `num(s.dose), num(s.yield), s.quick ? '' : formatRatio(s.yield / s.dose), s.time,` (`exportImport.js`)

* **Auswirkung:** `toShotsCsv` formatiert alle numerischen Werte bewusst mit Dezimalkomma für deutschsprachiges Excel (`num()`), schreibt das Verhältnis via `formatRatio()` jedoch mit Punkt (`1:2.2` statt `1:2,2`).

#### `FG-013` · `[Belegt]` · `reorder` rechnet Tage seit erstem Bezug ohne Kalendertag-/DST-Ausgleich

* **Wo:** `src/data/analysis.js` (`reorder`)

* **Zitat:**
  `const since = Math.floor((now - Math.min(...list.map((s) => s.createdAt))) / DAY) + 1;` (`analysis.js`)

* **Auswirkung:** Während `cupsPerDay` und `costOutlook` (`trends.js`) mit `daysBetween` (Mitternacht-zu-Mitternacht, gerundet gegen Sommerzeit-Sprünge) rechnen, nutzt `reorder` (`analysis.js`) rohe Millisekunden und `Math.floor`. Ein erster Bezug vor 6 Tagen abends um 22:00 Uhr zählt heute um 08:00 Uhr bei `cupsPerDay` als 7 Tage (Karte sichtbar), bei `reorder` aber als 6 Tage (`< MIN.reorderDays`, Karte fehlt).

#### `FG-014` · `[Belegt]` · `yieldWindow` wirft TypeError bei fehlendem `recipe` *(bekannt: P2-11)*

* **Wo:** `src/data/coffee.js` (`yieldWindow`)

* **Zitat:**
  `return { min: round((recipe.yieldMin / base) * d), max: round((recipe.yieldMax / base) * d) };` (`coffee.js`)

* **Auswirkung:** Drei Zeilen zuvor wird `recipe?.dose` defensiv mit Optional Chaining gelesen, aber `recipe.yieldMin` und `recipe.yieldMax` ohne `?.`. Wird `yieldWindow` für Espresso ohne `recipe`-Objekt aufgerufen, stürzt die Funktion mit einem TypeError ab.

### Konkreter 4-Fälle-Zahlen-Stresstest & Klartext-Formeln

#### 1. Vorrat (`stockLeft` in `src/data/coffee.js`)

* **Klartext-Formel:** `left = max(0, round(Packungsgrösse - Summe(Dosis aller Bezüge dieser batchId)))`; `shots = floor(left / Standarddosis)` (oder `null`, falls Packungsgrösse fehlt/0).

* **Fall A (Leer/Null):** Packung 250 g, 0 Bezüge → `used = 0`, `left = 250 g`, `shots = floor(250/18) = 13`. Packung 0 g / leer → `null`. (OK)

* **Fall B (Normalfall):** Packung 250 g, 10 Bezüge à 18 g → `used = 180`, `left = 70 g`, `shots = floor(70/18) = 3` → `stockLow` greift (`<= 3`). (OK)

* **Fall C (Übererfüllung/Extremwert):** Packung 250 g, 15 Bezüge à 18 g → `used = 270`, `grams - used = -20` → `left = 0 g`, `shots = 0`. Entspricht exakt der Invariante im Steckbrief («zeigt die App 0 g und die Packung gilt als leer»). (OK)

* **Fall D (Gegenbewegung/Grenze):** 1 Bezug (18 g) wird gelöscht → solange 5 s vorgemerkt (`hidePending`), rechnet `stockLeft` sofort ohne diesen Bezug (`left` steigt um 18 g); bei «Rückgängig» sofort wieder −18 g. (OK)

#### 2. Ertragsfenster (`yieldWindow` in `src/data/coffee.js`)

* **Klartext-Formel:** Ristretto: `[round0.5(Dosis × 1.0), round0.5(Dosis × 1.7)]`; Lungo: `[round0.5(Dosis × 3.0), round0.5(Dosis × 4.0)]`; alle anderen Getränke: `[round0.5(yieldMin / RezeptDosis × Dosis), round0.5(yieldMax / RezeptDosis × Dosis)]`.

* **Fall A (Leer/Null):** `dose = 0` → Fallback auf `recipe?.dose || 18` → `[36, 45]`. Bei `recipe = null` → TypeError (`FG-014`).

* **Fall B (Normalfall):** Espresso, Dosis 18 g, Standardrezept (18 g → 36–45 g) → `[36, 45]`. Ristretto 18 g → `[18, 30.5]`. Lungo 18 g → `[54, 72]`. (OK)

* **Fall C (Extremwert):** Dosis 20 g, Standardrezept (18 g → 36–45 g) → `[40, 50]`. (OK)

* **Fall D (Grenze):** `out = 36` → `flowStatus = 'ok'`; `out = 35.5` → `'low'`; `out = 45` → `'ok'`; `out = 45.5` → `'high'`. (OK)

#### 3. Kosten pro Tasse (`costPerShot` in `src/data/coffee.js`) & Jahreshochrechnung (`costOutlook` in `src/data/trends.js`)

* **Klartext-Formel:** `costPerShot = (Packungspreis / Packungsgrösse) × Dosis` (sonst `null`). `costOutlook.perYear = round((Summe Kosten letzte min(90, TageSeitErstem) Tage / Tage) × 365)` ab 28 Tagen.

* **Fall A (Leer/Null):** Preis = 0 oder Grösse = 0 → `null` (keine Division durch 0). 0 Bezüge → `costOutlook = null`. (OK)

* **Fall B (Normalfall):** CHF 15.00 / 250 g × 18 g = `1.08` (`CHF 1.08`). (OK)

* **Fall C (Extremwert):** 250 g Packung, Preis 100 CHF, Dosis 30 g → `12.00`. (OK)

* **Fall D (Grenze):** Eintrag am 31.12. 23:59 vs. 01.01. 00:00 → `inYear` trennt sauber nach lokalem `getFullYear()`. (OK)

#### 4. Frische-Anteile (`freshShare` in `src/data/trends.js` + `ShareBar.jsx`)

* **Klartext-Formel:** Zählt alle Bezüge mit bekanntem Röstdatum (ab 5 Bezügen) in `early` (`young`/`resting`), `sweet` (`sweet`), `late` (`aging`/`old`); `ShareBar` zeigt `round(n / sum × 100) %`.

* **Fall A (Leer/Null):** < 5 Bezüge → `null` (Karte ausgeblendet). (OK)

* **Fall B (Normalfall):** 2 early, 6 sweet, 2 late → 20 %, 60 %, 20 % = 100 %. (OK)

* **Fall C (Rundungsgrenze):** 3 early, 3 sweet, 2 late (Summe 8) → `round(37.5) = 38 %`, `38 %`, `25 %` → Summe **101 %** (`FG-010`).

* **Fall D (Gegenbewegung):** Bezug mit `daysSinceRoast < 0` (via `FG-009`) hat `level = 'future'` → landet fälschlicherweise im `else`-Zweig `early` (`'zu frisch'`)!

## Pass 2B: Listen-Logik, Entitäten-Semantik, CRUD-Kaskaden, Eingaben & Backup/Migration

### Klartext-Listenregeln (alle Haupt-Listen)

* **Verlauf (`HistoryScreen.jsx`):** Filtert `data.shots` nach `person` (`role: 'any'`: Macher oder Trinker) und `bean`, sortiert absteigend nach `createdAt`, paginiert in 30-Tage-Etappen (mind. 20 Bezüge, immer ganze Tage via `shotsUpToStage`), gruppiert nach lokalem Kalendertag (`dayText`) und trennt pro Tag vollständige Bezüge (`full`) von «Nur Verbrauch» (`quick`, ab 2 Einträgen aufklappbar).

* **«Noch bewerten»-Band (`HistoryScreen.jsx` / `beanStats.js`):** Filtert `data.shots` nach aktivem Bohnenfilter, `!s.quick`, `!isRated(s)`, `ratesIt(s, me, { synced })` und `!isToday(s.createdAt)` (heutige offene Bezüge stehen als «wartet» direkt in der Zeile), sortiert absteigend nach `createdAt`.

* **Bohnenliste «Zuletzt» (`BeansScreen.jsx` / `beanStats.js`):** Trennt aktive und archivierte Bohnen; sortiert absteigend nach letztem Bezug (`lastUse`), Tie-Breaker jüngstes Röstdatum (`currentBatch`), dann `createdAt`.

* **Bohnenliste «Beste» (`BeansScreen.jsx` / `extras.js`):** Beinhaltet aktive und archivierte Bohnen (filterbar nach `person`, `role: 'drink'`); Gruppe `ranked` (≥ 3 Noten) sortiert nach Durchschnitt der besten 3 Noten absteigend, Tie-Breaker Anzahl Noten; Gruppe `few` (< 3 Noten) sortiert nach Anzahl Noten absteigend, Tie-Breaker `createdAt`.

* **Beste Bezüge (`BeanDetailScreen.jsx` / `beanStats.js`):** Top 3 bewertete Bezüge der Bohne (gefiltert nach `person`, `role: 'any'`), sortiert nach `rating` absteigend, Tie-Breaker `createdAt` absteigend.

* **Röstungen (`BeanDetailScreen.jsx` / `coffee.js`):** Alle `batches` einer Bohne, sortiert absteigend nach `roastDate` (bzw. `toIso(createdAt)` bei unbekanntem Datum), Tie-Breaker `createdAt` absteigend.

### Funde Pass 2B

#### `FG-015` · `[Belegt]` · CSV-Export unterschlägt «Sauer und bitter zugleich» (`channel`) und lässt Bewertungsskala offen *(bekannt: P3-18)*

* **Wo:** `src/data/exportImport.js` (`toShotsCsv`)

* **Zitat:**
  `s.balance == null ? '' : s.balance, s.rating, s.note, t(s.quick ? 'quick.title' : 'csv.shot'),` (`exportImport.js`)

* **Auswirkung:** Beim CSV-Export fehlt das Feld `channel` («Sauer und bitter zugleich») vollständig – ein Bezug, der nur damit bewertet wurde, erscheint in Excel mit leerem Regler und leerer Note. Zudem steht `rating` als reine Zahl (1–5) unter der Spalte «Bewertung» ohne Hinweis auf die 5er-Skala (im Gegensatz zur Spalte `Regler (−2 bis 2)`).

#### `FG-016` · `[Belegt]` · Monatsbalken zeigen über den Jahreswechsel kein Jahr auf der Achse *(bekannt: P3-19)*

* **Wo:** `src/components/MonthBars.jsx` (`MonthBars`)

* **Zitat:**
  `<span className="bar-label">{months.length > 6 ? name(m, 'narrow') : name(m, 'short')}</span>` (`MonthBars.jsx`)

* **Auswirkung:** Die Balkenbeschriftungen zeigen nur den Monatsnamen (`short` bzw. `narrow` ab 7 Monaten). Über den Jahreswechsel (z. B. Dez → Jan) ist auf der Achse nicht erkennbar, wo das neue Jahr beginnt; das Jahr erscheint erst beim Antippen eines einzelnen Balkens oben im Titel.

#### `FG-017` · `[Belegt]` · JSON-Sicherung enthält keine Handy-Einstellungen (`prefs`) *(bekannt: P2-06)*

* **Wo:** `src/data/exportImport.js` (`toBackupJson`) & `src/screens/MoreScreen.jsx` (`exportFile`)

* **Zitat:**
  `return JSON.stringify({ app: 'barista', schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), data }, null, 2);` (`exportImport.js`)

* **Auswirkung:** Die manuelle und wöchentliche JSON-Sicherung exportiert ausschliesslich `data`, aber keine Handy-Einstellungen (`prefs` wie Sprache, Theme, Vibration, Profil ohne Konto). Beim Umzug auf ein neues Handy müssen diese Einstellungen neu gewählt werden.

#### `FG-018` · `[Belegt]` · Fehlermeldung bei beschädigter Sicherung nennt keine Ursache *(bekannt: P2-10)*

* **Wo:** `src/data/exportImport.js` (`parseBackupJson`)

* **Zitat:**
  `} catch { return { error: 'err.broken' }; }` (`exportImport.js`)

* **Auswirkung:** Schlägt `migrate(obj.data)` beim Einlesen einer Sicherungsdatei fehl, fängt `parseBackupJson` jeden Fehler pauschal ab und meldet nur `'err.broken'` («Die Datei ist beschädigt und lässt sich nicht einlesen.»), ohne Hinweis darauf, welches Feld oder welcher Abschnitt fehlerhaft ist.

### Geprüft ohne Fund (Pass 2B)

* **CRUD-Kaskaden:** `deleteBean` entfernt die Bohne samt allen zugehörigen Bezügen und räumt `lastBeanId` auf; mit Bezügen ist das Löschen erst im Archiv möglich. Geräte werden nur ausgemustert (`retired`), nie gelöscht; aktive Geräte sind geschützt (`MoreScreen.jsx`, `useBarista.js`).

* **Eingabe-Randfälle:** `Stepper.jsx` und `BatchExtras.jsx` akzeptieren sowohl Punkt als auch Komma (`.replace(',', '.')`) sowie das typografische Minus (`−`); leere oder nur aus Leerzeichen bestehende Bohnen-/Gerätenamen werden per `.trim()` blockiert.

* **Migration & Sync-Schutz:** `migrate()` in `src/data/model.js` hebt Schema 1–7 idempotent auf Schema 8 (inkl. `to5` für alte 1–10-Noten und `roastDate: null`), `validateImport` blockiert fremde Dateien und neuere Schema-Versionen.

## Pass 3: Wording, Bedeutungs-Wahrheit, Terminologie, Schweizer «ss» & Lokalisierung

### Auswertung `AUTO-FUNC-PRESCAN` (Pass-3-Regeln)

* **`[SZ (Eszett, inkl. Escapes)]` (2 Treffer):** `src/data/names.js:11` (`.replace(/ß/g, 'ss')` für die Normalisierung von Nutzereingaben) und `src/i18n/de.js:1` (Kommentar). Keine «ß» in sichtbaren UI-Texten. Geprüft: kein Fund.

* **`[Hardcoded UI Text (Web/XML)]` (1 Treffer):** `index.html:9` (`<title>Barista</title>`). App-Eigenname. Geprüft: kein Fund.

* **`[Plural Hack (e)/(n) in Texten]` (23 Treffer):** Alle 23 Treffer sind JavaScript-Arrow-Functions (`(n) => ...`, `(s) => ...`), keine sichtbaren Texte. Pluralisierung in `i18n.jsx` über `.one`-Schlüssel sauber gelöst. Geprüft: kein Fund.

### Funde Pass 3

#### `FG-019` · `[Belegt]` · Doppelter Schlüssel `who.title` überschreibt «Wer bist du?» mit «Für wen?» *(bekannt: P3-01)*

* **Wo:** `src/i18n/de.js` & `src/i18n/en.js` (`who.title`), verwendet in `src/components/WhoAmI.jsx` & `src/screens/MoreScreen.jsx`

* **Zitat:**
  `'who.title': 'Für wen?',` (`src/i18n/de.js`)

* **Auswirkung:** In beiden Sprachdateien existiert `who.title` doppelt: weiter oben als `'Wer bist du?'` / `'Who are you?'`, am Dateiende als `'Für wen?'` / `'Who is it for?'`. Der zweite Eintrag überschreibt den ersten, sodass beim ersten Start ohne Konto (`WhoAmI.jsx`) und unter Mehr → Konto (`MoreScreen.jsx`) fälschlicherweise «Für wen?» statt «Wer bist du?» steht.

#### `FG-020` · `[Belegt]` · Grammatikfehler in Konto- und Import-Texten *(bekannt: P3-03)*

* **Wo:** `src/i18n/de.js` (`sync.unavailable`, `more.importSummary`)

* **Zitat:**
  `'sync.unavailable': 'Der Sync gibt es nur in der installierten App, nicht in der Vorschau.',` (`src/i18n/de.js`)

* **Auswirkung:** In `sync.unavailable` steht «Der Sync gibt es» statt «Den Abgleich gibt es» (Akkusativ). In `more.importSummary` steht «Die Sicherung enthält … Es ersetzt alle Daten» statt «Sie ersetzt alle Daten» (falsches Genus).

#### `FG-021` · `[Belegt]` · Unklares Bezugswort «Sie lernt mit» beim Startvorschlag *(bekannt: P3-04)*

* **Wo:** `src/i18n/de.js` (`start.how.rule`)

* **Zitat:**
  `'Reine Faustregel, weil es noch keine ähnliche Bohne mit guten Bezügen gibt. Sie lernt mit, sobald du bewertest.'` (`src/i18n/de.js`)

* **Auswirkung:** Grammatisch bezieht sich «Sie» auf «Faustregel» (oder «Bohne»), gemeint ist jedoch «Die App lernt mit».

#### `FG-022` · `[Belegt]` · Terminologie-Bruch «Shot» statt «Bezug» *(bekannt: P3-05)*

* **Wo:** `src/i18n/de.js` (`intro.hint.title`, `fresh.young.text`) & `src/knowledge/de.js` (`roast`, `taste`)

* **Zitat:**
  `'intro.hint.title': 'Hinweis für den nächsten Shot',` (`src/i18n/de.js`)

* **Auswirkung:** Während die App durchgängig «Bezug» verwendet, taucht an einzelnen Stellen noch «Shot» bzw. «Shots» auf (`intro.hint.title`, `fresh.young.text` sowie im Wissensteil).

#### `FG-023` · `[Belegt]` · Terminologie-Bruch «Sync», «Abgleich» und «Cloud» für dasselbe Konzept *(bekannt: P3-06)*

* **Wo:** `src/i18n/de.js` (`sync.unavailable`, `more.importSyncHint`, `sync.title`)

* **Zitat:**
  `'more.importSyncHint': 'Mit Sync: Danach lädt die App alles aus der Cloud neu.` (`src/i18n/de.js`)

* **Auswirkung:** Für die Synchronisation werden nebeneinander «Abgleich», «Sync» und «Cloud» verwendet, was die Oberfläche uneinheitlich macht.

#### `FG-024` · `[Belegt]` · Terminologie-Bruch «Gerät» statt «Handy» beim Import *(bekannt: P3-07)*

* **Wo:** `src/i18n/de.js` (`more.importSummary`)

* **Zitat:**
  `Es ersetzt alle Daten auf diesem Gerät ({curBeans} Bohnen, {curShots} Bezüge).'` (`src/i18n/de.js`)

* **Auswirkung:** Überall sonst in der App heisst es «Handy» (`sync.localOnly`, `more.onlyHere`, `more.deleteAllText`), nur in `more.importSummary` steht «Gerät» (was in Barista eigentlich Mühle/Maschine bezeichnet).

#### `FG-025` · `[Belegt]` · Abkürzungen in Beschriftungen («Temp.», «Temp», «{n} T») *(bekannt: P3-08)*

* **Wo:** `src/i18n/de.js` & `src/i18n/en.js` (`more.tempMin`, `more.tempMax`, `recipe.temp`, `coach.startV.rule`, `path.temperature`, `age.day`)

* **Zitat:**
  `'more.tempMin': 'Temp. tiefste', 'more.tempMax': 'Temp. höchste',` (`src/i18n/de.js`)

* **Auswirkung:** Mehrere Beschriftungen kürzen «Temperatur» als «Temp.»/«Temp» und «Tage» als «T» ab, entgegen dem Entscheid vom 2026-12-30 («Wörter nie trennen und nie abkürzen»).

#### `FG-026` · `[Belegt]` · Terminologie-Bruch «Zeit», «Startzeit» und «Brühzeit» *(bekannt: P3-09)*

* **Wo:** `src/i18n/de.js` (`shot.time`, `more.targetTime`, `check.timeOdd`)

* **Zitat:**
  `'more.targetTime': 'Startzeit',` (`src/i18n/de.js`)

* **Auswirkung:** Derselbe Wert (Bezugszeit in Sekunden) heisst am Bezug «Zeit», im Standardrezept «Startzeit» und in der Plausibilitätsprüfung «Brühzeit».

#### `FG-027` · `[Belegt]` · Uneinheitliche Geldformatierung in der Auswertung *(bekannt: P3-11)*

* **Wo:** `src/screens/AnalysisScreen.jsx` (`AnalysisScreen`)

* **Zitat:**
  `` t('cost.perYear', { money: `${data.currency || 'CHF'} ${cost.perYear}${cost.perYearPartial ? '*' : ''}` }) `` (`src/screens/AnalysisScreen.jsx`)

* **Auswirkung:** Gemäss Steckbrief wird Geld als `CHF 0.54` formatiert (`formatMoney`). In `AnalysisScreen.jsx` erscheint die Jahreshochrechnung ohne Nachkommastellen (`CHF 420`), der Durchschnitt pro Tasse trennt Währung (im Label `CHF pro Tasse`) und Zahl (`0.54`), und die Monatsbalken-Werte nutzen `money2` ohne Währung.

#### `FG-028` · `[Belegt]` · Englische Versionszeile enthält veraltetes «prototype 0.2» doppelt

* **Wo:** `src/i18n/en.js` (`more.version`), gerendert in `src/screens/MoreScreen.jsx`

* **Zitat:**
  `'more.version': 'Barista · prototype 0.2',` (`src/i18n/en.js`)

* **Auswirkung:** `MoreScreen.jsx` hängt automatisch `· {__APP_VERSION__} · Build {__BUILD__}` an `t('more.version')` an. Auf Deutsch steht sauber `Barista · 0.2.0 · Build …`, auf Englisch dagegen `Barista · prototype 0.2 · 0.2.0 · Build …`.

#### `FG-029` · `[Belegt]` · Hinweis `advice.sourLow` empfiehlt weiterhin WDT und Leveler

* **Wo:** `src/i18n/de.js` & `src/i18n/en.js` (`advice.sourLow`)

* **Zitat:**
  `WDT und Leveler nutzen, Frische der Bohne prüfen, noch nicht am Mahlgrad drehen.'` (`src/i18n/de.js`)

* **Auswirkung:** Laut Entscheid vom 2026-12-27 werden WDT und Leveler im Alltag nicht mehr erfasst und genutzt; der Hinweis nennt beide noch ausdrücklich als Massnahme.

#### `FG-030` · `[Belegt]` · Verwaiste Übersetzungsschlüssel in `de.js` und `en.js` *(bekannt: P3-02)*

* **Wo:** `src/i18n/de.js` & `src/i18n/en.js` (u. a. `tag.*`, `csv.tags`, `check.balanceTag`, `shot.otherBeans`, `shot.ratingMissing`, `toast.pickRating`, `sync.now`)

* **Zitat:**
  `'tag.sauer': 'sauer', 'tag.bitter': 'bitter', 'tag.adstringierend': 'adstringierend', 'tag.duenn': 'dünn',` (`src/i18n/de.js`)

* **Auswirkung:** Zahlreiche Texte aus früheren Versionen (z. B. gestrichene Geschmacks-Tags, alte 1–10-Bewertungs-Hinweise) liegen unbenutzt in beiden Sprachdateien und erschweren die Pflege.