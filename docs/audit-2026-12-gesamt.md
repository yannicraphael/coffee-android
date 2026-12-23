# Gesamtaudit Barista (23. Dezember 2026)

Kommando `[AUDIT]` (Phase 1). Kein App-Code geändert, `CLAUDE.md` unverändert.
Dateiname bewusst `audit-2026-12-gesamt.md`, weil `docs/audit-2026-12.md` (Audit vom 16. Dezember) schon existiert und nicht überschrieben werden soll.

**Geprüfter Stand:** `main` nach PR 19 (Commit `f769ac0`). Tests: 158 von 158 grün (`npm test`, lokal).
**Basis:** Vorlage `ux-audit.md` und `ui-standards.md` (liegen nicht im Repo, nur als Upload im Projekt), `docs/entscheidungen.md`, `docs/backlog.md`, die vier früheren Audits.
**Methode:** die Screens, die meisten Komponenten sowie Speicher, Sync und Workflows im Code gelesen, einige Dateien nur teilweise (genaue Liste in Abschnitt 8). App als Web-Build (`vite build --mode single`, ohne Sync) mit Playwright durchgespielt: 412 × 915 px (Breite S25) hell und dunkel, dazu 360 × 740 px, quer (915 × 412), Schrift 130 % und ein sehr langer Bohnenname. Beispieldaten der App. 62 Bilder im Projektordner `ux-umbau/audit-gesamt/` (nicht im Repo).

**Kennzeichnung**
- **Belegt (Code)** / **Belegt (Bild)**: im Code bzw. auf meinen Screenshots nachgeprüft.
- **Bewertung**: meine Einschätzung.
- `[ASSUMPTION]`: Annahme, nicht geprüft. `[VERIFY IN CODE]`: im Code noch genauer zu prüfen. `[AM GERÄT]`: nur am Handy prüfbar.
- **Einordnung:** Behalten · Vereinfachen · Verschieben · Entfernen. **Priorität:** Critical · High · Medium · Low.

---

## 0. Kurzurteil

Der tägliche Kern (Bezug erfassen, später bewerten, nächsten Bezug anpassen) ist schnell und durchdacht: Ein Bezug mit gleichen Einstellungen braucht etwa 5 Taps, das Bewerten 3. Das ist gut.

Die App ist aber **in drei Runden «alles umsetzen» breiter geworden, als zwei Personen mit einer Mühle und einer Maschine brauchen.** Es gibt heute vier Quellen für vorbelegte Werte (Plan, Rezept, letzter Bezug, Startvorschlag), zwei Orte zum Bewerten mit unterschiedlichem Verhalten, zwei Auswertungsseiten im Verlauf plus Auswertungen auf jeder Bohnen-Seite, und «Wieder kaufen?», «Neue Röstung» und «Archivieren» je an zwei bis drei Orten. Jedes Teil ist für sich sinnvoll begründet, zusammen sind sie Ballast.

Schwerer wiegen **drei Datenrisiken**, die bisher kein Audit benannt hat: Ein Fehler beim Laden überschreibt die gespeicherten Daten mit einer leeren App (R1), das Backup ist auf «Kopieren» ausgelegt, das Yannic am Handy nicht nutzen kann, und zählt auch abgebrochene Versuche als Backup (R2), und alle Sicherungen im Handy liegen im selben Speicher wie die Daten selbst (R3).

### Die 10 wichtigsten Befunde

| # | Befund | Ebene | Einordnung | Prio |
|---|---|---|---|---|
| R1 | Ladefehler → App startet leer und **überschreibt** die gespeicherten Daten | 4 | Vereinfachen (Fix) | Critical |
| R2 | Backup: «Kopieren» ist Hauptknopf, Hinweistext stammt aus dem Prototyp, Kopieren und abgebrochenes Teilen gelten als «Backup gemacht» | 4 | Vereinfachen | High |
| R3 | Automatische Sicherungen liegen im selben App-Speicher wie die Daten (weg bei Deinstallation oder «Daten löschen») | 4 | Vereinfachen | High |
| P1 | Vier Quellen für Vorbelegung (Plan, Rezept, letzter Bezug, Startvorschlag) plus Standardrezept: schwer durchschaubar | 1 | Vereinfachen | High |
| P2 | Zwei Bewerten-Wege mit unterschiedlichem Verhalten (Formular: Plan nur auf Knopfdruck; Sheet: Plan automatisch) | 1/2 | Vereinfachen | High |
| R4 | Sync: «neuere Änderung gewinnt» gilt für die **ganze** Bohne; gleichzeitige Änderungen auf zwei Handys gehen verloren | 4 | Verschieben (später) | Medium |
| P3 | Auswertungen dreifach: Zahlen-Seite, Monatsübersicht, Bohnen-Seite; vieles davon ohne Handlung (Rhythmus, Lieblinge, Serie) | 1 | Entfernen/Vereinfachen | Medium |
| U1 | Querformat und grosse Schrift: Eingabefelder verschwinden fast ganz hinter Kopf- und Fussleisten | 2/4 | Vereinfachen | Medium |
| R5 | «+ Neue Röstung» mit einem schon vorhandenen Röstdatum tut nichts, meldet aber «Röstung hinzugefügt» | 4 | Fix | Medium |
| P4 | Bohne mit allen Bezügen lässt sich im Bearbeiten-Sheet mit einem Tipp löschen, direkt neben «Archivieren» | 1/2 | Vereinfachen | Medium |

---

## 1. Produkt und Sinn

### 1.1 Feature-Inventar (jedes Teil einzeln)

