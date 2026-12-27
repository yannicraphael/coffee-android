# Alltags-Audit 2026-12-27

Frage: Wie wäre die App für mich im Alltag? Dazu: Americano fehlt, und die Bewertung kritisch hinterfragen.

**Kurz:** Der Alltag ist schnell. Ein Espresso mit gleichen Einstellungen braucht 2 Eingaben, das Bewerten 4 Tipps. Es gibt drei echte Lücken:

1. Der Americano fehlt.
2. Die App lernt aus Lungo- und Ristretto-Bezügen falsche Werte für den Espresso (Fehler, geprüft).
3. Die Bewertung kennt zwei häufige Fehler nicht: «sauer und bitter zugleich» und «dünn».

Entwurfsbilder (Heute links, Neu rechts) liegen in den Projektdateien unter `ux-umbau/alltag/`.

---

## So habe ich geprüft

Ich habe die App im Browser in der Breite deines S25 (412 px) gestartet, ohne Beispieldaten, wie beim ersten echten Gebrauch, und den Morgen durchgespielt.

- Erster Start bis zum leeren Bezug: **3 Tipps**
- Bohne anlegen (Name, Rösterei, Röstdatum): **5 Tipps, 3 Eingaben**
- Espresso, Einstellungen wie gestern: Ertrag eintippen, Speichern = **2**
- Nach dem Probieren bewerten: «Bewerten», Regler, Note, Speichern = **4 Tipps**
- Getränk wechseln: ✎ und Chip = **2 Tipps**. Die App merkt es sich pro Person.

Das ist gut. Im Alltag wird dich das Erfassen nicht bremsen. Die Lücken liegen beim Inhalt.

---

## A. Americano

**A1 · Americano als Getränk** (Bild E1, E2)

Deine Barista Touch hat laut Sage-Anleitung einen Americano: Zuerst kommt heisses Wasser, danach der Espresso. Es gibt drei Grössen: 180, 240 und 360 ml.

Vorschlag:
- Neuer Chip «Americano» im Fenster «Getränk und Zubereitung»
- Darunter Wasser: Klein 180 · Mittel 240 · Gross 360 ml. Wird gespeichert wie die Milchmenge.
- Das Zielfenster für den Ertrag bleibt dein Espresso-Rezept, denn der Espresso darin ist derselbe Bezug.
- Für Startvorschlag und Tendenzen zählt der Americano wie ein Espresso (siehe B1).
- In «Zahlen» und im CSV erscheint er als eigenes Getränk.
- Kurzer Abschnitt im Wissen, auf Deutsch und Englisch.

**A2 · Ertrag beim Americano** (Bild E2)

Das Wasser läuft zuerst in die Tasse. Wer einfach wiegt, wiegt also Wasser mit, und die App meldet dann «Ertrag zu hoch».

Vorschlag:
- Der Hinweis unter dem Ertrag lautet beim Americano: «Waage auf 0, sobald das Wasser fertig ist».
- Ein Knopf «Heute nicht gewogen»: Dann fragt die App nicht nach dem Ertrag, und der Hinweis für den nächsten Bezug kommt nur aus dem Geschmack, nicht aus dem Fluss.

---

## B. Bewertung, kritisch

**B1 · Die App lernt ohne Rücksicht aufs Getränk** (Fehler)

Startvorschlag, «Als Start verwenden», der beste Bezug und die Tendenzen einer Bohne nehmen den besten Bezug, egal welches Getränk.

Geprüft mit dieser Bohne: ein Espresso mit 7/10 (25 s, 40 g) und ein Lungo mit 9/10 (38 s, 62 g). Für den nächsten **Espresso** schlägt die App dann **38 s und 62 g** vor. Auch die Tendenz «braucht längere Zeit» kann allein von Lungos kommen.

Lösung: Die App lernt nur aus Bezügen derselben Gruppe.
- Espresso-Gruppe: Espresso, Americano, Flat White, Cappuccino, Cortado, Latte (alle mit dem gleichen Espresso)
- Ristretto und Lungo: je eine eigene Gruppe

Das ist klein und sollte zuerst kommen, bevor echte Daten entstehen.

**B2 · Der Regler hat nur eine Richtung** (Bild E3)

«Sauer bis bitter» deckt den häufigsten Fall ab. Zwei Fehler, die man oft schmeckt, passen aber nicht hinein:

