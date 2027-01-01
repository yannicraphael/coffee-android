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

---

## Pass 1

**Vorgehen:** Geprüft wurde nur, was sich zwischen `81decb8` und `c18dbf7` geändert hat (`git diff 81decb8 c18dbf7 -- . ':!docs'`), plus unveränderter Code, in den ein geänderter Aufruf direkt führt (`platform/backStack.js`, `components/Sheet.jsx`, `data/pendingDelete.js`, `data/useBarista.js` `saveShot`, `components/InfoLink.jsx`, `FreshnessBadge.jsx`). Jede Interaktion vom Knopf über den Handler bis zu `actions.*` und zurück verfolgt. Ohne Gemini: Jeder Verdacht wurde im gebauten Browser-Stand (`npm run build`, Playwright 360 × 740, de-CH, Zürich) mit eigenen Klicktests nachgestellt (Skripte in `/tmp/fa-e2e`, nicht im Repo); die Zurücktaste über `window.__baristaBack()`, Mitternacht über `page.clock`. Grosse Schrift, TalkBack und externe Tastatur sind laut Entscheid 2026-12-31 entkräftet und nicht geprüft; Layout und Kontrast gehören Guide 1.

**Tests:** `npx vitest run` 36 Dateien, 354 Tests grün. `npm run build`, dann `npx playwright test --trace off`: 42 Tests grün (hell und dunkel).

### Funde

#### FC-001 · Zurücktaste tut nichts, solange im Bewerten-Fenster die Prüffrage steht · [Belegt] · P2
- **Wo:** Bewerten-Fenster (aus dem Verlauf, dem Bezug und der Bohnen-Seite), `src/components/RateSheet.jsx` (`RateSheet`), `src/components/CheckPanel.jsx` (`CheckPanel`).
- **Code-Spur:** Android-Zurücktaste → `App.jsx` `backRef.current` → `closeTopLayer()` (`platform/backStack.js`) ruft die oberste Ebene auf, nimmt sie aber nicht vom Stapel. Seit Paket A meldet sich `CheckPanel` selbst als Ebene an und ruft dort `onClose` auf. `RateSheet` gibt `CheckPanel` kein `onClose` mit. Die oberste Ebene ist also ein leerer Aufruf; sie bleibt liegen, die Ebene des Fensters darunter kommt nie dran.
- **Zitat:** `{issues && <CheckPanel issues={issues} rating={form.rating} onFix={() => setIssues(null)} onOk={done} />}` (RateSheet.jsx), dazu `useEffect(() => pushLayer(() => closeRef.current?.()), []);` (CheckPanel.jsx).
- **Nachweis:** Klicktest: Verlauf → Bezug → «Bewerten» → «Sauer» und «Top» → «Bewertung speichern» → Prüffrage erscheint. Dreimal Zurücktaste: jedes Mal `true` («behandelt»), Fenster und Frage bleiben offen.
- **Heute:** Die Zurücktaste ist tot, bis man «Korrigieren», «Stimmt so», ✕ oder Wischen benutzt.
- **Soll:** Wie im Bezug (UM-27Q1-024): Die Zurücktaste schliesst zuerst die Prüffrage, beim zweiten Mal das Fenster (mit «Verworfen», wenn etwas getippt war). Z. B. `onClose={() => setIssues(null)}` mitgeben.
- **Auswirkung:** Wer nach einer widersprüchlichen Bewertung instinktiv «Zurück» drückt, meint, die App hänge.

