# Backlog

Stand 2026-12-25, nach `docs/optimierung-2026-12-25.md`. Erledigtes ist gestrichen (steht in `docs/entscheidungen.md`).

**So liest du es:** Jeder Punkt hat eine Nummer, Nutzen und Aufwand (klein · mittel · gross) und meine Empfehlung. Zum Wählen schickst du einfach die Nummern, zum Beispiel «O1, O2, O3, D2».

---

## A. Zur Wahl: Bauen

### Schnelle Fixes (je ein kleiner PR)

**O1 · Scrollen verstellt keine Werte mehr**
Plus/Minus zählen erst beim Loslassen, nicht schon beim Aufsetzen des Fingers. Heute wird aus Mahlgrad 11 beim Scrollen unbemerkt eine 12.
Nutzen gross · Aufwand klein · **Empfehlung: Ja, zuerst**

**O3 · «Bewertung offen» nicht mehr verdeckt**
✕ blendet die Frische-Warnung für die ganze Packung aus, nicht nur bis zum nächsten Bezug.
Nutzen mittel · Aufwand klein · **Empfehlung: Ja**

**O2 · Bildschirm geht wieder aus**
Auf «Bezug» bleibt er nur noch bis 3 Minuten nach der letzten Berührung an. Spart Akku.
Nutzen mittel · Aufwand klein · **Empfehlung: Ja**

**O7 · Wissen ohne «Tags»**
Drei Stellen sprechen noch von Tags, die es nicht mehr gibt. Deutsch und Englisch.
Nutzen klein · Aufwand klein · **Empfehlung: Ja, mit O2/O3 zusammen**

**O4 · Verlauf in Etappen**
Zuerst 30 Tage, darunter «Ältere anzeigen». Bleibt schnell, auch nach Jahren.
Nutzen mittel · Aufwand klein · **Empfehlung: Ja**

**O6 · Fenster nach unten wegziehen**
Der Griff oben funktioniert, Schliessen mit kurzer Bewegung.
Nutzen mittel · Aufwand klein bis mittel · **Empfehlung: Ja**

**O8 · Klicktest bei jedem PR**
Automatischer Durchlauf: Bezug speichern, bewerten, löschen + Rückgängig, alle Tabs. Fängt Abstürze, bevor sie auf dem Handy landen.
Nutzen mittel · Aufwand mittel · **Empfehlung: Ja**

### Grösserer Umbau

**O5 · Sicherungen als eigene Dateien**
Heute liegen Daten, Einstellungen und 7 Sicherungskopien in **einer** Datei, die bei jedem Speichern ganz neu geschrieben wird. Neu: jede Kopie als eigene Datei im App-Ordner, einmaliger Umzug.
Nutzen mittel (wächst mit den Jahren) · Aufwand mittel · **Empfehlung: Ja, nach den Fixes.** Eilt nicht, wenn deine Sicherungsdatei unter 200 KB ist (Test T7).

### Neue Funktionen

**F1 · Ertrag von der Bluetooth-Waage**
Gewicht kommt live in die App, kein Tippen mehr. Braucht eine Waage mit Bluetooth und die Berechtigung «Geräte in der Nähe».
Nutzen mittel · Aufwand gross · **Empfehlung: Später.** Nur sinnvoll, wenn du mir deine Waage nennst und sie unterstützt wird.

**F2 · Widget auf dem Startbildschirm**
Aktuelle Bohne, Tage seit Röstung, «noch ca. 6 Bezüge».
Nutzen klein · Aufwand gross · **Empfehlung: Später**

---

## B. Zur Wahl: Kleine Entscheide ohne App-Code

**D1 · Branch-Schutz einschalten**
Solange das Repo öffentlich ist, kostenlos: GitHub lässt dann nur mergen, wenn die Prüfung grün ist. Ich schreibe dir die Klicks auf.
**Empfehlung: Ja**