- **Sauer und bitter zugleich.** Das Wasser fliesst ungleichmässig durch den Puck (Fachwort: Channeling, Kanalbildung). Die Hilfe ist dann WDT oder Leveler, nicht der Mahlgrad. Genau diese zwei Werkzeuge wechselst du. Heute kann die App also nie zeigen, ob WDT bei dir etwas bringt.
- **Dünn, wässrig oder schwer, dumpf.** Das ist die Stärke, nicht die Extraktion. Heute landet das als «ausgewogen, aber 4/10», und die App fragt nach, ob etwas nicht stimmt.

Vorschlag: eine optionale Zeile «Ausserdem?» mit drei Chips. Jeder Chip gibt einen eigenen Hinweis für den nächsten Bezug:
- Sauer und bitter zugleich: zuerst den Puck verbessern (WDT oder Leveler), den Rest gleich lassen
- Dünn: Zeit kürzer, also weniger Ertrag
- Schwer: Zeit länger, also mehr Ertrag

Mit diesen Chips wird die Nachfrage «ausgewogen, aber tiefe Note» meist unnötig.

**B3 · Note 1 bis 10: feiner, als die App sie nutzt** (Bild E3)

Die App braucht die Note nur für zwei Dinge: «ab 7 ist gut» und «welcher Bezug ist der beste». Ob du am Morgen 5 oder 6 gibst, ist eher Zufall. Und bei zwei Personen heisst eine 8 von Paloma nicht dasselbe wie deine 8.

Vorschlag: Die Skala 1 bis 10 bleibt (dein Entscheid), aber mit Ankern:
- Unter der Leiste: «1–3 weg damit · 4–6 trinkbar · 7–8 gut · 9–10 top»
- Beim Titel: «7 = würde ich wieder so machen»

So bewertet ihr beide gleicher, und die bisherigen Noten bleiben vergleichbar. Die Alternative wären 5 Stufen. Davon rate ich ab, weil das eine Umrechnung der Daten braucht und kaum Zeit spart.

**B4 · Bewerten-Text passt nicht zu Milchgetränken**

Der Hinweis lautet immer «Probier den Espresso erst, wenn er 20 bis 30 Sekunden abgekühlt ist». Paloma trinkt aber Flat White, und im Americano ist es auch kein reiner Espresso mehr. Vorschlag: «Bei Milch oder Wasser: Wie schmeckt der Kaffee darin?» In Milch schmeckt man «sauer» schwerer. Darum lieber den Regler setzen als nur die Note.

**B5 · Aufräumen in der Prüfung**

Das Bewerten-Fenster sucht noch nach Prüfungen aus der Zeit der Tags («highNeg», «lowPos», «balanceTag»), die es nicht mehr gibt. Die Nachfrage «ausgewogen, aber tiefe Note» kommt nur im Formular, nicht im Bewerten-Fenster. Beides kommt mit B2 in Ordnung.

---

## C. Sonst im Alltag

**C1 · Für wen ist der Kaffee?**

Wenn du Paloma einen Flat White machst, wird er als deiner gespeichert. Deine Vorlage ist dann beim nächsten Mal ein Flat White, und ihre Note mischt sich in deine.

Vorschlag: im Getränk-Fenster «Für: Ich · Paloma», das nur für diesen Bezug gilt. Das lohnt sich nur, wenn das bei euch oft vorkommt.

---

## Empfohlene Reihenfolge

1. **B1** Lernen nach Getränk (Fehler, klein)
2. **A1 + A2** Americano
3. **B2 + B4 + B5** Bewerten mit «Ausserdem?»
4. **B3** Anker für die Note

## Deine Entscheide

- **E-D1:** Nur «Americano» oder zusätzlich «Long Black»? Empfehlung: nur Americano. An deiner Maschine sind beide gleich (Wasser zuerst).
- **E-D2:** C1 «Für Paloma» bauen? Empfehlung: erst, wenn es im Alltag stört.
- **E-D3:** Note mit Ankern (Empfehlung) oder 5 Stufen?

Hinweis: Du hast noch keine echten Bezüge erfasst. Die Hinweise aus B2 sind Faustregeln. Ob sie bei dir passen, zeigen erst ein paar Wochen Gebrauch.

Quellen: Sage, Bedienungsanleitung Barista Touch SES880 (Americano 180/240/360 ml, Wasser zuerst); kaffeemacher.ch, Espresso-Verkostungsprotokoll (Stärke getrennt von sauer und bitter).