| Teil | Wo | Daseinsberechtigung | Einordnung | Prio |
|---|---|---|---|---|
| Bezug erfassen (Vorher/Nachher, Stepper) | Tab Bezug | Kern. **Belegt (Code)** `ShotScreen.jsx` | Behalten | – |
| Ertrag als Messwert (Rahmen, Prüfung) | Bezug | Schützt die Datenbasis. **Belegt (Bild)** `10-bezug`, `14-pruefung-ertrag` | Behalten | – |
| Coach-Zeile (ein Hinweis) | Bezug | Gut gelöst, eine Karte statt fünf. | Behalten | – |
| Plan («nächster Bezug») | Bezug, Bewerten | Kern des Lernens. | Behalten, aber siehe P2 | – |
| Startvorschlag (beste/ähnliche Bohne, Alter) | Bezug | Wertvoll bei neuer Bohne/Röstung. | Behalten, siehe P1 | – |
| **Rezept dieser Bohne** | Bohnen-Seite, Verlauf-Detail | Überschneidet sich mit Startvorschlag («bester Bezug») und letztem Bezug. Hat Vorrang vor dem letzten Bezug und schaltet den Startvorschlag ab (**Belegt (Code)** `templateFor`, `!bean.recipe` vor `startWanted`). Wer ein Rezept speichert und es vergisst, bekommt nie wieder einen Startvorschlag nach Alter. | Vereinfachen oder Entfernen (Frage 1) | High |
| Änderungszeile «Gegenüber dem letzten Bezug» | Bezug | Hilft beim Lernen (eine Variable ändern). | Behalten | – |
| Bewertung im Formular (aufklappbar) | Bezug | Für «sofort probieren». Doppelt zum Bewerten-Sheet, siehe P2. | Vereinfachen | High |
| «Nächster Bezug»-Box mit «Übernehmen» im Formular | Bezug | Im Sheet passiert dasselbe automatisch. | Vereinfachen | High |
| Notiz | Bezug, Bewerten | Ok, eingeklappt. | Behalten | – |
| Zubereitung-Sheet (Getränk, Dosierung, WDT/Leveler, Milch) | Bezug | Ändert sich selten, richtig ausgelagert. | Behalten | – |
| Milch: Temperatur und Schaumstufe | Zubereitung | Bereiche sind `[ASSUMPTION]` (Entscheid 2026-12-17). Kein Hinweis nutzt diese Werte. | Behalten, nur wenn ihr sie wirklich vergleicht; sonst Entfernen | Low |
| Verlauf mit Tagesgruppen, Filter «Ich · Beide», Bohnen-Filter | Verlauf | Kern. | Behalten | – |
| «Noch bewerten»-Band | Verlauf | Sinnvoll. | Behalten | – |
| **Monatsübersicht** (Kalender-Symbol) | Verlauf | Zweite Auswertungsseite neben «Zahlen», eigener Knopf. | Verschieben (in Zahlen) | Medium |
| **Zahlen-Seite** | Verlauf | Bilanz und «Wie schmeckt es?» sind nützlich. Rhythmus, Lieblinge, Serie, «An 10 Tagen Kaffee erfasst» führen zu keiner Handlung. «Dein Sweet Spot» mischt alle Bohnen, obwohl der Sweet Spot je Bohne verschieden ist. | Vereinfachen (Bilanz, Geschmack, Röstgrad-Vorlieben, Monate behalten; Rest Entfernen) | Medium |
| Bohnenliste «Zuletzt · Beste» | Bohnen | Rangliste ist für «was kaufen wir wieder?» sinnvoll. | Behalten | – |
| «Worauf beruht der Frische-Hinweis?» unter der Liste | Bohnen | Wissenstext auf einer Arbeitsliste. | Verschieben (Wissen) | Low |
| Bohnen-Seite: Kennzahlen, Frische, Vorrat | Bohnen-Seite | Sinnvoll. | Behalten | – |
| Bohnen-Seite: «Wieder kaufen?» | Bohnen-Seite **und** «Packung leer?» | Doppelt. Gehört zum Packungsende. | Vereinfachen (nur im Sheet, auf der Seite nur Anzeige) | Low |
| Bohnen-Seite: «Packung leer?» | Bohnen-Seite | Immer sichtbar, auch bei voller Packung. | Vereinfachen (nur bei knappem Vorrat oder ohne Packungsgrösse) | Low |
| Bohnen-Seite: Beste Bezüge, Mahlgrad-Diagramm | Bohnen-Seite | Kern des Lernens. | Behalten | – |
| Bohnen-Seite: Wiederholbarkeit, Tendenzen | Bohnen-Seite | Für zwei Personen mit Einzeldosis wenig Aussage `[ASSUMPTION]`. Sind eingeklappt, kosten also wenig. | Behalten (eingeklappt) | Low |
| Röstungen: «+ Neue Röstung» | Bezug (Bohnen-Sheet), Bohnen-Seite, Bearbeiten-Sheet, «Packung leer?» | **Vier Wege** zum selben Ziel, mit unterschiedlichem Verhalten (nur der Weg über die Bohnen-Seite übernimmt Preis und Packungsgrösse, **Belegt (Code)** `ShotScreen` übergibt `grams`/`price` nicht an `BatchSheet`). | Vereinfachen (zwei Wege: Bezug-Bohnensheet und «Packung leer?») | Medium |
| Shop-Link | Bohnen-Seite | Sinnvoll, wenn gepflegt. `[AM GERÄT]` öffnet der Browser? | Behalten | – |
| Archivieren | Bearbeiten-Sheet, «Packung leer?», Bohnen-Seite (Reaktivieren) | Ok. | Behalten | – |
| Bohne löschen | Bearbeiten-Sheet | Siehe P4. | Vereinfachen | Medium |
| Geräte: Mühle, Maschine, **Sieb** | Mehr | Ihr nutzt immer das Doppelsieb (Entscheid 2026-10-23). Die Sieb-Verwaltung («+ Sieb», «Normcore», Bearbeiten) hat keinen Nutzen, das Feld `basketId` wird nur gespeichert, nirgends ausgewertet (**Belegt (Code)** Suche in `src/`). | Entfernen (nur Oberfläche, Feld bleibt in den Daten) | Low |
| Standardrezept (Dosis, Zielzeit, Ertrag von/bis, Währung) | Mehr | Steuert Zielfenster und Hinweise. Eingeklappt. Wird für beide Handys geteilt. | Behalten | – |
| Währung EUR | Mehr | Ihr zahlt in CHF `[ASSUMPTION]`. | Entfernen (Low) oder Behalten, kostet wenig | Low |
| Status «Daten werden auf diesem Gerät gespeichert · 2 Bohnen, 12 Bezüge» | Mehr, ganz oben | Grüne Fläche ohne Handlung, schiebt «Konto und Abgleich» nach unten. Sinnvoll nur im Fehlerfall. | Vereinfachen (nur bei Problem zeigen) | Low |
| Profil-Wahl ohne Konto | Mehr | Nur ohne Anmeldung, korrekt. | Behalten | – |
| Sprache DE/EN | Mehr | 535 Textzeilen und 480 Zeilen Wissen **pro Sprache**. Ob Paloma Englisch nutzt, ist seit Wochen offen (Backlog). | Frage 3 | Medium |
| Vibration ein/aus | Mehr | Ok. | Behalten | – |
| Backup JSON, CSV, Einlesen | Mehr | Nötig, aber falsch gewichtet, siehe R2. | Vereinfachen | High |
| Frühere Stände (Snapshots) | Mehr → Backup | Gute Idee, aber siehe R3. | Behalten + ergänzen | High |
| Beispieldaten laden/entfernen | Mehr → Daten, leerer Bezug | Für die Erstnutzung ok. | Behalten | – |
| Alle Daten löschen | Mehr → Daten | Mit Sync ausgeblendet, korrekt. | Behalten | – |
| Wissen (Buch oben rechts) | überall | Gut gemacht, Suche vorhanden. Beim Öffnen leuchtet der Tab «Mehr», obwohl man von «Bezug» kam (**Belegt (Code)** `App.jsx`, Tab-Markierung). | Behalten | Low |

