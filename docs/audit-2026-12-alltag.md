# Alltags-Audit 2026-12-27

Frage: Wie wäre die App im Alltag? Dazu: Americano fehlt, Bewertung und Bestehendes kritisch hinterfragen, ohne überall Hinweistexte.

**Kurz:** Das Erfassen ist schnell und soll so bleiben. Ein Espresso wie gestern braucht 2 Eingaben, das Bewerten 4 Tipps. Ändern würde ich vier Dinge:

1. **Fehler:** Die App lernt ohne Rücksicht aufs Getränk.
2. **Americano** als Getränk, sonst nichts Neues.
3. **Note:** 5 Wörter statt 1 bis 10.
4. **Weniger Text:** sieben Stellen kürzen oder streichen.

Entwurfsbilder (Heute links, Neu rechts) liegen in den Projektdateien unter `ux-umbau/alltag/`.

---

## So habe ich geprüft

Ich habe die App im Browser in der Breite deines S25 (412 px) gestartet, einmal leer wie beim ersten echten Gebrauch und einmal mit Beispieldaten.

- Erster Start bis zum leeren Bezug: **3 Tipps**
- Bohne anlegen (Name, Rösterei, Röstdatum): **5 Tipps, 3 Eingaben**
- Espresso, Einstellungen wie gestern: Ertrag eintippen, Speichern = **2**
- Bewerten: «Bewerten», Regler, Note, Speichern = **4 Tipps**
- Getränk wechseln: ✎ und Chip = **2 Tipps**, die App merkt es sich pro Person

**Das bleibt so:** Ablauf Vorher/Nachher, Ertrag als Messwert, zuerst speichern und später bewerten, Verlauf, Plus/Minus. Hier sehe ich nichts, was im Alltag stört.

---

## 1 · Fehler: Lernen nach Getränk

Startvorschlag, «Als Start verwenden», der beste Bezug und die Tendenzen einer Bohne nehmen den besten Bezug, egal welches Getränk.

Nachgestellt: Ein Espresso mit 7/10 (25 s, 40 g) und ein Lungo mit 9/10 (38 s, 62 g) von derselben Bohne. Für den nächsten **Espresso** schlägt die App dann **38 s und 62 g** vor.

Lösung: Die App lernt nur aus Bezügen derselben Gruppe.
- Espresso-Gruppe: Espresso, Americano, Flat White, Cappuccino, Cortado, Latte (alle mit dem gleichen Espresso)
- Ristretto und Lungo: je eine eigene Gruppe

Klein, und am besten bevor echte Daten entstehen.

## 2 · Americano (Bild E1)

Ihr giesst das Wasser mit dem Kocher auf, mal vorher, mal nachher. Die App muss davon nichts wissen.

- Neuer Chip «Americano» im Fenster «Getränk und Zubereitung»
- Keine Wassermenge, kein Hinweis. Du wiegst den Espresso, wie du es gewohnt bist.
- Er zählt wie ein Espresso: gleiches Zielfenster, gleiche Gruppe beim Lernen (siehe 1)
- In «Zahlen» und im CSV erscheint er als eigenes Getränk. Deutsch und Englisch.

## 3 · Bewertung (Bild E2)

### Macht 1 bis 10 Sinn?

Ehrlich: eher nicht. Die App braucht die Note nur für zwei Dinge: «gut oder nicht» (heute ab 7) und «welcher Bezug war der beste». Die Stufen dazwischen nutzt sie nicht. Und am Morgen ist eine 5 oder 6 eher Zufall, eine 8 von Paloma heisst nicht dasselbe wie deine 8.

Die Möglichkeiten:

- **1 bis 10 (heute):** fein, aber die Feinheit ist nur Rauschen. Bräuchte Anker-Texte, damit ihr gleich bewertet. Die willst du nicht.
- **5 Wörter: Schlecht · Geht so · Gut · Sehr gut · Top** (Empfehlung): Das Wort ist selbst der Anker, darum ist kein Hinweistext nötig. Ein Tipp. Reicht für «bester Bezug» und die Rangliste der Bohnen. «Gut» und besser zählt als gut.
- **3 Stufen (Daumen):** zu grob. Die besten Bezüge einer Bohne lassen sich so nicht mehr unterscheiden.
- **«Besser oder schlechter als der letzte»:** zuverlässig beim Einstellen, aber ohne festen Wert. Bohnen lassen sich so nicht vergleichen, und du musst dich an gestern erinnern.
- **Mehrere Kategorien** (Süsse, Körper, Säure einzeln, wie bei Profis): zu viel für den Morgen.

