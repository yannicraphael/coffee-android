# Funktions-, Logik- und Wording-Audit (Claude) · 2027-q1

Playbook: `docs/vorlagen/functional-audit-playbook.md` (v4.1). Branch: `audit/func-2027-q1` ab `origin/main` (Commit `8443732`).
Stand: **Pass 0 erledigt** (2026-12-30), Steckbrief von Yannic bestätigt. Nächster Schritt: Pass 1.
Fund-IDs `FC-001` ff. werden ab Pass 1 vergeben. Zuletzt vergebene ID: keine.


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

## Pass 0

### 0.1 Aufräumen
- `git fetch origin` gemacht, Branch `audit/func-2027-q1` neu ab `origin/main` angelegt (gab es noch nicht). Nichts auf `main` gepusht.
- `docs/func-audit-master.md` gibt es nicht. Darum nichts nach Backlog oder Entscheidungen übertragen und nichts gelöscht.
- Kein App-Code verändert.

### 0.2 Verbindliche Regeln aus der Doku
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

### 0.3 Erweiterter Domänen-Steckbrief (Entwurf; bestätigte Fassung steht zuoberst)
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

### 0.4 Test-Status
- **Unit-Tests (Vitest):** 28 Dateien, **265 Tests, alle grün** (`npx vitest run`, 1,9 s).
- **Klicktest (Playwright, `e2e/app.spec.js`):** 6 Abläufe × hell/dunkel = **12 Tests, alle grün** (nach `vite build`, 31 s). Abläufe: alle Bildschirme öffnen; Bezug speichern, bewerten, löschen, zurückholen; Kaffee für Paloma; Americano mit «Sauer und bitter zugleich»; Flat White mit Proteinmilch; Flat White nur mit Note.
- **CI auf GitHub:** Builds starteten am 2026-12-30 nicht (Abrechnung/Ausgabenlimit), lokal laufen beide Testarten.
- **Offensichtliche Lücken** (ohne eigenen Test):
  - `data/useBarista.js` (alle `actions.*`: Speichern, Bewerten, Löschen, Archivieren, Zusammenführen, Demo, Alles löschen) — höchste Lücke, weil hier `updatedAt` und Löschmarker entstehen.
  - `sync/useSync.js` (Ablauf Anmelden, Senden, Empfangen, Neustart); nur die reinen Teile `merge.js`/`syncState.js` sind getestet.
  - `data/batchInfo.js`, `platform/files.js` (Wochendatei, Teilen), `platform/backStack.js` (Zurücktaste), `components/useQuickEntry.js` («Nur 18 g»), `components/ratingText.js`.
  - Klicktest: kein Ablauf für Bohne anlegen/bearbeiten/archivieren, Packung leer, Sicherung speichern/einlesen, CSV, Doppelte Namen, Vergleich, Auswertung mit Daten, Zurücktaste, Anmelden/«Ohne Konto weiter», Ladefehler-Bildschirm, Englisch.

### 0.5 App-Inventar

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
