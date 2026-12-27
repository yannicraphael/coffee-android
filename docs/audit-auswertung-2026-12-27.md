# Audit Auswertung und «Für wen?» (2026-12-27)

**Entscheid Yannic (2026-12-27):** «Alles ausser die 10», dazu «Welche Bohne wofür?». Abgelehnt: 10 Milch pro Woche, «Der erste Kaffee des Tages», «Bis es passt». Der Filter bleibt «Ich · Beide». Umsetzung: `docs/entscheidungen.md`.

Auftrag Yannic: Auswertungen kritisch prüfen (was fehlt, was macht wenig Sinn) und eine Möglichkeit, einen Kaffee **für Paloma** zu machen oder einen **von Paloma** zu bekommen.

Geprüft mit Build von `main` nach PR 46, Testdaten über 5 Wochen (2 Personen, 3 Bohnen, 91 Tassen, 64 Noten), Handy-Grösse 390 px.
Bilder: `/mnt/project-files/ux-umbau/auswertung-audit/` (Entwürfe sind echte App-Seiten, nur von Hand verändert).

Kurz: Die Auswertung hat ein Grundproblem. Die App kennt pro Bezug nur **eine** Person (`authorId`, wer ihn erfasst hat). Sie nimmt an, dass diese Person ihn gemacht, getrunken und bewertet hat. Sobald ihr füreinander Kaffee macht, landen Palomas Noten und Tassen bei Yannic. Darum gehört «Für wen?» zuerst gebaut, sonst rechnen alle Personen-Auswertungen falsch.

---

## Teil P · Für wen? (dein Wunsch)

**P1 · Feld «Für wen?» im Getränk-Fenster.** Drei Knöpfe: *Für mich · Für Paloma · Von Paloma* (auf Palomas Handy entsprechend *Für Yannic · Von Yannic*). Steht zuoberst im Fenster «Getränk und Zubereitung». Nach dem Speichern springt es zurück auf «Für mich». Auf der Bezug-Seite steht dann in der Getränke-Zeile «… · für Paloma», damit man es nicht vergisst. Nur sichtbar, wenn ihr zu zweit seid. Bild: `p1-fuer-wen.png`.
- Daten: jeder Bezug bekommt `maker` (wer gemacht hat) und `drinker` (wer trinkt). `authorId` bleibt (wer erfasst hat, für Abgleich und Kürzel). Alte Bezüge: beide = `authorId`, es ändert sich nichts.

**P2 · Wer trinkt, bewertet.** Macht Yannic Paloma einen Flat White, erscheint auf Palomas Handy auf der Bezug-Seite «Flat White von Yannic · vor 20 Min. · wie war er?» mit *Bewerten*. Sie tippt ihre Note selbst. Yannic kann trotzdem sofort für sie bewerten, wenn sie es ihm sagt. Bild: `p2-paloma-bewertet.png`.
- Braucht den Abgleich (Firebase). Ohne Konto bewertet der, der erfasst hat.

**P3 · Wer zählt wo.** Regel für alle Auswertungen und Hinweise:

| Was | zählt für |
|---|---|
| Note, Geschmack, «Ihr zwei», Note pro Getränk, Röstalter | wer **getrunken** hat |
| Tassen, Ausgaben, pro Tag | wer **getrunken** hat |
| Einstellweg, gute Bezüge, Was hat gewirkt, Startvorschlag, Hinweis nach dem Bewerten | wer **gemacht** hat (seine Hand, seine Einstellung), mit der Note des Trinkers |

Der Filter heisst überall weiter «Ich · Beide». Die App wählt die passende Person still nach der Tabelle, ohne eigene Wörter dafür (Rückmeldung Yannic).

**P4 · Verlauf und Detail.** Im Verlauf steht beim Bezug klein «YZ → PG», im Detail «Gemacht von Yannic, für Paloma». Vergleichen zeigt beide Zeilen.

Nicht vorgeschlagen: «Für uns beide» mit einem Bezug. Ein Bezug ist bei euch ein Doppelsieb mit 18 g, also eine Tasse. Macht ihr zwei Tassen, sind es zwei Bezüge (der zweite ist mit «wie gestern» zwei Eingaben).

---

## Teil F · Fehler (klein, sofort)

**F1** «dein bester Bereich: Tag 21 bis 23» wird rechts abgeschnitten (sichtbar «… Tag 21»). Kürzer «am besten: Tag 21–23» und rechtsbündig in der Fläche.
**F2** Monatszeile über den Tassen-Balken läuft rechts aus dem Bild («Am meisten: «Brasil Mogiana» (32×)» wird abgeschnitten). Muss umbrechen.
**F3** Kachel «pro Tasse» zeigt «1.07» ohne Währung. Neu «CHF 1.07».