Jetzt ist der richtige Zeitpunkt: Du hast noch keine echten Bezüge. Die Umstellung kostet also nichts. Ältere Noten (nur Beispieldaten) rechnet die App um: 1–3 = Schlecht, 4–5 = Geht so, 6–7 = Gut, 8–9 = Sehr gut, 10 = Top.

### Der Regler sauer bis bitter

Der Regler bleibt. Er ist das, womit die App den nächsten Bezug vorschlägt, und fünf Stufen sind richtig.

Eine Lücke lohnt sich: **«Sauer und bitter zugleich»** als ein zusätzlicher Chip. Das passiert, wenn das Wasser ungleichmässig durch den Puck fliesst (Fachwort: Channeling). Dann helfen WDT oder Leveler, nicht der Mahlgrad. Der Chip verhindert vor allem einen falschen Hinweis zum Mahlgrad.

«Dünn» oder «schwer» lasse ich weg. Bei deinem festen Rezept zeigt sich das in der Note.

---

## 4 · Weniger Text (Bild E3)

Ich bin alle Bildschirme durchgegangen. Diese Texte erklären etwas, das man nach dem ersten Mal weiss:

1. **Bewerten:** Einleitung «Probier den Espresso erst…» weg. Sie erscheint heute bei den ersten 5 Bewertungen und passt nicht zu Flat White oder Americano.
2. **Bewerten:** Drei Wege zur selben Erklärung («Warum? →» beim Regler, «Warum?» im Hinweis, «Mehr dazu →»). Nur «Warum?» im Hinweis bleibt.
3. **Bezug:** «Standard» unter der Temperatur weg. Die Zahl 0 sagt dasselbe, ebenso «Hoch 1» bei +1.
4. **Bezug:** «Fluss 1.5 g/s» weg. Bei fester Zeit sagt der Fluss dasselbe wie der Ertrag. Ratio und Zielfenster bleiben.
5. **Getränk-Fenster:** Satz «Dosierung und Zubereitung merkt sich dieses Handy…» weg.
6. **Bohnen-Seite, Diagramm:** vier Zeilen Erklärung und «Faustregel» werden zu einer Zeile: «Kleiner = feiner · grösserer Punkt = bessere Note». Die Faustregel steht im Wissen.
7. **Mehr:** Erklärung bei «Vibration» weg. Der Text bei «Konto» wird ein kurzer Satz.

Das bleibt, weil es im Moment hilft: «⚖ noch nicht gewogen», «Ziel für Espresso: 36–45 g», die Hinweis-Zeile oben im Bezug und «Warum?» bei Hinweisen.

---

## Empfohlene Reihenfolge

1. Fehler beim Lernen (1)
2. Americano (2)
3. Bewertung mit 5 Wörtern und «Sauer und bitter zugleich» (3)
4. Weniger Text (4)

Alles zusammen passt in einen PR, getrennt ist es leichter zu prüfen. Das entscheidest du.

Quellen: kaffeemacher.ch, Espresso-Verkostungsprotokoll.

---

# Teil 2 · Mitdenken und Diagramme

Frage: Die App soll mitdenken, mit den Erfassungen etwas anfangen und im Alltag helfen. Dazu mehr interessante und hilfreiche Diagramme.

## 5 · Schmecken üben (Wissen)

Neuer Abschnitt im Kapitel «Geschmack beschreiben», Deutsch und Englisch. Kein Quiz, nur eine Anleitung für zu Hause:
- Drei Shots nebeneinander: bewusst zu grob, normal, bewusst zu fein
- Eichen ohne Kaffee: Zitronenwasser (sauer) gegen sehr dunkle Schokolade oder Tonic Water (bitter)
- Einmal ohne WDT und schief getampt: so schmeckt «sauer und bitter zugleich»

Der Satz «Note von 1 bis 10» im Kapitel wird angepasst, falls Nummer 3 kommt.

## Was die App heute schon macht

Mehr, als man auf den ersten Blick sieht: Plan nach der Bewertung, Startvorschlag (aus deinem besten Bezug, aus einer ähnlichen Bohne oder nach Röstgrad), Mahlgrad nach Bohnenalter, Tendenzen der Bohne, Wiederholbarkeit, Vorrat, Frische. Auf «Zahlen»: Tassen pro Monat, Kosten, Packungsdauer, Anteil im Sweet Spot, Anteil sauer/bitter, Notentrend, Noten nach Röstgrad und Aufbereitung.

