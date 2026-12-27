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

Eine Lücke lohnt sich: **«Sauer und bitter zugleich»** als ein zusätzlicher Chip. Das passiert, wenn das Wasser ungleichmässig durch den Puck fliesst (Fachwort: Channeling). Dann helfen WDT oder Leveler, nicht der Mahlgrad. Genau diese zwei wechselst du. Ohne diesen Chip kann die App nie zeigen, ob WDT bei dir etwas bringt.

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