### 1.2 Widersprüche und blinde Flecken

- **P1 Vorbelegung ist nicht mehr erklärbar** (High, Vereinfachen). Reihenfolge laut Code: Plan → Rezept → letzter eigener Bezug → letzter Bezug der anderen Person → Standardrezept; der Startvorschlag kommt nur, wenn **kein** Rezept und **kein** Plan da ist und `startWanted` zutrifft. Dazu die Zeile «Vorlage: Bezug vom 22.12. · 8/10» im Bohnen-Sheet. Für Yannic heisst das: Warum steht da Stufe 11? Die Antwort hängt von fünf Regeln ab. **Bewertung:** Das Rezept ist der schwächste Teil, weil der Startvorschlag denselben Zweck besser erfüllt (er beachtet das Bohnenalter, das Rezept nicht). Vorschlag: Rezept entfällt, «Als Start verwenden» auf der Bohnen-Seite lädt den besten Bezug mit Alterskorrektur. Frage 1.
- **P2 Zwei Bewerten-Wege** (High, Vereinfachen). **Belegt (Code):** `RateSheet` speichert den Plan automatisch (`onSave(form, actionable)`), das Formular zeigt dieselben Tipps, speichert den Plan aber nur über «Für den nächsten Bezug übernehmen». Wer im Formular bewertet und den Knopf übersieht, hat beim nächsten Bezug keinen Plan. Vorschlag: im Formular gleiches Verhalten wie im Sheet (Plan automatisch, Knopf und Tippbox entfallen, Hinweis kommt im Toast wie heute schon).
- **P2b Plan aus altem Bezug** (Medium). **Belegt (Code):** Wer im Verlauf einen älteren, unbewerteten Bezug derselben Bohne bewertet, überschreibt den aktuellen Plan mit Werten, die auf diesem älteren Bezug beruhen (`buildPlan(shot, …)`). Das gilt auch für Bezüge der anderen Person (Detail-Sheet → «Bewerten»). Vorschlag: Plan nur aus dem jüngsten eigenen Bezug der Bohne bilden.
- **P4 Löschen einer ganzen Bohne** (Medium). **Belegt (Bild)** `34-bohne-bearbeiten`: «Mit 8 Bezügen löschen» steht mit einem Tipp direkt neben «Archivieren». Rückgängig gibt es 5 s lang, ein Toast wird aber beim nächsten Toast ersetzt (`Toast.jsx` hat nur einen Platz). Entscheid C1 (Rückgängig statt Bestätigung) ist für einen Bezug richtig, für eine Bohne mit Verlauf zu leicht. Vorschlag: Bohnen mit Bezügen nur archivieren; Löschen nur für Bohnen ohne Bezüge oder unter «Archiv».
- **Fehlende Rückwege:** keine. Alle Sheets schliessen mit ✕, Zurücktaste und Tippen daneben (**Belegt (Code)** `Sheet.jsx`, `backStack.js`). Bearbeiten eines Bezugs hat «Abbrechen». Gut.
- **Over-Engineering, das trotzdem bleiben darf:** Vorrat, Wiederholbarkeit, Tendenzen, Mühlen-Richtung, Alterskurve. Sie sind entweder eingeklappt oder tauchen nur auf, wenn Daten da sind.

---

## 2. UX und Usability (jeder Screen, jeder Dialog, jeder Flow)

### 2.1 Kern-Flows mit Tap-Budget

