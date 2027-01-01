# Backlog

Stand 2026-12-25, nach `docs/optimierung-2026-12-25.md`. Erledigtes ist gestrichen (steht in `docs/entscheidungen.md`). Ergänzt 2026-12-30: Abschnitt G mit den offenen Funden aus dem abgebrochenen Audit.

Hinweis 2026-12-30: Die alten Berichte und Briefe unter `docs/` (auch die hier genannten) sind gelöscht. Sie stehen in der Git-Geschichte (Commit `9ffd4c6`), offene Entscheide in `docs/entscheidungen.md`.

**Entschieden am 2026-12-25** (siehe `docs/entscheidungen.md`). Teil A ist die Bau-Reihenfolge, je ein kleiner PR.

---

## A. Gewählt: Bauen (in dieser Reihenfolge)

1. ~~**O1 · Scrollen verstellt keine Werte mehr**~~ · erledigt (Plus/Minus zählen beim Loslassen, `components/press.js`).
2. ~~**O3 + O2 + O7 · Hinweise, Bildschirm, Wissen**~~ · erledigt (`prefs.freshOff`, `platform/awake.js`, Wissen Deutsch und Englisch).
3. ~~**O4 · Verlauf in Etappen**~~ · erledigt (`data/historyPages.js`: 30 Tage, mindestens 20 Bezüge pro Etappe).
4. ~~**O6 · Fenster nach unten wegziehen**~~ · erledigt (`components/sheetDrag.js`, alle Fenster).
5. ~~**D4 · Hell oder dunkel in der App wählen**~~ · erledigt (`platform/theme.js`, `ThemePlugin.java` für die Leisten).
6. ~~**O8 · Klicktest bei jedem PR**~~ · erledigt (`e2e/app.spec.js`, läuft in der Prüfung «build»).
7. **O5 · Sicherungen als eigene Dateien** · offen. War als erledigt gestrichen, ist aber nicht gebaut (altes Audit P0-02, im Code geprüft: kein `snapshotStore.js`). Entscheide E1–E4 stehen in `docs/entscheidungen.md` unter 2026-12-30.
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

## G. Aus altem Audit vom 2026-12-30 (unbestätigt)

Alle Punkte stammen aus dem abgebrochenen Audit (nur Claude, ohne Gegenprüfung durch Gemini). Jeder ist «aus altem Audit, unbestätigt»: vor dem Bauen im Code und am Handy nachprüfen. Die alte ID bleibt. Die Details (Datei und Zeile je Fund) stehen im alten Bericht, abgelegt in den Projektdateien unter `audits/bericht/audit-claude-2026-12-30.md` (nicht im Repo).

**P0 · sofort**
- **P2-01** · Bezug: Zwei schnelle Tipps auf «Bezug speichern» bestätigen die Frage «Ertrag unverändert» ungelesen → «Korrigieren» rechts unter die Stelle von «Speichern», Tipps erst nach 0,5 s · aus altem Audit, unbestätigt
- **P2-02** · Bezug: Doppeltipp auf «Nur 18 g» speichert zwei Einträge → zweiter Tipp innert 1 s zählt nicht · aus altem Audit, unbestätigt
- **P2-03** · Bohne bearbeiten: Korrigiertes Röstdatum geht nicht ans andere Handy (neu gerechnete Bezüge ohne neuen Zeitstempel) → Zeitstempel setzen, Test · aus altem Audit, unbestätigt
- **P1-08** · Bezug, Verlauf: Meldung oben verdeckt Bohne und Filter, bei grosser Schrift liegt «Rückgängig» über «Bewerten» → Meldung in die Kopfzeile, kürzer · aus altem Audit, unbestätigt

