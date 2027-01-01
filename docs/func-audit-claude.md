# Funktions-, Logik- und Wording-Audit (Claude) · 2027-q1-2 (Folgeaudit)

Kleiner Folgeaudit nach `docs/vorlagen/functional-audit-playbook.md`, Guide 2. Branch `audit/func-2027-q1-2` ab `origin/main` `c18dbf7`. Kein App-Code geändert.

**Ohne Zweitprüfung:** Es gibt keinen Gemini-Bericht. Jeder Fund wird im Master (Pass 5) nur noch einmal kritisch am Code geprüft, nicht von einem zweiten Modell.

<!-- START STECKBRIEF FÜR GEMINI -->
## Bestätigter Domänen-Steckbrief (Barista, 2027-q1-2)
Bestätigt von Yannic am 2027-01-01. Massstab für alle Passes. Gemini prüft diesmal nicht mit.
- **Haupt-Entitäten:** Bohne (mit Röstungen/Packungen), Bezug (auch «Nur Verbrauch»), Gerät (Mühle, Maschine, Sieb; aktiv oder ausgemustert), Standardrezept, Person (Yannic, Paloma), Sicherung im Handy und als Datei. `[Doku: entscheidungen.md]`
- **Kennzahlen:** Note in fünf Wörtern (1–5), Regler sauer–bitter, Ratio, Fluss, Tage seit Röstung, Vorrat in g und Bezügen, Kosten pro Bezug = Preis der Packung × Dosis **(neu: eine Rechnung `shotCost`; Bohnenliste «ca. CHF … pro 18 g»)**, Tassen pro Tag, Anteil «Sehr gut/Top», Prozent-Anteile ergeben 100. `[Doku: entscheidungen.md 2026-12-31 Paket 2]`
- **Ziel-/Limit-Mechaniken:** Ertragsfenster Ristretto 1,0–1,7 ×, Lungo 3,0–4,0 ×, sonst Standardrezept 36–45 g bei 18 g; Vergleich mit ungerundeten Rändern. **(neu: keine Zeit-Toleranz mehr, «± 4 s» gestrichen.)** Vorrat: «leer» = 0 g, «bald leer» = weniger als eine Dosis, «knapp» = höchstens 3 Bezüge. **(neu: Ristretto/Lungo ohne eigenen Bezug mit Mitte des eigenen Fensters vorbelegt.)** `[Doku: entscheidungen.md Paket 2, 5, 8]`
- **Frische (neu):** mittlere Röstung bis Tag 28 im Sweet Spot, bis Tag 42 «wird älter» (wie Wissen, Espresso 7–28 Tage). `[Doku: entscheidungen.md Paket 4]`
- **Haupt-Listen & Perioden:** Verlauf (Tageskarten, Etappen à 30 Tage), «Noch bewerten», Bohnenliste (Zuletzt · Beste, Archiv), Röstungen, Beste Bezüge (**neu: «Ich» = nur selbst getrunkene**), Rangliste, Monatsbalken (**neu: Jahr beim ersten Balken und bei jedem Januar**), Auswertung (Einstellen, Geschmack, Verbrauch). **(neu: Verlauf, Auswertung, Bohnenliste merken Filter, Bereich, Sortierung und Scroll-Stelle, solange die App offen ist.)** `[Doku: entscheidungen.md Paket 6, UX 2026-12-31]`
- **Status-Übergänge:** Bezug: erfasst → bewertet → bearbeitet (**neu: auch Datum, Uhrzeit, Röstung; nie in der Zukunft**) → zum Löschen vorgemerkt (5 s Rückgängig) → gelöscht oder zurückgeholt. Bohne: aktiv → knapp/leer (**neu: «Packung leer?» nur dann**) → neue Packung oder archiviert → gelöscht. Fenster mit Getipptem: geschlossen → 5 s «Verworfen» mit «Rückgängig» → wieder offen mit allem Getippten. **(neu)** `[Doku: entscheidungen.md Paket 5, 6, 7, UX]`
- **Rollen:** zwei gleichberechtigte Personen. Mit Konto bestimmt das Konto die Person, ohne Konto «Wer bist du?». «Für wen?»: Noten, Tassen, Kosten beim Trinker, Einstellungen beim Macher. `[Doku]`
- **Sync-Grenzen:** Offline-first, Firebase Firestore, E-Mail/Passwort, Registrierung gesperrt. Abgeglichen: Bohnen, Bezüge, Geräte, gemeinsame Einstellungen. **(neu: Sicherung einlesen mit Abgleich holt Gelöschtes nicht zurück.)** `[Doku: Paket 3]`
- **Harte Invarianten:** Röstdatum und Zeitpunkt eines Bezugs nicht in der Zukunft; Tage seit Röstung ≥ 0; Vorrat nie unter 0 g (Überbezug = Packung leer, Abweichung erlaubt); Mahlgrad 1–60; Temperatur −4 bis +4; jeder Bezug gehört zu einer Röstung seiner Bohne; Note 1–5 oder leer; **(neu) Notiz höchstens 500 Zeichen, Name/Rösterei/Herkunft/Sorte höchstens 80, Ränder getrimmt.** `[Doku: Paket 1, 5]`
- **Zeitgesteuertes & Hintergrund:** Sicherung im Handy etwa täglich (7 bleiben), Datei «Documents/Barista» wöchentlich (4 bleiben), Löschen endgültig nach 5 s oder beim Wechsel in den Hintergrund (**neu: dann verschwindet «Rückgängig»**), «Heute» rechnet beim Zurückkommen und um Mitternacht neu **(neu)**. Keine Mitteilungen, kein Widget. `[Doku: Paket 3]`
- **Tagesgrenze:** Mitternacht der Handy-Uhr (Schweizer Zeit), überall über `days.js` **(neu: auch «Wann nachbestellen»)**. `[Doku: Paket 2]`
- **Sicherungsdatei (neu):** enthält zusätzlich Sprache, Hell/Dunkel, Vibration und «Wer bist du?»; diese werden beim Einlesen übernommen, aber nicht abgeglichen. Mit Konto gewinnt das Konto bei der Person. `[Doku: Paket 5]`
- **Kauf/Abo:** N/A. **Hardware:** N/A (keine Waage), Vibration. **Konfliktregel:** pro Eintrag gewinnt die neuere Änderung ganz (Handy-Uhr), Löschmarker nach Zeitstempel. `[Doku]`
- **Sprachen:** de-CH («ss», «CHF 0.54», Kommazahlen mit Punkt auch im Wissen, **neu**) und Englisch (britisch). CSV: Verhältnis mit Komma. Nur Hochformat. `[Doku: Paket 2, 4, 8]`
<!-- ENDE STECKBRIEF FÜR GEMINI -->