---

## Teil A · Was wenig Sinn macht

**A1 · Durchschnitt als Wort zeigt überall dasselbe.** Mit fünf Wörtern rundet fast jeder Schnitt auf «Sehr gut». In den Testdaten steht bei *allen* vier Getränken und bei *allen* Röstgraden und Aufbereitungen «Sehr gut», man sieht keinen Unterschied. Vorschlag: bei Vergleichen den **Anteil «Sehr gut» oder «Top»** in Prozent, darunter ein schmaler Balken mit allen fünf Stufen (Espresso 83 %, Flat White 71 %). Ein einzelner Schnitt (z. B. Bohnen-Seite) bleibt als Wort. Bild: `a1-geschmack-heute-neu.png`.

**A2 · «Note nach Tagen seit Röstung» misst vor allem das Einstellen.** Die ersten Bezüge jeder Packung sind schlechter, weil ihr noch einstellt, und jede Bohne liegt in einem anderen Altersbereich. Die Kurve sagt dann «älter ist besser», obwohl es «eingestellt ist besser» heisst. Vorschlag: erst ab dem ersten «Gut» einer Packung zählen und jede Note mit dem Schnitt **ihrer** Packung vergleichen. Titel «Wann eine Packung am besten ist». Erst ab 4 Packungen zeigen (heute 2).

**A3 · «Werden wir besser?» kommt spät und sagt wenig.** Braucht 5 Noten pro Monat und 2 Monate. Danach steht fast immer «97 % Gut oder besser», weil «Gut» die Mitte ist. Vorschlag: **streichen**, ohne Ersatz. («Bis es passt» ist von Yannic abgelehnt: kann auch Glück beim ersten Versuch sein.)

**A4 · «Was am besten schmeckt» (Röstgrad, Aufbereitung) ist ein Bohnenvergleich.** Mit 3 Bohnen steht «Hell» für eine oder zwei Bohnen, der Satz «Kann auch an der Bohne liegen» gibt das zu. Vorschlag: eine Gruppe erst zeigen, wenn mindestens **3 verschiedene Bohnen** drin sind (heute zählt nur die Zahl der Bezüge). Satz weg. Bis dahin ist die Karte einfach nicht da.

**A5 · «Wie schmeckt es?» (sauer, ausgewogen, bitter) über alle Zeit.** Mischt die Einstellphase aller Packungen («42 % sauer»), dazu ein Ratschlag-Text. Dieselbe Info zeigen die Farben im Einstellweg pro Packung, und der Hinweis nach dem Bewerten sagt schon, was zu tun ist. Vorschlag: **streichen**.

**A6 · Tassen und Ausgaben sind zwei fast gleiche Diagramme.** Bei gleicher Dosis sind Franken einfach Tassen mal Preis. Vorschlag: **ein** Diagramm mit Umschalter *Tassen · Franken*, Jahreszahl darunter wie heute. Bild: `a2-verbrauch-heute-neu.png`.

**A7 · «im Schnitt Sehr gut» in den Verbrauch-Kacheln.** Gehört zu Geschmack und zeigt wegen A1 immer dasselbe. Vorschlag: Kachel ersetzen durch «pro Tag 2.5» (und in der Monatszeile «im Schnitt …» weglassen).

**A8 · «Was hat gewirkt?» wirft zwei Fälle zusammen.** «Feiner» hilft, wenn der Kaffee sauer war, und schadet, wenn er bitter war. Die Karte zählt beides zusammen, darum steht am Ende oft «unklar» oder ein falscher Rat. Vorschlag: **ersetzen durch W2**. (Korrigiert: In der ersten Fassung stand «bleibt».)

## Teil W · Was wirklich hilft

Frage von Yannic: Was würde einem Barista-Weltmeister am meisten helfen? Er will das Rezept der Bohne kennen, wissen, was ein Dreh an der Mühle bewirkt, und sicher sein, dass er zweimal dasselbe macht. In dieser Reihenfolge. Bild: `w1-einstellen-heute-neu.png` (Beispielzahlen).