#### FC-002 · «Rückgängig» nach «Verworfen» tut nichts mehr, wenn man den Bildschirm verlassen hat · [Belegt] · P2
- **Wo:** `src/components/useDiscard.js` (`useDiscard`); betroffen sind alle Stellen, deren Fenster in einem Bildschirm liegt, der beim Tab-Wechsel verschwindet: `src/screens/BeansScreen.jsx` (`dismiss`, Bohne anlegen und bearbeiten), `src/screens/BeanDetailScreen.jsx` (`BatchSheet onReopen`, neue Röstung auf der Bohnen-Seite), `src/screens/HistoryScreen.jsx` (`RateSheet onReopen`, Bewerten aus dem Verlauf), `src/screens/MoreScreen.jsx` (`dismissDevice`, Geräte). Nicht betroffen: Bezug bearbeiten (`App.jsx` `reopenEdit`) und die Fenster im Bezug-Formular, das immer geladen bleibt.
- **Code-Spur:** Fenster mit Getipptem schliessen → `dismiss` → `discard(restore)` → Meldung mit «Rückgängig» für 5 s, oben in `ToastProvider` (lebt weiter). Zweite Zurücktaste oder Tab-Tipp → `goTo('shot')` → `BeansScreen` wird entfernt. «Rückgängig» ruft dann `setBase`/`setEditing` eines entfernten Bildschirms auf: React verwirft das still. `haptic.light()` vibriert trotzdem.
- **Zitat:** `action: { label: t('common.undo'), onClick: () => { haptic.light(); restore(); } },` (useDiscard.js).
- **Nachweis:** Klicktest: Bohnen → «Neue Bohne» → Name «Kenia Test» → Zurücktaste (Fenster zu, «Verworfen») → Zurücktaste (Tab Bezug) → «Rückgängig» antippen: kein Fenster, Titel bleibt «Bezug erfassen», das Getippte ist weg.
- **Heute:** Die Meldung bietet «Rückgängig» an, der Knopf vibriert, es passiert nichts.
- **Soll:** Entweder verschwindet «Verworfen» mit dem Bildschirm (Meldung beim Verlassen per `toast.dismiss` wegnehmen, wie beim Löschen, FM-27Q1-005), oder «Rückgängig» führt zurück auf den Bildschirm und öffnet das Fenster (Getipptes dafür ausserhalb des Bildschirms halten, wie `beansStash`).
- **Auswirkung:** Zweimal «Zurück» ist eine häufige Bewegung. Genau dann ist die Rettung für eine halb erfasste Bohne ein toter Knopf.

#### FC-003 · Sprung von der Bohnen-Seite setzt im Verlauf einen Filter, der danach stehen bleibt · [Belegt] · P2
- **Wo:** Verlauf, `src/screens/HistoryScreen.jsx` (`HistoryScreen`, `keep.history`); gleiches Muster in der Auswertung, `src/screens/AnalysisScreen.jsx` (`keep.analysis`).
- **Code-Spur:** Bohnen-Seite «Alle Bezüge» → `goTo('history', { bean, from })` → `HistoryScreen` mit `intent` → `last = intent ? null : keep.history` (gemerkter Stand wird übergangen) → `filter = intent.bean`, `person = 'all'` → Effekt schreibt genau das nach `keep.history`. Zurück auf die Bohnen-Seite, später Tab «Verlauf» → `intent` leer → `keep.history` liefert die Bohne und «Beide».
- **Zitat:** `const last = intent ? null : keep?.history;` und `useEffect(() => { if (keep) keep.history = { filter, person, stages }; }, [keep, filter, person, stages]);`
- **Nachweis:** Klicktest: Verlauf «Ich» wählen (11 Zeilen ohne Filter) → Bohnen → zweite Bohne → «Alle Bezüge» (7 Zeilen) → Zurück → Tab Bezug → Tab Verlauf: weiterhin 7 Zeilen, Filter «Haus-Blend (Beispiel)», «Ich» nicht mehr gewählt. In der Auswertung setzt ein Sprung ebenso Person und Tassen/Geld zurück und überschreibt `keep.analysis` (am Code gelesen).
- **Heute:** Ein Sprung von der Bohnen-Seite ersetzt den selbst gewählten Stand des Verlaufs dauerhaft (bis die App neu startet).
- **Soll:** Laut Entscheid 2026-12-31 merkt der Verlauf, was *du* dort gewählt hast. Ein Stand, der nur für den Sprung gilt, gehört nicht in `keep` (z. B. `keep` nur schreiben, solange kein Sprung-Auftrag aktiv ist, oder beim Zurückgehen den alten Stand wiederherstellen). Falls so gewollt: Entscheid festhalten.
- **Auswirkung:** Der Verlauf zeigt später nur noch eine Bohne und beide Personen, obwohl man «Ich» gewählt hatte. Der Bohnenfilter ist zwar sichtbar, aber man erwartet ihn nicht.

#### FC-004 · Bohnenliste nach Tab-Wechsel an der Scroll-Stelle der Bohnen-Seite · [Belegt] · P3
- **Wo:** `src/App.jsx` (`goTo`, `scrolls`, `pendingScroll`), `src/screens/BeansScreen.jsx` (`pageId`).
- **Code-Spur:** Tab verlassen → `scrolls.current['beans'] = window.scrollY`, auch wenn gerade eine Bohnen-Seite offen ist. Zurück über den Tab → `BeansScreen` startet ohne Auftrag mit der Liste (`pageId` bleibt nicht) → `useLayoutEffect` scrollt die Liste an die Stelle der Bohnen-Seite.
- **Zitat:** `pendingScroll.current = !opts && id !== tab ? scrolls.current[id] || 0 : null;`
- **Nachweis:** Klicktest mit 360 × 360: Liste oben, erste Bohne öffnen, auf 900 scrollen, Tab Bezug, Tab Bohnen: Liste steht bei 165 (ganz unten), die erste Bohne ist halb weg. Vorher stand die Liste bei 0.
- **Heute:** Die Liste springt an eine zufällige Stelle.
- **Soll:** Die Liste kommt an ihrer eigenen Stelle (`listScroll`) zurück, oder die offene Bohnen-Seite bleibt beim Tab-Wechsel offen (wie der Verlauf seinen Stand merkt).
- **Auswirkung:** Kleine Irritation bei vielen Bohnen; keine Daten betroffen.