| Flow | Taps heute | Bewertung | Einordnung |
|---|---|---|---|
| F1 Bezug, gleiche Einstellungen | Ertrag antippen, 2 Ziffern, Fertig, Speichern = **5** (oder Speichern → Korrigieren → 2 Ziffern → Speichern = 5) | Gut. Ziel «unter 20 s» erreicht `[ASSUMPTION]`. | Behalten |
| F1b Bezug mit Mahlgrad −1 | +1 | Gut. | Behalten |
| F2 Später bewerten | Coach «Bewerten» oder Verlauf-Band, Regler, (Note), Speichern = **3–4** | Gut. | Behalten |
| F3 Neue Bohne | Bohnen, + Neue Bohne, **Namensfeld antippen**, tippen, Heute, Speichern = **5** + Text | Fokus liegt nicht im Namensfeld (**Belegt (Code)** `Sheet.jsx` fokussiert den Dialog, `BeansScreen` hat kein `autoFocus`), widerspricht `ui-standards.md` «Fokus direkt im ersten Feld». | Vereinfachen (Low) |
| F4 Neue Packung derselben Bohne | Über Bezug: Bohnenzeile, «+ Neue Röstung für …», Datum, Hinzufügen = **4** (ohne Preis/Grösse). Über Bohnen-Seite: Bohnen, Bohne, Packung leer?, (Wieder kaufen), Neue Packung, Datum, Hinzufügen = **6–7** | Zwei Wege, verschieden schnell, verschieden vollständig. | Vereinfachen (Medium) |
| F5 Backup erstellen | Mehr, Backup aufklappen, Backup erstellen, «Als Datei speichern oder teilen», Ziel wählen = **5+** | Hauptknopf im Sheet ist «Kopieren» (für Yannic unbrauchbar), siehe R2. | Vereinfachen (High) |
| F6 Backup einlesen | Mehr, Backup, Backup einlesen, Datei wählen, Ersetzen = **5+** | Ok. Ersetzen ist rot und eindeutig. | Behalten |
| F7 Bezug löschen | Verlauf, Bezug, Löschen = **3**, Rückgängig 5 s | Gut. | Behalten |

### 2.2 Screens und Dialoge einzeln

| Screen / Dialog | Befund (Beleg) | Einordnung | Prio |
|---|---|---|---|
| **Login** | Klar, «Ohne Konto weiter» vorhanden. Fehler zeigt den Firebase-Code in Klammern (hilfreich zur Diagnose). | Behalten | – |
| **Wer bist du?** (nur ohne Konto) | Zwei grosse Knöpfe plus Sprache. **Belegt (Bild)** `00-wer-bist-du`. | Behalten | – |
| **Einstieg** (4 Karten) | Ok, überspringbar, unter Mehr wiederholbar. | Behalten | – |
| **Bezug, leer** | Zwei klare Wege (Bohne anlegen, Beispieldaten). **Belegt (Bild)** `02-bezug-leer`. | Behalten | – |
| **Bezug** | Bei 412 px alle Felder inkl. Ertrag ohne Scrollen (**Belegt (Bild)** `10-bezug`). Bei 360 × 740 endet die Zeit bei 557 px, der Ertrag bei 672 px, die Speichern-Leiste beginnt bei 616 px: **Ertrag halb verdeckt** (gemessen). Nach dem Speichern deckt der Toast 6 s lang den Ertrag ab (**Belegt (Bild)** `15-nach-speichern`). | Behalten; Toast oberhalb der Leiste kürzer | Low |
| **Bezug bearbeiten** | Zweite Formular-Instanz, «Abbrechen» und Speichern unten. Ok. | Behalten | – |
| **Zubereitung-Sheet** | Ok. Milch-Felder nur bei Milchgetränk. | Behalten | – |
| **Bohne-wählen-Sheet** | Details oben, Liste, zwei Knöpfe unten. «+ Neue Röstung» übernimmt Preis/Grösse nicht (siehe F4). | Vereinfachen | Medium |
| **Neue-Röstung-Sheet** | Ok. Mit schon vorhandenem Datum: stiller Fehlschlag, siehe R5. | Fix | Medium |
| **Prüfung vor dem Speichern** | Gut: Hinweis statt Verbot, «Korrigieren» springt ins Feld. **Belegt (Bild)** `14-pruefung-ertrag`. | Behalten | – |
| **Bewertung im Formular** | Doppelt zu Bewerten-Sheet, siehe P2. | Vereinfachen | High |
| **Bewerten-Sheet** | Regler und Note gross genug. Notizfeld liegt unter dem Falz und ist nach dem Speichern eines Bezugs vom Toast verdeckt (**Belegt (Bild)** `22-bewerten`). Knopf «Regler oder Note fehlt» als deaktivierter Hauptknopf ist klar. | Behalten | Low |
| **Verlauf** | Kopf braucht zwei Zeilen: Ich/Beide, zwei runde Symbole, darunter zentriert «Alle Bohnen» (**Belegt (Bild)** `20-verlauf`). Unbewertete Bezüge zeigen «?» **und** «Noch nicht bewertet». Kürzel «YZ» an jeder Zeile, auch wenn ohnehin nur ihr zwei da seid. | Vereinfachen (ein Auswertungs-Symbol, «?» oder Chip, Kürzel nur für die andere Person) | Low |
| **Bezug-Detail-Sheet** | Drei Knöpfe unten (Löschen, Bewerten, Bearbeiten) passen bei 412 px knapp. «Als Rezept speichern» ab Note 7 (siehe P1). | Behalten | Low |
| **Bohnen-Filter-Sheet** | Lange Namen lesbar. | Behalten | – |
| **Monatsübersicht** | Eigenes Sheet mit eigenem Knopf; Inhalt passt besser auf die Zahlen-Seite. | Verschieben | Medium |
| **Zahlen** | «Eure Bilanz» und «Dein Sweet Spot» auf derselben Seite, während «Beide» gewählt ist (Microcopy widersprüchlich). «CHF pro Bezug –», wenn keine Preise da sind: leere Kachel (**Belegt (Bild)** `24-zahlen`). | Vereinfachen | Medium |
| **Bohnenliste** | Klar. «+ Neue Bohne» in der Daumenzone. | Behalten | – |
| **Bohnen-Seite** | Kopf mit 4 Kennzahlen, Rebuy-Chips, zwei Knöpfen, dann Rezept-Karte, Filter, Beste, Diagramm, drei Klappbereiche (**Belegt (Bild)** `33-bohnen-seite-ganz`, 1950 px hoch bei 412 px). Der Filter «Ich · Beide» gilt erst ab «Beste Bezüge», die Kennzahl «Ø Note» oben zählt immer beide (**Belegt (Code)** `ratedAll = own…`). | Vereinfachen | Medium |
| **Bohne bearbeiten / neu** | Ok. Röstungen inline, Details eingeklappt. Löschen siehe P4. Enter im Namensfeld schickt das Formular ab (`onSubmit`) `[VERIFY IN CODE]` ob das bei gültigem Datum zu früh speichert. | Vereinfachen | Medium |
| **Packung leer?** | Gut, ein Schritt. «Wieder kaufen?» doppelt zur Seite. | Behalten | Low |
| **Mehr** | Lange Seite, jetzt mit Klappbereichen. Statusfläche oben ohne Zweck. | Vereinfachen | Low |
| **Gerät-Sheet** | Ok. Aktives Gerät kann nicht ausgemustert werden (richtig). | Behalten | – |
| **Export-Sheet (Backup)** | Siehe R2. Text «Im Prototyp ist … gesperrt» erscheint auch in der APK (**Belegt (Code)** `more.fileHint`). | Vereinfachen | High |
| **Import-Sheet** | Datei wählen zuerst, Einfügen als Alternative. Ok. Hinweis zum Sync vorhanden. | Behalten | – |
| **Frühere Stände** | Klar, zweiter Tipp zur Bestätigung. | Behalten | – |
| **Wissen** | Gut, mit Suche. Beim Öffnen ist «Mehr» markiert. | Behalten | Low |
| **Absturz-Seite** | Bietet Daten-Export und Neustart. Gut. | Behalten | – |
| **Splash** | Wird gezeigt, solange das gespeicherte Konto geprüft wird. `[AM GERÄT]` Offline-Start (Backlog). | Behalten | – |

