# Optimierung: Was macht Barista im Alltag spürbar besser? (2026-12-25)

Auftrag `[OPTIMIERUNG]`: Bedienung, Bewegung, Zustände, Technik und neue Funktionen prüfen. Kein App-Code geändert. Stand: `main` nach PR 27 (v34).

**Wie geprüft:** Code gelesen (alle Screens, `data/`, `sync/`, `storage/`, `platform/`, Android-Projekt), alle `docs/`, Projektnotizen. Web-Build (`vite build --mode single`) mit Playwright bei 412 × 915 px (Grösse Galaxy S25), Touch-Emulation, Sprache de-CH, hell und dunkel. Tests: 199 von 199 grün (18 Dateien, `npm test`). Bilder: `/mnt/project-files/ux-umbau/optimierung/`.

**Kennzeichnung:** **Gemessen** = im Browser nachgestellt oder gezählt. **Belegt (Code)** = steht so im Code. **Einschätzung** = fachliches Urteil. **Geschmack** = Ansichtssache. `[AM GERÄT]` = nur am Handy prüfbar. `[ANNAHME]` = fehlende Angabe, mit der ich weitergearbeitet habe.

**Hinweis zur Vorlage:** Die Rolle nennt Kotlin/Jetpack Compose. Barista bleibt React + Capacitor (Entscheid A1 vom 2026-12-16). Alle Vorschläge sind für diesen Stack gedacht.

---

## 1. Gesamturteil

Barista ist im Kern fertig und schneller als die verglichenen Apps: Ein normaler Bezug braucht 3 Taps plus die Ertragszahl, alles Wichtige ist bei 412 px ohne Scrollen sichtbar, und die App lernt sichtbar mit. Die grössten Alltagsmängel sind jetzt keine fehlenden Funktionen mehr, sondern kleine Fehlerquellen und Technik, die mit den Daten mitwächst. Der wichtigste Befund ist messbar: Wer die Seite scrollt und dabei auf einem Plus oder Minus ansetzt, verstellt den Wert, ohne es zu merken. Neue Funktionen aus anderen Apps lohnen sich kaum. Die einzige mit echtem Alltagsnutzen (Waage per Bluetooth) hängt an der Waage und ist gross.

### Top 5 nach Nutzen pro Aufwand

| Rang | Nr. | Was | Nutzen | Aufwand |
|---|---|---|---|---|
| 1 | O1 | Wischen über Plus/Minus verstellt keine Werte mehr | gross | klein |
| 2 | O3 | «Bewertung offen» wird nicht mehr von der Frische-Warnung verdrängt | mittel | klein |
| 3 | O2 | Bildschirm bleibt nicht mehr endlos an, solange «Bezug» offen ist | mittel | klein |
| 4 | O4 | Verlauf zeigt zuerst die letzten Wochen, Älteres auf Wunsch | mittel | klein |
| 5 | O6 | Fenster (Sheets) lassen sich am Griff nach unten wegziehen | mittel | klein bis mittel |

---

## 2. Stand früherer Befunde