#### FC-005 · Nach einem Abstecher ins Wissen (Buch oben) steht der Verlauf wieder ganz oben · [Belegt] · P3
- **Wo:** `src/App.jsx` (`leaveKnowledge`); betrifft Verlauf, Auswertung und die wiederhergestellte Bohnen-Seite.
- **Code-Spur:** `goTo('knowledge')` speichert die Scroll-Stelle des Tabs in `scrolls`, lässt den Rückweg (`trail`) stehen und nennt Wissen einen Abstecher. `leaveKnowledge` setzt den Tab zurück und scrollt fest nach oben; `scrolls` wird nicht gelesen.
- **Zitat:** `setIntent(back === 'beans' ? { restore: true } : null);` (danach `window.scrollTo(0, 0);`)
- **Nachweis:** Klicktest 360 × 400: Verlauf auf 400 gescrollt → «Wissen öffnen» → Zurücktaste → Verlauf bei 0. Über einen Tab-Wechsel wäre die Stelle geblieben.
- **Heute:** Filter und Rückweg bleiben, die Stelle in der Liste nicht.
- **Soll:** Zurück aus Wissen an die gemerkte Stelle (`scrolls.current[back]`), wie beim Tab-Wechsel.
- **Auswirkung:** Wer mitten im Verlauf etwas nachliest, sucht danach die Stelle wieder.

#### FC-006 · Neue Bohne aus dem Bezug, dazwischen «Warum?»: danach führt die Zurücktaste in die Bohnenliste · [Belegt] · P3
- **Wo:** `src/screens/BeansScreen.jsx` (`viaShot`, `stash`, `save`).
- **Code-Spur:** Bezug → Bohne wechseln → «Neue Bohne» → `BeansScreen` mit `viaShot = true`. «Warum?» → Wissen → zurück mit `restore`: Das Formular kommt aus `stash`, `viaShot` aber nicht (es steht nicht in `stash`) → `false`. «Bohne speichern» → `goTo('shot', { useBean, from: { tab: 'beans' } })`.
- **Zitat:** `if (stash) stash.current = { editing, base, ignoreDupe, showArchived, pageId, jumped, order, person };`
- **Nachweis:** Klicktest: ohne «Warum?» kein Zurück-Knopf im Bezug, Zurücktaste `false`. Mit «Warum?» Zurück-Knopf sichtbar, Zurücktaste führt in die Bohnen.
- **Heute:** Ein Rückweg in die Bohnen, den es laut Entscheid 2026-12-31 («Neue Bohne» aus dem Bezug: zurück ins Formular, ohne Rückweg in die Bohnen) nicht geben soll.
- **Soll:** `viaShot` mit in `stash` aufnehmen und beim Wiederherstellen übernehmen.
- **Auswirkung:** Selten; ein überflüssiger Pfeil, kein Datenverlust.

#### FC-007 · Bohnen-Seite, Bohnenliste und Auswertung rechnen «Tage seit Röstung» nach Mitternacht nicht neu · [Belegt] · P3
- **Wo:** `src/screens/BeanDetailScreen.jsx` (`days`), `src/screens/BeansScreen.jsx` (`FreshnessBadge` in `card`), `src/screens/AnalysisScreen.jsx` (`reorder`, «Wann nachbestellen»). `useToday` gibt es nur in `HistoryScreen.jsx` und `ShotScreen.jsx`.
- **Code-Spur:** Die Tage kommen beim Zeichnen aus `daysSince(cur.roastDate)` mit `Date.now()`. Auf diesen Bildschirmen löst weder Mitternacht noch das Zurückkommen in die App ein neues Zeichnen aus.
- **Zitat:** `const days = cur ? daysSince(cur.roastDate) : null;` (BeanDetailScreen.jsx)
- **Nachweis:** Klicktest mit Uhr 23:57 (Zürich): Bohnen-Seite «Tage 9». Uhr auf 00:02 vorgestellt, `visibilitychange` ausgelöst: weiterhin «9». Nach Tab Bezug und zurück: «10».
- **Heute:** Wer die App abends auf den Bohnen lässt und morgens öffnet, sieht bis zum nächsten Tipp die Tage von gestern (auch Frische-Schild und «Wann nachbestellen»).
- **Soll:** Laut Steckbrief rechnet «Heute» beim Zurückkommen und um Mitternacht neu. `useToday()` auch in diesen Bildschirmen aufrufen (oder einmal in `AppBody` und als Wert weitergeben).
- **Auswirkung:** Um einen Tag falsche Frische bis zum nächsten Tipp; selbstheilend.

