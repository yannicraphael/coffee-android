# Backlog

Nach Priorität sortiert. Der UX-Umbau steht als Schritte in `docs/brief-ux-2027.md` und ist hier nicht wiederholt.

## Hoch
- **Datei-Sicherung am Handy prüfen:** App starten, dann in «Eigene Dateien» den Ordner «Documents/Barista» ansehen. Einmal testen, ob sich die Datei unter Mehr einlesen lässt.
- **Konto-Zuordnung am Handy prüfen** (Schritt 7): In «Mehr» muss bei Yannic «Kürzel YZ (Yannic)» stehen, bei Paloma «PG (Paloma)». Die Zuordnung der zwei Konto-IDs in `sync/accounts.js` ist aus der Reihenfolge in `firestore.rules` übernommen. Stimmt sie nicht, die zwei Zeilen tauschen.
- **Zwei-Handy-Test mit Paloma** (Sync): Bezug auf einem Handy, erscheint auf dem anderen; Löschen; offline erfassen und später abgleichen; Backup auf einem Handy einlesen und prüfen, dass nichts Neueres verschwindet (Schritt 3).
- **Rückgängig mit zwei Handys prüfen** (Schritt 8): Bezug löschen und innert 5 s «Rückgängig» tippen → beim anderen Handy darf nichts verschwinden. Ohne Rückgängig → nach ca. 6–7 s weg.
- **Navigation am Handy durchgehen** (Schritt 9): Bohne antippen → Seite, Zurücktaste schliesst sie; «Bearbeiten», «Als Start verwenden», «+ Neue Röstung»; Verlauf mit «Noch bewerten» und Bohnen-Filter.
- **Schritt 10 am Handy prüfen:** vorher Backup machen, dann das Update **über** die installierte Version (nicht neu installieren) und prüfen, dass alle Bohnen und Bezüge da sind. Paloma gleichzeitig aktualisieren. Testen: Bezug nur mit Regler bewerten; Formular anfangen, Tab wechseln, zurück; Bohne mit «Röstdatum unbekannt» anlegen.
- **Firestore-Regeln mit UID-Liste aktivieren** (`firestore.rules`, heute nur `request.auth != null`). Über die Firebase-Webkonsole einfügen, ohne CLI.

- **Erweiterungen am Handy prüfen** (`docs/audit-features-2026-12.md`): Shop-Link antippen → öffnet der Browser des Handys? Milchtemperatur und Schaumstufe mit der Barista Touch vergleichen (Bereich 40–77 °C und 1–8 sind Annahmen). Bei Paloma: Startvorschlag sagt «Wie Yannics bester Bezug», solange sie mit der Bohne keinen guten Bezug hat.

- **G2/G3 am Handy prüfen:** Neue Bohne anlegen und bei Rösterei tippen, erscheinen bekannte Namen? Unter Mehr «Doppelte Namen» (nur wenn vorhanden) zusammenführen und Rückgängig testen, beim anderen Handy ansehen. Im Verlauf einen Bezug öffnen → «Mit anderem Bezug vergleichen».

- **Schnelleingabe am Handy prüfen:** beide Handys aktualisieren, «Nur 18 g» tippen, Vorrat ansehen, «Rückgängig» testen; erscheint der Eintrag auf dem anderen Handy als «Nur Verbrauch»?

## Mittel
- Test mit TalkBack und grosser Systemschrift (offen seit Runde 2). Seit Schritt 6 ist nichts mehr unter 12 px; Test am Samsung von Paloma mit Schriftgrösse «Gross» steht noch aus.
- Rostbraun für Löschen (hell) am Gerät beurteilen (Brief: `[ASSUMPTION]`). Falls zu nah am Kirschrot: dunkler oder oranger machen.
- Offline-Start nach Login am Gerät prüfen (Flugmodus, App neu starten). Seit Schritt 7 gibt es zusätzlich «Ohne Konto weiter», falls ein neues Handy ohne Netz startet.
- `[VERIFY IN CODE]` Übernimmt die WebView die Android-Schriftgrösse (`textZoom`)?

- Statusleiste oben am Handy ansehen (hell und dunkel): passt die Farbe zum Kopf der App? Falls nicht: `StatusBar.setBackgroundColor` ergänzen.
- Haptik und Design-Wahl (System · Hell · Dunkel): siehe `docs/audit-2026-12-nachpruefung.md`, Entscheid von Yannic offen.

## Niedrig / zu entscheiden
- Mehr-Seite ist lang (ca. 2800 px bei 360 px): Geräte und Standardrezept später einklappbar machen.
- Tipp-Budget «nur Ertrag neu» (Brief 3.1): Der Ertrag liegt nach Schritt 5 bei 360 × 740 knapp unter der Speichern-Leiste, wenn ein Hinweis angezeigt wird. Mit der Prüfung «Ertrag unverändert» und «Korrigieren» kommt man trotzdem ohne Scrollen hin (Speichern → Korrigieren → 2 Ziffern → Speichern). Am Handy beobachten, ob das stört.
- Test-APK wird bei jedem Build mit einem neuen Debug-Schlüssel signiert. Eine neue Test-APK lässt sich darum nicht über eine ältere installieren: «Barista Test» vorher deinstallieren. Falls lästig: Test-APK mit festem Schlüssel signieren (eigener PR).
- Secret `SETUP_TOKEN` wird nicht mehr gebraucht (Workflow gelöscht). Auf GitHub unter Settings → Secrets → Actions löschen, falls noch vorhanden.
- Nutzt Paloma die App auf Englisch? Falls nein: englisches Wissen einfrieren, nur die Oberfläche pflegen.
- Vornamen und Kürzel stehen im Code (`model.js`), Konto-IDs in `firestore.rules`. Repo ist privat. Belassen oder auslagern?
- Branch-Schutz für `main` ist bei privaten Repos nur mit GitHub Pro verfügbar. Bis dahin gilt: nur mergen, wenn die Prüfung grün ist (oder der rote Grund nachweislich nicht am PR liegt).
- `CLAUDE.md` und `docs/ui-standards.md`, `docs/vorlagen/` ins Repo legen und Abschnitt 1 auf Barista anpassen (eigener PR).

- Wissen erwähnt an drei Stellen noch «Tags» (seit 2026-10-23 gestrichen): Text anpassen, Deutsch und Englisch.

## Bekannte Probleme
- Keine offenen. («Alles löschen» mit Sync ist mit Brief Schritt 3 behoben.)