| Quelle | Inhalt | Stand |
|---|---|---|
| `audit-2026-12.md` + `brief-ux-2027.md` | UX-Umbau in 10 Schritten | **Erledigt** (PR 3–12) |
| `audit-2026-12-nachpruefung.md` | Plus/Minus 48 px, Druck-Feedback, Haptik | **Erledigt** (PR 13, 14). Design-Wahl System/Hell/Dunkel nicht gewählt, bleibt offen |
| `audit-features-2026-12.md` | A–F (Start pro Person, Vorrat, Sicherung im Handy, Rangliste, Milch, Monate) | **Erledigt** (PR 16) |
| Barista-Audit, `audit-ui-2026-12-17.md` | Start nach Bohnenalter, 15 UI-Befunde, Seite «Zahlen» | **Erledigt** (PR 17) |
| `audit-2026-12-23.md` | A1–A3, B1–B3, C1, W1 | **Erledigt** (PR 19) |
| `audit-2026-12-gesamt.md` | R1, R2, R5, R6, N1 «Daten sicher»; P1–P4, U1 «Aufräumen» | **Erledigt** (PR 21, 22) |
| | R3 Sicherungen im selben Speicher | **Teilweise:** Datei in «Documents/Barista» gibt es (N1), die 7 Kopien liegen weiter im App-Speicher (siehe O5) |
| | U2 grosse Schrift | **Offen** `[AM GERÄT]` |
| | R4/N3 feldweiser Sync | **Offen**, bewusst erst nach dem Zwei-Handy-Test |
| `audit-2026-12-unterseiten.md` | V1–V3 Verbindungen | **Erledigt** (PR 24) |
| `audit-ideen-extern-2026-12-25.md` | G2, G3 | **Erledigt** (PR 25). G1, G4–G7 abgelehnt |
| `audit-2026-12-verbrauch.md` | A1, B1–B4 | **Erledigt** (PR 27). A2 abgelehnt |
| `backlog.md` Hoch | Gerätetests (Sicherungsdatei, Konto-Zuordnung, Zwei-Handy-Test, Rückgängig, Navigation, Schritt 10, Erweiterungen, G2/G3, Schnelleingabe), Firestore-Regel | **Offen**, alle brauchen das Handy. Die Regel mit den zwei Konto-IDs steht im Repo; ob sie in Firebase aktiv ist, weiss nur die Konsole |
| `backlog.md` Niedrig | Wissen erwähnt noch «Tags» | **Offen**, belegt: `knowledge/de.js` Zeilen 364, 366, 395 (siehe O7) |
| | «Repo ist privat», Branch-Schutz nur mit Pro | **Veraltet:** Repo ist seit 2026-12-23 öffentlich, Branch-Schutz ginge jetzt kostenlos (siehe Vereinfachungen) |

---

## 3. Abläufe: die 5 häufigsten Aufgaben

Gezählt am Web-Build bei 412 × 915 px, Bohne bleibt gleich, Werte vom letzten Bezug.

| Aufgabe | Weg | Taps | Reibung und Fehlerquellen |
|---|---|---|---|
| **1 Espresso erfassen** | App öffnen → Ertrag antippen → «38.5» tippen → Fertig → «Bezug speichern» | 3 + 4 Tasten | **Gemessen:** Scrollen mit Start auf + des Mahlgrads machte aus 11 eine 12 (O1). Ertrag unberührt → Prüfung «Ertrag unverändert 40 g – stimmt das?» (+1, gewollt). Alles ohne Scrollen sichtbar (Ertrag endet bei 672 px, Leiste ab 791 px). |
| **2 Nach dem Probieren bewerten** | Hinweis «Bewertung offen» → «Bewerten» → Regler → Note → Speichern | 4 | **Belegt (Code):** Ist die Packung «alt» (mittlere Röstung über 35 Tage) oder «sehr frisch» (bis 4 Tage), steht stattdessen die Frische-Warnung oben (`COACH_ORDER` in `data/coach.js`), und zwar nach jedem Bezug neu. Dann 5 Taps (✕ + 4) oder über den Verlauf (Tab + Band + 3 = 5). |
| **3 Nur Verbrauch (Milchgetränk ohne Notizen)** | App öffnen → «Nur 18 g» | 1 | Keine. |
| **4 Neue Packung** | Bohnenzeile ▾ → «+ Neue Röstung» → Datum (8 Ziffern oder Kalender) → Speichern; Preis und Grösse vorbelegt | 3 + Datum | Keine nennenswerte. «Packung leer?» führt auch dorthin. |
| **5 Bohne wechseln (Single Dosing)** | Bohnenzeile → Bohne | 2 | Keine. Werte, Startvorschlag und Mahlgrad nach Alter kommen mit. |

