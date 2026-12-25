# Audit: Schnelleingabe «nur Verbrauch» und mehr Auswertungen (2026-12-25)

Auftrag von Yannic: «Generell vielleicht noch mehr Diagramme … wieviel Kaffee getrunken, wie viel Geld etc. Was wäre sonst noch interessant? Dann brauchen wir zwingend eine vereinfachte Eingabe: manchmal will ich nur 18 g Kaffeebohnen verwendet erfassen, damit wir immer wissen, wieviel Bohnen noch übrig sind.»

Noch nichts gebaut. Gebaut wird erst, was Yannic auswählt.

## Kurzfassung

- **Schnelleingabe (A1):** Neben «Bezug speichern» ein zweiter Knopf **«Nur 18 g»**. Ein Tipp zieht die Dosis aus dem Formular von der aktuellen Packung ab, fertig. Kein Mahlgrad, keine Zeit, keine Bewertung. 5 s lang «Rückgängig». Im Verlauf erscheinen solche Einträge als graue Zeile pro Tag, und sie fliessen **nie** in Startvorschlag, Hinweise oder Mahlgrad-Kurve ein.
- **Packung nachwägen (A2):** Auf der Bohnen-Seite «Stimmt nicht? Rest eintragen». Damit stimmt der Vorrat auch, wenn mal ein Bezug fehlt oder die Mühle Reste behält.
- **Diagramme (B):** Die Seite «Zahlen» bekommt vier Diagramme: **Tassen pro Monat** (Yannic und Paloma gestapelt), **Ausgaben pro Monat** mit Hochrechnung aufs Jahr, **Werden wir besser?** (Ø Note pro Monat) und **Wie lange hält eine Packung** mit Anteil Bezüge im Sweet Spot. Weitere Ideen stehen unten, mit Empfehlung.
- Die Schnelleingabe macht die Diagramme erst richtig: Tassen, Gramm und Geld zählen dann **alle** Kaffees, nicht nur die ausführlich erfassten.

## Heute im Code

- **Vorrat** = Packungsgrösse minus Summe der Dosen aller Bezüge dieser Packung (`stockLeft` in `data/coffee.js`). Ein Kaffee ohne Eintrag fehlt also im Vorrat.
- **Kosten** = Preis / Packungsgrösse × Dosis, pro Bezug (`costPerShot`). Nur wo Preis und Grösse erfasst sind.
- **Seite «Zahlen»** (Verlauf → Balken-Symbol, `InsightsScreen`): Bilanz (Bezüge, Gramm, Ø Note, CHF pro Bezug, Kosten gesamt), Geschmack sauer/ausgewogen/bitter als ein Balken, «Was am besten schmeckt» nach Röstgrad und Aufbereitung, Monatskarten. **Kein einziges Diagramm über die Zeit.** Das einzige echte Diagramm der App ist die Mahlgrad-Kurve auf der Bohnen-Seite (eigenes SVG, ohne Bibliothek).
- Ein Bezug über das normale Formular ohne Bewertung geht schon («später bewerten»), aber er speichert die **vorbelegten** Werte für Mahlgrad, Zeit und Ertrag. Die stimmen nicht und würden Startvorschlag, Hinweise und Kurve verfälschen, und er stünde unter «Noch bewerten». Darum reicht das nicht als Schnelleingabe.

---

## A · Schnelleingabe

### A1 · «Nur Verbrauch» (Empfehlung: Ja)

**So fühlt es sich an**
1. Bezug-Tab öffnen. Bohne und Dosis stehen schon da (letzte Bohne, Dosis 18 g aus dem Standardrezept).
2. In der Speichern-Leiste unten links **«Nur 18 g»** tippen (der Knopf zeigt immer die Dosis aus dem Formular; für 20 g erst die Dosis ändern).
3. Unten erscheint «18 g von «Gesha Village» abgezogen · noch ca. 196 g · Rückgängig». Das Formular bleibt, wie es war.

Zwei Kaffees = zweimal tippen. Kein Sheet, keine Rückfrage. Ein Fehltipp ist mit «Rückgängig» (wie beim Löschen, Entscheid C1) in einer Sekunde weg.

