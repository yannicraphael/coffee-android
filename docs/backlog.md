# Backlog

Stand 2026-12-25, nach `docs/optimierung-2026-12-25.md`. Erledigtes ist gestrichen (steht in `docs/entscheidungen.md`).

**Entschieden am 2026-12-25** (siehe `docs/entscheidungen.md`). Teil A ist die Bau-Reihenfolge, je ein kleiner PR.

---

## A. Gewählt: Bauen (in dieser Reihenfolge)

1. **O1 · Scrollen verstellt keine Werte mehr** · `[FIX]`
   Plus/Minus zählen erst beim Loslassen, nicht schon beim Aufsetzen des Fingers. Heute wird aus Mahlgrad 11 beim Scrollen unbemerkt eine 12. Echter Fehler, darum zuerst.
2. **O3 + O2 + O7 · Hinweise, Bildschirm, Wissen** · `[FIX]`
   ✕ blendet die Frische-Warnung für die ganze Packung aus. Bildschirm auf «Bezug» bleibt nur bis 3 Minuten nach der letzten Berührung an. Wissen spricht vom Regler statt von «Tags» (Deutsch und Englisch).
3. **O4 · Verlauf in Etappen** · `[FIX]`
   Zuerst 30 Tage, darunter «Ältere anzeigen».
4. **O6 · Fenster nach unten wegziehen** · `[FIX]`
   Griff und Titel ziehen schliesst das Fenster, mit kurzer Bewegung.
5. **D4 · Hell oder dunkel in der App wählen** · `[FIX]`
   Unter Mehr → Einstellungen: «Wie Handy · Hell · Dunkel», Standard «Wie Handy». Gilt pro Handy, Statusleiste passt sich mit an.
6. **O8 · Klicktest bei jedem PR** · `[FIX]`
   Automatischer Durchlauf: Bezug speichern, bewerten, löschen + Rückgängig, alle Tabs, hell und dunkel.
7. **O5 · Sicherungen als eigene Dateien** · `[BRIEF]`
   Die 7 Sicherungskopien ziehen aus der gemeinsamen Speicherdatei in eigene Dateien. Berührt den Speicher, darum mit Umzugs-Test und Gerätetest.

## B. Ohne App-Code

- **D1 · Branch-Schutz:** Yannic schaltet ihn auf GitHub ein (Anleitung kommt im Chat). Gilt, solange das Repo öffentlich ist.
- **D2:** Vornamen und Konto-IDs bleiben im Repo. Erledigt.
- **D3:** Wissen bleibt zweisprachig. Jede Textänderung immer in Deutsch **und** Englisch.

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

- **F1 Bluetooth-Waage:** warten, bis eine unterstützbare Waage da ist (z. B. Decent, Bookoo, Acaia, Felicita; die Mahlkönig-Waage geht nicht, sie läuft über WLAN und Cloud). Dann als Einstellung unter Mehr → Geräte, eigener `[BRIEF]`.

- **Feldweiser Sync-Abgleich** (N3): erst nach T1. Heute gewinnt bei gleichzeitiger Änderung derselben Bohne die neuere ganz.
- **Grosse Schrift kompakter** (U2): erst nach T8.
- **Start ohne Warten auf Firebase:** erst wenn T6 zeigt, dass der Start spürbar dauert.
- **CLAUDE.md und Vorlagen ins Repo** (Abschnitt 1 auf Barista angepasst): eigener kleiner PR, wann du willst.
- **Aufräumen auf GitHub:** Secret `SETUP_TOKEN` löschen, falls noch vorhanden (wird nicht mehr gebraucht).
- B5 Getränke/Milch-Auswertung, B6 Preis gegen Note, B7 Röstereien: nur auf Wunsch.

## Bekannte Probleme
- O1 (Scrollen verstellt Werte) ist ein echter Fehler, alles andere oben sind Verbesserungen.