**Einschätzung:** Die Tap-Zahlen sind gut. Was im Alltag stört, sind Fehler, die man nicht merkt (O1), und ein Hinweis, der den nächsten Schritt verdeckt (O3).

---

## 4. Optimierungen

| Nr. | Ort | Problem | Lösung | Nutzen | Aufwand |
|---|---|---|---|---|---|
| **O1** | `components/Stepper.jsx`, `start()` (Bild `bezug-nach-wisch.png`) | **Gemessen:** Plus/Minus zählen schon beim Aufsetzen des Fingers (`onPointerDown`). Wer zum Scrollen auf einem der grossen Knöpfe ansetzt, verstellt den Wert: Mahlgrad 11 → 12, Seite scrollte 114 px. Der falsche Wert landet im Bezug und damit in Startvorschlag, Kurve und Hinweisen. Die Änderungszeile zeigt es zwar an, aber nur, wer hinschaut. | Erst beim Loslassen zählen, wenn sich der Finger kaum bewegt hat (unter ca. 10 px). Gedrückt halten startet das schnelle Zählen nach 420 ms nur ohne Bewegung; Scrollen (`pointercancel`) zählt nie. Test dazu. | gross | klein |
| **O2** | `App.jsx` (`keepScreenAwake(tab === 'shot')`), `platform/native.js` | **Belegt (Code):** Solange der Tab «Bezug» offen ist, geht der Bildschirm nie aus. «Bezug» ist der Start-Tab, also gilt das praktisch immer, wenn die App offen ist, auch wenn das Handy auf der Ablage liegen bleibt. | Bildschirm nur noch an lassen bis ca. 3 Minuten nach der letzten Berührung, danach wie sonst ausgehen lassen. | mittel (Akku) | klein |
| **O3** | `data/coach.js`, `COACH_ORDER` und `hideCoach` in `ShotScreen.jsx` | **Belegt (Code):** Reihenfolge Plan, Start, Frische, Bewerten. Die Warnung «alt» bzw. «sehr frisch» steht damit nach jedem Bezug vor «Bewertung offen». ✕ gilt nur bis zum nächsten Bezug. Bei einer älteren Packung kommt die gleiche Warnung also mehrmals am Tag und versteckt den Knopf «Bewerten». | Frische-Warnung mit ✕ **pro Röstung** ausblenden (wie «Nein danke» beim Startvorschlag, `prefs.startOff`). Die Information steht weiter in der Bohnenzeile (Farbpunkt, «wird älter»). | mittel | klein |
| **O4** | `screens/HistoryScreen.jsx`, `groups.map` | **Gemessen:** Der Verlauf baut alle Bezüge auf einmal. Bei 300 Bezügen 0,3 s bis sichtbar, bei 2900 Bezügen (zwei Personen, zwei Jahre) 2,2 s, beides mit 4-fach gedrosselter CPU als Ersatz für ein Mittelklasse-Handy. Heute noch kein Problem, es wird aber jeden Monat langsamer. | Zuerst die letzten 30 Tage zeigen, darunter «Ältere anzeigen» (je 30 Tage mehr). Filter und Sprünge aus der Bohnen-Seite laden, was sie brauchen. | mittel | klein |
| **O5** | `storage/storage.js` (`saveSnapshots`), `storage/preferencesAdapter.js`, `sync/useSync.js` (`contact`) | **Belegt (Code), Grösse gemessen:** Alles liegt in **einer** Android-Datei (Capacitor Preferences, Gruppe `CapacitorStorage`): Daten, Einstellungen, Sync-Stand und die 7 automatischen Sicherungen. Jede Änderung schreibt diese ganze Datei neu. 2900 Bezüge sind 0,95 MB, mit 7 Kopien also ca. 7,6 MB, die bei jedem Speichern und bei jedem Kontakt zum Server (`updatePrefs({ lastSync })`) neu geschrieben werden. | Die 7 Sicherungen als einzelne Dateien in den App-Ordner legen (`@capacitor/filesystem`, schon eingebaut), beim ersten Start einmal umziehen. «Zuletzt abgeglichen» höchstens einmal pro Minute speichern. Tests für den Umzug. | mittel (wächst mit) | mittel |
| **O6** | `components/Sheet.jsx`, `.sheet-grip` (Bild `bewerten-light.png`) | **Belegt (Code):** Jedes Fenster hat oben einen Griff, ziehen lässt es sich aber nicht. Das verletzt die eigene Regel «Was antippbar aussieht, muss es sein» (Entscheid 2026-12-23). Öffnen ist animiert, Schliessen springt weg. | Griff und Kopf nach unten ziehen schliesst das Fenster (ab ca. 80 px oder schnellem Wischen), mit kurzer Ausfahr-Bewegung. Nicht im Inhalt, damit Textfelder und Regler nicht stören. Beim System-Wunsch «weniger Bewegung» ohne Animation (gibt es schon in `styles.css`). | mittel | klein bis mittel |
| **O7** | `knowledge/de.js` Zeilen 364, 366, 395, gleiche Stellen in `en.js` | **Belegt (Code):** Wissen sagt noch «Note und Tags», «ob Note und Tags zusammenpassen». Tags gibt es seit 2026-10-23 nicht mehr. | Auf «Regler sauer–bitter» umschreiben, Deutsch und Englisch. | klein | klein |
| **O8** | Tests: nur `src/data/__tests__` | **Belegt (Code):** Die 199 Tests prüfen Rechenlogik. Keiner öffnet einen Bildschirm. Der frühere Absturz «Etwas ist schiefgelaufen» durch fehlende Props (PR 16) wäre so nicht aufgefallen. Auch Stepper, Speichern und Rückgängig sind ungetestet. | Kurzer Klicktest mit Playwright im CI auf dem Web-Build: Start → Beispieldaten → Bezug speichern → Bewerten → Löschen + Rückgängig → jeder Tab öffnet, hell und dunkel. Läuft bei jedem PR. | mittel | mittel |

