# Funktions-, Logik- und Wording-Audit (Claude) · 2027-q1-2 (Folgeaudit)

Folgeaudit (ganze App) nach `docs/vorlagen/functional-audit-playbook.md`, Guide 2. Branch `audit/func-2027-q1-2` ab `origin/main` `c18dbf7`. Kein App-Code geändert.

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

## Pass 4: Konsolidierter Bericht

Stand 2027-01-01, Branch `audit/func-2027-q1-2`, geprüft ist die ganze App auf Build 59 (`c18dbf7`). Grundlage: Pass 0 bis Pass 3 (Rohfunde im Anhang, ungekürzt), bestätigter Steckbrief, `docs/entscheidungen.md`, `docs/backlog.md`. Kein App-Code verändert.

**Keine Zweitprüfung:** Es gibt keinen Gemini-Bericht. Alle Funde stammen von Claude. In Pass 4 habe ich die drei P0-Funde nochmals im Code nachgelesen (`ShotScreen.jsx` `firstForm`, `updates.js` `applySaveBean`, `firebase.js` `push` mit `firestore.rules`) und per Skript geprüft, dass zu jedem Fund ein Code-Zitat in `src/` steht. Die übrigen Funde sind nicht nochmals geprüft. Das ist keine unabhängige Gegenprüfung.

**Kurz:** 67 Funde (FC-001 bis FC-067), keiner entkräftet. **3 × P0, 13 × P1, 36 × P2, 15 × P3.** Die wichtigsten: Eine Bewertung kann beim Bearbeiten verschwinden (FC-009), eine neue Packung vom anderen Handy kann verloren gehen (FC-028), und nach Arbeit ohne Netz können die Handys verschieden bleiben (FC-010).

**Zu den Prioritäten:** Die Passes haben vorsichtiger eingestuft. Hier gelten die Definitionen aus dem Playbook (z. B. Datenverlust = P0, Zahlen verschieden zwischen Bildschirmen = P1). Wo sich die Stufe ändert, steht «war P…». Im Anhang bleibt die ursprüngliche Angabe.

### Pflicht-Output 1: Funktions- und Prüfmatrix

#### Abdeckung
- **Bildschirme:** Bezug (neu und bearbeiten), Verlauf, Bohnen, Bohnen-Seite, Auswertung, Mehr mit Unterseiten, Wissen. Dazu Ladefehler, Absturz-Schirm, Anmelden, «Wer bist du?», Einstieg.
- **Fenster:** Bohne wählen, Zubereitung, Neue Röstung, Bewerten, Bezug-Fenster, Vergleich, Nur Verbrauch, Packung leer?, Bohne anlegen und bearbeiten, Gerät, Frühere Stände, Alle Daten löschen, Sicherung einlesen.
- **Zustand, Rechnen, Listen:** `src/data/` (alle Dateien), `src/storage/`, `src/platform/`, `src/components/` (reine Zeichnungen und Symbole nicht einzeln).
- **Abgleich:** `useSync.js`, `firebase.js`, `merge.js`, `syncState.js`, `firestore.rules`.
- **Texte:** `i18n/de.js`, `i18n/en.js`, `knowledge/de.js`, `knowledge/en.js`, CSV-Köpfe.
- **Tests:** Vitest 354 und Playwright 42 grün (Pass 0 und 1). Nachweis-Klicktests und Node-Skripte liegen ausserhalb des Repos unter `/tmp`.
- **Wie geprüft:** Pass 1 mit Klicktests im Browser (soweit beim Fund genannt), Pass 2A bis 3 am Code und mit Node-Rechnungen, ohne Browser.

#### Core-Journey-Matrix
| Journey | Start → Schritte → Ziel | Ergebnis | Fund-IDs |
|---|---|---|---|
| 1 Bezug erfassen | Bezug-Tab → Bohne → Werte → «Bezug speichern» → Verlauf, Vorrat, Hinweise | Teilweise | FC-011, FC-012, FC-016, FC-017, FC-019, FC-020, FC-021, FC-038, FC-039, FC-044, FC-045, FC-051, FC-053, FC-055, FC-061 |
| 2 Später bewerten | «Noch bewerten» oder Verlauf → Note, Regler, Notiz → Hinweis | Teilweise | FC-001, FC-009, FC-044 |
| 3 Neue Bohne / neue Packung | Bohnen → Neue Bohne → erster Bezug; «Packung leer?» → neue Packung oder Archiv | Fehlerhaft | FC-002, FC-006, FC-012, FC-014, FC-024, FC-025, FC-028, FC-034, FC-035, FC-036, FC-054 |
| 4 Nur Verbrauch | «Nur 18 g» → Meldung → Zeile im Verlauf → ergänzen oder löschen | Teilweise | FC-011, FC-015, FC-032 |
| 5 Korrigieren und löschen | Verlauf → Bezug → Bearbeiten → zurück; Löschen mit Rückgängig | Fehlerhaft | FC-008, FC-009, FC-013, FC-016, FC-037 |
| 6 Zwei Handys | Anmelden → Bezug auf A → erscheint auf B → ohne Netz erfassen → abgleichen | Fehlerhaft | FC-009, FC-010, FC-028, FC-033, FC-041, FC-042, FC-055, FC-056 |
| 7 Auswerten | Bohnen-Seite → Verlauf oder Auswertung → zurück; Tab Auswertung | Teilweise | FC-003, FC-004, FC-005, FC-007, FC-015, FC-022, FC-023, FC-026, FC-027, FC-031, FC-032, FC-033, FC-048, FC-049, FC-050, FC-052 |
| 8 Sichern und zurückholen | Mehr → Sicherung speichern, einlesen, Frühere Stände, CSV, alles löschen | Teilweise | FC-018, FC-043, FC-046, FC-047, FC-057, FC-061 |
| 9 Einrichten | Mehr → Geräte, Standardrezept, Sprache, Hell/Dunkel, Doppelte Namen | Teilweise | FC-017, FC-026, FC-029, FC-030, FC-031, FC-039, FC-040, FC-057, FC-062, FC-067 |
| Nebenweg Wissen und Englisch | Buch oben → lesen → zurück; Sprache Englisch; Absturz-Schirm | Teilweise | FC-005, FC-006, FC-058, FC-059, FC-060, FC-063, FC-064, FC-065, FC-066 |

#### Explizit entkräftet / Sauber gelöst
**Keine Fund-ID ist entkräftet.** Alle 67 stehen im Backlog. Im Code aktiv geprüft und in Ordnung:
- **Vorrat:** nie unter 0 g (so gewollt), Löschen und Rückgängig rechnen sofort neu.
- **Kosten:** eine Regel pro Bezug (Packung × Dosis); Monate und «Dieses Jahr» stimmen an der Jahresgrenze.
- **Datum:** Tage seit Röstung sind an Monats-, Jahres-, Schaltjahr- und Sommerzeitgrenzen richtig; kein Zeitpunkt in der Zukunft speicherbar.
- **Prozente** ergeben 100; Tassen pro Tag und Jahres-Hochrechnung richtig.
- **Doppeltipps** auf «Bezug speichern», «Nur 18 g» und die Prüffrage sind abgesichert.
- **Sicherung:** Export und Einlesen behalten alle Felder; ältere Stände werden umgerechnet, neuere und kaputte abgelehnt. CSV korrekt maskiert.
- **Zahleneingabe:** Komma, Punkt, `1'000` und `1’000` werden richtig gelesen.
- **Leerzustände:** «keine Treffer» und «keine Daten» sind getrennt.
- **Abgleich:** Senden mit fester ID, keine Doppelten; Anmeldefehler ohne technischen Code.
- **Texte:** kein «ß», durchgehend «du», gleiche Schlüssel Deutsch und Englisch.
- **Frühere FM-27Q1-Punkte:** in der Stichprobe wirken sie; keiner ist wieder aufgetaucht.

#### Blinde Flecken
- Zwei Handys im echten Betrieb und Firestore selbst (Gerätetest T1). FC-010 und FC-028 sind aus dem Code und Nachrechnungen abgeleitet.
- Ob die Firebase-Regel im Projekt der Datei `firestore.rules` entspricht (T2).
- Abgelaufene Anmeldung (FM-27Q1-063) und Beenden durch Android (FM-27Q1-064): weiter offene Gerätetests in `docs/backlog.md` I.
- Ob «Abgleich unterbrochen» nach der Rückkehr ins Netz stehen bleibt (Vormerkung Pass 1).
- Echtes Handy: Zurück-Geste, Tastatur, Dateien in «Documents/Barista», Vibration.
- Nicht im Umfang: Layout, Kontrast (Guide 1), grosse Schrift und Vorlesen (Entscheid 2026-12-31), Sicherheit und Leistung (Guide 3). Nebenbei gesehen: Die Meldung «Bohne angelegt · Beispiele entfernen» liegt 8 Sekunden über dem Stift der Bohnen-Seite (für Guide 1, ohne ID).

### Pflicht-Output 2: Zahlen-, Listen- und Formel-Spiegel
Fälle: A = leer, B = normal, C = Extremwert, D = Gegenbewegung oder Grenze.

| Kennzahl / Liste | Klartext-Formel (was der Code rechnet oder filtert) | 4-Fälle-Check | Konsistenz über Screens | Fund-IDs |
|---|---|---|---|---|
| Vorrat | Packungsgrösse minus alle Dosen der Packung, ganze Gramm, nie unter 0; Bezüge = abgerundet (Rest ÷ Rezept-Dosis) | A 250 g, 13 · B 232 g, 12 · C 540 g bezogen: «leer» · D Löschen rechnet neu | Bohnenauswahl schreibt «ca. 0 Bezüge», Liste «bald leer» | FC-012, FC-022, FC-053, FC-054 |
| Kosten pro Bezug | Preis ÷ Grösse × Dosis; Bohnenliste mit Rezept-Dosis | A ohne Preis keine Zeile · B 3 Bezüge CHF 3.46 · C Preis über 200 gekappt · D Jahresgrenze richtig | eine Regel | FC-024, FC-025 |
| Pro Tasse | bekannte Kosten ÷ Tassen mit bekannten Kosten | A nichts · B richtig · C 1 von 10 mit Preis wirkt wie alle · D – | Monate und Jahr mit Stern, diese Zahl ohne | FC-023 |
| Dieses Jahr / aufs Jahr | seit 1. Januar / letzte höchstens 90 Tage ÷ Tage × 365, ab 28 Tagen | A nichts · B richtig · C richtig · D 31.12./1.1. richtig | – | – |
| Tage seit Röstung | Kalendertage Röstdatum bis Zeitpunkt; am Bezug nie unter 0 | A unbekannt nichts · B richtig · C richtig · D Schaltjahr, Sommerzeit richtig | Bohnen und Auswertung rechnen nach Mitternacht nicht neu | FC-007, FC-028 |
| Frische | feste Grenzen je Röstgrad; mittel: 4 / 6 / 28 / 42 | A ohne Datum nichts · B richtig · C alt · D Grenztage richtig | Anteile heissen «zu frisch»/«zu alt» | FC-050 |
| Ertragsfenster | Espresso: Rezept-Ertrag ÷ Rezept-Dosis × Dosis; Ristretto 1,0–1,7; Lungo 3,0–4,0; Vergleich ungerundet, Anzeige auf 0,5 g | A Dosis 0: Rezept-Dosis · B 18 g: 36–45 · C 30 g Lungo 90–120 · D 18,1 g: Rand widerspricht | Bezug und «Wie konstant» gleich | FC-020, FC-045 |
| Tassen pro Tag | letzte höchstens 30 Tage ÷ Tage, ab 7 Tagen | A «–» · B 3.0 · C – · D richtig | Tageszähler im Verlauf zählt anders | FC-032 |
| Wann nachbestellen | Gramm pro Tag × Anteil der Bohne (14 Tage); leer = heute + abgerundet (Rest ÷ Verbrauch) | A keine Karte · B Datum · C Rest unter Dosis: Bohne fehlt · D richtig | Liste zeigt die Bohne noch | FC-022 |
| Note einer Bohne | Mittel aller Noten, einmal gerundet; Rangliste Mittel der besten 3 | A keine · B richtig · C – · D Gleichstand je Handy verschieden | eine Regel | FC-033 |
| Anteil «Sehr gut/Top», Prozente | Noten ab 4 ÷ alle × 100; Teile ergeben 100 | A 0/0/0 · B 34/33/33 · C 100/0/0 · D – | gleich | – |
| Dein Rezept | Median der Bezüge ab Note 4 (ab 3 Stück); Mahlgrad ganze Zahl | A nichts · B richtig · C stufenlos gerundet · D – | Profil und Diagramme nur Espresso, aktive Mühle | FC-026, FC-048, FC-049, FC-052 |
| Vorbelegung Bezug | Zeit, Dosis, Ertrag aus der Getränke-Gruppe; Mahlgrad aus dem letzten Bezug jeder Gruppe; Plan ohne Getränk und Mühle | A 15 / Fenstermitte · B richtig · C Mühle 0–10: 15 ausserhalb · D nach Lungo falsche Werte | – | FC-017, FC-019, FC-039 |
| Verlauf | gemacht oder getrunken, optional Bohne; neueste zuerst; Tageskarte; Etappen 30 Tage, mindestens 20 | A Leerzustand · B richtig · C Etappen · D Mitternacht richtig | Filter bleibt nach Sprung oder Personenwechsel hängen | FC-003, FC-031, FC-032 |
| Band «warten auf Bewertung» | ohne «Nur Verbrauch», ohne Note und Regler, du bist Trinker, nicht von heute | – | Bohnenfilter gilt, Personenfilter nicht | – |
| Bohnenliste «Zuletzt» und Auswahl | letzter Bezug, dann Röstdatum, dann Anlage; Archiv getrennt | – | Liste und Auswahl gleich | FC-004 |
| Rangliste und Beste Bezüge | ab 3 Noten, beste 3, dann Anzahl; Beste Bezüge: Note, dann neuer, höchstens 3; Person = getrunken | – | ohne letzten Gleichstand-Schlüssel | FC-033 |
| Röstungen | Röstdatum (ohne: Erfassungstag) absteigend; die erste ist «aktuell» | A «unbekannt» · B richtig · D älteres Datum wird nicht aktuell | Auswahl nicht unterscheidbar | FC-012, FC-036 |
| Vergleich mit dem letzten Bezug | neuester anderer Bezug der Bohne mit gleicher Mühle, ohne Blick auf Getränk und (beim Bearbeiten) Zeit | – | Bezug-Fenster nimmt den Bezug davor | FC-013, FC-021 |
| Vorzeichen Temperatur und Regler | + / Minus, Dreieck sauer, Quadrat bitter | – | Minuszeichen uneinheitlich | FC-027 |

### Pflicht-Output 3: Priorisiertes Backlog
Kein Fund steht schon mit alter ID in `docs/backlog.md`. Ausführliche Code-Spur und Nachweis je Fund im Anhang.