### Bewertung nach Punkten des Playbooks

1. **Tote, halbe & fehlerhafte Interaktionen:** Geprüft: alle neuen oder geänderten Knöpfe (`.trail-back`, Stift und «Ausgemustert» bei Geräten, «Zeitpunkt» mit Datum, Uhrzeit, Röstung, gesperrter Knopf «Zeitpunkt in der Zukunft», «Jetzt sichern» → `exportFile`, «Beispiele entfernen» in der Meldung, «Packung leer?» nur bei `stockLow`, keine «Neue Bohne» beim Bearbeiten, Prüffrage mit `ARM_MS`, Meldungs-Knopf in `Toast.jsx`). Aktivierungsbedingungen: `whenFuture` sperrt Knopf und `save()`, `batchesValid` mit `todayIso()`, `textToIso(text, max)`, `CheckPanel` mit `aria-disabled` und `guard`. Ergebnis: FC-001 (tote Zurücktaste), FC-002 (toter «Rückgängig»). Sonst kein Fund.
2. **Übergänge, Parameter, Rückkehr:** Geprüft: `goTo` (Scroll merken, `trail` bleibt bei Wissen), `goBack`, `show`, `startEdit`/`endEdit`/`reopenEdit`, Zurücktaste in `backRef` (Fenster → Wissen → `trail` auf Verlauf, Auswertung, Bezug → Bezug-Tab → Bearbeiten wie «Abbrechen»), `here()` in Verlauf und Bohnen-Seite, `beansStash`/`restore`, Bezug gelöscht während des Bearbeitens, Rückkehr-Aktualisierung nach Bearbeiten, Datieren und Röstung wechseln (`saveShot` rechnet `daysSinceRoast` mit `roastAge` neu). OS-Einstiege: keine Deep Links, Widgets oder Mitteilungen (N/A). Ergebnis: FC-004, FC-005, FC-006. Sonst kein Fund.
3. **State-Sync zwischen Screens:** Geprüft: `keep` für Verlauf, Auswertung und Bohnenliste, «Ich · Beide» nur mit Bezügen der anderen Person (`FilterBar shots`), Wechsel von Mühle und Person bei offenem Formular (`activeGrinder`, `me`), Sprache, Hell/Dunkel, Vibration und Person nach dem Einlesen (`updatePrefs(pendingImport.prefs)` wirkt sofort über `prefs`). Ergebnis: FC-003 (Filter aus dem Sprung bleibt hängen). Sonst kein Fund.
4. **Mistake Recovery, Kaltstart, Nebenläufigkeit:** Geprüft: Bezug nachträglich datieren und Röstung wählen (Tage neu, nie unter 0, nie in der Zukunft), «Verworfen»/Rückgängig in allen fünf Fenstern und beim Bearbeiten (`isDirty` gegen den Stand beim Öffnen; ohne Änderung keine Meldung), Löschen mit Rückgängig und `toastQueue` (`dismiss` beim vorzeitigen Löschen, Meldung ohne Knopf wartet), Doppeltipp auf «Bezug speichern» (`saved`), «Nur 18 g» (`tapGate`, 1 s), Prüffrage (`ARM_MS`), «Bohne speichern» (Fenster schliesst vor dem zweiten Tipp), Kaltstart mit 0 Daten (`firstBean`, Auswertung mit erstem Bereich mit Inhalt, `FilterBar` ausgeblendet), Beispiele entfernen (`applyRemoveDemo` behält Beispielbohnen mit echten Bezügen), Tastatur blendet Tab-Leiste aus (`kb-open` nur bei Textfeld im Fokus und 120 px kürzerer Höhe; Wechsel zwischen Feldern bleibt offen). Ergebnis: FC-002. Sonst kein Fund.
5. **Netzwerk, Auth, Sync:** Geprüft: `applySaveBean` gibt neu gerechneten Bezügen `updatedAt` (gehen ans andere Handy), `saveShot` setzt `updatedAt` auch beim Datieren, `applyRemoveDemo` gibt behaltenen Beispielbohnen `updatedAt`, Einlesen mit Konto: `replaceAll` dann `sync.restart()`, danach `updatePrefs` nur mit `lang`, `theme`, `haptics`, `me` (pro Handy, nicht abgeglichen); mit Konto gilt weiter `account || me`. Anmeldefehler ohne Code. Kein Kauf/Abo (N/A). Geprüft: kein Fund. Bekannt und weiterhin offen: FM-27Q1-063 (abgelaufene Anmeldung, Gerätetest in `docs/backlog.md` I).
6. **Zeitgesteuertes:** Geprüft: `useToday` (Mitternacht per Timer `msToMidnight() + 1 s`, beim Zurückkommen per `visibilitychange`; Sommerzeit über `dayStart`), Verlauf und Bezug rechnen neu; Löschen endgültig bei `pause` und `visibilitychange` (`pd.flush`) nimmt die Meldung mit «Rückgängig» weg (`toast.dismiss`). Tägliche und wöchentliche Sicherung: nur `toBackupJson(data, prefs)` geändert. Ergebnis: FC-007. Sonst kein Fund.