**Bewusst nicht aufgenommen, obwohl geprüft:**
- **Bewegung zwischen Tabs:** fehlt, ist auf Android bei Tab-Leisten aber üblich so. Geschmack.
- **Haptik:** Speichern, Rückgängig und Grenzen der Zahlenfelder vibrieren schon. Mehr Vibration (z. B. bei jedem Plus) wäre eher lästig.
- **Hell/Dunkel, Barrierefreiheit:** Beide Modi sehen in allen Screenshots sauber aus. axe-core hatte in der Nachprüfung 0 Fehler, seither nur neue Diagramme mit geprüften Personenfarben. Grosse Systemschrift bleibt ein Gerätetest (Testliste).
- **Querformat:** bewusst gesperrt (Entscheid U1).
- **Datenschutz, schon heute:** `android:allowBackup="true"` lässt Android die App-Daten in die Google-Sicherung des Kontos legen, falls diese am Handy eingeschaltet ist. Das ist gewollt (Kommentar in `preferencesAdapter.js`) und hilft bei einem neuen Handy. Zur Klarheit: Damit verlassen Bohnen und Bezüge das Gerät Richtung Google, genau wie beim Sync Richtung Firebase. Kein Vorschlag in diesem Bericht sendet zusätzliche Daten.

---

## 5. Neue Funktionen