| ID | Prio | Nachweis | Kategorie | Wo (Screen & Datei) | Heute | Soll | Aufwand |
|---|---|---|---|---|---|---|---|
| FC-009 | P0 (war P2) | [Belegt] | Daten | Bezug bearbeiten · ShotScreen.jsx | «Änderung speichern» schreibt den Stand beim Öffnen zurück und löscht eine inzwischen gegebene Note samt Notiz, auch auf dem anderen Handy. | Nur Geändertes übernehmen, der Rest kommt aus dem aktuellen Bezug. | Mittel |
| FC-010 | P0 (war P1) | [Belegt] | Sync | Abgleich · useSync.js, firebase.js, firestore.rules | Ein älterer Offline-Stand überschreibt den neueren auf dem Server; die Handys bleiben verschieden. Mit nachgebildetem Server nachgerechnet, nicht gegen Firebase. | Der ältere Stand darf den neueren nicht überschreiben; der neuere wird nochmals gesendet. | Gross |
| FC-028 | P0 (war P2) | [Belegt] | Daten | Bohne bearbeiten · data/updates.js, BeansScreen.jsx | «Bohne speichern» wirft eine inzwischen abgeglichene Röstung weg; ihre Bezüge wandern auf die alte Packung. | Nur im Formular geänderte oder entfernte Röstungen übernehmen. | Mittel |
| FC-001 | P1 (war P2) | [Belegt] | Verdrahtung | Bewerten-Fenster · RateSheet.jsx, CheckPanel.jsx | Zurücktaste tut nichts, solange die Prüffrage steht. | Erst die Frage, dann das Fenster schliessen. | Klein |
| FC-002 | P1 (war P2) | [Belegt] | Verdrahtung | Fenster auf Bohnen, Verlauf, Mehr · useDiscard.js | «Rückgängig» nach «Verworfen» tut nach einem Bildschirmwechsel nichts; das Getippte ist weg. | Meldung mit dem Bildschirm entfernen oder zurückführen und Fenster öffnen. | Mittel |
| FC-008 | P1 (war P2) | [Belegt] | Daten | Bezug bearbeiten · App.jsx | Ein angefangenes Bearbeiten geht ohne Meldung verloren (neuer Bezug von der Bohne aus, anderer Bezug bearbeiten). | «Verworfen» mit «Rückgängig» wie bei «Abbrechen». | Klein |
| FC-011 | P1 (war P2) | [Belegt] | Zahlen | Bezug · ShotScreen.jsx, useQuickEntry.js | «Nur 18 g» lässt «Für Paloma» stehen; der nächste Bezug zählt bei ihr. | Danach wieder «für mich». | Klein |
| FC-012 | P1 (war P2) | [Belegt] | Zahlen | Bohnen-Seite, Bezug · data/coffee.js | Neue Röstung mit älterem Röstdatum wird nicht aktuell; Vorrat, Kosten, Frische laufen auf der alten Packung. | Die neu angefangene Packung gilt, oder die App fragt (Frage 3). | Mittel |
| FC-019 | P1 (war P2) | [Belegt] | Zahlen | Bezug · ShotScreen.jsx, data/plan.js | Nach Ristretto oder Lungo steht der Espresso mit dessen Mahlgrad (teils auch Ertrag, Zeit) da. | Vorlage, Mahlgrad und Plan pro Getränke-Gruppe (Frage 2). | Mittel |
| FC-020 | P1 (war P3) | [Belegt] | Zahlen | Bezug, «Wie konstant» · data/coffee.js | Ein Wert im angezeigten Zielfenster gilt als «ausserhalb». | Angezeigte Ränder nach innen runden. | Klein |
| FC-023 | P1 (war P3) | [Belegt] | Zahlen | Auswertung Verbrauch · AnalysisScreen.jsx, data/insights.js | «Pro Tasse» ohne Stern, obwohl Preise fehlen. | Gleicher Stern und gleiche Fussnote wie bei den Ausgaben. | Klein |
| FC-025 | P1 (war P3) | [Belegt] | Zahlen | Packungsfelder · BatchExtras.jsx | Preis über 200 und Packung über 2000 g werden still gekappt. | Meldung unter dem Feld statt kappen. | Klein |
| FC-029 | P1 (war P2) | [Belegt] | Daten | Mehr, doppelte Namen · data/names.js | Herkünfte mit Klammer oder Schrägstrich gelten als doppelt; «Zusammenführen» löscht die Region. | Alles hinter dem Land zählt beim Vergleich mit. | Klein |
| FC-032 | P1 (war P3) | [Belegt] | Zahlen | Verlauf · HistoryScreen.jsx | Tageszähler zählt unter «Ich» auch Palomas Tassen; die Auswertung nicht. | Nur getrunkene zählen oder «Bezüge» schreiben. | Klein |
| FC-037 | P1 (war P3) | [Belegt] | Daten | Bezug bearbeiten · ShotScreen.jsx, DateField.jsx | Ungültiges Datum wird still ignoriert; der Fehlertext spricht vom Röstdatum. | Speichern sperren, eigener Text. | Klein |
| FC-046 | P1 (war P2) | [Belegt] | Wording | Sicherung einlesen · MoreScreen.jsx, more.importSummary | Der Text verschweigt, dass Sprache, Aussehen, Vibration und «Wer bist du?» ersetzt werden. | Im Satz vor «Daten ersetzen» nennen. | Klein |
| FC-003 | P2 | [Belegt] | Listen | Verlauf, Auswertung · HistoryScreen.jsx, AnalysisScreen.jsx | Ein Sprung von der Bohnen-Seite überschreibt den gemerkten Filter und die Person. | Sprung-Filter nicht merken (Frage 1). | Klein |
| FC-005 | P2 (war P3) | [Belegt] | Verdrahtung | Wissen und zurück · App.jsx | Die Scroll-Stelle geht verloren. | An die gemerkte Stelle zurück. | Klein |
| FC-007 | P2 (war P3) | [Belegt] | Zahlen | Bohnen, Bohnen-Seite, Auswertung | Tage seit Röstung bleiben nach Mitternacht bis zum nächsten Tipp alt. | Auch hier useToday verwenden. | Klein |
| FC-013 | P2 | [Belegt] | Zahlen | Bezug bearbeiten · ShotScreen.jsx | Ein älterer Bezug wird mit neueren verglichen; Warnung vor Sprüngen, die es nicht gab. | Mit dem Bezug davor vergleichen. | Klein |
| FC-014 | P2 (war P3) | [Belegt] | Verdrahtung | Neue Bohne · BeansScreen.jsx | Archivierte Bohne «nochmals anlegen» landet auf einer fremden Bohne. | Reaktivieren und laden. | Klein |
| FC-015 | P2 (war P3) | [Belegt] | Verdrahtung | Bohnen-Seite zur Auswertung · AnalysisScreen.jsx | Bohne nur mit «Nur Verbrauch» zeigt das Diagramm einer anderen Bohne. | Zeile erst ab vollem Bezug oder Leerzustand. | Klein |
| FC-016 | P2 (war P3) | [Belegt] | Daten | Bezug · data/useBarista.js | Einen alten Bezug korrigieren ändert die vorgewählte Bohne. | Nur beim Erfassen setzen. | Klein |
| FC-017 | P2 (war P3) | [Belegt] | Zahlen | Bezug · ShotScreen.jsx, data/plan.js | Nach Mühlenwechsel belegt ein offener Hinweis den alten Mahlgrad vor. | Plan einer fremden Mühle ohne Mahlgrad. | Klein |
| FC-018 | P2 (war P3) | [Belegt] | Daten | Mehr, Sicherung · data/useBarista.js | «Frühere Stände» entstehen nur beim Kaltstart. | Auch beim Zurückkommen, etwa täglich. | Klein |
| FC-021 | P2 (war P3) | [Belegt] | Zahlen | Bezug, Bezug-Fenster · ShotScreen.jsx, ShotDetailSheet.jsx | Espresso wird mit Lungo oder Ristretto verglichen. | Nur innerhalb der Getränke-Gruppe. | Klein |
| FC-022 | P2 (war P3) | [Belegt] | Listen | Auswertung «Wann nachbestellen?» · data/analysis.js | Bohne mit weniger als einer Dosis fehlt. | Als «leer» oder «bald leer» stehen lassen. | Klein |
| FC-024 | P2 (war P3) | [Belegt] | Daten | Bohne bearbeiten · BeansScreen.jsx | Preis und Grösse älterer Packungen nicht korrigierbar. | Bei jeder Röstung bearbeitbar. | Mittel |
| FC-031 | P2 (war P3) | [Belegt] | Listen | Verlauf, Auswertung, Rangliste · FilterBar.jsx, App.jsx | Nach Wechsel von «Wer bist du?» filtert «Ich» unsichtbar auf die vorige Person. | «Ich» als «ich» merken. | Klein |
| FC-034 | P2 (war P3) | [Belegt] | Daten | Bohnen-Formular · BeansScreen.jsx | «Archivieren» oder «Reaktivieren» verwirft Getipptes ohne Meldung. | Mitspeichern oder «Verworfen» mit «Rückgängig». | Klein |
| FC-035 | P2 (war P3) | [Belegt] | Daten | Neue Bohne · BeansScreen.jsx | «Röstung zu … hinzufügen» lässt die übrigen Angaben fallen. | Auf leere Felder der Bohne übernehmen. | Klein |
| FC-036 | P2 (war P3) | [Belegt] | Listen | Bezug bearbeiten, Bohnen-Seite | Zwei Packungen ohne oder mit gleichem Röstdatum sehen gleich aus. | Erfassungsdatum dazuschreiben. | Klein |
| FC-038 | P2 (war P3) | [Belegt] | Verdrahtung | Zahlenfelder · Stepper.jsx | Plus/Minus bei offener Eingabe wird überschrieben. | Eingabe zuerst übernehmen. | Klein |
| FC-042 | P2 (war P3) | [Belegt] | Sync | Abgleich · sync/merge.js | Bohne gelöscht, während das andere Handy einen Bezug erfasst: Bezug ohne Bohne. | Bohne behalten oder Bezug zum Zuordnen anbieten. | Mittel |
| FC-043 | P2 (war P3) | [Belegt] | Daten | Mehr, Sicherung · data/useBarista.js | «Daten ersetzen» und «Alle Daten löschen» legen vorher keinen Stand an. | Unmittelbar davor einen Stand ablegen. | Klein |
| FC-044 | P2 | [Belegt] | Wording | Hinweis bei Milch · advice.yield*, data/coffee.js | «Ausgewogen» und «Geschmack passt» ohne erfassten Geschmack. | Nichts über den Geschmack sagen. | Klein |
| FC-045 | P2 (war P3) | [Belegt] | Wording | Hinweis · advice.bitterOkTime | «Bitter bei normalem Ertrag» auch bei zu viel Ertrag. | Nur nennen, was stimmt. | Klein |
| FC-047 | P2 | [Belegt] | Wording | Alle Daten löschen · more.deleteAllText | «Nicht rückgängig», obwohl Stände und Dateien bleiben. | Sagen, dass Kopien bleiben (Frage 4). | Klein |
| FC-048 | P2 | [Belegt] | Wording | Bohnen-Seite · bean.chartNoDate, profile.none | Nennt fehlendes Röstdatum oder «kein guter Bezug», obwohl es an Mühle oder Getränk liegt. | Richtigen Grund nennen. | Klein |
| FC-049 | P2 (war P3) | [Belegt] | Wording | Bohnen-Seite · profile.noTendency | «Keine Tendenz», obwohl nur der Mahlgrad ausgeblendet ist. | Nur über Zeit und Temperatur sprechen. | Klein |
| FC-050 | P2 (war P3) | [Belegt] | Wording | Auswertung Verbrauch · freshShare.* | «zu frisch» und «zu alt» zählen auch «ruht noch» und «wird älter». | «davor» und «danach». | Klein |
| FC-051 | P2 (war P3) | [Belegt] | Wording | Startvorschlag · start.age.flat | Behauptet etwas über die Bohne, obwohl nur gerundet oder gekappt wurde. | Nur die Folge nennen. | Klein |
| FC-052 | P2 (war P3) | [Belegt] | Wording | Auswertung Einstellen · ana.tuneEmpty | Die genannte Bedingung reicht nicht. | Bedingung «dieselbe Packung» nennen. | Klein |
| FC-053 | P2 (war P3) | [Belegt] | Wording | Bohnenauswahl · stock.line, data/batchInfo.js | «reicht für ca. 0 Bezüge». | «leer» oder «bald leer». | Klein |
| FC-054 | P2 (war P3) | [Belegt] | Wording | Bohnen-Seite · pack.title | «Packung leer», obwohl noch bis zu 3 Bezüge drin sind. | Als Frage: «Packung leer?». | Klein |
| FC-055 | P2 (war P3) | [Belegt] | Wording | Bezug, Sicherungs-Hinweis · backup.synced.* | «Alles ist abgeglichen», sobald man angemeldet ist. | Stand nicht behaupten. | Klein |
| FC-056 | P2 (war P3) | [Belegt] | Wording | Mehr, Konto · sync.attentionHint | «zuletzt: Noch nicht abgeglichen» mit «Seit über 24 Stunden». | Eigener Satz ohne Zeitpunkt. | Klein |
| FC-059 | P2 (war P3) | [Belegt] | Wording | Englisch · i18n/en.js | Ertrag heisst mal «yield», mal «output». | Überall «yield». | Klein |
| FC-061 | P2 (war P3) | [Belegt] | Wording | Bezug · dosing.time, csv.grindTime | «Mahlzeit» liest sich als Essen. | «Mahldauer». | Klein |
| FC-062 | P2 (war P3) | [Belegt] | Wording | Bohnen, Geräte · beans.reactivate | «Wieder aktivieren» und «Reaktivieren». | Überall «Reaktivieren». | Klein |
| FC-063 | P2 (war P3) | [Belegt] | Wording | Wissen · knowledge/de.js, en.js | «Brühzeit» und «Doppelshot». | Wörter der App. | Klein |
| FC-065 | P2 (war P3) | [Belegt] | Wording | Wissen, Die Getränke · knowledge/* | Satz zum Lernen ist unverständlich und ungenau. | «Ristretto und Lungo lernen getrennt.» | Klein |
| FC-004 | P3 | [Belegt] | Verdrahtung | Bohnenliste · App.jsx, BeansScreen.jsx | Liste steht nach Tab-Wechsel an der Scroll-Stelle der Bohnen-Seite. | Eigene Stelle der Liste. | Klein |
| FC-006 | P3 | [Belegt] | Verdrahtung | Neue Bohne, «Warum?» · BeansScreen.jsx | Danach führt die Zurücktaste in die Bohnenliste. | viaShot mit merken. | Klein |
| FC-026 | P3 | [Belegt] | Zahlen | Stufenlose Mühle · data/analysis.js, memory.js, exportImport.js | Mahlgrad wird auf ganze Zahlen gerundet (heute ohne Wirkung). | Auf den Schritt der Mühle runden. | Mittel |
| FC-027 | P3 | [Belegt] | Semantik | Diagramme, Bezug · AnalysisCharts.jsx u. a. | Minus wird «-1» oder «−1» geschrieben; vier Kopien der Formatierung. | Eine Funktion. | Klein |
| FC-030 | P3 | [Belegt] | Listen | Doppelte Namen · data/names.js | «Kenia AA» und «Kenia AB» als Tippfehler angeboten. | Kurze Zusätze nicht angleichen. | Klein |
| FC-033 | P3 | [Belegt] | Listen | Rangliste · data/extras.js | Bei Gleichstand können die Plätze je Handy anders sein. | Dritter Sortierschlüssel. | Klein |
| FC-039 | P3 | [Belegt] | Zahlen | Bezug · ShotScreen.jsx | Neue Mühle mit kleiner Skala startet mit 15 ausserhalb (heute ohne Wirkung). | Startwert in die Grenzen legen. | Klein |
| FC-040 | P3 | [Belegt] | Daten | Mehr, Geräte · MoreScreen.jsx | «Ausmustern» speichert auch einen leeren Namen. | Gleiche Prüfung wie beim Speichern. | Klein |
| FC-041 | P3 | [Belegt] | Sync | Beispielbohne · sync/merge.js | Echter Bezug kommt beim anderen Handy ohne Bohne an (nur Anfangszeit). | Beispielbohne zur eigenen machen. | Klein |
| FC-057 | P3 | [Belegt] | Wording | Sicherung einlesen · MoreScreen.jsx | Meldung in der alten Sprache. | Neue Sprache verwenden. | Klein |
| FC-058 | P3 | [Belegt] | Wording | Absturz-Schirm · ErrorBoundary.jsx | Sprache des Handys statt der App. | Gewählte Sprache. | Klein |
| FC-060 | P3 | [Belegt] | Wording | Englisch · i18n/en.js, knowledge/en.js | Amerikanische neben britischer Schreibweise. | Britisch. | Klein |
| FC-064 | P3 | [Belegt] | Wording | Wissen · knowledge/de.js | «lange Nachhall». | «langer Nachhall». | Klein |
| FC-066 | P3 | [Belegt] | Wording | Wissen, Die Bohne · knowledge/* | Rät zu Notizen statt zu den Feldern. | Auf «Details zur Bohne» verweisen. | Klein |
| FC-067 | P3 | [Belegt] | Wording | i18n/de.js, en.js, BeanProfile.jsx | Texte, die nie angezeigt werden; der Test übersieht sie. | Löschen, Test strenger. | Klein |

### Pflicht-Output 4: Wording-Korrekturtabelle
| ID | Wo (Screen & Datei/Key) | Aktuelles Wording | Problem / Abweichung zum Code | Textvorschlag DE | Textvorschlag EN |
|---|---|---|---|---|---|
| FC-044 | `advice.yieldHigh`, `advice.yieldLow`, `why.advice.yieldHigh`, `why.advice.yieldLow`; `src/data/coffee.js` (`dialInAdvice`, `yieldOnly`). | «Ausgewogen, aber mehr Ertrag als das Ziel …» (ebenso yieldLow und «Warum?») | Bei Milch ohne «Espresso pur probiert» kommt der Hinweis nur aus dem Ertrag. Er steht auch bei der Note «Schlecht» da und sagt «Ausgewogen» bzw. «Geschmack passt». | `advice.yieldHigh`: «Mehr Ertrag als das Ziel: Zeit um 2 s kürzen.»; `advice.yieldLow`: «Weniger Ertrag als das Ziel: Zeit um 2 s verlängern.»; `why.advice.yieldHigh`: «Es läuft mehr Wasser durch als geplant. Weil …» (Rest wie heute); `why.advice.yieldLow`: «Es kommt weniger heraus als geplant. Etwas …» (Rest wie heute) | “More yield than the target: make the time 2 s shorter.”; “Less yield than the target: make the time 2 s longer.”; “More water runs through than planned. Since …”; “Less comes out than planned. A little …” |
| FC-045 | `advice.bitterOkTime`; `src/data/coffee.js` (`dialInAdvice`). | «Bitter bei normalem Ertrag und tiefster Temperatur» | Ist der Ertrag zu hoch und die Temperatur schon am Tiefpunkt, erscheint «Bitter bei normalem Ertrag und tiefster Temperatur», während das Ertragsfeld rot ist. | «Bitter bei tiefster Temperatur: Zeit um 2 s kürzen.» | “Bitter at the lowest temperature: make the time 2 s shorter.” |
| FC-046 | `more.importSummary`; `src/screens/MoreScreen.jsx` (Knopf «Daten ersetzen»). | «… Sie ersetzt alle Daten auf diesem Handy …» | Sprache, Hell/Dunkel, Vibration und «Wer bist du?» kommen aus der Datei. Ohne Konto macht eine Sicherung vom anderen Handy dich zur anderen Person. | «Die Sicherung enthält {beans} und {shots}. Sie ersetzt alle Daten auf diesem Handy ({curBeans}, {curShots}), auch Sprache, Aussehen, Vibration und «Wer bist du?».» | “The backup contains {beans} and {shots}. It replaces all data on this phone ({curBeans}, {curShots}), including language, appearance, vibration and “Who are you?”.” |
| FC-047 | `more.deleteAllText`; `src/data/useBarista.js` (`resetAll`). | «… Das lässt sich nicht rückgängig machen.» | `resetAll` leert nur den Datenstand. «Frühere Stände» und die Dateien in «Documents/Barista» bleiben; über «Zurückholen» kommt alles wieder. | «{beans} und {shots} werden gelöscht. Kopien bleiben unter «Frühere Stände» und in «Documents/Barista».» | “{beans} and {shots} will be deleted. Copies stay under “Earlier versions” and in “Documents/Barista”.” |
| FC-048 | Bohnen-Seite, `bean.chartNoDate`, `profile.none`; `src/screens/BeanDetailScreen.jsx` (`charted`). | «Die Kurve braucht ein Röstdatum», «Noch kein guter Bezug» | Die Kurve zählt nur Espresso-Bezüge der aktiven Mühle mit Röstdatum. Fehlen sie, steht immer «Die Kurve braucht ein Röstdatum», etwa nach einem Mühlenwechsel oder bei Lungo. Ebenso sagt `profile.none` dann «Noch kein guter Bezug», obwohl «Beste Bezüge» darüber welche zeigt. | `bean.needTwo`: «Ab 2 bewerteten Espresso-Bezügen mit dieser Mühle erscheint hier die Kurve.»; `profile.none`: «Noch kein guter Espresso (ab «Gut») mit dieser Mühle.» | “The curve appears once there are 2 rated espresso shots with this grinder.”; “No good espresso (“Good” or better) with this grinder yet.” |
| FC-049 | Bohnen-Seite, `profile.noTendency`; `src/components/BeanProfile.jsx` (Aufruf mit `showGrind={false}`). | «… keine auffällige Tendenz.» | Hat die Bohne nur beim Mahlgrad eine Tendenz, steht «Die guten Bezüge liegen nah am Standardrezept: keine auffällige Tendenz.» | «Bei Zeit und Temperatur keine auffällige Tendenz.» | “No noticeable tendency in time or temperature.” |
| FC-050 | Auswertung → Verbrauch, `freshShare.before`, `freshShare.after`, `freshShare.early`; `src/data/trends.js` (`freshShare`). | «zu frisch», «zu alt» | «zu frisch» enthält die Ruhephase («Oft schon gut trinkbar»), «zu alt» enthält «wird älter», das die App sonst nicht «alt» nennt. | `before`: «davor», `after`: «danach»; `freshShare.early`: «Viele Kaffees kommen aus Bohnen vor dem Sweet Spot. …» (Rest wie heute) | “before”, “after”; “Many coffees use beans that have not reached the sweet spot. …” |
| FC-051 | Startvorschlag «Wie kommt das?», `start.age.flat`; `src/data/profile.js` (`ageShift`). | «Das Alter hat den Mahlgrad kaum verändert» | Liegen beide Alter weiter als 7 Tage ausserhalb der gemessenen Spanne oder ist die Änderung kleiner als eine halbe Stufe, behauptet der Text etwas über die Bohne, auch wenn die Kurve eine Steigung hat. | «Damals Tag {d} nach der Röstung, jetzt Tag {n}. Die Stufe bleibt gleich.» | “Back then day {d} after roasting, now day {n}. The step stays the same.” |
| FC-052 | Auswertung → Einstellen, `ana.tuneEmpty`; `src/data/analysis.js` (`MIN`, `packPath`, `recipeOf`, `tasteByRatio`). | «Ab 3 bewerteten Bezügen einer Bohne …» | Der Einstellweg braucht 3 bewertete Bezüge derselben Packung, «Dein Rezept» 3 ab «Sehr gut», «Wann kippt der Geschmack» 5 mit Regler. Drei schwache Noten aus drei Packungen ergeben nichts. | «Ab 3 bewerteten Bezügen derselben Packung erscheinen hier Diagramme.» | “Charts appear here once a bag has 3 rated shots.” |
| FC-053 | Bezug → Bohne wählen, `stock.line`; `src/data/batchInfo.js`. | «reicht für ca. 0 Bezüge» | Unter einer Dosis steht «Noch ca. 10 g, reicht für ca. 0 Bezüge», bei 0 g «Noch ca. 0 g, …», während Liste und Bohnen-Seite «bald leer» und «leer» sagen. | «leer» bzw. «bald leer» (keine neuen Texte) | “empty” / “almost empty” |
| FC-054 | Bohnen-Seite und Fenster, `pack.title`; `src/screens/BeanDetailScreen.jsx`. | «Packung leer» | Darüber steht «Reicht noch für ca. 3 Bezüge», die Zeile darunter «Packung leer». | «Packung leer?» | “Bag empty?” |
| FC-055 | Bezug, Sicherungs-Hinweis, `backup.synced.never`, `backup.synced.ago`; `src/screens/ShotScreen.jsx` (`synced`). | «Alles ist abgeglichen» | Auch bei «Abgleich unterbrochen» oder «Abgleich gestört» steht «Alles ist abgeglichen». Selten, weil der Hinweis mit Abgleich nur nach 60 Tagen ohne Datei kommt. | `backup.synced.never`: «Eine zusätzliche Sicherung schadet nicht.»; `backup.synced.ago`: «Letzte zusätzliche Sicherung vor {n} Tagen.» | “An extra backup does no harm.”; “Last extra backup {n} days ago.” |
| FC-056 | Mehr → Konto, `sync.attentionHint`; `src/components/SyncSection.jsx`. | «(zuletzt: Noch nicht abgeglichen)» | Wurde noch nie abgeglichen: «Seit über 24 Stunden nicht abgeglichen (zuletzt: Noch nicht abgeglichen)», auch gleich nach dem Anmelden. | Ohne `lastSync`: «Noch nicht abgeglichen. Prüfe Internet und Anmeldung.» | “Not synced yet. Check internet and sign-in.” |
| FC-057 | Mehr → Sicherung einlesen, `toast.imported`; `src/screens/MoreScreen.jsx`. | «Sicherung eingelesen» in der alten Sprache | Wechselt die Datei die Sprache, ist die Meldung noch in der vorherigen. | «Sicherung eingelesen» (Text bleibt) | “Backup restored” (unchanged) |
| FC-058 | `crash.*`; `src/components/ErrorBoundary.jsx`. | crash.* in der Handy-Sprache | Wer die App auf Englisch nutzt und ein deutsches Handy hat, sieht den Notausgang auf Deutsch (und umgekehrt). | Texte bleiben | unchanged |
| FC-059 | `src/i18n/en.js`: `advice.sourHigh`, `sourLow`, `sourOk*`, `bitterLow`, `bitterOk*`, `why.advice.*`, `change.res.yield`. | «output» | Das Feld heisst «Yield», die Hinweise sprechen von «output». | (Deutsch unverändert: «Ertrag») | “output” → “yield”, z. B. “Yield {a} → {b} g”, “Sour with a high yield in the same time: …”, “Bitter with a low yield: …” |
| FC-060 | `src/i18n/en.js` (`fresh.aging.short`, `aging.need`, `advice.sourLow`), `src/knowledge/en.js`. | «aging», «flavor», «channeling» u. a. | «aging», «flavor», «odors», «recognize», «emphasizes», «stabilize», «center», «channeling» neben «dialled», «analysed», «millimetres». | (Deutsch unverändert) | ageing, Ageing, flavour(s), odours, recognise, emphasises, stabilise, centre, channelling |
| FC-061 | Bezug und Bezug-Fenster, `dosing.time`, `detail.grindTime`, `csv.grindTime`. | «Mahlzeit» | Das Feld für die Dauer des Mahlens heisst «Mahlzeit». | «Mahldauer», CSV «Mahldauer (s)» | “Grind time” (unchanged) |
| FC-062 | `beans.reactivate` (Bohne), `more.reactivate` (Gerät). | «Wieder aktivieren» / «Reaktivieren» | Zwei Wörter für dasselbe. | Beide «Reaktivieren» | “Reactivate” (unchanged) |
| FC-063 | `src/knowledge/de.js`: Kapitel `pressure` und `troubleshooting` (Kasten «Deine Geräte»), Glossar «Flat White». | «Brühzeit», «Doppelshot» | Entscheid Paket 4: «Zeit» statt «Brühzeit», «Bezug» statt «Shot». In der App heisst das Feld «Zeit». | «… und Zeit einstellen», «… Brühtemperatur (−4 bis +4) und Zeit zur Verfügung»; Glossar: «Doppelter Espresso mit feinem Milchschaum, meist kleiner als ein Latte.» | “… and time”, “… and time available …”; “Double espresso with fine milk foam, usually smaller than a latte.” |
| FC-064 | Wissen → Extraktion verstehen, Tabelle; `src/knowledge/de.js`. | «lange Nachhall» | Falsches Geschlecht. | «Süss, ausgewogen, langer Nachhall» | “Sweet, balanced, long finish” (unchanged) |
| FC-065 | Wissen → Die Getränke, Kasten «So lernt die App»; `src/data/analysis.js` (`espresso`). | «… haben denselben Bezug …» | «Haben denselben Bezug» ist unverständlich; «Dein Rezept», Einstellweg, Geschmack-Diagramm und «Wie konstant» zeigen nur die Espresso-Gruppe. | «… haben denselben Espresso und lernen voneinander. Ristretto und Lungo lernen getrennt.» | “… share the same espresso and learn from each other. Ristretto and lungo learn separately.” |
| FC-066 | Wissen → Die Bohne, Praxis-Tipp; `src/knowledge/de.js`. | «Notiere es in den Notizen der Bohne …» | Dafür gibt es die Felder «Herkunft», «Sorte» und «Aufbereitung»; nur aus ihnen findet der Startvorschlag ähnliche Bohnen. | «… Trage es bei der Bohne unter «Details zur Bohne» ein, dann erkennst du deinen Geschmack wieder.» | “… Add it to the bean under “Bean details”, and you will recognise your taste.” |
| FC-067 | `src/i18n/de.js` und `en.js`. | check.balanceTag, csv.tags, profile.best, start.* u. a. | `check.balanceTag`, `csv.tags`, `profile.best`, `start.title.*`, `start.how`, `start.how.own`, `start.how.similar`, `start.sim.suggestion`; `aging.*` nur bei `showAging`, das niemand mehr setzt. | löschen | delete |
| FC-037 | Bezug bearbeiten, «Zeitpunkt» · DateField.jsx | «Das Röstdatum liegt in der Zukunft» | Das Feld ist das Datum des Bezugs. | «Der Zeitpunkt liegt in der Zukunft» | “The time is in the future” |

### Pflicht-Output 5: Fragen an dich (noch kein Code)
1. **Sprung von der Bohnen-Seite (FC-003):** Soll der Filter aus dem Sprung nur für diesen Besuch gelten, und der Verlauf danach wieder deinen eigenen Stand zeigen? Empfehlung: ja.
2. **Mahlgrad nach Ristretto oder Lungo (FC-019):** Soll der Espresso seinen eigenen letzten Mahlgrad bekommen, oder gilt der Mahlgrad als «Stand der Mühle»? Empfehlung: eigener pro Getränke-Gruppe.
3. **Neue Packung mit älterem Röstdatum (FC-012):** Gilt immer die zuletzt angefangene Packung als aktuell, oder soll die App fragen? Empfehlung: die zuletzt angefangene.
4. **«Alle Daten löschen» (FC-047):** Sollen die Kopien bleiben (dann sagt es der Text), oder sollen die früheren Stände mitgelöscht werden? Empfehlung: Kopien bleiben.
5. **Abgleich nach Arbeit ohne Netz (FC-010):** Bauen wir die Absicherung jetzt (neue Regel, die du in der Firebase-Konsole einfügen müsstest), oder zuerst den Zwei-Handy-Test T1? Empfehlung: jetzt bauen und mit T1 prüfen.

---

## Anhang: Rohfunde Pass 0–3

## Pass 0

### 0.1 Aufräumen
- `docs/func-audit-master.md` war vorhanden. Übertragen (Commit `e7dfcea`): offene Gerätetests FM-27Q1-063, 064 und der Prüfschritt zu 004 nach `docs/backlog.md` Abschnitt I; «Explizit entkräftet» 058 und 060 sowie die bewusst nicht gebauten 006 und 070 nach `docs/entscheidungen.md` (2027-01-01). Alle übrigen FM-27Q1-Funde sind in den Paketen 1 bis 8 gebaut (PR 50 bis 57). Die Entscheide zu den Challenge-Fragen standen schon in `docs/entscheidungen.md` (2026-12-30).
- Gelöscht (Commit `5cca902`): nur `docs/func-audit-claude.md`, `docs/func-audit-gemini.md`, `docs/func-audit-master.md`. Die Berichte des UX-Audits (`docs/audit-*.md`) bleiben.

### 0.2 Umfang
- **Ganze App auf dem aktuellen Stand, Build 59** (`c18dbf7`). Entscheid Yannic 2027-01-01: «prüfe nicht was geändert wurde, mach auf dem aktuellen stand das audit». Die frühere Eingrenzung auf die Änderungen seit dem letzten Audit gilt nicht mehr.
- Die Änderungen seit Build 51 (65 Dateien, PR 50 bis 57 und 59) sind das grösste Risiko, aber auch unveränderter Code wird geprüft. Das Inventar in 0.6 nennt nur die geänderten Teile; Screens, Datenquellen und Nutzerreisen der ganzen App stehen im Inventar des letzten Audits (`git show c18dbf7:docs/func-audit-claude.md`, Abschnitt 0.5) und gelten weiter.
- Nicht im Umfang: Layout, Kontrast, grosse Schrift und Vorlesen (Guide 1 bzw. Entscheid 2026-12-31), Sicherheit und Leistung (Guide 3).
- `git tag -l "audit-*"` ist leer. Nach dem Audit kommt der Tag `audit-func-2027-q1-2` auf Build 59.

### 0.3 Verbindliche Regeln aus der Doku 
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

### 0.6 Inventar der Änderungen seit Build 51 (Schwerpunkt, nicht Grenze)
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

## Pass 1, Teil A (geänderter Code)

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

---

## Pass 1, Teil B (restliche App)

**Vorgehen:** Alles, was Teil A nicht abgedeckt hat, auf dem Stand Build 59, nach den Punkten 1 bis 6. Code gelesen und verfolgt; Verdachtsfälle im gebauten Browser-Stand nachgestellt (`npm run build`, Playwright 360 × 740, de-CH, Zürich, mit Beispieldaten; Skript `/tmp/fa-e2e/e2e/partb.spec.js`), der Abgleich mit einem Node-Skript gegen `merge.js` und `syncState.js` (`/tmp/fa-sync.mjs`, beide nicht im Repo). Nicht am Handy und nicht gegen Firebase geprüft. Ohne Zweitprüfung. Tests: Vitest 354 grün.

Keiner der Funde ist ein wieder aufgetauchter FM-27Q1-Punkt.

### Funde

#### FC-008 · Ein angefangenes Bearbeiten geht still verloren · [Belegt] · P2
- **Wo:** Bezug bearbeiten, `src/App.jsx` (`goTo`, `startEdit`).
- **Code-Spur:** Während des Bearbeitens lassen sich die Tabs wechseln, das Getippte bleibt. Zwei Wege beenden es ohne Meldung: (a) Bohnen → Bohne → «Bezug erfassen» oder «Übernehmen», oder eine neue Bohne speichern → `goTo('shot', opts)` setzt `editShot` auf null. (b) Verlauf → anderen Bezug → «Bearbeiten» → `startEdit` ersetzt `editShot`. Keiner der beiden ruft `leave()` auf.
- **Zitat:** `if (id === 'shot' && opts) setEditShot(null);`
- **Nachweis:** Klicktest: Mahlgrad 13 → 14 geändert, Weg (a): Titel «Bezug erfassen», keine Meldung. Weg (b): zurück zum ersten Bezug steht wieder 13, keine Meldung.
- **Heute:** Die Änderungen sind weg, ohne «Verworfen».
- **Soll:** Wie bei «Abbrechen» (UM-27Q1-027): «Verworfen» mit «Rückgängig», wenn etwas geändert war.
- **Auswirkung:** Man glaubt, die Korrektur sei noch offen oder gespeichert; der Bezug bleibt falsch.

#### FC-009 · «Änderung speichern» überschreibt eine inzwischen gegebene Bewertung · [Belegt] · P2
- **Wo:** Bezug bearbeiten, `src/screens/ShotScreen.jsx` (`firstForm`, `doSave`).
- **Code-Spur:** Das Formular kopiert den Bezug beim Öffnen und lädt nie nach. Wird derselbe Bezug danach bewertet (im Verlauf auf diesem Handy, oder von der anderen Person über den Abgleich), speichert `doSave` das alte `rating: null`, `balance: null` und die alte Notiz mit neuerem Zeitstempel darüber.
- **Zitat:** `const [form, setForm] = useState(() => draft || baseForm.current);`
- **Nachweis:** Klicktest: offenen Bezug «Bearbeiten» → Tab Verlauf → «Bewerten» (Sehr gut, gespeichert: Note 4) → Tab Bezug → Mahlgrad ändern → «Änderung speichern»: Note `null`, Regler `null`.
- **Heute:** Die Bewertung ist ohne Hinweis gelöscht, auch auf dem anderen Handy.
- **Soll:** Beim Speichern nur übernehmen, was im Formular geändert wurde, oder unveränderte Felder aus dem aktuellen Bezug nehmen.
- **Auswirkung:** Verlust von Note und Notiz. Über den Abgleich: Paloma bewertet ihren Kaffee, während Yannic den Ertrag korrigiert.

#### FC-010 · Nach Änderungen ohne Netz können die beiden Handys dauerhaft Verschiedenes zeigen · [Belegt] · P1
- **Wo:** Abgleich, `src/sync/useSync.js` (`flush`, `watchAuth`), `src/sync/firebase.js` (`push`), `src/sync/merge.js`.
- **Code-Spur:** Gesendet wird mit `setDoc` ohne Vergleich mit dem Server, auch `firestore.rules` prüft keinen Zeitstempel. Handy A ändert offline einen Eintrag, B ändert denselben später und sendet. Kommt A online, überschreibt sein älterer Stand den neueren auf dem Server (beim App-Start ruft `watchAuth` `flush()` auf, bevor die Server-Daten da sein müssen). B lehnt den älteren Stand ab und sendet nicht nochmals (`pushed` steht schon höher). A hat den neueren Stand nie gesehen oder verliert ihn aus der Anzeige.
- **Zitat:** `return setDoc(doc(db, kind, id), data);`
- **Nachweis:** Skript mit den echten Funktionen `pendingPushes`, `noteRemote`, `mergeRemote` und einem nachgebildeten Server ohne Prüfung: Ergebnis «Server: von A · A: von A · B: von B (neuer)», auch nach einem weiteren Sende-Lauf. Das Verhalten von Firestore selbst (Warteschlange) ist nicht nachgestellt.
- **Heute:** Die Regel «die neuere Änderung gewinnt» gilt nur auf den Handys, nicht auf dem Server. Eine Bohne ist ein einziges Dokument: Eine neue Packung auf B kann so auf A und dem Server fehlen.
- **Soll:** Der ältere Stand darf den neueren nicht überschreiben (Regel in `firestore.rules` oder Transaktion), und wer einen älteren Stand vom Server bekommt, sendet seinen neueren nochmals.
- **Auswirkung:** Stille, bleibende Abweichung bei Bohnen, Vorrat oder Bezügen; bei Neuinstallation kommt der ältere Stand.

#### FC-011 · «Nur 18 g» lässt «Für Paloma» stehen, der nächste Bezug läuft auf sie · [Belegt] · P2
- **Wo:** Bezug erfassen, `src/screens/ShotScreen.jsx` (Knopf «Nur … g»), `src/components/useQuickEntry.js`.
- **Code-Spur:** «Bezug speichern» setzt Person und Getränk zurück (`doSave`). Der Nur-Verbrauch-Knopf speichert mit `form.maker`/`form.drinker` und ändert das Formular nicht.
- **Zitat:** `onClick={() => quick({ bean, dose: form.dose, drink: form.drink, maker: form.maker, drinker: form.drinker })}`
- **Nachweis:** Klicktest: «Für Paloma» → «Nur 18 g» → Zeile zeigt weiter «für Paloma» → «Bezug speichern»: gespeichert mit `authorId p_yz`, `drinker p_pg`.
- **Heute:** Der eigene nächste Kaffee zählt bei Paloma (Noten, Tassen, Kosten).
- **Soll:** Entscheid 2026-12-27: «Nach dem Speichern gilt wieder ‹für mich›», auch nach «Nur 18 g».
- **Auswirkung:** Falsch zugeordnete Bezüge; Paloma soll einen Kaffee bewerten, den sie nie hatte.

#### FC-012 · Neue Röstung mit älterem Röstdatum wird nicht zur aktuellen Packung · [Belegt] · P2
- **Wo:** Bohnen-Seite «+ Neue Röstung», «Packung leer?», Bezug; `src/data/coffee.js` (`batchesOf`, `batchKey`, `currentBatch`).
- **Code-Spur:** Aktuell ist die Röstung mit dem jüngsten Röstdatum, bei «Datum unbekannt» zählt der Erfassungstag. Eine neu angefangene Packung mit früherem Datum (z. B. nach einer Packung ohne Datum) landet dahinter. Neue Bezüge, Vorrat, Preis und Frische nehmen weiter die alte; beim Erfassen lässt sich keine andere wählen.
- **Zitat:** `const batchKey = (b) => b?.roastDate || (b?.createdAt ? toIso(new Date(b.createdAt)) : '');`
- **Nachweis:** Klicktest: Bohne «Datum unbekannt», 250 g → «Neue Röstung» mit Datum vor 10 Tagen: Liste «Röstdatum unbekannt · aktuell», darunter die neue; Bezug zeigt «Röstdatum unbekannt».
- **Heute:** Meldung «Neue Röstung hinzugefügt», aber nichts ändert sich.
- **Soll:** Die zuletzt angefangene Packung gilt, oder beim Hinzufügen wird gesagt bzw. gefragt.
- **Auswirkung:** Vorrat bleibt «leer», Tage seit Röstung und Kosten der neuen Bezüge stimmen nicht.

#### FC-013 · Beim Bearbeiten eines älteren Bezugs wird mit neueren verglichen · [Belegt] · P2
- **Wo:** Bezug bearbeiten, `src/screens/ShotScreen.jsx` (`previous`, `ChangeLine`, `checkShot`).
- **Code-Spur:** `previous` ist der neueste andere Bezug der Bohne, ohne Rücksicht auf `form.createdAt`. Daraus entstehen die Zeile «Gegenüber dem letzten Bezug … Änderungen auf einmal» und die Rückfrage zum Mahlgradsprung (> 6 Stufen).
- **Zitat:** `const previous = lastShotOf(sameGrinder(learn.shots.filter((s) => s.id !== editShot?.id), grinder?.id), form.beanId);`
- **Nachweis:** Klicktest: älteren Bezug bearbeiten: «Mahlgrad 11 → 13 · Zeit 26 s → 29 s, 2 Änderungen auf einmal», 11 ist ein späterer Bezug. Die Rückfrage aus derselben Quelle am Code gelesen.
- **Heute:** Der Vergleich läuft rückwärts in der Zeit und kann vor einem «Sprung» warnen, den es nicht gab.
- **Soll:** Beim Bearbeiten den Bezug davor nehmen (wie `ShotDetailSheet` mit `s.createdAt < shot.createdAt`).
- **Auswirkung:** Verwirrende Hinweise beim Korrigieren.

#### FC-014 · Archivierte Bohne «nochmals anlegen» mit bekanntem Röstdatum führt auf eine andere Bohne · [Belegt] · P3
- **Wo:** Neue Bohne, `src/screens/BeansScreen.jsx` (`addToDupe`).
- **Code-Spur:** Gibt es die Röstung schon, wird nichts hinzugefügt, also auch nicht reaktiviert. `goTo('shot', { useBean })` findet die archivierte Bohne nicht und ignoriert den Auftrag.
- **Zitat:** `if (!known) actions.addBatch(dupe.id, roastDate, undefined, { price, grams });`
- **Nachweis:** Klicktest: Bohne archivieren, gleiche Bohne mit gleichem Datum anlegen, «Röstung zu «Peru» hinzufügen»: Meldung «Diese Röstung gibt es schon», Bezug mit «Fruchtiger Blend», «Peru» bleibt archiviert.
- **Heute:** Das Formular steht auf einer fremden Bohne.
- **Soll:** Bohne reaktivieren und laden.
- **Auswirkung:** Der nächste Bezug kann auf der falschen Bohne landen.

#### FC-015 · «Einstellweg und was gewirkt hat» zeigt bei Bohnen nur mit «Nur Verbrauch» eine andere Bohne · [Belegt] · P3
- **Wo:** Bohnen-Seite → Auswertung, `src/screens/BeanDetailScreen.jsx`, `src/screens/AnalysisScreen.jsx` (`beanId`).
- **Code-Spur:** Die Zeile erscheint ab einem Eintrag (auch Nur Verbrauch). Die Auswertung kennt nur Bohnen mit vollem Bezug und weicht auf die zuletzt benutzte aus.
- **Zitat:** `const beanId = bean === 'all' || used.some((b) => b.id === bean) ? bean : used[0]?.id || 'all';`
- **Nachweis:** Klicktest: neue Bohne «Nur18», nur «Nur 18 g», Zeile antippen: Filter «Fruchtiger Blend (Beispiel)» mit dessen Diagramm.
- **Heute:** Fremde Auswertung; erkennbar nur am Filterknopf.
- **Soll:** Zeile erst ab einem vollen Bezug, oder die gewählte Bohne mit leerem Zustand zeigen.
- **Auswirkung:** Verwechslungsgefahr beim Einstellen.

#### FC-016 · Einen alten Bezug korrigieren ändert die vorgewählte Bohne beim nächsten Start · [Belegt] · P3
- **Wo:** `src/data/useBarista.js` (`saveShot`), Bezug.
- **Code-Spur:** Jedes Speichern, auch beim Bearbeiten, setzt `lastBeanId`. Das offene Formular bleibt, nach einem Neustart wählt es die Bohne des korrigierten Bezugs.
- **Zitat:** `lastBeanId: full.beanId,`
- **Nachweis:** Klicktest: Bezug mit «Fruchtiger Blend» gespeichert, alten «Haus-Blend»-Bezug geändert, neu geladen: «Haus-Blend» vorgewählt.
- **Heute:** Die Vorauswahl springt auf eine Bohne von früher.
- **Soll:** Nur beim Erfassen (neuer Bezug) setzen.
- **Auswirkung:** Ein Bezug landet leicht auf der falschen Bohne.

#### FC-017 · Nach einem Mühlenwechsel belegt ein offener Hinweis den Mahlgrad der alten Mühle vor · [Belegt] · P3
- **Wo:** Bezug, `src/screens/ShotScreen.jsx` (`templateFor`), `src/data/plan.js` (`buildPlan`).
- **Code-Spur:** Der Plan speichert die Stufe ohne Mühle. `templateFor` nimmt ihn vor dem Mahlgrad der aktiven Mühle, auch der Wechsel-Effekt in `ShotScreen` läuft darüber.
- **Zitat:** `grind: plan?.grind ?? grindFrom?.grind ?? FALLBACK_GRIND,`
- **Nachweis:** Am Code verfolgt (`prefs.next` → `plan` → `grind`), nicht nachgestellt.
- **Heute:** Die neue Mühle startet mit einer Stufe der alten, bis ein Bezug gespeichert ist.
- **Soll:** Entscheid Nr. 15: Mahlgrad nur von der aktiven Mühle; Plan mit fremder Mühle ohne Mahlgrad anwenden.
- **Auswirkung:** Falsche Startstufe beim angekündigten Mühlenwechsel.

#### FC-018 · «Frühere Stände» entstehen nur beim Kaltstart, nicht täglich · [Belegt] · P3
- **Wo:** Mehr → Sicherung, `src/data/useBarista.js` (Lade-Effekt).
- **Code-Spur:** `addSnapshot` wird nur im einmaligen Lade-Effekt aufgerufen. Bleibt die App im Speicher (aus dem Hintergrund geholt), entsteht tagelang kein Stand.
- **Zitat:** `if (loadedData && snapshotDue(list)) {`
- **Nachweis:** Am Code: kein weiterer Aufruf von `makeSnapshot`.
- **Heute:** Was seit dem letzten Kaltstart erfasst und dann gelöscht wurde, steht in keinem Stand.
- **Soll:** Laut Steckbrief etwa täglich, also auch beim Zurückkommen in die App.
- **Auswirkung:** «Zurückholen» hat Lücken; wie gross, hängt davon ab, wie oft Android die App beendet.

### Bewertung nach Punkten des Playbooks (Teil B)

1. **Tote, halbe & fehlerhafte Interaktionen:** Alle Knöpfe und Zeilen in Onboarding, Anmelden, «Wer bist du?», Ladefehler, Absturz-Schirm, Mehr und Unterseiten, Wissen, Namen zusammenführen, Bohnen-Formular und -Seite, Bezug samt Fenstern, Vergleich, Verlauf, Auswertung haben einen Handler mit Wirkung. Leere `catch` nur bei Vibration, Bildschirm-anlassen, Systemleisten, Speicher-Ersatz: vertretbar. Funde: FC-012, FC-014.
2. **Übergänge, Parameter, Rückkehr, Berechtigungen:** Gelöschte oder fehlende Bohne/Bezug abgefangen. Keine Deep Links, Mitteilungen, Widgets. Einzige Berechtigung ist Internet; Datei-Fehler werden unter Mehr gemeldet. Funde: FC-008, FC-015.
3. **State-Sync zwischen Screens:** Rezept, Währung, Geräte, Sprache, Person wirken sofort (aus `data`/`prefs` berechnet). Funde: FC-011, FC-017.
4. **Mistake Recovery, Kaltstart, Nebenläufigkeit:** 0-Daten-Start, übersprungener Einstieg, Doppeltipps, Löschen mit Rückgängig, Sicherung einlesen, Ladefehler-Wege geprüft. Funde: FC-009, FC-013, FC-016.
5. **Netzwerk, Auth, Sync:** Anmeldung, Abmelden, «Ohne Konto weiter», Neuanfang nach Einlesen/Löschen, Löschmarker, Zurückholen. Senden mit fester ID (keine Doppelten). Kauf/Abo, Pagination, Multi-Tab: N/A. Fund: FC-010.
6. **Zeitgesteuertes & Hintergrund:** Datei-Sicherung wöchentlich, Löschen beim Wechsel in den Hintergrund, Bildschirm-anlassen. Keine wiederkehrenden Einträge. Fund: FC-018.

**Stichprobe früher gebauter Punkte (wirken):** FM-27Q1 Doppeltipp «Nur 18 g» (`tapGate`), neu gerechnete Tage mit `updatedAt`, Beispielbohne nicht vorgewählt, gleiche Sortierung in Auswahl und Liste, Stift bei Geräten, Mühle/Person bei offenem Formular (ausser FC-017).

### Für spätere Passes vorgemerkt (ohne ID)
- Layout (Guide 1): Die 8-s-Meldung «Bohne angelegt · Beispiele entfernen» liegt über dem Stift der Bohnen-Seite; ein Tipp auf den Stift trifft «Beispiele entfernen» (im Klicktest beobachtet).
- Pass 2A: `stockLow`/`currentBatch` nach FC-012 mitprüfen.
- Pass 2B: Echter Bezug auf einer Beispielbohne geht mit Abgleich ohne Bohne ans andere Handy, bis die Beispiele entfernt werden. Bohnen-Formular ersetzt `batches` ganz (eine während des Bearbeitens abgeglichene Röstung fiele weg). «Ausmustern» speichert auch einen leeren Gerätenamen.
- Nicht beurteilbar (Gerätetest): ob «Abgleich unterbrochen» nach der Rückkehr ins Netz ohne neue Änderung stehen bleibt (`flush` läuft nur bei Datenänderung).
- Klein: Aus dem Wissen zurück ist eine offene Unterseite von «Mehr» zu; Plus/Minus bei noch offener Tastatur-Eingabe wird vom Getippten überschrieben.

### Geprüfte Dateien (Teil B)
`src/main.jsx`, `src/App.jsx`, `src/storage/*`, `src/sync/*`, `src/platform/*`, `src/data/*`, `src/i18n/i18n.jsx`, alle sechs `src/screens/*`, `src/components/*` (ohne reine Zeichnungen und Symbole), `firestore.rules`, `AndroidManifest.xml`, `MainActivity.java`, `ThemePlugin.java`, `capacitor.config.json`, `variables.gradle`, `file_paths.xml`. Texte (`i18n/de.js`, `knowledge/*`) nur, soweit für eine Interaktion nötig (Pass 3).

---

## Pass 2A

**Vorgehen:** Ganze App, Stand Build 59. Alle Rechnungen in `src/data/` und die Stellen gelesen, die ihre Zahlen zeigen. Testfälle mit den echten Funktionen in Node gerechnet (`/tmp/p2a/t.mjs`, Zeitzone Zürich, nicht im Repo). Oberfläche nicht im Browser nachgestellt: Funde zu Bildschirmen sind am Code verfolgt. Ohne Zweitprüfung.

### Klartext-Formeln (was der Code buchstäblich rechnet)

| Kennzahl | Formel |
|---|---|
| Tage seit Röstung | Kalendertage vom Röstdatum bis zum Zeitpunkt, gerundet (Sommerzeit); am Bezug nie unter 0 |
| Frische | Tage gegen feste Grenzen je Röstgrad; mittel: bis 4 sehr frisch, bis 6 Ruhephase, bis 28 Sweet Spot, bis 42 wird älter, danach alt |
| Ertragsfenster | Espresso: (Rezept-Ertrag von/bis ÷ Rezept-Dosis) × Dosis; Ristretto 1,0–1,7 ×; Lungo 3,0–4,0 ×. Verglichen ungerundet, angezeigt auf 0,5 g gerundet |
| Vorrat | Packungsgrösse − Summe aller Dosen dieser Packung, auf ganze Gramm, nie unter 0; Bezüge = abgerundet(Rest ÷ Rezept-Dosis) |
| Kosten pro Bezug | Preis ÷ Packungsgrösse × Dosis; Bohnenliste mit der Rezept-Dosis |
| Pro Tasse | Summe der bekannten Kosten ÷ Anzahl Tassen mit bekannten Kosten |
| Dieses Jahr / aufs Jahr | Summe seit 1. Januar / Summe der letzten höchstens 90 Kalendertage ÷ Tage × 365, ab 28 Tagen |
| Tassen pro Tag | Tassen der letzten höchstens 30 Kalendertage (mit heute) ÷ Tage, ab 7 Tagen |
| Wann nachbestellen | Gramm pro Tag (höchstens 30 Tage) × Anteil der Bohne an den letzten 14 Tagen; leer = heute + abgerundet(Rest ÷ Tagesverbrauch) |
| Note einer Bohne | Mittel aller Noten, einmal gerundet; Rangliste: Mittel der besten 3 |
| Anteil «Sehr gut/Top» | Noten ab 4 ÷ alle Noten × 100, gerundet |
| Dein Rezept | Median von Mahlgrad, Zeit, Temperatur, Dosis, Ertrag der Bezüge ab Note 4 (ab 3 Stück) |

### Vier-Fälle-Stresstest

| Kennzahl | A leer/null | B normal | C über Grenze | D Gegenbewegung/Grenze |
|---|---|---|---|---|
| Vorrat (250 g, 18 g) | 250 g, 13 Bezüge | 1 Bezug: 232 g, 12 | 30 Bezüge (540 g): 0 g, «leer» | Löschen rechnet neu aus den Bezügen: richtig |
| Ertragsfenster | Dosis 0: Fenster der Rezept-Dosis | 18 g: 36–45 | Dosis 30 g, Lungo 90–120: im Eingabefeld möglich | Dosis 18,1: FC-020 |
| Kosten (16 CHF, 250 g) | keine Daten: keine Zeile | 3 Bezüge: CHF 3.46 | Preis über 200: FC-025 | 31.12. 23:59 und 1.1. 00:00: je eigener Monat, «Dieses Jahr» 1.15: richtig |
| Tassen pro Tag | «–» | 30 Tassen in 10 Tagen: 3.0 | – | Kalendertage, Schaltjahr und Sommerzeit richtig |
| Prozente | 0/0/0 ergibt 0/0/0 | 1/1/1 ergibt 34/33/33 | 999999/1/0 ergibt 100/0/0 | – |
| Wann nachbestellen | keine Karte | Datum in der Zukunft | Rest unter einer Dosis: FC-022 | 14- und 30-Tage-Rand in Kalendertagen: richtig |

### Funde

#### FC-019 · Nach Ristretto oder Lungo (z. B. für die andere Person) steht der Espresso mit dessen Werten da · [Belegt] · P2
- **Wo:** Bezug, `src/screens/ShotScreen.jsx` (`doSave`, `templateFor`), `src/data/plan.js` (`buildPlan`).
- **Code-Spur:** (a) Nach dem Speichern springen nur Person und Getränk zurück, Mahlgrad, Dosis, Zeit, Temperatur und Ertrag bleiben vom anderen Getränk. (b) `templateFor` nimmt Zeit, Dosis und Ertrag aus der Getränke-Gruppe, den Mahlgrad aber aus dem letzten selbst gemachten Bezug jeder Gruppe. (c) Der Plan aus einer Bewertung kennt kein Getränk und überschreibt die Vorlage des nächsten Getränks.
- **Zitat:** `...(f.maker !== me || f.drinker !== me ? { maker: me, drinker: me, ...usualDrink(data.shots, me, f.beanId) } : {}) }));` und `const grindFrom = lastShotOf(sameGrinder(mine, g), beanId) || lastShotOf(sameGrinder(data.shots, g), beanId)`
- **Testfall:** Lungo für Paloma mit Mahlgrad 18, 75 g, Regler «leicht sauer» → Plan `{ grind: 17 }`. Yannics nächstes Getränk ist Espresso: vorbelegt Mahlgrad 17 (aus dem Lungo) statt seines Espresso-Werts.
- **Heute:** Das Espresso-Formular zeigt Mahlgrad (und direkt nach dem Speichern auch Ertrag und Zeit) eines Lungos.
- **Soll:** Entscheid 2026-12-27: Gelernt wird nur aus derselben Getränke-Gruppe. Beim Zurückspringen die Werte neu aus der Vorlage holen; Mahlgrad und Plan pro Gruppe. Falls der Mahlgrad bewusst der «Stand der Mühle» sein soll: Entscheid festhalten.
- **Auswirkung:** Ein verpatzter Bezug, wenn man den Werten traut. Bei Getränken der Espresso-Gruppe (Flat White usw.) passiert nichts.

#### FC-020 · Das angezeigte Zielfenster widerspricht der Bewertung «ausserhalb» · [Belegt] · P3
- **Wo:** Bezug (Zeile unter «Ertrag») und «Wie konstant bist du?», `src/data/coffee.js` (`yieldWindow`).
- **Zitat:** `return { min: round(lo), max: round(hi), lo: Math.round(lo * 1000) / 1000, hi: Math.round(hi * 1000) / 1000 };`
- **Testfall:** Dosis 18,1 g, Rezept 36–45 bei 18 g: Anzeige «36–45.5 g», verglichen wird mit 36,2 und 45,25. Ertrag 36,0 und 45,5 sind als «ausserhalb» markiert. Dosis 18,3: Anzeige 36,5–46, beide Ränder «ausserhalb».
- **Heute:** Ein Wert, der im angezeigten Fenster liegt, ist rot und löst den Ertrags-Hinweis aus.
- **Soll:** Bei «verglichen wird ungerundet» (Entscheid) nach innen runden: unten auf-, oben abrunden (36,5–45).
- **Auswirkung:** Wirkt wie ein Fehler, sobald die Dosis nicht genau 18,0 ist.

#### FC-021 · «Gegenüber dem letzten Bezug» vergleicht Espresso mit Lungo oder Ristretto · [Belegt] · P3
- **Wo:** Bezug (`src/screens/ShotScreen.jsx`, `previous`) und Bezug-Fenster (`src/components/ShotDetailSheet.jsx`, `prev`).
- **Zitat:** `const previous = lastShotOf(sameGrinder(learn.shots.filter((s) => s.id !== editShot?.id), grinder?.id), form.beanId);`
- **Testfall:** Gestern Lungo Mahlgrad 20, 35 s; heute Espresso Mahlgrad 12, 27 s → «2 Änderungen auf einmal» und Rückfrage «Der Mahlgrad springt von 20 auf 12», obwohl der letzte Espresso genau so war.
- **Heute:** Falsche Warnungen nach einem anderen Getränk.
- **Soll:** Nur innerhalb derselben Getränke-Gruppe vergleichen (wie Einstellweg und «Ertrag wandert»). Nicht dasselbe wie FC-013 (Zeitrichtung).
- **Auswirkung:** Verunsichert beim Einstellen; keine Daten betroffen.

#### FC-022 · «Wann nachbestellen?» lässt die Bohne weg, sobald weniger als eine Dosis übrig ist · [Belegt] · P3
- **Wo:** Auswertung → Verbrauch, `src/data/analysis.js` (`reorder`).
- **Zitat:** `.filter((x) => x.batch && x.used > 0 && (x.left == null || x.left >= dose));`
- **Testfall:** 250 g, 13 × 18 g in 13 Tagen: Rest 16 g → Ergebnis `null`, die Karte ist weg.
- **Heute:** Genau die dringendste Bohne verschwindet.
- **Soll:** Mit «leer» bzw. «bald leer» stehen lassen.
- **Auswirkung:** Gering, Bohnenliste und Bohnen-Seite zeigen es noch.

#### FC-023 · «Pro Tasse» sagt nicht, wenn für einen Teil der Tassen der Preis fehlt · [Belegt] · P3
- **Wo:** Auswertung → Verbrauch, `src/screens/AnalysisScreen.jsx`, `src/data/insights.js`.
- **Zitat:** `{totals.avgCost != null && <div><dt>{t('ins.perShot')}</dt><dd>{money2(totals.avgCost)}</dd></div>}`
- **Testfall:** 10 Tassen, nur 1 mit Preis: «Pro Tasse CHF 1.15» ohne Stern. `totals.costPartial` ist `true`, wird aber nirgends gelesen; Monate und Jahr zeigen den Stern.
- **Soll:** Gleiches Zeichen und gleiche Fussnote wie bei den Ausgaben.
- **Auswirkung:** Eine einzige Packung mit Preis wirkt wie der Schnitt aller.

#### FC-024 · Preis und Grösse einer älteren Packung lassen sich nicht mehr korrigieren · [Belegt] · P3
- **Wo:** Bohne bearbeiten, `src/screens/BeansScreen.jsx`; die Felder gibt es nur bei der ersten (aktuellen) Röstung.
- **Zitat:** `<BatchExtras id={`bean-extra-${b.id}`} price={b.price} grams={b.grams} currency={data.currency} onChange={setBatchExtra(b.id)} />` (davor `{i === 0 && (`)
- **Testfall:** Packung 1 ohne Preis, dann neue Röstung: Alle Bezüge der Packung 1 bleiben ohne Kosten, «Ausgaben» behält den Stern; ein Tippfehler im Preis (2.40 statt 24) bleibt für immer in den Summen.
- **Soll:** Preis und Grösse bei jeder Röstung bearbeitbar.
- **Auswirkung:** Kosten und Monatsausgaben dauerhaft falsch oder unvollständig.

#### FC-025 · Preis über 200 und Packung über 2000 g werden still gekappt · [Belegt] · P3
- **Wo:** Preis- und Grössenfeld, `src/components/BatchExtras.jsx`.
- **Zitat:** `onChange(Math.min(max, Math.max(0, decimal ? Math.round(n * 100) / 100 : Math.round(n))));`
- **Testfall:** «3000» bei Packungsgrösse wird als 2000 gespeichert; das Feld zeigt beim Tippen weiter 3000, ohne Meldung. Preis «240» wird 200.
- **Soll:** Meldung unter dem Feld (wie «keine Zahl») statt kappen.
- **Auswirkung:** Selten (3-kg-Sack, Tippfehler); dann stimmen Vorrat und Kosten nicht.

#### FC-026 · Stufenlose Mühle: «Dein Rezept» rundet den Mahlgrad auf ganze Zahlen · [Belegt] · P3
- **Wo:** `src/data/analysis.js` (`recipeOf`, `yieldReaction`), `src/data/memory.js` (`leverOf`), `src/data/exportImport.js` (`toShotsCsv`). Unter Mehr → Geräte lässt sich eine Mühle mit Schritt 0,05 bis 1 anlegen.
- **Zitat:** `return { n: list.length, grind: Math.round(mid('grind')), time: Math.round(mid('time')), temperature: roundTemp(mid('temperature')),`
- **Testfall:** Drei gute Bezüge mit Mahlgrad 2,4 → Rezept «Stufe 2». «1 Stufe feiner» rechnet pro 1,0 statt pro Schritt; der CSV-Export kürzt 2,05 auf eine Stelle; das Hinweis-Gedächtnis sucht Werte im Abstand 1 statt im Schritt.
- **Soll:** Auf den Schritt der Mühle runden und in Schritten rechnen.
- **Auswirkung:** Heute keine (Smart Grinder Pro hat ganze Stufen); erst bei einer neuen, stufenlosen Mühle.

#### FC-027 · Minus-Temperatur wird je nach Stelle anders geschrieben · [Belegt] · P3
- **Wo:** `src/components/AnalysisCharts.jsx` (`signed`: «-1») gegen `ChangeLine.jsx`, `startText.js`, `BeanProfile.jsx` («−1»); vier eigene Kopien derselben Formatierung, `TempRows` ersetzt das Zeichen nachträglich.
- **Zitat:** `const signed = (n) => (Number(n) > 0 ? `+${Number(n)}` : `${Number(n)}`);`
- **Testfall:** Temperatur −1: Bezug-Fenster «−1», «Dein Rezept» und Einstellweg «-1».
- **Soll:** Eine gemeinsame Funktion.
- **Auswirkung:** Nur Schreibweise.

### Geprüft: kein Fund
Tage seit Röstung (Monats-, Jahres-, Schaltjahr- und Sommerzeitgrenze), Frische-Grenzen und Sweet-Spot-Daten, Vorrat und «leer/bald leer/knapp», Kosten pro Bezug (eine Regel), Monatsbalken und Obergrenze, Tassen pro Tag, Jahres-Hochrechnung, Prozent-Anteile, Note der Bohne und Rangliste, Beste Bezüge, Verlauf-Etappen, «Wann eine Packung am besten ist», Temperatur-Mitte, Geschmack nach Verhältnis, «Wie konstant», Packungsdauer, Alterungskurve und Anpassung ans Bohnenalter, Zahlen lesen (Komma, Tausender), Sicherung (JSON mit Zahlen, keine Geräte-Sprache), CSV (Dezimalkomma bewusst).

### Für spätere Passes vorgemerkt (ohne ID)
- 2B: Rangliste und weitere Sortierungen ohne dritten Gleichstand-Schlüssel. Tageszähler im Verlauf zählt unter «Ich» auch Tassen, die man für die andere Person gemacht hat (Auswertung zählt sie beim Trinker).
- 3: «zu frisch» in «Packungen und Frische» enthält die «Ruhephase», die sonst «ruht noch» heisst. «hat das Alter den Mahlgrad bisher kaum verändert» erscheint auch, wenn nur die Kurven-Grenze (7 Tage) keine Änderung ergibt.

Geprüfte Dateien: `src/data/` (`coffee`, `analysis`, `trends`, `insights`, `beanStats`, `extras`, `coach`, `compare`, `days`, `batchInfo`, `format`, `memory`, `plan`, `profile`, `shotTime`, `quick`, `who`, `historyPages`, `updates`, `model`, `exportImport`, `useBarista`), alle Bildschirme ausser Wissen, `components/` mit Zahlen (`AnalysisCharts`, `MonthBars`, `GrindChart`, `ShareBar`, `BeanProfile`, `Stepper`, `BatchExtras`, `BatchSheet`, `DateField`, `dateText`, `when`, `ShotDetailSheet`, `CompareSheet`, `ShotRow`, `ChangeLine`, `RateSheet`, `startText`, `FreshnessBadge`, `PrepSummary`).

---

## Pass 2B

**Vorgehen:** Ganze App, Stand Build 59. Listen, Sortierungen, Filter, Anlegen/Bearbeiten/Löschen/Rückgängig, Eingaben, Sicherung und Einlesen am Code verfolgt. Verdachtsfälle zu reinen Funktionen mit den echten Funktionen in Node nachgerechnet (`/tmp/p2b/t.mjs`, nicht im Repo). Oberfläche nicht im Browser nachgestellt: Funde zu Bildschirmen sind am Code verfolgt. Ohne Zweitprüfung.

### Klartext-Regeln der Haupt-Listen

| Liste | Was der Code buchstäblich filtert und sortiert |
|---|---|
| Verlauf | Bezüge, die die Person gemacht **oder** getrunken hat, optional eine Bohne; neueste zuerst (nur nach Zeitpunkt); eine Karte pro Handy-Tag; Etappen von 30 Tagen, mindestens 20 Bezüge; «Nur Verbrauch» je Tag gebündelt unter den Bezügen |
| Band «warten auf Bewertung» | Kein «Nur Verbrauch», weder Note noch Regler noch «sauer und bitter», du bist Trinker (ohne Abgleich auch Erfasser), nicht von heute; Bohnenfilter gilt, Personenfilter nicht |
| Bohnenliste «Zuletzt» und Bohnenauswahl | Letzter Bezug absteigend, dann Röstdatum der aktuellen Packung, dann Anlagedatum; Archiv getrennt und eingeklappt |
| Rangliste | Ab 3 Noten (beim Trinker), Mittel der besten 3, dann Anzahl Noten, dann Reihenfolge im Speicher; Archivierte zählen mit; darunter «zu wenig Noten» nach Anzahl, dann Anlagedatum |
| Beste Bezüge | Höchste Note, dann neuer; höchstens 3; Person = getrunken |
| Röstungen | Röstdatum (ohne: Erfassungstag) absteigend, dann Erfassungszeit; die erste ist «aktuell» |
| Vergleichsauswahl | Gleiche Bohne, kein «Nur Verbrauch», neueste zuerst |
| Auswertung | Nachbestellen: Leer-Datum aufsteigend. Lohnt sich: Anteil, dann Preis, höchstens 5. Getränke: Anzahl. Wofür: zuletzt benutzt, höchstens 3. Zu zweit: zuletzt benutzt, höchstens 6 |
| Namensvorschläge, frühere Stände | Vorschläge: häufigste, dann zuletzt geändert, höchstens 4. Stände: neueste zuerst, höchstens 7 |

### Funde

#### FC-028 · «Bohne speichern» wirft eine inzwischen vom anderen Handy gekommene Röstung weg, ihre Bezüge wandern auf die alte Packung · [Belegt] · P2
- **Wo:** Bohne bearbeiten, `src/data/updates.js` (`applySaveBean`), `src/screens/BeansScreen.jsx` (`openEdit`).
- **Zitat:** `const batches = (bean.batches || prev?.batches || []).map((b) => ({ createdAt: now, ...b }));`
- **Testfall:** Formular mit Röstung b1 geöffnet, dann kommt über den Abgleich b2 mit einem Bezug (Tag 12). Speichern: Röstungen `[b1]`, der Bezug hängt an b1 mit 61 Tagen.
- **Heute:** Die Röstungsliste des Formulars (Stand beim Öffnen) ersetzt die aktuelle, mit neuem Zeitstempel für beide Handys.
- **Soll:** Nur die im Formular geänderten oder entfernten Röstungen übernehmen, unbekannte behalten.
- **Auswirkung:** Neue Packung samt Preis und Grösse weg; Vorrat, Kosten und Tage seit Röstung der Bezüge falsch. Selten (beide gleichzeitig), aber still. Nicht dasselbe wie FC-009 (Bezug) und FC-010 (Server).

#### FC-029 · Herkunft mit Klammer oder Schrägstrich gilt als doppelt, «Zusammenführen» löscht die Region · [Belegt] · P2
- **Wo:** Mehr → doppelte Namen, `src/data/names.js` (`countryKey`, `nameKey`).
- **Zitat:** `const head = fold(String(origin || '').split(/[,/(]/)[0]);`
- **Testfall:** «Äthiopien (Guji)», «Äthiopien (Sidama)», «Äthiopien/Kenia» → eine Dubletten-Gruppe; Zusammenführen macht aus allen «Äthiopien (Guji)».
- **Heute:** `nameKey` trennt den Rest nur am Komma, `countryKey` schneidet auch an `(` und `/` ab: Der Rest fällt weg.
- **Soll:** Alles hinter dem Land zählt beim Vergleich mit, egal mit welchem Trennzeichen.
- **Auswirkung:** Falsche Herkünfte, sobald man den Vorschlag annimmt (Rückgängig nur kurz in der Meldung); sonst bleibt die falsche Zeile unter «Mehr» stehen.

#### FC-030 · «Kenia AA» und «Kenia AB» werden als Tippfehler zum Zusammenführen angeboten · [Belegt] · P3
- **Wo:** `src/data/names.js` (`sameName`).
- **Zitat:** `return ka.length >= 6 && kb.length >= 6 && distance(ka, kb) <= 1;`
- **Testfall:** zwei Bohnen mit diesen Herkünften → Gruppe, Vorschlag «Kenia AA».
- **Heute:** Zwei verschiedene Sortierstufen gelten als gleich. Auch die Vorschläge beim Tippen zeigen nur eine davon.
- **Soll:** Bei Herkunft keinen Ein-Zeichen-Abstand in kurzen Zusätzen (wie schon die Ausnahme für Ziffern).
- **Auswirkung:** Nur Angebot, man muss bestätigen.

#### FC-031 · Nach Wechsel von «Wer bist du?» filtert «Ich» unsichtbar weiter auf die vorige Person · [Belegt] · P3
- **Wo:** Verlauf, Auswertung, Rangliste (ohne Konto), `src/components/FilterBar.jsx`, `keep` in `src/App.jsx`.
- **Zitat:** `<Segmented label={t('filter.person')} value={person === me ? me : 'all'} onChange={onPerson}`
- **Testfall:** Im Verlauf «Ich» (Yannic) wählen → Mehr → «Wer bist du?» Paloma → Verlauf: Umschalter zeigt «Beide», Liste zeigt nur Yannics Bezüge.
- **Heute:** Der gemerkte Filter ist eine Personen-ID und bleibt nach dem Wechsel (auch nach Einlesen einer Sicherung mit anderer Person).
- **Soll:** «Ich» als «ich» merken, oder beim Wechsel auf «Beide» setzen.
- **Auswirkung:** Geister-Filter bis zum nächsten Tipp oder Neustart.

#### FC-032 · Tageszähler im Verlauf zählt unter «Ich» auch Tassen, die die andere Person getrunken hat · [Belegt] · P3
- **Wo:** `src/screens/HistoryScreen.jsx` (`day-head`).
- **Zitat:** `<span>{t('month.count', { n: g.full.length + g.quick.length })}</span>`
- **Testfall:** Yannic macht heute 1 Espresso für sich und 1 für Paloma, Filter «Ich»: «2 Tassen»; die Auswertung zählt ihm 1.
- **Heute:** Die Liste filtert «gemacht oder getrunken», die Beschriftung sagt «Tassen» (die laut Entscheid beim Trinker zählen).
- **Soll:** Nur getrunkene zählen, oder das Wort «Bezüge» verwenden.
- **Auswirkung:** Zwei verschiedene Tassenzahlen für denselben Tag.

#### FC-033 · Rangliste ohne letzten Gleichstand-Schlüssel: Die Plätze können auf den zwei Handys verschieden sein · [Belegt] · P3
- **Wo:** `src/data/extras.js` (`beanRanking`).
- **Zitat:** `const ranked = rows.filter((r) => r.n >= RANK_MIN).sort((a, b) => b.score - a.score || b.n - a.n);`
- **Testfall:** zwei Bohnen mit je 3 × «Sehr gut»: Speicherfolge A,B → Platz 1 = A; B,A → Platz 1 = B.
- **Heute:** Bei Gleichstand entscheidet die Reihenfolge im Speicher, die je Handy anders ist (abgeglichene Einträge kommen hinten an). Bei fünf Notenstufen ist Gleichstand häufig.
- **Soll:** Dritter Schlüssel (zuletzt benutzt, dann Name).
- **Auswirkung:** Gering.

#### FC-034 · «Archivieren» oder «Reaktivieren» im Bohnen-Formular verwirft Getipptes ohne Meldung · [Belegt] · P3
- **Wo:** `src/screens/BeansScreen.jsx` (Zeile «Archivieren»).
- **Zitat:** `onClick={() => { actions.setBeanArchived(editing.id, !editing.archived); close(); toast(`
- **Testfall:** Preis oder Notiz ändern, dann «Archivieren»: Meldung «Bohne archiviert», die Änderung ist weg.
- **Heute:** `close()` statt Speichern oder «Verworfen». Bei Geräten speichert «Ausmustern» dagegen alles mit.
- **Soll:** Änderungen mitspeichern (oder «Verworfen» mit «Rückgängig»).
- **Auswirkung:** Genau beim Abschliessen einer Packung korrigiert man oft noch etwas.

#### FC-035 · «Röstung zu … hinzufügen» lässt die übrigen Angaben still fallen · [Belegt] · P3
- **Wo:** Neue Bohne, `src/screens/BeansScreen.jsx` (`addToDupe`).
- **Zitat:** `const { roastDate, price, grams } = cleanBatch(editing.batches[0]);`
- **Testfall:** Name eintippen, Notiz, Herkunft, Röstgrad und Shop-Link ausfüllen, dann den Knopf der Dublette: nur Datum, Preis und Grösse kommen an.
- **Soll:** Ausgefüllte Angaben auf die Bohne übernehmen (nur wo dort nichts steht) oder sagen, dass sie nicht übernommen werden.
- **Auswirkung:** Getipptes verloren.

#### FC-036 · Zwei Packungen mit gleichem oder unbekanntem Röstdatum sind nicht unterscheidbar · [Belegt] · P3
- **Wo:** Bezug bearbeiten, Auswahl «Röstung» (`src/screens/ShotScreen.jsx`); Röstungsliste der Bohnen-Seite.
- **Zitat:** `options={batches.map((b) => ({ id: b.id, label: b.roastDate ? new Date(`
- **Testfall:** zwei neue Röstungen «Datum unbekannt» (je eigene Packung): zwei Chips «Röstdatum unbekannt».
- **Soll:** Bei gleicher Beschriftung das Erfassungsdatum («angefangen am …») dazuschreiben.
- **Auswirkung:** Zuordnung eines Bezugs wird geraten.

#### FC-037 · Ungültiges Datum beim Nachdatieren wird still ignoriert, der Fehlertext spricht vom Röstdatum · [Belegt] · P3
- **Wo:** Bezug bearbeiten, «Zeitpunkt», `src/screens/ShotScreen.jsx`, `src/components/DateField.jsx`.
- **Zitat:** `onChange={(iso) => iso && set('createdAt')(withDay(form.createdAt, iso))} />`
- **Testfall:** ein Datum in der Zukunft oder «31.02.2026» tippen, «Änderung speichern»: gespeichert mit dem alten Datum. Bei Zukunft steht darunter «Das Röstdatum liegt in der Zukunft».
- **Heute:** Anders als im Bohnen-Formular bleibt Speichern offen.
- **Soll:** Speichern sperren, solange das Feld ungültig ist; eigener Text für den Bezug.
- **Auswirkung:** Man glaubt, das Datum sei geändert.

#### FC-038 · Plus/Minus bei noch offener Tastatur-Eingabe wird vom Getippten überschrieben · [Belegt] · P3
- **Wo:** alle Zahlenfelder, `src/components/Stepper.jsx`.
- **Zitat:** `onPointerDown: (e) => { if (e.button > 0) return; e.preventDefault(); p.down(e.clientX, e.clientY); },`
- **Testfall:** Ertrag 36, Feld antippen, «40» tippen, «+»: Anzeige bleibt «40»; beim Verlassen gilt 40, das Plus (auf 36 gerechnet) ist weg.
- **Soll:** Vor dem Zählen die Eingabe übernehmen.
- **Auswirkung:** «+» wirkt tot. War in Pass 1 nur vorgemerkt.

#### FC-039 · Neue Mühle mit kleiner Skala startet mit Mahlgrad 15 ausserhalb der Skala · [Belegt] · P3
- **Wo:** Bezug, `src/screens/ShotScreen.jsx` (`templateFor`, `FALLBACK_GRIND`).
- **Zitat:** `grind: plan?.grind ?? grindFrom?.grind ?? FALLBACK_GRIND,`
- **Testfall:** Mühle 0–10 anlegen (wird sofort aktiv), noch kein Bezug damit: Feld zeigt 15, «+» gesperrt, Speichern nimmt 15.
- **Soll:** Startwert in die Grenzen der Mühle legen. Nicht dasselbe wie FC-017 (alter Plan).
- **Auswirkung:** Falscher erster Wert; heute nicht betroffen (1–60).

#### FC-040 · «Ausmustern» speichert auch einen leeren Gerätenamen · [Belegt] · P3
- **Wo:** Mehr → Geräte, `src/screens/MoreScreen.jsx`.
- **Zitat:** `onClick={() => { actions.saveDevice({ ...device, retired: !device.retired });`
- **Testfall:** Namen löschen (Hauptknopf gesperrt), «Ausmustern»: Gerät ohne Namen unter «Ausgemustert».
- **Soll:** Gleiche Prüfung und Trimmen wie beim Speichern.
- **Auswirkung:** Leere Zeile, auch in Verlauf-Details und CSV.

#### FC-041 · Ein echter Bezug auf einer Beispielbohne kommt beim anderen Handy ohne Bohne an · [Belegt] · P3
- **Wo:** Abgleich, `src/sync/merge.js` (`pendingPushes`); Bezug mit vorgewählter Beispielbohne.
- **Zitat:** `if (e.demo) continue;`
- **Testfall:** Beispielbohne `demo: true`, Bezug ohne `demo`: gesendet wird nur `shots/real`.
- **Heute:** Bis «Beispiele entfernen» gedrückt ist, steht dort «Gelöschte Bohne» (ausser das andere Handy hat selbst Beispiele).
- **Soll:** Beim ersten echten Bezug die Beispielbohne zur eigenen machen.
- **Auswirkung:** Nur in der Anfangszeit.

#### FC-042 · Bohne löschen, während das andere Handy einen neuen Bezug dafür hat: Bezug bleibt ohne Bohne · [Belegt] · P3
- **Wo:** `src/sync/merge.js` (`mergeRemote`).
- **Zitat:** `const tomb = tombs[doc.id];`
- **Testfall:** am Code: Löschmarker gibt es nur pro Eintrag; der neue Bezug kennt keinen und wird auf beiden Handys eingefügt, ohne Blick auf die Bohne.
- **Heute:** «Gelöschte Bohne» im Verlauf; zählt in Tassen und Gramm, steht in keinem Bohnenfilter.
- **Soll:** Bohne dann behalten, oder den Bezug als verwaist anbieten (löschen oder zuordnen).
- **Auswirkung:** Selten; der Bezug lässt sich von Hand löschen oder beim Bearbeiten neu zuordnen.

#### FC-043 · «Daten ersetzen» und «Alle Daten löschen» legen vorher keinen Stand an · [Belegt] · P3
- **Wo:** Mehr → Sicherung, `src/data/useBarista.js` (`replaceAll`, `resetAll`).
- **Zitat:** `replaceAll(newData) {`
- **Testfall:** am Code: kein Aufruf von `addSnapshot`; vorhanden sind nur die Stände vom letzten Kaltstart (FC-018).
- **Heute:** Wer eine alte Datei einliest, verliert ohne Abgleich alles seit dem letzten Stand.
- **Soll:** Unmittelbar davor einen Stand ablegen.
- **Auswirkung:** Nur nach Fehlgriff, trotz Rückfrage.

### Geprüft: kein Fund
Sicherung und Einlesen (alle Felder von Bohnen, Röstungen, Bezügen, Geräten, Rezept, Währung, Personen und Löschmarkern bleiben; ältere Noten, Getränkenamen, Röstgrade und Bohnen ohne Röstungen werden umgerechnet; neuere Version und kaputtes JSON werden abgelehnt), CSV (Anführungszeichen, Strichpunkt, Zeilenumbruch, Dezimalkomma), Zahleneingabe für Preis und Gramm (`1'000`, `1’000`, Komma und Punkt), Längengrenzen, Bewertung wieder abwählen, Löschen mit Rückgängig samt Bezügen, Löschen mit Bezügen erst im Archiv, Röstung entfernen nur ohne Bezüge, Namen zusammenführen mit Rückgängig, «Nur 18 g» mit Rückgängig, «Zum Bezug ergänzen», «Für wen?» beim Bearbeiten, Vorzeichen bei Regler und Temperatur, Leerzustände «kein Treffer» gegen «keine Daten», Etappen im Verlauf.

Geprüfte Dateien: `src/data/` (`model`, `exportImport`, `updates`, `useBarista`, `pendingDelete`, `extras`, `beanStats`, `names`, `who`, `quick`, `historyPages`, `compare`, `insights`, `analysis`, `trends`, `coach`, `plan`, `memory`, `profile`, `coffee`, `format`, `shotTime`, `batchInfo`), `src/sync/` (`merge`, `syncState`, `useSync`, `firebase`), `src/storage/storage.js`, `src/platform/files.js`, alle Bildschirme ausser Wissen, `src/App.jsx`, `components/` mit Listen und Eingaben.

---

## Pass 3

**Vorgehen:** Ganze App, Stand Build 59. Alle Texte in `src/i18n/de.js` und `en.js` und im Wissen (`src/knowledge/de.js`, `en.js`) gelesen und mit dem Code verglichen, dazu die CSV-Köpfe, `android/.../strings.xml` (nur der App-Name) und `index.html` (nur der Titel). Am Code verfolgt, nicht im Browser nachgestellt. Layout, Kontrast, grosse Schrift und Vorlesen nicht geprüft. Ohne Zweitprüfung. Textvorschläge kürzen oder formulieren um, es kommen keine neuen Erklärtexte dazu.

### Funde

#### FC-044 · Hinweis bei Milchgetränken behauptet «Ausgewogen» und «Geschmack passt», obwohl der Geschmack nie erfasst wurde · [Belegt] · P2
- **Wo:** `advice.yieldHigh`, `advice.yieldLow`, `why.advice.yieldHigh`, `why.advice.yieldLow`; `src/data/coffee.js` (`dialInAdvice`, `yieldOnly`).
- **Zitat:** `` 'advice.yieldHigh': 'Ausgewogen, aber mehr Ertrag als das Ziel: Zeit um 2 s kürzen.', ``
- **Heute:** Bei Milch ohne «Espresso pur probiert» kommt der Hinweis nur aus dem Ertrag. Er steht auch bei der Note «Schlecht» da und sagt «Ausgewogen» bzw. «Geschmack passt».
- **Soll:** Nichts über den Geschmack sagen.
- **Text DE:** `advice.yieldHigh`: «Mehr Ertrag als das Ziel: Zeit um 2 s kürzen.»; `advice.yieldLow`: «Weniger Ertrag als das Ziel: Zeit um 2 s verlängern.»; `why.advice.yieldHigh`: «Es läuft mehr Wasser durch als geplant. Weil …» (Rest wie heute); `why.advice.yieldLow`: «Es kommt weniger heraus als geplant. Etwas …» (Rest wie heute)
- **Text EN:** “More yield than the target: make the time 2 s shorter.”; “Less yield than the target: make the time 2 s longer.”; “More water runs through than planned. Since …”; “Less comes out than planned. A little …”

#### FC-045 · «Bitter bei normalem Ertrag» auch bei zu viel Ertrag · [Belegt] · P3
- **Wo:** `advice.bitterOkTime`; `src/data/coffee.js` (`dialInAdvice`).
- **Zitat:** `` return canTemp(-1) ? tip('advice.bitterOkTemp', { temperature: -1 }) : tip('advice.bitterOkTime', { time: -2 }); ``
- **Heute:** Ist der Ertrag zu hoch und die Temperatur schon am Tiefpunkt, erscheint «Bitter bei normalem Ertrag und tiefster Temperatur», während das Ertragsfeld rot ist.
- **Soll:** Der Text nennt nur, was sicher stimmt.
- **Text DE:** «Bitter bei tiefster Temperatur: Zeit um 2 s kürzen.»
- **Text EN:** “Bitter at the lowest temperature: make the time 2 s shorter.”

#### FC-046 · «Sicherung einlesen» verschweigt, dass sich auch Einstellungen und «Wer bist du?» ändern · [Belegt] · P2
- **Wo:** `more.importSummary`; `src/screens/MoreScreen.jsx` (Knopf «Daten ersetzen»).
- **Zitat:** `` 'more.importSummary': 'Die Sicherung enthält {beans} und {shots}. Sie ersetzt alle Daten auf diesem Handy ``
- **Heute:** Sprache, Hell/Dunkel, Vibration und «Wer bist du?» kommen aus der Datei. Ohne Konto macht eine Sicherung vom anderen Handy dich zur anderen Person.
- **Soll:** Der Satz vor «Daten ersetzen» nennt das (bei Dateien mit Einstellungen).
- **Text DE:** «Die Sicherung enthält {beans} und {shots}. Sie ersetzt alle Daten auf diesem Handy ({curBeans}, {curShots}), auch Sprache, Aussehen, Vibration und «Wer bist du?».»
- **Text EN:** “The backup contains {beans} and {shots}. It replaces all data on this phone ({curBeans}, {curShots}), including language, appearance, vibration and “Who are you?”.”

#### FC-047 · «Alle Daten löschen»: Kopien bleiben auf dem Handy, der Text sagt «nicht rückgängig» · [Belegt] · P2
- **Wo:** `more.deleteAllText`; `src/data/useBarista.js` (`resetAll`).
- **Zitat:** `` 'more.deleteAllText': '{beans} und {shots} werden von diesem Handy gelöscht. Das lässt sich nicht rückgängig machen.', ``
- **Heute:** `resetAll` leert nur den Datenstand. «Frühere Stände» und die Dateien in «Documents/Barista» bleiben; über «Zurückholen» kommt alles wieder.
- **Soll:** Ehrlich sagen, dass Kopien bleiben.
- **Text DE:** «{beans} und {shots} werden gelöscht. Kopien bleiben unter «Frühere Stände» und in «Documents/Barista».»
- **Text EN:** “{beans} and {shots} will be deleted. Copies stay under “Earlier versions” and in “Documents/Barista”.”

#### FC-048 · Mahlgrad-Kurve nennt als Grund das fehlende Röstdatum, obwohl es an Mühle oder Getränk liegt · [Belegt] · P2
- **Wo:** Bohnen-Seite, `bean.chartNoDate`, `profile.none`; `src/screens/BeanDetailScreen.jsx` (`charted`).
- **Zitat:** `` <p className="muted">{t(rated.length >= 2 ? 'bean.chartNoDate' : 'bean.needTwo')}</p> ``
- **Heute:** Die Kurve zählt nur Espresso-Bezüge der aktiven Mühle mit Röstdatum. Fehlen sie, steht immer «Die Kurve braucht ein Röstdatum», etwa nach einem Mühlenwechsel oder bei Lungo. Ebenso sagt `profile.none` dann «Noch kein guter Bezug», obwohl «Beste Bezüge» darüber welche zeigt.
- **Soll:** «Röstdatum»-Text nur, wenn wirklich Daten fehlen; sonst ein Text, der Mühle und Getränk nennt.
- **Text DE:** `bean.needTwo`: «Ab 2 bewerteten Espresso-Bezügen mit dieser Mühle erscheint hier die Kurve.»; `profile.none`: «Noch kein guter Espresso (ab «Gut») mit dieser Mühle.»
- **Text EN:** “The curve appears once there are 2 rated espresso shots with this grinder.”; “No good espresso (“Good” or better) with this grinder yet.”

#### FC-049 · «Keine auffällige Tendenz», obwohl die Tendenz beim Mahlgrad nur ausgeblendet ist · [Belegt] · P3
- **Wo:** Bohnen-Seite, `profile.noTendency`; `src/components/BeanProfile.jsx` (Aufruf mit `showGrind={false}`).
- **Zitat:** `` const lines = tend ? ['grind', 'time', 'temperature'].filter((k) => tend[k] && (showGrind || k !== 'grind')) ``
- **Heute:** Hat die Bohne nur beim Mahlgrad eine Tendenz, steht «Die guten Bezüge liegen nah am Standardrezept: keine auffällige Tendenz.»
- **Soll:** Die Aussage gilt nur für das, was gezeigt wird.
- **Text DE:** «Bei Zeit und Temperatur keine auffällige Tendenz.»
- **Text EN:** “No noticeable tendency in time or temperature.”

#### FC-050 · «zu frisch» und «zu alt» zählen auch «ruht noch» und «wird älter» · [Belegt] · P3
- **Wo:** Auswertung → Verbrauch, `freshShare.before`, `freshShare.after`, `freshShare.early`; `src/data/trends.js` (`freshShare`).
- **Zitat:** `` r[level === 'sweet' ? 'sweet' : level === 'aging' || level === 'old' ? 'late' : 'early'] += 1; ``
- **Heute:** «zu frisch» enthält die Ruhephase («Oft schon gut trinkbar»), «zu alt» enthält «wird älter», das die App sonst nicht «alt» nennt.
- **Soll:** Die Anteile neutral nach dem Sweet Spot benennen.
- **Text DE:** `before`: «davor», `after`: «danach»; `freshShare.early`: «Viele Kaffees kommen aus Bohnen vor dem Sweet Spot. …» (Rest wie heute)
- **Text EN:** “before”, “after”; “Many coffees use beans that have not reached the sweet spot. …”

#### FC-051 · «Das Alter hat den Mahlgrad kaum verändert» auch dann, wenn nur gerundet oder gekappt wurde · [Belegt] · P3
- **Wo:** Startvorschlag «Wie kommt das?», `start.age.flat`; `src/data/profile.js` (`ageShift`).
- **Zitat:** `` const clamp = (d) => Math.min(curve.max + 7, Math.max(curve.min - 7, d)); ``
- **Heute:** Liegen beide Alter weiter als 7 Tage ausserhalb der gemessenen Spanne oder ist die Änderung kleiner als eine halbe Stufe, behauptet der Text etwas über die Bohne, auch wenn die Kurve eine Steigung hat.
- **Soll:** Nur die Folge nennen.
- **Text DE:** «Damals Tag {d} nach der Röstung, jetzt Tag {n}. Die Stufe bleibt gleich.»
- **Text EN:** “Back then day {d} after roasting, now day {n}. The step stays the same.”

#### FC-052 · «Ab 3 bewerteten Bezügen einer Bohne» stimmt nicht, es braucht mehr · [Belegt] · P3
- **Wo:** Auswertung → Einstellen, `ana.tuneEmpty`; `src/data/analysis.js` (`MIN`, `packPath`, `recipeOf`, `tasteByRatio`).
- **Zitat:** `` 'ana.tuneEmpty': 'Ab 3 bewerteten Bezügen einer Bohne erscheinen hier die Diagramme.', ``
- **Heute:** Der Einstellweg braucht 3 bewertete Bezüge derselben Packung, «Dein Rezept» 3 ab «Sehr gut», «Wann kippt der Geschmack» 5 mit Regler. Drei schwache Noten aus drei Packungen ergeben nichts.
- **Soll:** Die Bedingung nennen, die als erste etwas zeigt.
- **Text DE:** «Ab 3 bewerteten Bezügen derselben Packung erscheinen hier Diagramme.»
- **Text EN:** “Charts appear here once a bag has 3 rated shots.”

#### FC-053 · «reicht für ca. 0 Bezüge» in der Bohnenauswahl · [Belegt] · P3
- **Wo:** Bezug → Bohne wählen, `stock.line`; `src/data/batchInfo.js`.
- **Zitat:** `` if (stock) lines.push(stock.shots != null ? t('stock.line', { left: stock.left, n: stock.shots }) : t('stock.lineLeft' ``
- **Heute:** Unter einer Dosis steht «Noch ca. 10 g, reicht für ca. 0 Bezüge», bei 0 g «Noch ca. 0 g, …», während Liste und Bohnen-Seite «bald leer» und «leer» sagen.
- **Soll:** Bei 0 Bezügen die vorhandenen Wörter nehmen: 0 g «leer» (`stock.out`), sonst «bald leer» (`stock.empty`).
- **Text DE:** «leer» bzw. «bald leer» (keine neuen Texte)
- **Text EN:** “empty” / “almost empty”

#### FC-054 · «Packung leer» auch, wenn noch bis zu 3 Bezüge drin sind · [Belegt] · P3
- **Wo:** Bohnen-Seite und Fenster, `pack.title`; `src/screens/BeanDetailScreen.jsx`.
- **Zitat:** `` {low && <GoRow icon="box" title={t('pack.title')} onClick={() => setPackOpen(true)} />} ``
- **Heute:** Darüber steht «Reicht noch für ca. 3 Bezüge», die Zeile darunter «Packung leer».
- **Soll:** Als Frage stellen, wie im Entscheid 2026-12-23 («Packung leer?»).
- **Text DE:** «Packung leer?»
- **Text EN:** “Bag empty?”

#### FC-055 · «Alles ist abgeglichen» erscheint, sobald man angemeldet ist · [Belegt] · P3
- **Wo:** Bezug, Sicherungs-Hinweis, `backup.synced.never`, `backup.synced.ago`; `src/screens/ShotScreen.jsx` (`synced`).
- **Zitat:** `` const synced = Boolean(sync?.available && prefs?.syncOn && sync?.user); ``
- **Heute:** Auch bei «Abgleich unterbrochen» oder «Abgleich gestört» steht «Alles ist abgeglichen». Selten, weil der Hinweis mit Abgleich nur nach 60 Tagen ohne Datei kommt.
- **Soll:** Den Stand nicht behaupten.
- **Text DE:** `backup.synced.never`: «Eine zusätzliche Sicherung schadet nicht.»; `backup.synced.ago`: «Letzte zusätzliche Sicherung vor {n} Tagen.»
- **Text EN:** “An extra backup does no harm.”; “Last extra backup {n} days ago.”

#### FC-056 · Warnung «zuletzt: Noch nicht abgeglichen» mit falscher Zeitangabe · [Belegt] · P3
- **Wo:** Mehr → Konto, `sync.attentionHint`; `src/components/SyncSection.jsx`.
- **Zitat:** `` {t('sync.attentionHint', { when: when || t('sync.never') })} ``
- **Heute:** Wurde noch nie abgeglichen: «Seit über 24 Stunden nicht abgeglichen (zuletzt: Noch nicht abgeglichen)», auch gleich nach dem Anmelden.
- **Soll:** Ohne Zeitpunkt nur den Zustand nennen.
- **Text DE:** Ohne `lastSync`: «Noch nicht abgeglichen. Prüfe Internet und Anmeldung.»
- **Text EN:** “Not synced yet. Check internet and sign-in.”

#### FC-057 · «Sicherung eingelesen» kommt in der alten Sprache · [Belegt] · P3
- **Wo:** Mehr → Sicherung einlesen, `toast.imported`; `src/screens/MoreScreen.jsx`.
- **Zitat:** `` if (pendingImport.prefs) updatePrefs(pendingImport.prefs); setPendingImport(null); ``
- **Heute:** Wechselt die Datei die Sprache, ist die Meldung noch in der vorherigen.
- **Soll:** Meldung in der neuen Sprache (`makeT(lang)` wie beim Sprachwechsel).
- **Text DE:** «Sicherung eingelesen» (Text bleibt)
- **Text EN:** “Backup restored” (unchanged)

#### FC-058 · Absturz-Schirm in der Sprache des Handys statt der App · [Belegt] · P3
- **Wo:** `crash.*`; `src/components/ErrorBoundary.jsx`.
- **Zitat:** `` const t = makeT(defaultLang()); ``
- **Heute:** Wer die App auf Englisch nutzt und ein deutsches Handy hat, sieht den Notausgang auf Deutsch (und umgekehrt).
- **Soll:** Die gewählte Sprache verwenden.
- **Text DE:** Texte bleiben
- **Text EN:** unchanged

#### FC-059 · Englisch nennt den Ertrag mal «yield», mal «output» · [Belegt] · P3
- **Wo:** `src/i18n/en.js`: `advice.sourHigh`, `sourLow`, `sourOk*`, `bitterLow`, `bitterOk*`, `why.advice.*`, `change.res.yield`.
- **Zitat:** `` 'change.res.yield': 'Output {a} → {b} g', ``
- **Heute:** Das Feld heisst «Yield», die Hinweise sprechen von «output».
- **Soll:** Überall «yield».
- **Text DE:** (Deutsch unverändert: «Ertrag»)
- **Text EN:** “output” → “yield”, z. B. “Yield {a} → {b} g”, “Sour with a high yield in the same time: …”, “Bitter with a low yield: …”

#### FC-060 · Englisch mischt amerikanische in die britische Schreibweise · [Belegt] · P3
- **Wo:** `src/i18n/en.js` (`fresh.aging.short`, `aging.need`, `advice.sourLow`), `src/knowledge/en.js`.
- **Zitat:** `` 'fresh.aging.label': 'Getting older', 'fresh.aging.short': 'aging', ``
- **Heute:** «aging», «flavor», «odors», «recognize», «emphasizes», «stabilize», «center», «channeling» neben «dialled», «analysed», «millimetres».
- **Soll:** Britisch laut Steckbrief.
- **Text DE:** (Deutsch unverändert)
- **Text EN:** ageing, Ageing, flavour(s), odours, recognise, emphasises, stabilise, centre, channelling

#### FC-061 · «Mahlzeit» liest sich als Essen · [Belegt] · P3
- **Wo:** Bezug und Bezug-Fenster, `dosing.time`, `detail.grindTime`, `csv.grindTime`.
- **Zitat:** `` 'dosing.time': 'Mahlzeit', 'shot.notWeighed': 'Noch wägen', ``
- **Heute:** Das Feld für die Dauer des Mahlens heisst «Mahlzeit».
- **Soll:** Eindeutiges Wort.
- **Text DE:** «Mahldauer», CSV «Mahldauer (s)»
- **Text EN:** “Grind time” (unchanged)

#### FC-062 · «Wieder aktivieren» und «Reaktivieren» für dieselbe Aktion · [Belegt] · P3
- **Wo:** `beans.reactivate` (Bohne), `more.reactivate` (Gerät).
- **Zitat:** `` 'beans.reactivate': 'Wieder aktivieren', 'beans.archiveBtn': 'Archivieren', ``
- **Heute:** Zwei Wörter für dasselbe.
- **Soll:** Ein Wort.
- **Text DE:** Beide «Reaktivieren»
- **Text EN:** “Reactivate” (unchanged)

#### FC-063 · Wissen verwendet noch «Brühzeit» und «Doppelshot» · [Belegt] · P3
- **Wo:** `src/knowledge/de.js`: Kapitel `pressure` und `troubleshooting` (Kasten «Deine Geräte»), Glossar «Flat White».
- **Zitat:** `` ['Flat White', 'Doppelshot mit feinem Milchschaum, meist kleiner als ein Latte.'], ``
- **Heute:** Entscheid Paket 4: «Zeit» statt «Brühzeit», «Bezug» statt «Shot». In der App heisst das Feld «Zeit».
- **Soll:** Wörter der App.
- **Text DE:** «… und Zeit einstellen», «… Brühtemperatur (−4 bis +4) und Zeit zur Verfügung»; Glossar: «Doppelter Espresso mit feinem Milchschaum, meist kleiner als ein Latte.»
- **Text EN:** “… and time”, “… and time available …”; “Double espresso with fine milk foam, usually smaller than a latte.”

#### FC-064 · Grammatikfehler «lange Nachhall» · [Belegt] · P3
- **Wo:** Wissen → Extraktion verstehen, Tabelle; `src/knowledge/de.js`.
- **Zitat:** `` ['Gut extrahiert', 'Süss, ausgewogen, lange Nachhall', 'Passt'], ``
- **Heute:** Falsches Geschlecht.
- **Soll:** Richtig beugen.
- **Text DE:** «Süss, ausgewogen, langer Nachhall»
- **Text EN:** “Sweet, balanced, long finish” (unchanged)

#### FC-065 · Wissen sagt, Ristretto und Lungo würden getrennt ausgewertet; die Einstell-Diagramme lassen sie weg · [Belegt] · P3
- **Wo:** Wissen → Die Getränke, Kasten «So lernt die App»; `src/data/analysis.js` (`espresso`).
- **Zitat:** `` Espresso, Americano und Milchgetränke haben denselben Bezug und lernen voneinander. Ristretto und Lungo werden ``
- **Heute:** «Haben denselben Bezug» ist unverständlich; «Dein Rezept», Einstellweg, Geschmack-Diagramm und «Wie konstant» zeigen nur die Espresso-Gruppe.
- **Soll:** Nur sagen, was stimmt: Sie lernen getrennt.
- **Text DE:** «… haben denselben Espresso und lernen voneinander. Ristretto und Lungo lernen getrennt.»
- **Text EN:** “… share the same espresso and learn from each other. Ristretto and lungo learn separately.”

#### FC-066 · Wissen rät, Sorte, Region und Aufbereitung in die Notizen zu schreiben · [Belegt] · P3
- **Wo:** Wissen → Die Bohne, Praxis-Tipp; `src/knowledge/de.js`.
- **Zitat:** `` Notiere es in den Notizen der Bohne, dann erkennst du deinen Geschmack wieder. ``
- **Heute:** Dafür gibt es die Felder «Herkunft», «Sorte» und «Aufbereitung»; nur aus ihnen findet der Startvorschlag ähnliche Bohnen.
- **Soll:** Auf die Felder verweisen.
- **Text DE:** «… Trage es bei der Bohne unter «Details zur Bohne» ein, dann erkennst du deinen Geschmack wieder.»
- **Text EN:** “… Add it to the bean under “Bean details”, and you will recognise your taste.”

#### FC-067 · Texte, die nie angezeigt werden (der Test für unbenutzte Texte übersieht sie) · [Belegt] · P3
- **Wo:** `src/i18n/de.js` und `en.js`.
- **Zitat:** `` 'check.balanceTag': 'Der Regler steht auf «{side}», du hast aber «{tag}» gewählt.', ``
- **Heute:** `check.balanceTag`, `csv.tags`, `profile.best`, `start.title.*`, `start.how`, `start.how.own`, `start.how.similar`, `start.sim.suggestion`; `aging.*` nur bei `showAging`, das niemand mehr setzt.
- **Soll:** Entfernen (samt totem Zweig in `BeanProfile.jsx`) und den Test bei Vorsilben wie `start.`, `check.`, `csv.` strenger machen.
- **Text DE:** löschen
- **Text EN:** delete

### Geprüft: kein Fund
Schweizer Schreibweise (kein «ß»), Anrede durchgehend «du», Einzahl-Formen (ausser FC-053), gleiche Schlüssel DE und EN, Lösch- und Rückgängig-Meldungen, Fehlertexte beim Einlesen und Anmelden (kein technischer Code), Ladefehler-Schirm, CSV-Köpfe (ausser FC-061), Geld-, Datums- und Zahlenformate (Minuszeichen: bekannt FC-027), Wissen zu Frische-Grenzen, Standardrezept, Getränke-Mengen und Temperaturstufen gegen den Code.

---

## ID-Prüfung (Skript)

```
IDs im Anhang (Rohfunde): 67 FC-001 bis FC-067
Zeilen im Backlog: 67 · verschiedene IDs: 67
IDs unter «Explizit entkräftet»: 0
Im Anhang, aber weder im Backlog noch entkräftet: keine
Im Backlog, aber nicht im Anhang: keine
Lücken in FC-001 bis FC-067: keine
Pro Prio: P0 3 · P1 13 · P2 36 · P3 15 · Total 67
```