**Zweiter Ort:** Auf der Bohnen-Seite steht beim Vorrat ein Knopf «− 18 g». Praktisch für eine Bohne, die gerade nicht im Bezug-Formular gewählt ist (z. B. Paloma nimmt die andere Packung).

**Was gespeichert wird:** ein Bezug mit dem Merkmal `quick: true` und nur Bohne, Packung, Dosis, Getränk, Person und Zeit. Alles andere bleibt leer (nicht vorbelegt). Er wird wie jeder Bezug synchronisiert, gesichert und ist im CSV mit «Art: nur Verbrauch» markiert.

**Im Verlauf:** Pro Tag eine graue Zeile «3× nur Verbrauch · 54 g». Antippen klappt die Einträge auf. Ein einzelner Eintrag hat zwei Knöpfe: **Löschen** und **Zum Bezug ergänzen**. Ergänzen öffnet das normale Formular mit Bohne, Dosis und Zeitpunkt; nach dem Speichern ist es ein vollständiger Bezug (für den Fall, dass er doch besonders gut war).

**Was zählt und was nicht**

| Bereich | «Nur Verbrauch» zählt? |
|---|---|
| Vorrat, «bald leer», «Packung leer?» | Ja |
| Kosten, Gramm, Anzahl Tassen, Monate | Ja |
| Sortierung «zuletzt benutzt» (Bohnenliste, Bohnenauswahl) | Ja |
| Getränke-Mix, Milch | Nur das Getränk (keine Milchmenge) |
| Startvorschlag, Hinweis für den nächsten Bezug, «Was hat sich geändert?» | **Nein** |
| Mahlgrad-Kurve, Wiederholbarkeit, beste Bezüge, Rangliste, Ø Note | **Nein** |
| «Noch bewerten», Coach-Zeile «offene Bewertung» | **Nein** |
| Vorlage fürs Formular («dein letzter Bezug») | **Nein**, sonst wären Mahlgrad und Zeit leer |

Technisch: eine Hilfsfunktion `fullShots()` (alle ausser `quick`) für die Lernlogik. Die meisten Stellen filtern heute schon auf `rating` und wären sicher; heikel sind vier Stellen, die den **letzten** Bezug suchen: `lastShotOf` und `previous` in `ShotScreen`, die Faustregel in `suggestStart` (`profile.js`) und `planAfterRating` (ein neuerer Schnelleintrag würde dort den Vorschlag für den nächsten Bezug unterdrücken). Dazu kommen `openToRate` und `recentUnrated`. Alles mit Tests.

**Risiko:** Ein alter Build kennt `quick` nicht und zeigt solche Einträge als Bezug mit leeren Werten unter «Noch bewerten». Darum **beide Handys gleichzeitig aktualisieren** (wie bei den letzten Erweiterungen). Kein neues Schema, keine Änderung an Firebase.

**Verworfene Varianten**
- *Zähler an der Packung* («verbraucht 54 g» als Zahl an der Röstung): Tippen Yannic und Paloma kurz nacheinander, gewinnt beim Abgleich eine Änderung und die andere geht verloren. Einzelne Einträge können sich nicht gegenseitig überschreiben.
- *Eigene Liste «Verbrauch» neben den Bezügen*: Ein alter Build würde sie einfach ignorieren (das wäre schön), aber Sync, Sicherung, «Frühere Stände», Rückgängig und Import müssten alle eine vierte Art lernen. Viel mehr Umbau für wenig Gewinn.
- *Normales Formular ohne Bewertung speichern*: speichert erfundene Werte (siehe oben).
- *Android-Shortcut oder Widget «18 g»*: am 2026-10-23 abgelehnt.

### A2 · Packung nachwägen (Empfehlung: Ja, klein)

Auch mit Schnelleingabe wird der Vorrat nie ganz stimmen: vergessene Kaffees, Reste in der Mühle, Bohnen verschüttet. Heute kann man nur die Packungsgrösse ändern, was die Rechnung verfälscht.