### Für spätere Passes vorgemerkt
- **2A:** `reorder` zählt jetzt Kalendertage (`daysBetween`), Rand «< 14» und «< days» prüfen. `roundTemp` (−1.5 → −1), `percentShares` in `ShareBar`, `formatMoney(cost.perYear, …, 0)`. Bohnenliste: Rangliste zeigt `Math.round(rank.score)`, sonst `beanRating` (beide gerundet, aber andere Grundlage). `midYield` rundet auf ganze Gramm, das Ertragsfeld zeigt «24.0». `stockLow.level`: `left <= 0` = leer, `shots === 0` = bald leer.
- **2B:** `beanLabels` (Rösterei oder Röstdatum mit zweistelligem Jahr), `sortBeansByUse` jetzt auch im Bezug. CSV-Spalte «Sauer und bitter zugleich» leer, wenn weder Note noch Regler. `backupPrefs` und `parseBackupJson` (`me` nur, wenn die Person existiert). `makeSnapshot` mit `SNAPSHOT_EXTRA`. `applySaveBean` beim Löschen einer Röstung im Bohnen-Formular (Bezüge wandern auf `currentBatch`).
- **3:** `more.importSummary` sagt nicht, dass Sprache, Hell/Dunkel, Vibration und «Wer bist du?» mitkommen (eine Sicherung vom anderen Handy macht dich ohne Konto zur anderen Person). Meldung «Sicherung eingelesen» kommt nach einem Sprachwechsel noch in der alten Sprache. `stock.low` «noch ca. {n} Bezüge» bei n = 1. Schlüssel `stock.empty` heisst «bald leer», `stock.out` «leer» (Namen vertauscht lesbar). Zwei Funktionen `clockText` mit verschiedener Signatur (`components/when.js`, `data/shotTime.js`); `CompareSheet` baut `whenText` nach.

### Geprüfte Dateien
`src/App.jsx`, `src/platform/native.js`, `src/platform/backStack.js` (unverändert, Aufrufziel), `src/components/Toast.jsx`, `toastQueue.js`, `useDiscard.js`, `useToday.js`, `useQuickEntry.js`, `CheckPanel.jsx`, `DateField.jsx`, `dateText.js`, `BeanPicker.jsx`, `BatchSheet.jsx`, `BatchExtras.jsx`, `RateSheet.jsx`, `ShotDetailSheet.jsx`, `CompareSheet.jsx`, `FilterBar.jsx`, `ShareBar.jsx`, `exportFile.js`, `LoginScreen.jsx`, `WhoAmI.jsx`, `when.js`, `Sheet.jsx` (unverändert, Aufrufziel), `InfoLink.jsx` (unverändert, Aufrufziel), `FreshnessBadge.jsx` (unverändert, Aufrufziel); `src/screens/ShotScreen.jsx`, `HistoryScreen.jsx`, `BeansScreen.jsx`, `BeanDetailScreen.jsx`, `AnalysisScreen.jsx`, `KnowledgeScreen.jsx`, `MoreScreen.jsx`; `src/data/updates.js`, `useBarista.js`, `exportImport.js`, `model.js`, `shotTime.js`, `quick.js`, `days.js`, `beanStats.js`, `extras.js`, `coach.js`, `profile.js`, `insights.js`, `historyPages.js`, `analysis.js` und `trends.js` (nur Tage und `shotCost`); `src/styles.css` (nur `kb-open`, `.toast`); `e2e/app.spec.js`.