### 2.3 Einhandbedienung, Tastatur, Dichte

- **Daumenzone:** Speichern, Tab-Leiste, «+ Neue Bohne», Sheet-Knöpfe unten. Gut. Oben liegen nur seltene Aktionen (Buch, Bearbeiten-Stift, Zurück-Pfeil; Android-Zurück ersetzt Letzteren). **Bewertung:** in Ordnung.
- **Tastatur:** Stepper öffnen die Zahlentastatur (`inputMode="decimal"`), Temperatur wegen des Minuszeichens die volle Tastatur. «Fertig» schliesst. Kein «Weiter» von Feld zu Feld; bei Steppern nicht nötig. Neue Bohne: Fokus fehlt (F3).
- **Dichte:** Bezug gut. Bohnen-Seite und Zahlen zu dicht für ihren Nutzen (siehe oben).
- **Onboarding:** Einstieg + Beispieldaten reichen. Kein Befund.

---

## 3. UI und Design

| # | Befund | Beleg | Einordnung | Prio |
|---|---|---|---|---|
| D1 | Farben, Schriften, Dunkelmodus stimmig; Rostbraun für Löschen am Gerät noch nicht beurteilt (Backlog). | Bild `*-dark`, `*-light` | Behalten | – |
| D2 | Zahlen in Bricolage mit gleich breiten Ziffern (`.num`, `.num-line`). Zwei Stellen setzen `tabular-nums` auf DM Sans, wo es nicht wirkt: `.detail dd` (Bezug-Detail) und das Datumsfeld. Ziffern im Detail-Sheet stehen darum nicht bündig. | Code `styles.css` Z. 559, 630 | Vereinfachen | Low |
| D3 | Touch-Targets: Gemessen wurde gegen 44 px, alle Knöpfe erfüllen das. **Der Standard verlangt 48 px; welche Knöpfe zwischen 44 und 48 px liegen, wurde nicht gemessen.** Einzige kleinere Elemente sind die Zahlenfelder im Stepper (26–29 px breit), deren tippbare Fläche aber das ganze Mittelfeld ist. | Messung Playwright (`targets.txt`) | Behalten | – |
| D4 | Kontraste wurden am 17.12. mit axe-core geprüft (0 Fehler). **In diesem Audit nicht erneut gemessen.** | – | – | – |
| D5 | Begriffe uneinheitlich: «Backup erstellen», «Backup einlesen», «Automatische Sicherung», «Frühere Stände», «zusätzliche Sicherung»; «Konto und Abgleich» vs. «Sync». | Code `i18n/de.js` | Vereinfachen (ein Wort: «Sicherung»; «Abgleich») | Low |
| D6 | Microcopy: «Dein Sweet Spot» bei «Beide»; Prototyp-Hinweis im Export; sonst klar und in Schweizer Schreibweise (kein «ß» in `src/`, keine „…“, **Belegt (Code)** grep, Test `i18n.test.js`). | Code | Vereinfachen | Low |
| D7 | Verlauf-Kopf: «Alle Bohnen» zentriert in eigener Zeile wirkt verloren. | Bild `20-verlauf` | Vereinfachen | Low |
| D8 | Langer Bohnenname wird in der Bohnenzeile sauber gekürzt (…). | Bild `360-lang-bezug` | Behalten | – |