---

## Pass 0

### 0.1 Aufräumen
- `docs/func-audit-master.md` war vorhanden. Übertragen (Commit `e7dfcea`): offene Gerätetests FM-27Q1-063, 064 und der Prüfschritt zu 004 nach `docs/backlog.md` Abschnitt I; «Explizit entkräftet» 058 und 060 sowie die bewusst nicht gebauten 006 und 070 nach `docs/entscheidungen.md` (2027-01-01). Alle übrigen FM-27Q1-Funde sind in den Paketen 1 bis 8 gebaut (PR 50 bis 57). Die Entscheide zu den Challenge-Fragen standen schon in `docs/entscheidungen.md` (2026-12-30).
- Gelöscht (Commit `5cca902`): nur `docs/func-audit-claude.md`, `docs/func-audit-gemini.md`, `docs/func-audit-master.md`. Die Berichte des UX-Audits (`docs/audit-*.md`) bleiben.

### 0.2 Umfang: was seit dem letzten Audit geändert hat
- Startpunkt: Build 51 (Tag `v51` = `81decb8`), geprüft bis Build 59 (Tag `v59` = `c18dbf7`).
- `git tag -l "audit-*"` ergibt **keinen Tag** (auch auf GitHub keiner; es gibt nur die Release-Tags `v…`). Als Ersatz gilt der Abschluss des letzten Funktions-Audits: **`81decb8`** (Merge PR 49, 2026-12-30 20:36). Der Code dort ist gleich wie der damals geprüfte Stand `8443732` (`git diff 8443732 81decb8 -- . ':!docs'` ist leer).
- Geprüft wird `git diff 81decb8 c18dbf7 -- . ':!docs'`: **65 Dateien, +2093 / −619 Zeilen**, aus 9 Code-Commits:

