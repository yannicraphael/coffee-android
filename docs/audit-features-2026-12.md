# Audit: mögliche Erweiterungen (2026-12-17)

Ziel: prüfen, welche neuen Funktionen die App sinnvoll aufwerten. Noch nichts gebaut. Gebaut wird erst, was Yannic auswählt.

## Ausgangslage

**Lernmodus ist fertig.** Im Code geprüft (Stand `main`, nach PR 14):

| Vorschlag (Oktober) | Stand | Wo im Code |
|---|---|---|
| 1 Hinweise nach Ertrag, Zeit als Hebel | gebaut | `data/coffee.js` (`dialInAdvice`, `flowStatus`) |
| 2 «Was hat sich geändert?» | gebaut | `data/coffee.js` (`changedLevers`), `components/ChangeLine.jsx` |
| 3 «Warum?» bei Hinweisen | gebaut | `components/TipList.jsx`, Links ins Wissen |
| 4 Start-Rezept lernt mit (eigene Bohne, ähnliche Bohne, Faustregel) | gebaut | `data/profile.js` (`suggestStart`), `components/startText.js` |
| 6 Fluss in g/s, Frischefenster nach Röstgrad | gebaut | `data/coffee.js` (`freshness`, `sweetSpotFrom`) |
| Röstgrad-Skala 1–5 wie auf Packungen | gebaut | `components/RoastScale.jsx` |

**Bewusst ausgeschlossen** (nicht erneut vorgeschlagen): Stoppuhr, Undo-Erweiterungen, Android-Shortcuts (darum auch kein Widget), Wartung, Spiele, Testfragen, Geschmacks-Tags. Aus der Oktober-Liste wurden 5 (Übungen), 7 (Dial-in-Verlauf) und 8 (Vorhersage-Spiel) damals nicht gewählt, sie stehen hier nicht.

## Die 6 Kandidaten

Bewertung: Nutzen und Aufwand je klein · mittel · gross. Risiko = was dabei kaputtgehen oder stören könnte.

| # | Kandidat | Nutzen | Aufwand | Risiko | Empfehlung |
|---|---|---|---|---|---|
| A | Startvorschlag pro Person | gross | klein | klein | **Ja, zuerst** |
| B | Vorrat: «Bohne bald leer» | mittel | klein | klein | **Ja** |
| C | Automatische Sicherung im Handy | mittel | mittel | mittel | **Ja** |
| D | Bohnen-Rangliste mit «Wieder kaufen?» | mittel | klein | klein | Ja, wenn ihr oft neue Bohnen kauft |
| E | Milch bei Milchgetränken erfassen | mittel | mittel | mittel | Nur wenn ihr Milch oft verändert |
| F | Monatsübersicht (Bezüge, Kosten, Lieblingsbohne) | klein | klein | klein | Später |

### A · Startvorschlag pro Person
- **Heute:** Der Startvorschlag nimmt den besten Bezug der Bohne, egal von wem (`suggestStart` filtert nicht nach Person). Mag Paloma ihren Flat White mit 40 g und du den Espresso mit 36 g, bekommt jeder den Vorschlag des anderen.
- **Neu:** Zuerst dein eigener bester Bezug dieser Bohne, dann der beste von beiden, dann ähnliche Bohne, dann Faustregel. Die Zeile sagt dazu, woher der Vorschlag kommt («dein bester», «Palomas bester»). Gleiches für «Als Start verwenden» auf der Bohnen-Seite.
- **Nutzen:** Das Start-Rezept lernt wirklich mit, und zwar für jeden von euch. Passt direkt zum Lernmodus.
- **Risiko:** Ohne Konto («Ohne Konto weiter») zählt die gewählte Person. Keine Datenänderung, kein neues Schema.

### B · Vorrat: «Bohne bald leer»
- **Heute:** Der Vorrat (Packungsgrösse minus Dosen) steht nur auf der Bohnen-Seite. Man sieht ihn nur, wenn man dort nachschaut.
- **Neu:** Bei noch ca. 3 Bezügen erscheint in der Bohnenliste ein Hinweis «noch ca. 2 Bezüge». Optional: Feld «Shop-Link» an der Bohne, Antippen öffnet die Seite der Rösterei zum Nachkaufen.
- **Nutzen:** Ihr seid zu zweit; wer die Packung leert, merkt es spät. Dank Sync sehen es beide.
- **Risiko:** Schätzung (Ausschuss und Reinigung zählen nicht), darum «ca.». Nicht als Coach-Zeile im Bezug, damit dort weiterhin höchstens ein Hinweis steht.