---

## 4. Zustände, Edge Cases und Risiko

### 4.1 Daten und Architektur

- **R1 Ladefehler überschreibt Daten — Critical.**
  **Belegt (Code):** `storage.load()` fängt jeden Fehler (kaputtes JSON, Fehler in `migrate`) ab und liefert `emptyData()`. `useBarista` nimmt diesen leeren Stand als echte Daten (`loadedData || emptyData`, `loadedData` ist hier nicht `null`) und der Speicher-Effekt schreibt ihn sofort zurück. Ein einziger Fehler in einer künftigen Migration löscht also alles auf dem Handy, ohne Meldung. Mit Sync kommt nur zurück, was in den letzten 24 h geändert wurde, weil der Sync-Stand nicht zurückgesetzt wird (gleiches Muster wie Audit 2.2 vom 16.12.).
  **Nachgestellt (Web-Build):** Ein einziger defekter Eintrag (`null` in der Bezugsliste), App neu geladen: aus 2 Bohnen und 11 Bezügen wurden 0 und 0, der Speicher war überschrieben, ohne Meldung. In der APK nicht getestet, der Code ist derselbe.
  **Lösung:** Bei Ladefehler nichts überschreiben: Rohtext unter eigenem Schlüssel aufheben, Fehlerseite mit «Rohdaten sichern» zeigen (es gibt sie schon: `ErrorBoundary`), Speichern sperren. Test dazu. **Einordnung:** Fix, zuerst.
- **R2 Backup ist für Yannic kaum nutzbar und zählt falsch — High.**
  **Belegt (Code):** Im Export-Sheet ist «Kopieren» der Hauptknopf, Speichern/Teilen der Nebenknopf; der Text spricht vom Prototyp. `copyExport` setzt `lastBackupAt`, auch wenn der kopierte Text nie irgendwo eingefügt wird. `saveFile` meldet einen **abgebrochenen** Teilen-Dialog als Erfolg (`/cancel/` → `true`), dann wird ebenfalls `lastBackupAt` gesetzt und die Erinnerung verstummt.
  **Lösung:** Ein Knopf «Sicherung speichern» (Teilen/Speichern), JSON-Text nur noch aufklappbar. Abbrechen zählt nicht. Text ohne Prototyp.
- **R3 Sicherungen liegen am selben Ort wie die Daten — High.**
  **Belegt (Code):** `barista.snapshots` liegt wie `barista.data` in Capacitor Preferences. Deinstallation, «Speicher leeren» oder ein Fehler wie R1 betreffen beide. Android-Auto-Backup ist an (`allowBackup="true"`) `[AM GERÄT]` ob es greift. Sync ist keine Sicherung (Gelöschtes verschwindet auf beiden Handys).
  **Lösung:** siehe Feature N1 (Sicherung als Datei ausserhalb der App).
- **R4 Sync überschreibt ganze Bohnen — Medium.**
  **Belegt (Code):** `mergeRemote` vergleicht pro Eintrag nur `updatedAt`. Fügt Yannic offline eine Röstung hinzu und Paloma setzt gleichzeitig «Wieder kaufen?», gewinnt die spätere Änderung, die andere ist weg. Uhrzeiten der Handys entscheiden. Bei zwei Personen selten `[ASSUMPTION]`, aber still.
  **Lösung später:** Röstungen und Rezept feldweise zusammenführen. Einordnung: Verschieben (Später).
- **R5 Neue Röstung mit vorhandenem Datum — Medium.** **Belegt (Code):** `addBatch` ignoriert ein schon vorhandenes Röstdatum, alle drei Aufrufer zeigen trotzdem «Röstung hinzugefügt». Typischer Fall: zwei Packungen vom selben Rösttag. Lösung: Meldung «Diese Röstung gibt es schon» oder die Packung trotzdem anlegen.
- **R6 Keine Sperre gegen neuere Datenstände — Medium.** **Belegt (Code):** `migrate` setzt `schemaVersion` immer auf 7, auch wenn die Daten von einer neueren Version stammen. Ein nicht aktualisiertes Handy (Paloma) kann so neuere Daten «zurückstufen». Unbekannte Felder bleiben beim Laden erhalten; ob alle Bearbeiten-Wege sie behalten, ist `[VERIFY IN CODE]` (bekannt: Entscheid 2026-12-17 «beide Handys gleichzeitig aktualisieren»). Lösung: Bei `schemaVersion > SCHEMA_VERSION` Hinweis «Bitte App aktualisieren» und nur lesen.
- **R7 Testlücken — Medium.** Tests decken Rechenlogik, Migration bis 7, Sync-Merge, Löschen mit Rückgängig ab (14 Dateien, 158 Tests). Es fehlen: Ladefehler (R1), künftige Schema-Version (R6), Backup-Rundlauf Export → Import ergibt identische Daten, ein einfacher Oberflächen-Durchlauf (Playwright) in der CI.
- **R8 Löschmarker wachsen unbegrenzt — Low.** `tombstones` werden nie aufgeräumt. Bei eurem Volumen harmlos `[ASSUMPTION]`.
- **R9 Speichergrösse — Low.** Daten und 7 Sicherungen liegen als ganze JSON-Texte in SharedPreferences, jede Änderung schreibt alles neu. Bei ein paar tausend Bezügen `[ASSUMPTION]` mehrere MB und spürbar langsamer Start. Heute kein Problem.
- **R10 Build-Nummer = Laufnummer des Workflows — Low.** Wird der Workflow umbenannt oder neu angelegt, beginnt die Nummer von vorn und Android verweigert das Update. In `entscheidungen.md` festhalten.
- **R11 Verlauf rendert alle Bezüge — Low.** Kein Blättern. Ab etwa 1000 Bezügen `[ASSUMPTION]` spürbar.