| Commit | PR | Was |
|---|---|---|
| `c43a92b`, `a01caf7` | 50 | Funktions-Paket 1: Doppeltipp-Schutz, Röstdatum-Abgleich, Zahlen lesen, Beispieldaten |
| `cf6f607` | 51 | Paket 2: eine Rechnung pro Zahl (`stockLow.level`, `beanRating`, `shotCost`, `days.js`, Prozente, CSV) |
| `5d3fa0f` | 52 | Paket 3: Zurück, Rückgängig, Sicherung, Wissen als Abstecher, Geräte |
| `efa07ae` | 53 | Paket 4: Texte, Frische 7–28 Tage |
| `716eb6f` | 54 | Paket 5: Bezug nachträglich datieren, Sicherung mit Handy-Einstellungen, Längengrenzen |
| `042e9d3` | 55 | Paket 6: Bohnen und Auswertung (gleichnamige Bohnen, Temperatur runden, Geld, Monatsbalken) |
| `4a32429` | 56 | Paket 7: «Verworfen» mit «Rückgängig», Zurück-Knopf nach Sprung |
| `dfe23c7` | 57 | Paket 8: Texte und Englisch, 40 Texte entfernt |
| `e82bb44` | 59 | UX-Pakete A und B: Meldungen in der Kopfzeile, Stand merken, Tastatur, Prüffrage, Beispiele entfernen, Diagramme |

- **Nicht im Umfang:** unveränderter Code (ausser wo ein geänderter Aufruf hineinführt), Layout, Kontrast und grosse Schrift (Guide 1; grosse Schrift und Vorlesen sind laut Entscheid 2026-12-31 entkräftet), Sicherheit und Leistung (Guide 3).

### 0.3 Verbindliche Regeln aus der Doku (nur was für die Änderungen zählt)
Gelesen: CLAUDE.md-Vorlage (Projektdatei, nicht im Repo), `docs/entscheidungen.md`, `docs/backlog.md`, `README.md`. `docs/ui-standards.md` gibt es im Repo nicht.
- Wenig Hinweistexte; nie abkürzen, sonst Aufbau ändern; Schweizer «ss»; jede Textänderung Deutsch **und** Englisch (D3).
- Rückgängig statt Löschbestätigung (C1); «Verworfen» mit «Rückgängig» statt Rückfrage beim Schliessen (FM-27Q1-023, UM-27Q1-027).
- Zeit ist Yannics Hebel, der Ertrag der Messwert; die App meldet keine Zeit ausserhalb 21–29 s.
- Nicht bauen: Stoppuhr, Android-Shortcuts, Wartung, Spiele, Testfragen. 006 und 070 bleiben, wie sie sind.

