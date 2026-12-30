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

---

## Pass 1

Klick zu Wirkung, Seitenwechsel, Abgleich zwischen Bildschirmen, Einstiege vom Handy, Netz und Anmeldung, Hintergrund. Geprüft am 2026-12-30 auf `audit/func-2027-q1`, kein App-Code verändert.
Massstab: bestätigter Steckbrief (oben), `docs/entscheidungen.md`, `docs/backlog.md` (Abschnitt G). `CLAUDE.md` und `docs/ui-standards.md` gibt es im Repo nicht.

**Wie geprüft**
- Jede Interaktion im Code verfolgt: Knopf → Handler → `actions.*` in `useBarista` → `trackChanges` → Speicher und Sync, dazu Rückweg (`goTo`, `trail`, `pushLayer`).
- Nachweis-Klicktests (Playwright, Handygrösse 360 × 740, de-CH, Zürich-Zeit) in `/tmp/audit/tests/proof.spec.js`, ausserhalb des Repos. Sie laufen gegen den gebauten Stand (`vite build`). Kurz «Klicktest A» usw.
- Abgleich-Logik mit einem kleinen Node-Skript (`/tmp/audit/node/import-tomb.mjs`) gegen `sync/merge.js` geprüft.
- Unit-Tests danach weiterhin grün (265 von 265).
- Vor-Prüfung (Repo-Suche statt `AUTO-FUNC-PRESCAN`): Es gibt kein `TODO`/`FIXME` in `src/`, keinen leeren Klick-Handler und kein leeres `catch` ohne Grund. Alle `catch` haben einen Rückgabewert oder einen Kommentar. Force-Unwraps gibt es in JS nicht.

### Funde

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

### Bewertung nach Punkten des Playbooks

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

### Für spätere Passes vorgemerkt (ohne ID, gehört nicht zu Pass 1)
- Pass 2B (Kaskaden): «Beispieldaten entfernen» löscht nur Einträge mit `demo: true`. Ein eigener Bezug auf einer Beispiel-Bohne bleibt ohne Bohne zurück und wird abgeglichen, die Bohne aber nicht (`useBarista.js` `removeDemo`, `merge.js` überspringt `demo`).
- Pass 3 (Texte): Der Sicherungs-Hinweis nutzt `backup.ago` auch für 1 Tag («vor 1 Tagen»), obwohl `backup.ago.one` existiert. Der Anmelde-Bildschirm zeigt den rohen Firebase-Code in Klammern (`LoginScreen.jsx`).
- Tastatur (Guide 1, Gerätetest): P1-19 und P1-20 (Ertrag hinter der Tab-Leiste nach «Korrigieren») sind ohne Gerät nicht beurteilbar. `fix()` scrollt erst und fokussiert dann, die Tastatur kommt danach. `MainActivity.java` verkleinert die WebView ab Android 15 um die Tastatur.

### Geprüfte Dateien (59)
`src/App.jsx`, `src/data/useBarista.js`, `src/data/pendingDelete.js`, `src/data/quick.js`, `src/data/historyPages.js`, `src/data/exportImport.js`, `src/data/who.js`, `src/data/extras.js` (Sicherungen, Vorrat knapp), `src/data/coach.js` (`backupDue`, `recentUnrated`, `pickCoach`), `src/data/coffee.js` (Datum, `daysSince`), `src/sync/useSync.js`, `src/sync/merge.js`, `src/sync/syncState.js`, `src/sync/firebase.js`, `src/sync/accounts.js`, `src/storage/storage.js`, `src/storage/preferencesAdapter.js`, `src/storage/localStorageAdapter.js`, `src/platform/backStack.js`, `src/platform/native.js`, `src/platform/awake.js`, `src/platform/files.js`, `src/screens/ShotScreen.jsx`, `src/screens/HistoryScreen.jsx`, `src/screens/BeansScreen.jsx`, `src/screens/BeanDetailScreen.jsx`, `src/screens/AnalysisScreen.jsx` (Verdrahtung, Filter, Auftrag), `src/screens/MoreScreen.jsx`, `src/screens/KnowledgeScreen.jsx` (Navigation), `src/components/Toast.jsx`, `src/components/Sheet.jsx`, `src/components/SubPage.jsx`, `src/components/GoRow.jsx`, `src/components/CheckPanel.jsx`, `src/components/useQuickEntry.js`, `src/components/QuickShotSheet.jsx`, `src/components/ShotDetailSheet.jsx`, `src/components/RateSheet.jsx`, `src/components/BeanPicker.jsx`, `src/components/PackEmptySheet.jsx`, `src/components/BatchSheet.jsx`, `src/components/DateField.jsx`, `src/components/Stepper.jsx`, `src/components/FilterBar.jsx`, `src/components/PrepSummary.jsx`, `src/components/CoachLine.jsx`, `src/components/InfoLink.jsx`, `src/components/NameMerge.jsx`, `src/components/MonthBars.jsx` (Klick), `src/components/when.js`, `src/components/LoginScreen.jsx`, `src/components/LoadErrorScreen.jsx`, `src/components/SyncSection.jsx`, `src/components/WhoAmI.jsx`, `src/components/OnboardingSheet.jsx`, `src/i18n/de.js` (betroffene Texte), `android/app/src/main/java/ch/yannic/barista/MainActivity.java`, `android/app/src/main/AndroidManifest.xml`, `e2e/app.spec.js` (als Vorlage für die Nachweis-Klicktests).

Zuletzt vergebene ID: **FC-019**