### 4.2 Zustände

| Zustand | Befund | Einordnung |
|---|---|---|
| Laden | Splash mit Bohnen-Symbol, kein Text. Ok, weil kurz. | Behalten |
| Leer | Bezug, Verlauf, Bohnen, Bohnen-Seite ohne Bezüge, Filter ohne Treffer, Zahlen mit wenig Daten: alle vorhanden. **Belegt (Bild)** `02–04`. | Behalten |
| Fehler Speichern | Badge «nicht gespeichert» im Kopf, Mehr zeigt Warnung. Ok. | Behalten |
| Fehler Laden | Siehe R1: **fehlt**. | Fix |
| Fehler Sync | Wolke im Kopf erst nach 24 h ohne Kontakt (bewusst, Entscheid 2026-12-16). Mehr zeigt Status. | Behalten |
| Absturz | Fehlerseite mit Export. | Behalten |
| Offline | Daten lokal, Sync holt nach. Erster Start ohne Netz: «Ohne Konto weiter». `[AM GERÄT]` | Behalten |

### 4.3 Edge Cases

- **U1 Querformat — Medium.** Keine Sperre aufs Hochformat (**Belegt (Code)** kein `screenOrientation` im Manifest). Quer sind bei 412 px Höhe nur Mahlgrad und Dosis sichtbar, Kopf, Speichern-Leiste und Tabs belegen fast 40 % (**Belegt (Bild)** `quer-bezug`). Wer das Handy an der Maschine quer anlehnt, verliert alles. Lösung: Hochformat sperren (eine Zeile im Manifest). Einordnung: Vereinfachen.
- **U2 Grosse Schrift — Medium.** Simuliert mit 130 %: Auf 360 px sieht man nur noch Bohne, Hinweis, Zubereitung, der Mahlgrad liegt unter Toast und Speichern-Leiste (**Belegt (Bild)** `360-zoom130-bezug`). Ob die WebView die Android-Schriftgrösse übernimmt, ist seit Runde 2 offen `[AM GERÄT]`. Lösung, falls ja: Coach-Karte und Zubereitungszeile bei grosser Schrift kompakter.
- **Lange Texte:** Bohnenname wird gekürzt (Bezug), in Sheets ganz gezeigt. Notizen brechen um. Ok.
- **Grosse Werte:** Stepper begrenzen alle Eingaben (z. B. Ertrag 5–120 g). Kennzahl «Bohnen verbraucht» wechselt ab 1000 g auf kg. Ok.

---

## 5. Bestehende Entscheidungen kritisch geprüft

| Entscheidung | Einschätzung | Begründung | Bessere Alternative |
|---|---|---|---|
| Zweistufig erfassen (erst speichern, später bewerten) | Behalten | Passt zur Realität an der Maschine. | – |
| Bewertung inline **und** im Sheet | Anpassen | Zwei Wege, verschiedenes Verhalten (P2). | Ein Verhalten: Plan immer automatisch. |
| Rezept pro Bohne (2026-10-24) | Verwerfen oder stark vereinfachen | Seit Startvorschlag mit Alter (2026-12-17) überholt (P1). | «Als Start verwenden» = bester Bezug mit Alterskorrektur. |
| «Alle umsetzen» bei den Erweiterungen A–F | Anpassen | Monatsübersicht und Teile der Zahlen-Seite haben im Alltag keine Handlung. | Zahlen + Monate auf eine Seite, Rest streichen. |
| Rückgängig statt Bestätigung (C1) | Behalten für Bezüge, Anpassen für Bohnen | Ganze Bohne mit Verlauf ist zu leicht weg (P4). | Bohnen mit Bezügen nur archivieren. |
| Röstdatum Pflicht mit «unbekannt» | Behalten | Saubere Lösung. | – |
| Ertrag als Messwert | Behalten | Datenqualität. | – |
| DE und EN | Offen, Reibung | Jede Textänderung doppelt, Wissen doppelt (~1000 Zeilen). | Frage 3. |
| Geräteverwaltung mit Sieb | Anpassen | Sieb nie gewechselt. | Sieb ausblenden. |
| Sync ist zusätzlich zur lokalen Sicherung | Behalten, ergänzen | Sync schützt nicht vor Löschen, Snapshots nicht vor Deinstallation (R3). | N1. |
| Sync-Punkt erst nach 24 h | Behalten | Kein Alarm für normale Pausen. | – |
| Kein Hochformat-Zwang (nie entschieden) | Neu entscheiden | U1. | Hochformat sperren. |
| Stoppuhr, Shortcuts, Widget, Wartung: nein | Behalten | Weiterhin richtig. | – |

---

## 6. Sinnvolle neue Features

Bewusst kurz. Die App hat eher zu viel als zu wenig.

