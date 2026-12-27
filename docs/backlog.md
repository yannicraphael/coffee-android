# Backlog

Stand 2026-12-25, nach `docs/optimierung-2026-12-25.md`. Erledigtes ist gestrichen (steht in `docs/entscheidungen.md`).

**Entschieden am 2026-12-25** (siehe `docs/entscheidungen.md`). Teil A ist die Bau-Reihenfolge, je ein kleiner PR.

---

## A. Gewählt: Bauen (in dieser Reihenfolge)

1. ~~**O1 · Scrollen verstellt keine Werte mehr**~~ · erledigt (Plus/Minus zählen beim Loslassen, `components/press.js`).
2. ~~**O3 + O2 + O7 · Hinweise, Bildschirm, Wissen**~~ · erledigt (`prefs.freshOff`, `platform/awake.js`, Wissen Deutsch und Englisch).
3. ~~**O4 · Verlauf in Etappen**~~ · erledigt (`data/historyPages.js`: 30 Tage, mindestens 20 Bezüge pro Etappe).
4. ~~**O6 · Fenster nach unten wegziehen**~~ · erledigt (`components/sheetDrag.js`, alle Fenster).
5. ~~**D4 · Hell oder dunkel in der App wählen**~~ · erledigt (`platform/theme.js`, `ThemePlugin.java` für die Leisten).
6. ~~**O8 · Klicktest bei jedem PR**~~ · erledigt (`e2e/app.spec.js`, läuft in der Prüfung «build»).
7. ~~**O5 · Sicherungen als eigene Dateien**~~ · erledigt (Paket 1)
   - `[BAU: Schritt 1 aus docs/brief-sicherungen-2026-12.md]`: «Zuletzt abgeglichen» seltener speichern. Sofort möglich.
   - `[BAU: Schritt 2 aus docs/brief-sicherungen-2026-12.md]`: Sicherungen als Dateien, mit Umzug. Erst nach T7: unter 200 KB parken, sonst bauen.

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

**T5 · Scrollen über Plus/Minus:** Auf dem + des Mahlgrads ansetzen und scrollen. Die Zahl darf sich nicht mehr ändern (O1 behoben). Kurz tippen zählt eins, halten zählt schnell weiter.

**T6 · Bildschirm und Start:** App auf «Bezug» hinlegen. Geht der Bildschirm nach 3 Minuten plus der normalen Bildschirmzeit deines Handys aus (O2 behoben)? Und: Sekunden vom Antippen bis bedienbar, mit Netz und im Flugmodus.

**T7 · Datenmenge:** Mehr → Sicherung speichern → wie gross ist die Datei? (Entscheidet, wie eilig O5 ist.)

**T8 · Grosse Schrift** (bei Paloma, Samsung): Mahlgrad bis Zeit ohne Scrollen sichtbar? Dabei auch: Zurück-Geste aus «Zahlen» und Bohnen-Seite, Farbe der Statusleiste, Rostbraun bei «Löschen» gut von Kirschrot unterscheidbar, Shop-Link öffnet den Browser, Milchwerte passen zur Maschine, einmal mit TalkBack durch «Bezug».

---

## E. Alltags-Audit 2026-12-27 · Paket 1 gebaut

Bericht: `docs/audit-2026-12-alltag.md`, Bilder in den Projektdateien unter `ux-umbau/alltag/`.

1. ~~Lernen nach Getränk~~ · erledigt
2. ~~Americano~~ · erledigt
3. ~~Bewertung in 5 Wörtern, «Sauer und bitter zugleich»~~ · erledigt
4. ~~Weniger Text~~ · erledigt
5. ~~Schmecken üben~~ · erledigt
6. ~~Gedächtnis beim Hinweis~~ · erledigt (`data/memory.js`)
7. ~~Ertrag wandert~~ · erledigt (`yieldDrift` in `data/coach.js`)
8. ~~Einstellweg der Packung~~ · erledigt (Tab «Auswertung»)
9. ~~Wo deine guten Bezüge liegen~~ · erledigt (Tab «Auswertung»)
10. ~~Was hat gewirkt?~~ · erledigt (Tab «Auswertung»)
11. ~~Note nach Tagen seit Röstung~~ · Diagramm erledigt. Offen: persönlicher Sweet Spot im Frische-Hinweis, nach Daten-Audit
12. ~~Bringt WDT etwas?~~ gestrichen
13. ~~«Monate» in die Balken~~ · erledigt
14. ~~WDT und Leveler aus dem Formular~~ · erledigt (alte Angaben bleiben)
15. ~~Neue Mühle~~ · erledigt
16. ~~Standardrezept~~ · erledigt
17. **Wissen:** Kapitel nach Nutzen ordnen · nach Daten-Audit
18. ~~Tab «Auswertung»~~ mit Einstellen, Geschmack, Verbrauch · erledigt (ersetzt «Zahlen» im Verlauf)
19. ~~A Ihr zwei im Vergleich, B Note pro Getränk~~ · erledigt
20. ~~Wissen: Die Getränke~~ · erledigt

Entschieden 2026-12-27: Paket 1 (1–7, 14–16) gebaut. Jetzt 2–3 Wochen benutzen, dann Daten-Audit mit echten Bezügen für 8–11, 13, 17.

## F. Audit Auswertung + «Für wen?» 2026-12-27 · erledigt

**Stand:** Gebaut sind P1–P4, die Karten 1 bis 9, «Welche Bohne wofür?», F1–F3 und das Aufräumen A1–A8. Gestrichen: 10 (Milch pro Woche), «Der erste Kaffee des Tages», A3 («Bis es passt»).
Später, erst ab etwa 10 Bohnen und nur auf Wunsch: welche Rösterei und welche Herkunft euch am besten schmeckt.

Bericht: docs/audit-auswertung-2026-12-27.md
- **P1–P4 Für wen?** Feld *Für mich · Für Paloma · Von Paloma*, Trinker bewertet auf seinem Handy, Noten und Tassen zählen beim Trinker, Einstellen beim Macher.
- **F1–F3 Fehler:** abgeschnittener «bester Bereich», abgeschnittene Monatszeile, «pro Tasse» ohne CHF.
- **A1** Anteil «Sehr gut/Top» statt Schnitt-Wort · **A2** Röstalter pro Packung, ab erstem «Gut» · **A3** «Werden wir besser?» streichen · **A4** Röstgrad/Aufbereitung erst ab 3 Bohnen · **A5** «Wie schmeckt es?» streichen · **A6** Tassen/Franken ein Diagramm · **A7** Kachel «pro Tag» statt Ø Note · **A8** «Was hat gewirkt?» durch W2 ersetzen.
- **W1** Dein Rezept · **W2** So reagiert dein Ertrag (pro Stufe, pro Sekunde) · **W3** Wann kippt der Geschmack? · **W4** Wie konstant bist du?
- Abgelehnt: «Bis es passt», Filter «Ich getrunken / Ich gemacht».
- **Top 10:** 1 Dein Rezept · 2 So reagiert dein Ertrag · 3 Wann kippt der Geschmack? · 4 Wie konstant bist du? · 5 Wann eine Packung am besten ist · 6 Welche Temperatur passt? · 7 Lohnt sich die Bohne? · 8 Was trinken wir? · 9 Wann nachbestellen? · 10 Milch pro Woche (1–4 = W1–W4, 5 = A2).
- Empfehlung: PR 1 = P1–P4, PR 2 = Nr. 1–4, 8, 9, 10 + A8, PR 3 = Nr. 5–7 + F + A.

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