**W1 · Dein Rezept.** Zuoberst pro Bohne: Stufe, Zeit, Temperatur und Ertrag als Mitte (Median) deiner Bezüge «Sehr gut» oder «Top». Ab 3 solchen Bezügen. Ein einzelner Glückstreffer zählt so kaum. Der Startvorschlag nimmt heute nur den einen besten Bezug.
**W2 · So reagiert dein Ertrag.** «1 Stufe feiner = − 3 g, 1 s länger = + 1.5 g», gemessen an deiner Mühle und Maschine. Aus zwei Bezügen derselben Packung, bei denen nur ein Wert anders war, höchstens 3 Tage auseinander, ab 3 solchen Paaren. Braucht keine Noten. Damit triffst du das Ziel mit einer Änderung statt mit Probieren.
**W3 · Wann kippt der Geschmack?** Pro Bohne: bei welchem Verhältnis (Dosis zu Ertrag) sie sauer, ausgewogen oder bitter war. Ersetzt «Wo deine guten Bezüge liegen», weil es dieselben Bezüge einfacher zeigt. Nur Bezüge ohne Milch oder mit «Espresso pur probiert», ab 5.
**W4 · Wie konstant bist du?** Wie stark der Ertrag bei gleicher Einstellung schwankt («± 1.1 g»). Rechnet die App schon, steht aber zugeklappt auf der Bohnen-Seite; zieht hierher um. Ist die Schwankung grösser als die Wirkung einer Stufe (W2), liegt es an der Zubereitung und nicht an der Mühle.

Grenze: W2 und W4 stimmen nur, wenn der Ertrag gewogen ist. Später, mit mehr Bohnen: welche Temperatur zu welchem Röstgrad passt, und welches Getränk wer mag (mit P1).

Bewusst nicht vorgeschlagen (früher abgelehnt oder geparkt): Koffein, «Wann gibt es Kaffee?», Packung nachwiegen, Preis gegen Note, Röstereien.

## Gut so, bleibt

Einstellweg (So hast du die Packung eingestellt), Ihr zwei im Vergleich, Packungen und Frische.

---

## Top 10 (Wunsch Yannic, 2026-12-27 abends)

Bilder mit Nummern: `top10-1-einstellen.png`, `top10-2-geschmack.png`, `top10-3-verbrauch.png` (Beispielzahlen).

| Nr. | Karte | Daten schon da? | erscheint ab |
|---|---|---|---|
| 1 | **Dein Rezept** (W1) | ja | 3 Bezügen «Sehr gut»/«Top» der Bohne |
| 2 | **So reagiert dein Ertrag** (W2) | ja | 3 Paaren mit nur einer Änderung |
| 3 | **Wann kippt der Geschmack?** (W3) | ja | 5 Bezügen mit Regler |
| 4 | **Wie konstant bist du?** (W4) | ja | 3 Bezügen mit gleicher Einstellung |
| 5 | **Wann eine Packung am besten ist** (A2) | ja | 4 Packungen |
| 6 | **Welche Temperatur passt?** Mitte der Temperatur guter Bezüge pro Röstgrad | ja | 3 Bohnen pro Röstgrad |
| 7 | **Lohnt sich die Bohne?** Preis pro Tasse neben Anteil «Sehr gut»/«Top» | ja, wenn Preis und Grösse erfasst | 5 Noten pro Bohne, 2 Bohnen |
| 8 | **Was trinken wir?** Tassen pro Getränk, nach Person gefärbt, auch «Nur 18 g» | ja, richtig erst mit P1 | sofort |
| 9 | **Wann nachbestellen?** Restmenge durch Verbrauch pro Tag = Datum «leer». Dazu das späteste Röstdatum, damit die neue Packung dann gleich im Sweet Spot ist (Faustregel der App) | ja, wenn Grösse erfasst | 7 Tagen Verbrauch |
| 10 | **Milch pro Woche** Liter pro Sorte | ja (Milchmenge) | 2 Wochen |

Nr. 6 und 7 waren früher geparkt oder brauchen viele Bohnen; sie bleiben lange unsichtbar. Nr. 9 rechnet grob: Ausschuss und Reinigung zählen nicht, und bei zwei offenen Bohnen zählt der Verbrauch pro Bohne.
Damit die Seite nicht wächst, fallen weg: «Wo deine guten Bezüge liegen», «Was hat gewirkt?», «Werden wir besser?», «Wie schmeckt es?», «Was am besten schmeckt» (A4, Nr. 6 und 7 decken das besser ab) und das zweite Balkendiagramm (A6).

## Empfehlung

Drei PRs, nacheinander:
1. **P1–P4** (Für wen?) zuerst, weil es die Zahlen richtig macht. Datenänderung, beide Handys gleichzeitig aktualisieren.
2. **Nr. 1–4, 8, 9, 10** mit A8: brauchen wenig Daten, nützen sofort.
3. **Nr. 5–7, F1–F3, A1–A7**: Umbau und Aufräumen.