Die Lücke: **Die App denkt immer nur einen Bezug weit.** Der Hinweis für morgen kommt allein aus dem letzten Bezug. Was du an dieser Bohne schon probiert hast und was gewirkt hat, weiss sie nicht. Und fast alle Diagramme zählen Tassen und Geld, kaum eines hilft beim Einstellen.

## 6 · Gedächtnis beim Hinweis (Bild F1)

Der Hinweis schaut auf die letzten Bezüge dieser Packung, nicht nur auf den letzten:
- **Pendeln:** Wenn du zwischen zwei Werten hin und her springst (Temperatur 0 → +1 → 0 → +1), schlägt die App vor, beim besseren Wert zu bleiben und den nächsten Hebel zu nehmen.
- **Nichts wiederholen, was schlechter war:** Hat «Temperatur +1» an dieser Bohne schon einmal geschadet, kommt stattdessen der nächste Hebel.
- **Zurück zum Besten:** Waren die letzten zwei Bezüge schlechter als der beste dieser Packung, schlägt die App dessen Einstellung vor.

Alles läuft über die bestehende Hinweis-Zeile oben im Bezug. Es kommt kein neuer Text dazu.

## 7 · Ertrag sinkt oder steigt (Bild F1)

Gleiche Einstellung, aber der Ertrag wandert über drei Bezüge um 3 g oder mehr (zum Beispiel 42 → 40 → 38 g). Dann meldet die App das, bevor der Ertrag aus dem Zielfenster fällt: «1 Stufe gröber» oder «1 Stufe feiner», mit einem Tipp übernommen. Heute kommt ein Hinweis erst, wenn der Ertrag schon ausserhalb liegt.

## Neue Diagramme

Bei 250 g Bohnen gibt es rund 13 Bezüge pro Packung. Darum zwei Arten: Diagramme pro Packung (Bohnen-Seite) funktionieren schon nach wenigen Bezügen. Diagramme über alle Bohnen (Zahlen) erscheinen erst nach einigen Wochen, wenn genug Daten da sind.

**8 · Einstellweg der Packung** (Bohnen-Seite, Bild F2): Jeder Bezug ist ein Punkt in der Farbe des Reglers, die Linie zeigt die Note, darunter steht, was du geändert hast. Man sieht auf einen Blick, welche Änderung geholfen hat. Ab 3 Bezügen.

**9 · Wo deine guten Bezüge liegen** (Bohnen-Seite, Bild F2): Zeit gegen Ertrag, Farbe = Regler, Grösse = Note. Der Bereich der guten Bezüge ist markiert. Das passt zu deinem Ablauf, denn die Zeit ist dein Hebel und der Ertrag der Messwert. Ab 5 Bezügen.

**10 · Was hat gewirkt?** (Zahlen, Bild F3): Für jede Art von Änderung (Temperatur +1, Stufe feiner, …): wie oft der nächste Bezug besser, gleich oder schlechter war. Gezählt wird nur, wenn genau eine Sache geändert wurde. Ab 3 Fällen pro Zeile.

**11 · Note nach Tagen seit Röstung** (Zahlen, Bild F3): über alle Bohnen. Zeigt deinen eigenen besten Bereich, zum Beispiel Tag 10 bis 19. Sobald genug Daten da sind (etwa 20 bewertete Bezüge aus 3 Packungen), nimmt der Frische-Hinweis («Sweet Spot») diesen Bereich statt der allgemeinen 7 bis 28 Tage.

**12 · gestrichen** (2026-12-27): «Bringt WDT etwas?» Der Leveler ist immer dabei, WDT selten und mit der nächsten Mühle gar nicht mehr. Daraus lässt sich nichts Verlässliches ablesen.

## 13 · Zahlen aufräumen

Der Dezember steht heute dreimal auf der Seite: im Balken «Tassen pro Monat», in der Zeile darunter und unter «Monate». Vorschlag: «Monate» fällt weg. Ein Tipp auf einen Balken zeigt die Details dieses Monats (Tassen, Kosten, Ø Note, meiste Bohne, bester Bezug). So entsteht Platz für die neuen Diagramme, ohne dass die Seite länger wird.

## 14 · WDT und Leveler aus dem Formular