**Neu:** Auf der Bohnen-Seite beim Vorrat «Stimmt nicht?». Ein kleines Fenster «Wie viel ist noch drin?» mit Zahlenfeld (vorbelegt mit der Schätzung). Gespeichert wird an der Packung `stockCheck: { grams, at }`. Ab dann rechnet der Vorrat «eingetragener Rest minus Dosen seit diesem Zeitpunkt».

Weil ein absoluter Wert gespeichert wird (nicht «minus 20 g»), ist es beim Abgleich unproblematisch: der zuletzt eingetragene Rest gilt. Kosten und Statistik bleiben unberührt. Wenn die Waage 0 zeigt, bietet das Fenster direkt «Packung leer?» an.

---

## B · Auswertungen und Diagramme

Alle Diagramme als schlanke SVG wie die Mahlgrad-Kurve (keine Bibliothek, offline, kleine APK). Sie folgen dem Filter «Ich · Beide» oben auf der Seite. Farben: Yannic und Paloma als zwei Töne der Akzentfarbe, damit es in hell und dunkel ruhig bleibt.

| # | Auswertung | Frage, die es beantwortet | Nutzen | Aufwand | Empfehlung |
|---|---|---|---|---|---|
| B1 | **Tassen pro Monat** (Balken, gestapelt Yannic/Paloma), darunter Gramm | Wie viel Kaffee trinken wir? | gross | klein | **Ja** |
| B2 | **Ausgaben pro Monat** (Balken) + «aufs Jahr gerechnet ca. CHF …», Ø pro Tasse | Was kostet uns Kaffee? | gross | klein | **Ja** |
| B3 | **Werden wir besser?** Ø Note und Anteil Bezüge ab 7 pro Monat (Linie) | Lohnt sich das Einstellen? | mittel | klein | **Ja** |
| B4 | **Wie lange hält eine Packung** + Anteil Bezüge im Sweet Spot | Welche Packungsgrösse passt zu uns? | mittel | klein | **Ja** |
| B5 | Getränke-Mix (Espresso, Milchgetränke) + Milch in Litern | Was trinken wir eigentlich? | klein | klein | Später |
| B6 | Preis pro kg gegen Ø Note je Bohne (Punkte) | Schmecken teure Bohnen besser? | mittel | mittel | Später, ab ca. 6 Bohnen mit Noten |
| B7 | Gramm und Geld pro Rösterei | Bei wem kaufen wir am meisten? | klein | klein | Erst nach G2 (Röstereien zusammenführen) |
| B8 | Koffein (Schätzung) | Wie viel Koffein pro Tag? | klein | klein | Nein |

### B1 · Tassen pro Monat
- Balken für die letzten 12 Monate, bei «Beide» gestapelt nach Person. Antippen eines Balkens zeigt «Dezember: 46 Tassen (Yannic 28, Paloma 18) · 0.83 kg».
- Darüber eine Zeile: «Im Schnitt 1.5 Tassen pro Tag» (Yannic: 0.9, Paloma: 0.6).
- Zählt Bezüge **und** «Nur Verbrauch». Erst damit wird die Zahl ehrlich.
- Umschalter «Wochen · Monate»? Bewusst nicht: Monate reichen, und die Monatskarten darunter nutzen dieselbe Einteilung.

### B2 · Ausgaben pro Monat
- Balken CHF pro Monat, darüber «Dieses Jahr CHF 312 · aufs Jahr gerechnet ca. CHF 410 · Ø CHF 0.89 pro Tasse».
- Monate, in denen bei manchen Packungen Preis oder Grösse fehlen, bekommen wie heute ein * («mindestens»).
- **Option «gegenüber Café»:** unter Mehr einen Cafépreis eintragen (z. B. CHF 4.50), dann steht da «gegenüber dem Café gespart: ca. CHF 1 100». Macht Spass, sagt aber nichts über den nächsten Bezug. Nur wenn Yannic das will, Standard aus.
- Maschine und Mühle als Anschaffung einrechnen («amortisiert nach …»)? Bewusst nicht: braucht Kaufpreise, und das wäre eher Spielerei.