### C · Automatische Sicherung im Handy
- **Heute:** Sync ist keine Sicherung. Löscht jemand eine Bohne (nach den 5 s Rückgängig), ist sie auf beiden Handys weg. Das Backup ist von Hand, die Erinnerung kommt mit Sync nur alle 30 Tage.
- **Neu:** Die App legt beim Start (höchstens einmal pro Tag) still eine Kopie der Daten im App-Speicher ab, die letzten 7 bleiben. Unter Mehr: «Frühere Stände» mit Datum, Antippen stellt wieder her (mit Bestätigung, wie «Alle Daten löschen»).
- **Nutzen:** Schutz vor dem einen Fehler, den der Sync auf beide Handys verteilt. Ihr müsst nichts tun.
- **Risiko:** Wiederherstellen ersetzt die Daten und wird an das andere Handy gesendet; das braucht den sicheren Weg aus Brief Schritt 3 (`replaceAll` + `sync.restart()`). Speicherplatz: wenige hundert KB pro Kopie. Geht die App ganz verloren (Handy kaputt), hilft das nicht; dafür bleibt der Sync.

### D · Bohnen-Rangliste mit «Wieder kaufen?»
- **Heute:** Die Bohnenliste ist nach letzter Nutzung sortiert. Welche Bohne insgesamt am besten war, sieht man nur einzeln auf jeder Bohnen-Seite.
- **Neu:** In der Bohnenliste ein Umschalter «Zuletzt · Beste» (nach Durchschnitt der besten 3 Bezüge, Filter «Ich · Beide»). Beim Archivieren eine Frage «Wieder kaufen? Ja · Nein · Vielleicht», in der Liste als kleines Zeichen.
- **Nutzen:** Hilft beim nächsten Einkauf und zeigt, welche Rösterei euch liegt.
- **Risiko:** Neues Feld an der Bohne (Schema 8 klein, beide Handys gleichzeitig aktualisieren). Wenige Bezüge pro Bohne machen die Rangliste ungenau; Bohnen mit weniger als 3 bewerteten Bezügen stehen darum separat.

### E · Milch bei Milchgetränken erfassen
- **Heute:** Bei Milchgetränken werden Milchsorte und Milchmenge schon erfasst (Sheet «Getränk und Zubereitung»). *(Korrektur nach dem Bau: Der erste Entwurf dieses Berichts sagte fälschlich, Milch werde gar nicht erfasst.)*
- **Neu:** Zusätzlich Milchtemperatur (°C) und Schaumstufe (1–8) der Barista Touch, im selben Sheet. Der nächste Bezug übernimmt sie von deinem letzten Milchgetränk.
- **Nutzen:** Lohnt sich, wenn Milch oder Stufen wechseln und ihr wissen wollt, was zur Bohne passt.
- **Risiko:** Mehr Felder im Bezug: das Tipp-Budget (Zeit und Temperatur ohne Scrollen) muss halten, darum eingeklappt. Neues Schema. `[VERIFY]` Die genauen Stufen der Barista Touch (Temperatur, Textur) müsstest du mir von der Maschine ablesen.

### F · Monatsübersicht
- **Neu:** Auf der Mehr-Seite oder im Verlauf: Bezüge pro Monat, Kosten pro Monat (aus Preis und Dosis, gibt es schon pro Bezug), Lieblingsbohne des Monats, je Person.
- **Nutzen:** Schön zu sehen, hilft aber nicht beim nächsten Bezug.
- **Risiko:** Klein. Nur Lesen aus vorhandenen Daten.

## Geprüft und verworfen
- **Foto der Packung:** Bilder passen nicht in Firestore-Dokumente (Grenze 1 MB), und Firebase Storage braucht den kostenpflichtigen Blaze-Tarif. Nur lokal gespeichert sähe Paloma es nicht. Aufwand gross für wenig Nutzen.
- **Wasser (Härte/Filter):** gehört zur Wartung, ausgeschlossen.

## Entscheid
Yannic hat am 2026-12-17 alle sechs gewählt (A–F). Umsetzung siehe `docs/entscheidungen.md`.

## Empfehlung (vor dem Entscheid)
Als erstes Paket **A + B** (beide klein, kein neues Schema, keine Gleichzeitig-Aktualisierung nötig). Danach **C**. D, E und F nur, wenn du sie im Alltag vermisst.