Entscheid 2026-12-27: Der Leveler ist jedes Mal dabei, WDT selten, und mit einer neuen Mühle fällt WDT weg. Beide Schalter kommen aus dem Fenster «Getränk und Zubereitung» und aus der Zeile im Bezug. Bei älteren Bezügen bleiben die Angaben gespeichert und erscheinen im Detail und im CSV. Der Hinweis zum Chip «Sauer und bitter zugleich» (Nummer 3) lautet dann: «Puck gleichmässiger vorbereiten», nicht «Mahlgrad ändern».

## Bewusst nicht vorgeschlagen

- Benachrichtigungen, Widget, Shortcuts: hast du abgelehnt
- «Eingestellt nach X Bezügen»: abgelehnt (G5). Nummer 8 zeigt den Weg, nicht die Anzahl.
- Koffein, Uhrzeit-Auswertung: abgelehnt
- Extraktionsgrad (TDS): braucht ein Refraktometer

## Empfehlung für Teil 2

Zuerst **6 und 7**: Dort denkt die App im Alltag spürbar mit, jeden Morgen. Dann **8 und 9**, weil sie schon mit der ersten Packung etwas zeigen. **10 und 11** wirken erst nach Wochen und können später kommen. **13** gleich mit 10 und 11. **14** passt zu Nummer 3.

---

# Teil 3 · Restliche Bildschirme und Abschluss

Geprüft: Bohnen-Liste, Bohne anlegen, Verlauf und Detail, Wissen, Mehr (alle Bereiche offen).

## 15 · Neue Mühle: Die App würde falsch lernen (wichtig)

Du hast eine neue Mühle erwähnt. Heute vergleicht die App Mahlgrade über alle Mühlen hinweg: Startvorschlag, bester Bezug, ähnliche Bohne, Tendenzen, Alterungskurve, Wiederholbarkeit und die Prüfung «grosser Sprung beim Mahlgrad». Nach einem Wechsel würde sie dir also Stufen der Smart Grinder Pro für die neue Mühle vorschlagen, und deren Skala ist eine ganz andere.

Lösung: Alles, was mit dem Mahlgrad rechnet, nimmt nur Bezüge der aktiven Mühle. Zeit, Temperatur und Ertrag gelten weiter über alle Mühlen. Für die ersten Bezüge mit der neuen Mühle kommt der Startvorschlag dann aus der Faustregel nach Röstgrad, ohne Mahlgrad. Das sollte vor dem Mühlenkauf gebaut sein.

## 16 · Standardrezept: Zielzeit ohne Wirkung

Unter Mehr → Standardrezept stehen «Zielzeit» und «Zielfenster Zeit: 21–29 s. Für die Zeit-Hinweise». Diese Hinweise gibt es nicht mehr, seit die Zeit dein Hebel ist (die Rechnung dafür wird nirgends mehr aufgerufen). Vorschlag: Das Feld heisst «Startzeit für neue Bohnen», der Satz zum Zielfenster fällt weg. Das passt zu Nummer 4.

## 17 · Wissen: Reihenfolge nach Nutzen

14 Kapitel, rund 70 Minuten Lesezeit. Die zwei, die du im Alltag brauchst, stehen weit unten: «Geschmack beschreiben» an 12. und «Fehlersuche und Dial-in» an 13. Stelle. «Druck, Vorinfusion und Profile» (7 Min.) betrifft deine Maschine kaum. Vorschlag: «So arbeitest du mit Barista», «Fehlersuche» und «Geschmack» nach oben, «Druck» und «Andere Zubereitungen» ans Ende. Kein Text wird gestrichen.

## Was gut ist und so bleibt

Bohnen-Liste (Zuletzt/Beste, Frische auf einen Blick), Verlauf mit Tagen und Personen, Bezug-Detail mit Vergleich, Bohne anlegen mit wenigen Pflichtfeldern, Sicherung und Export.

## Ist das Audit abgeschlossen?

Ja, für den Moment. Am Schreibtisch habe ich jetzt alle Bildschirme und die Rechenlogik dahinter geprüft. Was noch fehlt, lässt sich nur mit echten Daten finden: welche Hinweise im Alltag stimmen, welche nerven, wie gut die Startvorschläge wirklich sind. Davon gibt es heute keine.

Empfehlung:
1. Bauen: **1, 2, 3, 4, 5, 6, 7, 14, 15, 16** (Fehler, Alltag, weniger Text, Mühle)
2. Zwei bis drei Wochen benutzen, beide Handys, mindestens zwei Packungen
3. Dann ein kurzes Daten-Audit mit euren echten Bezügen. Danach entscheiden wir über **8 bis 11, 13 und 17**.