Verglichen mit [Beanconqueror](https://apps.apple.com/app/id1445297158) (Version 8.8), [ShotPilot](https://play.google.com/store/apps/details?id=net.shotpilot) (Android, Dezember 2026), [Espresso Shot Log](https://apps.apple.com/app/id6758272348), [Dial In Espresso](https://apps.apple.com/us/app/-/id6752831404). Keine davon nennt Widgets, Android-Schnellzugriffe oder Mitteilungen. Was sie haben und Barista nicht: Bluetooth-Waagen, Stopp nach Gewicht, NFC-Aktionen, Teilen als Bild, KI-Import aus Shop-Link, Fotos.

| Nr. | Funktion | Alltagssituation | Vorbild mit Quelle | Aufwand | Datenmodell, Berechtigung, Dependency? | Urteil |
|---|---|---|---|---|---|---|
| F1 | **Ertrag von der Bluetooth-Waage** übernehmen | Tasse auf der Waage, App zeigt das Gewicht live, nach dem Bezug steht der Ertrag ohne Tippen im Feld. Spart die einzige Tipp-Eingabe pro Bezug. | Beanconqueror (Acaia, Felicita, Timemore u. a.), ShotPilot (Bookoo, Timemore) | gross | Neue Dependency (Bluetooth-Plugin), Berechtigung «Geräte in der Nähe», kein neues Schema. Daten bleiben auf dem Handy. | **Später**, und nur wenn eure Waage Bluetooth hat und ihr Protokoll bekannt ist. `[ANNAHME]` Ich weiss nicht, welche Waage ihr nutzt. |
| F2 | **Widget auf dem Startbildschirm:** aktuelle Bohne, Tage seit Röstung, Vorrat «noch ca. 6 Bezüge» | Beim Einkaufen oder morgens sehen, ob Nachschub nötig ist, ohne die App zu öffnen. | Kein Vorbild unter den geprüften Apps; Android-Standard | gross | Natives Android-Widget (Kotlin), die App legt eine kleine Zusammenfassung ab. Keine Berechtigung, kein neues Schema. | **Später.** Die Info steht schon im ersten Bildschirm der App, ein Widget spart nur das Öffnen. |

---

## 6. Geprüft und verworfen

| Kandidat | Grund |
|---|---|
| **Android-Schnellzugriffe** (lange auf das App-Symbol drücken: «Nur 18 g», «Bewerten») | Am 2026-10-23 abgelehnt, hier neu geprüft: Die App öffnet ohnehin auf «Bezug», wo «Nur 18 g» und «Bewerten» direkt sichtbar sind. Ein Schnellzugriff spart 0 bis 1 Tap und braucht nativen Code. Bleibt verworfen. |
| Mitteilungen («Bezug bewerten», «Packung bald leer») | «Bewerten» als Mitteilung ist abgelehnt (G6). «Bald leer» steht schon in Bohnenliste und auf der Bohnen-Seite. |
| NFC-Sticker an der Maschine (Beanconqueror: «letzten Bezug wiederholen») | App öffnen ist schon ein Tap, und Werte wiederholen macht die App von selbst. |
| Stopp nach Gewicht, Stoppuhr, Sprachausgabe | Die Barista Touch läuft über die Zeit; Stoppuhr ist abgelehnt. |
| Bezug als Bild teilen | Ihr seid zu zweit und synchronisiert; kein Empfänger. |
| Fotos, KI-Import aus Shop-Link | Fotos: Firestore-Grenze 1 MB, Storage nur mit Bezahlplan (früher verworfen). Shop-Link: G7 abgelehnt. |
| Koffein, «Wann gibt es Kaffee?» | Abgelehnt (Verbrauch-Audit, Aufräumen). |
| Wischen zum Löschen im Verlauf | Im Unterseiten-Audit verworfen; Löschen mit Rückgängig reicht. |
| Start ohne Warten auf Firebase | Mit Sync zeigt die App den Ladebildschirm, bis Firebase (532 KB) geladen und das Konto geprüft ist (`waiting` in `App.jsx`). Ob das spürbar dauert, zeigt nur das Handy. Darum zuerst Test 2, erst dann ein Vorschlag. |
| targetSdk 36, «vorhersagende Zurück-Geste» | Nur für den Play Store nötig, die APK wird direkt installiert. Erst beim nächsten Capacitor-Update mitnehmen. |
| Rückgängig nach «Bezug speichern» | Undo ausser beim Löschen ist abgelehnt (2026-10-23); Bearbeiten im Verlauf reicht. |

---

## 7. Vereinfachungen

- **Backlog aufräumen:** Erledigtes und Veraltetes streichen (Mehr-Seite einklappen ist erledigt, Haptik gewählt, «Repo ist privat» stimmt nicht mehr, Secret `SETUP_TOKEN`). Die Gerätetests zu einer Liste zusammenfassen statt neun Einträgen.
- **Branch-Schutz einschalten, solange das Repo öffentlich ist:** Bei öffentlichen Repos kostenlos. «Mergen nur bei grüner Prüfung» wäre dann erzwungen statt nur abgemacht. Wird das Repo wieder privat, fällt es ohne GitHub Pro weg.
- **Toter Code:** `RateSheet` bekommt überall `previous={null}`, `onPlan` wird nicht benutzt. Selektoren `[data-theme="light"]` in `styles.css` ohne Schalter dazu. Weglassen, sobald die Datei sowieso angefasst wird.
- **Nicht vereinfachen:** «Nur 18 g» an zwei Orten, «Packung leer?» und «+ Neue Röstung». Jeder Weg passt zu einer anderen Situation, keiner hat sich als doppelt erwiesen.

---

## 8. Fahrplan

Je ein kleiner PR, schnelle Verbesserungen zuerst.

1. **[FIX] Zahlenfelder:** Wischen verstellt nichts mehr (O1), mit Test.
2. **[FIX] Hinweise und Bildschirm:** Frische-Warnung pro Röstung ausblenden (O3), Bildschirm-an mit Zeitlimit (O2), «Tags» im Wissen (O7).
3. **[FIX] Verlauf in Etappen** (O4).
4. **[FIX] Fenster wegziehen** und sanft schliessen (O6).
5. **[FIX] Klicktest im CI** (O8). Danach sind die nächsten Schritte abgesichert.
6. **[BRIEF] Sicherungen als Dateien** (O5): berührt den Speicher, darum mit Umzugs-Test und Gerätetest.
7. **Docs:** Backlog aufräumen, Branch-Schutz (Anleitung für Yannic), toter Code.
8. Später, nur auf Wunsch: F1 Waage oder F2 Widget, je als eigener `[BRIEF]`.

---

## 9. Testliste für dein Handy

1. **Wischen:** Auf «Bezug» mit dem Finger auf dem + des Mahlgrads ansetzen und nach oben scrollen. Ändert sich die Zahl? (Heute erwartet: ja.)
2. **Kaltstart:** App ganz schliessen, neu öffnen, Sekunden zählen, bis «Bezug» bedienbar ist. Einmal mit Netz, einmal im Flugmodus.
3. **Bildschirm:** App auf «Bezug» offen hinlegen. Geht der Bildschirm nach der eingestellten Zeit aus? (Heute erwartet: nein.)
4. **Grosse Schrift** (bei Paloma, Samsung, Schriftgrösse gross): Sind Mahlgrad bis Zeit auf «Bezug» ohne Scrollen sichtbar?
5. **Zurück:** Aus «Zahlen», der Bohnen-Seite und dem Wissen mit der Zurück-Geste. Landest du jeweils dort, wo du herkamst?
6. **Statusleiste** oben, hell und dunkel: passt die Farbe zum Kopf der App?
7. **Datenmenge:** Mehr → Sicherung speichern → Grösse der Datei ansehen. Unter 200 KB hat O5 keine Eile.
8. **Frische-Warnung:** Bei einer Packung, die «alt» ist (mittlere Röstung: über 35 Tage) oder in den ersten 4 Tagen nach der Röstung, einen Bezug ohne Bewertung speichern. Steht oben «Bewertung offen» oder die Warnung?