### 0.4 Domänen-Steckbrief (Entwurf; bestätigte Fassung steht zuoberst)
Grundlage ist der am 2026-12-30 bestätigte Steckbrief. Geändert ist nur, was seither entschieden wurde; neue oder geänderte Zeilen sind mit **(neu)** markiert, jede mit Quelle.
- **Haupt-Entitäten:** Bohne (mit Röstungen/Packungen), Bezug (auch «Nur Verbrauch»), Gerät (Mühle, Maschine, Sieb; aktiv oder ausgemustert), Standardrezept, Person (Yannic, Paloma), Sicherung im Handy und als Datei. `[Doku: entscheidungen.md]`
- **Kennzahlen:** Note in fünf Wörtern (1–5), Regler sauer–bitter, Ratio, Fluss, Tage seit Röstung, Vorrat in g und Bezügen, Kosten pro Bezug = Preis der Packung × Dosis **(neu: eine Rechnung `shotCost`; Bohnenliste «ca. CHF … pro 18 g»)**, Tassen pro Tag, Anteil «Sehr gut/Top», Prozent-Anteile ergeben 100. `[Doku: entscheidungen.md 2026-12-31 Paket 2]`
- **Ziel-/Limit-Mechaniken:** Ertragsfenster Ristretto 1,0–1,7 ×, Lungo 3,0–4,0 ×, sonst Standardrezept 36–45 g bei 18 g; Vergleich mit ungerundeten Rändern. **(neu: keine Zeit-Toleranz mehr, «± 4 s» gestrichen.)** Vorrat: «leer» = 0 g, «bald leer» = weniger als eine Dosis, «knapp» = höchstens 3 Bezüge. **(neu: Ristretto/Lungo ohne eigenen Bezug mit Mitte des eigenen Fensters vorbelegt.)** `[Doku: entscheidungen.md Paket 2, 5, 8]`
- **Frische (neu):** mittlere Röstung bis Tag 28 im Sweet Spot, bis Tag 42 «wird älter» (wie Wissen, Espresso 7–28 Tage). `[Doku: entscheidungen.md Paket 4]`
- **Haupt-Listen & Perioden:** Verlauf (Tageskarten, Etappen à 30 Tage), «Noch bewerten», Bohnenliste (Zuletzt · Beste, Archiv), Röstungen, Beste Bezüge (**neu: «Ich» = nur selbst getrunkene**), Rangliste, Monatsbalken (**neu: Jahr beim ersten Balken und bei jedem Januar**), Auswertung (Einstellen, Geschmack, Verbrauch). **(neu: Verlauf, Auswertung, Bohnenliste merken Filter, Bereich, Sortierung und Scroll-Stelle, solange die App offen ist.)** `[Doku: entscheidungen.md Paket 6, UX 2026-12-31]`
- **Status-Übergänge:** Bezug: erfasst → bewertet → bearbeitet (**neu: auch Datum, Uhrzeit, Röstung; nie in der Zukunft**) → zum Löschen vorgemerkt (5 s Rückgängig) → gelöscht oder zurückgeholt. Bohne: aktiv → knapp/leer (**neu: «Packung leer?» nur dann**) → neue Packung oder archiviert → gelöscht. Fenster mit Getipptem: geschlossen → 5 s «Verworfen» mit «Rückgängig» → wieder offen mit allem Getippten. **(neu)** `[Doku: entscheidungen.md Paket 5, 6, 7, UX]`
- **Rollen:** zwei gleichberechtigte Personen. Mit Konto bestimmt das Konto die Person, ohne Konto «Wer bist du?». «Für wen?»: Noten, Tassen, Kosten beim Trinker, Einstellungen beim Macher. `[Doku]`
- **Sync-Grenzen:** Offline-first, Firebase Firestore, E-Mail/Passwort, Registrierung gesperrt. Abgeglichen: Bohnen, Bezüge, Geräte, gemeinsame Einstellungen. **(neu: Sicherung einlesen mit Abgleich holt Gelöschtes nicht zurück.)** `[Doku: Paket 3]`
- **Harte Invarianten:** Röstdatum und Zeitpunkt eines Bezugs nicht in der Zukunft; Tage seit Röstung ≥ 0; Vorrat nie unter 0 g (Überbezug = Packung leer, Abweichung erlaubt); Mahlgrad 1–60; Temperatur −4 bis +4; jeder Bezug gehört zu einer Röstung seiner Bohne; Note 1–5 oder leer; **(neu) Notiz höchstens 500 Zeichen, Name/Rösterei/Herkunft/Sorte höchstens 80, Ränder getrimmt.** `[Doku: Paket 1, 5]`
- **Zeitgesteuertes & Hintergrund:** Sicherung im Handy etwa täglich (7 bleiben), Datei «Documents/Barista» wöchentlich (4 bleiben), Löschen endgültig nach 5 s oder beim Wechsel in den Hintergrund (**neu: dann verschwindet «Rückgängig»**), «Heute» rechnet beim Zurückkommen und um Mitternacht neu **(neu)**. Keine Mitteilungen, kein Widget. `[Doku: Paket 3]`
- **Tagesgrenze:** Mitternacht der Handy-Uhr (Schweizer Zeit), überall über `days.js` **(neu: auch «Wann nachbestellen»)**. `[Doku: Paket 2]`
- **Sicherungsdatei (neu):** enthält zusätzlich Sprache, Hell/Dunkel, Vibration und «Wer bist du?»; diese werden beim Einlesen übernommen, aber nicht abgeglichen. Mit Konto gewinnt das Konto bei der Person. `[Doku: Paket 5]`
- **Kauf/Abo:** N/A. **Hardware:** N/A (keine Waage), Vibration. **Konfliktregel:** pro Eintrag gewinnt die neuere Änderung ganz (Handy-Uhr), Löschmarker nach Zeitstempel. `[Doku]`
- **Sprachen:** de-CH («ss», «CHF 0.54», Kommazahlen mit Punkt auch im Wissen, **neu**) und Englisch (britisch). CSV: Verhältnis mit Komma. Nur Hochformat. `[Doku: Paket 2, 4, 8]`

### 0.5 Test-Status (lokal, 2027-01-01)
- Vitest: **36 Dateien, 354 Tests, alle grün** (vorher 265). Neu: `paket1` bis `paket6`, `paket8`, `discard.test.js`.
- Playwright (`npm run build`, dann `playwright test`, hell und dunkel): **42 Tests, alle grün** (vorher 12).
- Testlücken bei den Änderungen (Vormerkung für Pass 1 bis 2B, noch keine Funde): `App.jsx` (Stand merken, Tastatur, Zurück-Knopf) nur über e2e; `useToday`, `toastQueue` und `exportFile` ohne eigenen Unit-Test; `useBarista` nur teilweise über `updates.js`; e2e ohne Sicherung einlesen und ohne Login.