**P1 · wichtig**
- **P1-19** · Bezug: Nach «Korrigieren» liegt das Ertragsfeld bei offener Tastatur hinter der Tab-Leiste → Tab-Leiste bei Tastatur ausblenden, erst danach scrollen · aus altem Audit, unbestätigt
- **P1-01** · Bezug, Standardrezept: Dosis bei grosser Schrift «18.(» → Beschriftung über der ganzen Zelle, Plus/Minus 40 px (Tippfläche 48) · aus altem Audit, unbestätigt
- **P1-02** · Bezug, Standardrezept: «Temper…», «Ertrag v…», «Startz…» → gleicher Aufbau wie P1-01, nie trennen, nie abkürzen · aus altem Audit, unbestätigt
- **P1-09** · Auswertung «So hast du die Packung eingestellt»: sauer, ausgewogen, bitter nur über Farbe → Dreieck, Kreis, Quadrat · aus altem Audit, unbestätigt
- **P3-01** · Wer bist du, Konto: Text-Schlüssel `who.title` doppelt, Überschrift heisst «Für wen?» → eigener Schlüssel, Sprachtest prüft Dubletten · aus altem Audit, unbestätigt
- **P3-03** · Konto, Sicherung: «Der Sync gibt es», «Es ersetzt» → «Den Abgleich gibt es», «Sie ersetzt» · aus altem Audit, unbestätigt
- **P2-05** · Bohne: Röstdatum in der Zukunft lässt sich eintippen (negative Tage) → gleiche Grenze wie im Kalender · aus altem Audit, unbestätigt
- **P3-15** · Bezug bearbeiten: Zurücktaste verwirft Änderungen still → Meldung «Änderungen verworfen» mit «Rückgängig» · aus altem Audit, unbestätigt
- **P2-09** · Bezug: «Rückgängig» bei «Nur 18 g» löscht sofort, beim anderen Handy evtl. schon angekommen → 5 s vormerken wie beim Löschen · aus altem Audit, unbestätigt

**P2 · Verbesserungen**
- **P1-20** · Bezug, Bearbeiten: Speichern- und Tab-Leiste über der Tastatur verdecken Ertrag, Zeit, Notiz → Tab-Leiste weg, Abstand unten beim Scrollen · aus altem Audit, unbestätigt
- **P1-03** · Auswertung, Verlauf: Bohnenfilter «Haus-Blend (Beispi…» · aus altem Audit, unbestätigt
- **P1-04** · Auswertung: Umschalter bei grosser Schrift «GeschmackVerbrauch» · aus altem Audit, unbestätigt
- **P1-05** · Bezug-Fenster: Fussleiste bei grosser Schrift bis an den Rand · aus altem Audit, unbestätigt
- **P1-06** · Bewerten: Noten-Knöpfe brechen uneinheitlich um (18 px aus der alten Skala) · aus altem Audit, unbestätigt
- **P1-07** · Sicherung: Seitentitel bei grosser Schrift abgeschnitten · aus altem Audit, unbestätigt
- **P1-10** · Auswertung «Ihr zwei im Vergleich»: Personen nur über Farbe · aus altem Audit, unbestätigt
- **P1-11** · Formulare: Beispieltext hell 4,27 : 1 (unter 4,5) · aus altem Audit, unbestätigt
- **P1-12** · Bezug: Trennlinien zwischen den Steppern kaum sichtbar (1,3–1,8 : 1) · aus altem Audit, unbestätigt
- **P1-13** · Alle Umschalter 44 statt 48 px hoch · aus altem Audit, unbestätigt
- **P1-14** · Bezug: ✕ der Hinweiskarte 44 × 48 px · aus altem Audit, unbestätigt
- **P2-04** · Auswertung: Prozente ergeben 101 % (einzeln gerundet) · aus altem Audit, unbestätigt
- **P2-06** · Sicherung: ohne Handy-Einstellungen (Sprache, Wer bin ich, Hell/Dunkel) · aus altem Audit, unbestätigt
- **P2-10** · Sicherung einlesen: Fehler heisst nur «beschädigt», ohne was fehlt · aus altem Audit, unbestätigt
- **P3-04** · Startvorschlag: «Sie lernt mit» ohne klares Bezugswort · aus altem Audit, unbestätigt
- **P3-05** · Einstieg, Frische, Wissen: «Shot» statt «Bezug» · aus altem Audit, unbestätigt
- **P3-06** · Konto, Sicherung: «Sync», «Abgleich», «Cloud» für dasselbe · aus altem Audit, unbestätigt
- **P3-07** · Sicherung: «Gerät» statt «Handy» · aus altem Audit, unbestätigt
- **P3-08** · Standardrezept, Auswertung: Abkürzungen «Temp.», «Temp», «{n} T» · aus altem Audit, unbestätigt
- **P3-09** · Standardrezept, Prüfung: «Zeit», «Startzeit», «Brühzeit» gemischt · aus altem Audit, unbestätigt
- **P3-10** · Wissen: Beschriftungen in Grossbuchstaben (gegen Entscheid 2026-12-16) · aus altem Audit, unbestätigt
- **P3-11** · Auswertung: Geld dreimal anders geschrieben · aus altem Audit, unbestätigt
- **P3-12** · Auswertung: Hochrechnung, Tassen pro Tag, «Lohnt sich die Bohne?» ohne «Wie kommt das?» (Entscheid «keine Erklärtexte» beachten) · aus altem Audit, unbestätigt
- **P3-13** · Abgeschnittene Beschriftungen mit «…» (zusammen mit P1-02, P1-03, P1-07) · aus altem Audit, unbestätigt
- **P3-16** · Alle Fenster: Wischen, ✕ oder Zurück verwirft Getipptes in «Neue Bohne» ohne Rückgängig · aus altem Audit, unbestätigt
- **P3-17** · Bezug: Angefangener Bezug übersteht kein Beenden der App durch Android · aus altem Audit, unbestätigt
- **P3-18** · CSV: Verhältnis mit Punkt, Bewertung als Zahl ohne Skala, «Sauer und bitter zugleich» fehlt · aus altem Audit, unbestätigt
- **P3-19** · Auswertung: Monatsbalken ohne Jahr über den Jahreswechsel · aus altem Audit, unbestätigt
- **P3-20** · Verlauf, Auswertung: Nach Sprung von der Bohnen-Seite kein Zurück-Knopf auf dem Bildschirm · aus altem Audit, unbestätigt

**P3 · Feinschliff**
- **P1-15** · Feste Farben ausserhalb der Farbliste (`styles.css`, `Drawings.jsx`, `theme.js`) · aus altem Audit, unbestätigt
- **P1-16** · `vh` statt `dvh` (`styles.css:234, 383, 642`) · aus altem Audit, unbestätigt
- **P1-17** · Überholte Stilregeln aus der 1–10-Skala (`.rate`) · aus altem Audit, unbestätigt
- **P1-18** · Kleinigkeiten in `styles.css` (Ersatzwert, Einrückung) · aus altem Audit, unbestätigt
- **P2-08** · Alte App-Version kann neue Noten verfälschen (Regel: beide Handys gleichzeitig aktualisieren) · aus altem Audit, unbestätigt
- **P2-11** · `yieldWindow` ohne `?.` (`data/coffee.js`) · aus altem Audit, unbestätigt
- **P3-02** · 42 unbenutzte Texte in `i18n/de.js` und `en.js` · aus altem Audit, unbestätigt
- **P3-14** · Einstieg: «Mit einem Tipp ist er eingestellt» (vertretbar, so lassen?) · aus altem Audit, unbestätigt
- **P0-01** · 13 Code-Kommentare verweisen auf gelöschte Berichte (Ersatz: Commit `9ffd4c6`) · aus altem Audit, unbestätigt
- P2-07 (Handy-Uhr entscheidet beim Abgleich) ist bei **N3** unter D eingeordnet, kein eigener Punkt.

**Ideen aus dem alten Audit** (nicht entschieden): I1 angefangener Bezug bleibt nach Neustart (= P3-17), I2 eigene Notiz-Bausteine, I3 Jahresrückblick im Januar, I4 Umzug mit Einstellungen (= P2-06), I5 Hinweis beim Packungswechsel. Entwurfsbilder E1–E3 liegen in den Projektdateien unter `audits/pass4/`.

**Tests am Handy dazu** (ergänzen C): Ertrag nach «Korrigieren» mit offener Tastatur sichtbar? Notiz auf dem Bezug mit Tastatur sichtbar? Grosse Schrift: Dosis, «Temperatur», Hinweiskarte, Meldung (zu T8). Röstdatum korrigieren und auf dem anderen Handy die Tage prüfen (zu T1).

## H. UX/UI-Audit 2027-q1: später (P3)

Aus `docs/audit-master.md`, bestätigt, aber Feinschliff. Gebaut ist alles mit P1 und P2 (siehe `docs/entscheidungen.md`, 2026-12-31). Funde nur zu grosser Schrift, TalkBack, externer Tastatur oder Vorlesen sind entkräftet (Entscheid Yannic 2026-12-31).
- **UM-27Q1-035** Beispieltext in Formular-Feldern (hell) knapp zu blass, 4.25 : 1 → volle Deckkraft
- **UM-27Q1-036** Rand der Eingabefelder kaum sichtbar → Rand mindestens 3 : 1
- **UM-27Q1-039** Monatsbalken von Paloma im Hellen blass → kräftiger
- **UM-27Q1-040** «Was trinken wir?» Personen nur über Farbe → Zahl pro Person am Balken
- **UM-27Q1-041** «Note pro Getränk» ohne Legende, andere Farben als die Notenschilder
- **UM-27Q1-044, 045, 046** «Warum?», «Warum?» beim Hinweis und Namensvorschläge unter 48 px
- **UM-27Q1-047** Prüffrage deckt Bewertung und Notiz → Abstand unten an ihre Höhe koppeln
- **UM-27Q1-049** Anmelden: beim Warten «Anmelden …», fehlende Eingabe nennen
- **UM-27Q1-070** Doppelte Namen: lange Namen mit «…», Anzahl fehlt
- **UM-27Q1-072** Aufklapp-Pfeil in der Hinweiskarte allein in einer Zeile (384 px)
- **UM-27Q1-077** Uhrzeiten nicht bündig → gleich breite Ziffern
- **UM-27Q1-078, 079, 080** Aufräumen im Stil: Schriftgrössen aus der Skala, doppelte Regeln, feste Farben (hell im Dunkeln)
- **UM-27Q1-085** Bezug scrollt weich trotz «Bewegung reduzieren»

**Test am Handy:** Bildschirmtastatur (UM-27Q1-003): Ins Notizfeld tippen, dann in «Ertrag», dann «Bezug speichern» ohne Wägen und «Korrigieren». Erwartet: Tab-Leiste weg, Speichern-Leiste direkt über der Tastatur, Feld frei sichtbar.

## I. Funktions-Audit 2027-q1: offene Gerätetests

Aus `docs/func-audit-master.md` (übertragen 2027-01-01). Alle anderen Funde FM-27Q1-001 bis 084 sind gebaut (Pakete 1 bis 8), entkräftet (058, 060) oder bewusst so gelassen (006, 070), siehe `docs/entscheidungen.md`.
- **FM-27Q1-063** · Abgelaufene Anmeldung: Bezug halb ausfüllen, nicht speichern. In der Firebase-Konsole das Konto kurz deaktivieren (oder auf einem zweiten Gerät das Passwort ändern), zurück in die App, 1 Minute warten. Laut Code: Die App wechselt zum Anmelde-Bildschirm, der halbe Bezug ist weg. Kommt das nie vor, ist der Fund erledigt.
- **FM-27Q1-064** · Android beendet die App: Bezug halb ausfüllen, dann Kamera, Browser und zwei grosse Apps 5 Minuten benutzen, zurück zu Barista. Laut Code: Startet die App neu, ist das Formular leer. Bleibt sie offen, ist der Fund im Alltag selten.
- **Zu T1 (Zwei-Handy-Test), FM-27Q1-004:** Röstdatum auf Handy A korrigieren, auf Handy B die Tage seit Röstung eines alten Bezugs ansehen. Seit Paket 1 erwartet: neuer Wert.

## D. Geparkt (kommt später von selbst wieder)

- **F1 Bluetooth-Waage:** warten, bis eine unterstützbare Waage da ist (z. B. Decent, Bookoo, Acaia, Felicita; die Mahlkönig-Waage geht nicht, sie läuft über WLAN und Cloud). Dann als Einstellung unter Mehr → Geräte, eigener `[BRIEF]`.

- **Feldweiser Sync-Abgleich** (N3): erst nach T1. Heute gewinnt bei gleichzeitiger Änderung derselben Bohne die neuere ganz. Dazu altes Audit P2-07: Massgebend ist die Uhr des Handys; geht eine Uhr falsch, gewinnt der falsche Stand (unbestätigt).
- ~~**Grosse Schrift kompakter** (U2)~~: entfällt, die Schrift bleibt normal (Entscheid Yannic 2026-12-31).
- **Start ohne Warten auf Firebase:** erst wenn T6 zeigt, dass der Start spürbar dauert.
- **CLAUDE.md und Vorlagen ins Repo** (Abschnitt 1 auf Barista angepasst): eigener kleiner PR, wann du willst.
- **Aufräumen auf GitHub:** Secret `SETUP_TOKEN` löschen, falls noch vorhanden (wird nicht mehr gebraucht).
- B5 Getränke/Milch-Auswertung, B6 Preis gegen Note, B7 Röstereien: nur auf Wunsch.

## Bekannte Probleme
- O1 (Scrollen verstellt Werte) ist ein echter Fehler, alles andere oben sind Verbesserungen.