**D2 · Vornamen im öffentlichen Repo**
«Yannic», «Paloma» und die Kürzel stehen im Code (`model.js`), die zwei Konto-IDs in `firestore.rules`. Beides ist nicht geheim (ohne Passwort nutzlos), aber öffentlich lesbar.
**Empfehlung: Belassen**, ausser es stört dich.

**D3 · Englisches Wissen weiter pflegen?**
Falls Paloma die App auf Deutsch nutzt, reicht es, nur die Oberfläche zweisprachig zu halten.
**Empfehlung: Kurz bei Paloma nachfragen**

**D4 · Design-Wahl System · Hell · Dunkel**
Heute folgt die App immer dem Handy.
**Empfehlung: Nein**, solange es dich nicht stört.

**D5 · Test-APK mit festem Schlüssel**
Heute muss «Barista Test» vor jeder neuen Test-APK deinstalliert werden.
**Empfehlung: Nur wenn es nervt**

---

## C. Deine Tests am Handy

Ohne diese Punkte kann ich einiges nicht beurteilen. Reihenfolge = Wichtigkeit.

**T1 · Zwei-Handy-Test mit Paloma** (beide auf v34): Bezug auf einem Handy → erscheint er auf dem anderen? «Nur 18 g» erscheint als «Nur Verbrauch»? Löschen mit und ohne «Rückgängig» (innert 5 s darf beim anderen nichts verschwinden). Offline erfassen, später abgleichen. «Doppelte Namen» zusammenführen und beim anderen Handy ansehen.

**T2 · Firebase-Regel aktiv?** In der Firebase-Webkonsole nachsehen, ob die Regel mit den zwei Konto-IDs eingefügt und die Registrierung gesperrt ist.

**T3 · Konto-Zuordnung:** Unter «Mehr» steht bei dir «Kürzel YZ (Yannic)», bei Paloma «PG (Paloma)»?

**T4 · Sicherungsdatei:** In «Eigene Dateien» gibt es «Documents/Barista»? Lässt sich die Datei unter Mehr einlesen?

**T5 · Scrollen über Plus/Minus:** Auf dem + des Mahlgrads ansetzen und scrollen. Ändert sich die Zahl? (Heute erwartet: ja, siehe O1.)

**T6 · Bildschirm und Start:** App auf «Bezug» hinlegen, geht der Bildschirm aus? Und: Sekunden vom Antippen bis bedienbar, mit Netz und im Flugmodus.

**T7 · Datenmenge:** Mehr → Sicherung speichern → wie gross ist die Datei? (Entscheidet, wie eilig O5 ist.)

**T8 · Grosse Schrift** (bei Paloma, Samsung): Mahlgrad bis Zeit ohne Scrollen sichtbar? Dabei auch: Zurück-Geste aus «Zahlen» und Bohnen-Seite, Farbe der Statusleiste, Rostbraun bei «Löschen» gut von Kirschrot unterscheidbar, Shop-Link öffnet den Browser, Milchwerte passen zur Maschine, einmal mit TalkBack durch «Bezug».

---

## D. Geparkt (kommt später von selbst wieder)

- **Feldweiser Sync-Abgleich** (N3): erst nach T1. Heute gewinnt bei gleichzeitiger Änderung derselben Bohne die neuere ganz.
- **Grosse Schrift kompakter** (U2): erst nach T8.
- **Start ohne Warten auf Firebase:** erst wenn T6 zeigt, dass der Start spürbar dauert.
- **CLAUDE.md und Vorlagen ins Repo** (Abschnitt 1 auf Barista angepasst): eigener kleiner PR, wann du willst.
- **Aufräumen auf GitHub:** Secret `SETUP_TOKEN` löschen, falls noch vorhanden (wird nicht mehr gebraucht).
- B5 Getränke/Milch-Auswertung, B6 Preis gegen Note, B7 Röstereien: nur auf Wunsch.

## Bekannte Probleme
- O1 (Scrollen verstellt Werte) ist ein echter Fehler, alles andere oben sind Verbesserungen.