### 0.6 Inventar der Änderungen (nur betroffene Teile)
| Bereich | Dateien | Neu oder geändert |
|---|---|---|
| Rahmen und Navigation | `App.jsx`, `platform/native.js`, `components/Toast.jsx`, `toastQueue.js`, `useToday.js` | Meldungen in der Kopfzeile und als Warteschlange (`toast()` liefert ID, `toast.dismiss`), Zurück-Knopf `.trail-back`, Stand pro Tab merken (`beansStash`, Filter, Scroll), Tab-Leiste weg bei Tastatur, Wissen als Abstecher |
| Bezug | `ShotScreen.jsx`, `CheckPanel.jsx`, `useQuickEntry.js`, `DateField.jsx`, `dateText.js`, `data/shotTime.js`, `BeanPicker.jsx` | Doppeltipp-Schutz, Zeile «Zeitpunkt» beim Bearbeiten, Zukunft sperrt Speichern, Zurücktaste bei Prüffrage, «Verworfen» beim Bearbeiten, keine «Neue Bohne» beim Bearbeiten, «Jetzt sichern» |
| Fenster | `BatchSheet.jsx`, `RateSheet.jsx`, `BatchExtras.jsx`, `useDiscard.js`, `ShotDetailSheet.jsx`, `CompareSheet.jsx` | «Verworfen»/Rückgängig mit `onReopen`, Vergleich mit Tag und Uhrzeit |
| Bohnen | `BeansScreen.jsx`, `BeanDetailScreen.jsx`, `data/beanStats.js`, `data/updates.js`, `data/extras.js` | `applySaveBean` (Röstdatum-Abgleich), `beanLabels` für gleichnamige Bohnen, «Packung leer?» nur bei knapp, Beispiele entfernen in der Meldung, `beanRating`, `stockLow.level` |
| Verlauf und Auswertung | `HistoryScreen.jsx`, `AnalysisScreen.jsx`, `AnalysisCharts.jsx`, `MonthBars.jsx`, `FilterBar.jsx`, `data/analysis.js`, `trends.js`, `insights.js`, `historyPages.js`, `days.js`, `format.js` | «Heute» neu, Tage über `days.js`, `roundTemp`, `percentShares`, `formatMoney`, Jahr an Monatsbalken, Formen in Diagrammen, «Ich · Beide» nur bei Bedarf |
| Mehr, Sicherung | `MoreScreen.jsx`, `ShareBar.jsx`, `exportFile.js`, `data/exportImport.js`, `data/model.js`, `LoginScreen.jsx`, `WhoAmI.jsx` | `backupPrefs` in der Sicherung, CSV-Spalten, Geräte mit Stift und «Ausgemustert», `NOTE_MAX`/`TEXT_MAX`, Anmeldefehler ohne Code |
| Rechnen | `data/coffee.js`, `profile.js`, `coach.js`, `quick.js`, `format.js` (`parseAmount`) | `yieldWindow` ohne Rezept, Startwerte Ristretto/Lungo, `ageShift`-Richtung, Frische-Grenzen, Zahlen mit `'` und `.` lesen |
| Texte | `i18n/de.js`, `i18n/en.js`, `knowledge/de.js`, `knowledge/en.js` | Wörter vereinheitlicht, Einzahl, 40 Texte entfernt, Wissen mit Punkt und ohne Grossbuchstaben |

**Betroffene Nutzerreisen** (aus den 9 Reisen des letzten Audits): 1 Bezug erfassen, 2 Später bewerten, 3 Neue Bohne / neue Packung, 4 Nur Verbrauch, 5 Korrigieren und löschen (jetzt mit Datieren), 7 Auswerten, 8 Sichern und zurückholen, 9 Einrichten. Reise 6 (zwei Handys) nur dort, wo geänderte Daten abgeglichen werden (`updatedAt` beim Röstdatum, Löschmarker in der Sicherung).

### 0.7 Fund-IDs
Neue IDs beginnen bei `FC-001`. Alte Funde heissen `FM-27Q1-…`; taucht einer wieder auf, steht «bekannt: FM-27Q1-…». Master-IDs im Pass 5: `FM-27Q1-2-001` usw.