### B3 · Werden wir besser?
- Linie: Ø Note pro Monat, dazu dünn der Anteil Bezüge mit Note ab 7. Bei «Beide» eine Linie pro Person.
- Nur Monate mit mindestens 5 bewerteten Bezügen (sonst springt die Linie wild). Ein Satz darunter: «Neue Bohnen drücken die Note am Anfang. Das ist normal.»
- Passt zum Lernmodus: zeigt, ob Startvorschlag und Hinweise wirken, ohne Punkte oder Abzeichen.
- Verwandt mit G5 aus dem Ideen-Audit («eingestellt nach X Bezügen»), aber über alle Bohnen.

### B4 · Wie lange hält eine Packung
- Aus abgeschlossenen Packungen (neue Packung angefangen oder archiviert): «Eine 250-g-Packung hält euch im Schnitt 12 Tage.»
- Daneben: «74 % eurer Bezüge lagen im Sweet Spot, 18 % waren zu frisch, 8 % schon über dem Frischefenster.» Als ein Balken wie beim Geschmack.
- Daraus folgt etwas: Liegt viel «über dem Fenster», lohnen sich kleinere Packungen; liegt viel «zu frisch», früher nachbestellen. Die App sagt das in einem Satz.
- Ohne Schnelleingabe ist die Packungsdauer zu lang geschätzt. Darum zusammen mit A1.

### B5 bis B8 (später oder nein)
- **B5 Getränke-Mix und Milch:** «62 % mit Milch · 4.3 l Milch im Dezember». Nett, aber ohne Folge. Milchmenge gibt es nur bei ausführlichen Bezügen.
- **B6 Preis gegen Note:** Braucht genug Bohnen mit Preis und mindestens 3 Noten. Heute zu wenig Punkte für eine Aussage.
- **B7 Röstereien:** Erst sinnvoll, wenn G2 gleiche Röstereien zusammengeführt hat, sonst zählt «Kaffeeküche» doppelt.
- **B8 Koffein:** Grob 1 bis 1.5 % der gerösteten Arabica-Bohne ist Koffein; wie viel davon in der Tasse landet, schwankt stark. Eine Zahl «180 mg pro Tag» würde genauer wirken, als sie ist. Im Ideen-Audit ebenfalls verworfen.

### Nicht wieder aufnehmen
«Wann gibt es Kaffee?» (Wochentag, Uhrzeit), Serie und Lieblinge wurden am 2026-12-23 entfernt, weil daraus nichts folgt. Daran ändert sich nichts. Wer will, sieht die Uhrzeit weiterhin im Verlauf.

### Reihenfolge auf der Seite «Zahlen»
1. Bilanz (wie heute, Zahlen jetzt inkl. «Nur Verbrauch»)
2. B1 Tassen pro Monat
3. B2 Ausgaben pro Monat
4. B4 Packungen und Frische
5. B3 Werden wir besser?
6. Geschmack und «Was am besten schmeckt» (wie heute)
7. Monatskarten (wie heute, eingeklappt ab dem 4. Monat)

Damit wird die Seite länger. Jede Karte bleibt aber für sich lesbar, und Karten ohne genug Daten erscheinen gar nicht.

---

## Empfehlung

Ein Bau in zwei Teilen, nach G2 und G3 (die laufen parallel und ändern das Bezug-Detail, das A1 auch anfasst):

1. **A1 + A2** (Schnelleingabe und Nachwägen). Beide Handys gleichzeitig aktualisieren.
2. **B1 bis B4** (vier Diagramme). Nur Anzeige, kein neues Feld.

B5 bis B7 erst, wenn ihr sie vermisst. B8 nicht.

## Offene Fragen an Yannic
- Soll der Knopf «Nur 18 g» auch für Paloma sichtbar sein? (Annahme: ja, für beide.)
- «Gegenüber Café gespart» (B2) dazu oder weglassen? (Annahme: weglassen.)

## Entscheid
2026-12-25, Yannic: Empfehlung ohne A2. Gebaut werden A1 und B1 bis B4. A2 entfällt, weil die Packung selbst auch Gewicht hat.