| # | Feature | Nutzen | Aufwand | Risiko | Einordnung |
|---|---|---|---|---|---|
| N1 | **Sicherung als Datei ausserhalb der App:** einmal pro Woche (oder beim Tippen auf «Sicherung speichern») eine JSON-Datei in einen Ordner des Handys, den Android beim Deinstallieren nicht löscht (z. B. «Dokumente/Barista», über den Android-Ordnerwähler einmal freigegeben). | Schützt genau vor dem Fall, den Sync und Snapshots nicht abdecken (Deinstallation, R1, versehentlich gelöscht und synchronisiert). Ersetzt die Backup-Erinnerung weitgehend. | Mittel (Capacitor Filesystem, Ordnerfreigabe einmalig) | Mittel: Android-Speicherrechte unterscheiden sich je nach Version `[VERIFY IN CODE]` | **Jetzt** |
| N2 | **Nur-Lesen-Modus bei neuerer Datenversion** (siehe R6) | Verhindert Datenverlust, wenn ein Handy nicht aktualisiert ist. | Klein | Klein | **Jetzt** (zusammen mit R1) |
| N3 | **Feldweises Zusammenführen** von Bohnen beim Sync (Röstungen nach ID, Rezept, Rebuy getrennt) | Keine verlorenen Änderungen (R4). | Mittel bis gross | Mittel: Sync-Logik, beide Handys gleichzeitig aktualisieren | **Später** (erst nach dem Zwei-Handy-Test) |
| N4 | **«Eingefroren» an einer Röstung** (Frische-Uhr pausiert) | Nur nützlich, wenn ihr Bohnen einfriert `[ASSUMPTION]`. | Mittel (Schema) | Mittel | **Später**, nur auf Wunsch |
| N5 | Bluetooth-Waage, Shot-Timer, Benachrichtigungen, Widget | Neue Hardware oder früher abgelehnt. | Gross | – | **Verwerfen** |
| N6 | Weitere Auswertungen | Siehe P3: eher weniger. | – | – | **Verwerfen** |

---

## 7. Empfohlene Reihenfolge für den [BRIEF]

1. **Paket «Daten sicher»** (ohne Entscheid nötig): R1, R2, R5, R6/N2, Tests aus R7. Kein neues Schema.
2. **Paket «Weniger, aber klarer»** (nach Frage 1 und 2): P1, P2, P2b, P3, P4, Sieb ausblenden, Doppelungen bei Röstung/Rebuy/«Packung leer?», Verlauf-Kopf, Begriffe (D5/D6).
3. **Paket «Robust am Gerät»:** U1 Hochformat, U2 nach Gerätetest, N1.
4. Später: N3 nach dem Zwei-Handy-Test.

---

## 8. Abdeckung

**Geprüft (Code gelesen):** `App.jsx`, `main.jsx`; alle Screens (`ShotScreen`, `HistoryScreen`, `InsightsScreen`, `BeansScreen`, `BeanDetailScreen`, `MoreScreen`; `KnowledgeScreen` nur überflogen); Komponenten `Stepper`, `Sheet`, `CoachLine`, `PrepSummary`, `CheckPanel`, `RateSheet`, `FilterBar`, `BeanPicker`, `BatchSheet`, `PackEmptySheet`, `LoginScreen`, `SyncSection`, `Toast`, `ErrorBoundary`, `OnboardingSheet`, `WhoAmI`, Anfang von `BeanProfile`, `Repeatability`, `ChangeLine`; Daten `useBarista`, `model` (Migration), `coach`, `plan`, Teile von `extras`, `beanStats`; Speicher `storage`, `preferencesAdapter`; Sync `merge`, `useSync`, `syncState`, `firebase`, `accounts`; `platform/files`; `vite.config.js`, `package.json`, Workflows, `AndroidManifest.xml`, `build.gradle`.

**Geprüft (Bilder, 412 × 915, hell und dunkel):** Wer bist du, Einstieg, Bezug leer, Verlauf leer, Bohnen leer, Bezug, Bezug ganze Seite, Zubereitung-Sheet, Bohne-wählen-Sheet, Prüfung Ertrag, nach dem Speichern, Verlauf, Bezug-Detail, Bewerten-Sheet, Monatsübersicht, Zahlen, Bohnenliste (Zuletzt, Beste), Bohnen-Seite (ganz), Bohne bearbeiten, Packung leer, Neue Bohne, Mehr (zu und ganz offen), Backup-Sheet, Wissen (nur Liste). Zusätzlich 360 × 740, quer, 130 % Schrift, langer Bohnenname.

**Nicht geprüft / fehlende Inputs:**
- Keine Screenshots von Yannic oder Paloma vom echten Gerät; keine APK-Prüfung (Statusleiste, Zurücktaste, Haptik, Teilen-Dialog, Shop-Link, Schriftgrösse des Systems).
- Sync nur im Code, nicht mit Firebase (Web-Build hat keinen Sync): Login, Sync-Punkt, Zwei-Handy-Verhalten.
- Import-Sheet, Gerät-Sheet, Frühere Stände, Neue-Röstung-Sheet, Absturz-Seite nur im Code, nicht als Bild.
- Kontraste nicht neu gemessen (letzte axe-Prüfung 17.12.).
- Englische Oberfläche nicht durchgesehen, einzelne Wissen-Kapitel nicht als Bild geprüft.
- `KnowledgeScreen.jsx`, `GrindChart.jsx`, `DateField.jsx`, `insights.js`, `profile.js`, `coffee.js` nur stellenweise gelesen.
- Vorlagen `ux-audit.md` und `ui-standards.md` liegen nicht im Repo (Backlog: «ins Repo legen»).

---

## 9. Entscheidungsfragen vor dem [BRIEF]

1. **Rezept dieser Bohne streichen?** Der Startvorschlag deckt «bester Bezug als Start» schon ab und beachtet das Bohnenalter. Vorschlag: Rezept entfällt, «Als Start verwenden» lädt den besten Bezug mit Alterskorrektur. (Ja / Nein, Rezept behalten)
2. **Auswertungen zusammenlegen und kürzen?** Zahlen und Monatsübersicht werden eine Seite; Rhythmus, Lieblinge, Serie und der bohnenübergreifende Sweet Spot fallen weg. (Ja / Nur zusammenlegen / Nein)
3. **Englisch weiter pflegen?** Falls Paloma Deutsch nutzt: Englisch einfrieren (bleibt, wird aber nicht mehr ergänzt) oder ganz entfernen. (Weiter pflegen / Einfrieren / Entfernen)
