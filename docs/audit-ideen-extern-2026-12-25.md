# Audit: Ideen aus ähnlichen Apps und Open-Source-Projekten (2026-12-25)

Ziel: schauen, was vergleichbare Kaffee-Apps können, und prüfen, was davon zu Barista passt. Noch nichts gebaut. Gebaut wird erst, was Yannic auswählt.

## Angeschaut

| Projekt | Art | Was auffällt |
|---|---|---|
| [Beanconqueror](https://github.com/graphefruit/Beanconqueror) | Open Source (Ionic/Angular, wie wir eine Web-App im Handy-Rahmen) | sehr umfangreich: Bohnen, Mühlen, Wasser-Rezepte, Rösten, Bluetooth-Waagen, Statistik nach Tag/Woche/Monat |
| [Crema](https://github.com/geota/crema) | Open Source (Decent-Maschine) | Rösterei-Dubletten erkennen und zusammenführen, Bezüge übereinanderlegen, Import/Export |
| [Describe Your Espresso](https://github.com/hsyhsw/de1app_plugin_DYE) | Open Source (Decent-Plugin) | Bohne und Mühle aus früher getippten Werten wählen, Werte nachträglich gesammelt korrigieren |
| [Visualizer](https://github.com/miharekar/visualizer) | Open Source (Web) | zwei Bezüge nebeneinander vergleichen, Geschmacksnetz mit 7 Dimensionen |
| [Beanstats](https://beanstats-docs.pages.dev/docs/features/beans) | App mit Doku | Einfrieren von Portionen (Gefrierzeit zählt nicht als Alter), Bohne aus Shop-Link übernehmen |
| [Burrfect](https://apps.apple.com/app/burrfect/id6444070693) | App | Bohnen-Merkliste, Erinnerungen, «Dial-in-Score», Startrezepte aus Gemeinschaftsdaten |
| [EspressoLytics](https://apps.apple.com/us/app/espressolytics/id6764899712), [Dialed In](https://apps.apple.com/app/id6759168523), [BeanTune](https://apps.apple.com/us/app/beantune-log-your-espressos/id6738580184) | Apps | Einordnung Unter/Über-Extraktion, Trend-Diagramme, Probier-Modus |

**Einordnung:** Barista ist beim Kern gleichauf oder weiter. Frische, Vorrat, Startvorschlag, Hinweis für den nächsten Bezug, Mahlgrad nach Bohnenalter, Archiv, Monatsübersicht und Sync zu zweit gibt es schon. Burrfect schreibt sogar ausdrücklich, dass es für die Mühle der Barista Touch keine Empfehlungen geben kann. Die Lücken liegen eher bei Kleinigkeiten rund um Bohnen.

## Die 7 Kandidaten

Bewertung: Nutzen und Aufwand je klein · mittel · gross. Bereits ausgeschlossene Themen (Stoppuhr, Shortcuts und Widget, Wartung und Wasser, Spiele, Testfragen, Geschmacks-Tags) sind nicht dabei.

| # | Kandidat | Vorbild | Nutzen | Aufwand | Empfehlung |
|---|---|---|---|---|---|
| G1 | Eingefrorene Bohnen | Beanstats | gross, **falls ihr einfriert** | mittel | Ja, wenn ihr einfriert |
| G2 | Rösterei und Herkunft beim Tippen vorschlagen, Dubletten zusammenführen | DYE, Crema | mittel | klein | **Ja, zuerst** |
| G3 | Zwei Bezüge vergleichen | Visualizer | mittel | klein | **Ja** |
| G4 | Merkliste «Möchte ich probieren» | Burrfect | mittel | mittel | Ja, wenn ihr oft neue Bohnen sucht |
| G5 | «Eingestellt nach X Bezügen» pro Röstung | Burrfect | klein | klein | Später |
| G6 | Erinnerung «Bezug noch bewerten» als Mitteilung | Burrfect | mittel | mittel | Nur abschaltbar, Standard aus |
| G7 | Bohne aus Shop-Link ausfüllen | Beanstats, Burrfect | klein | gross | Nein (vorerst) |

### G1 · Eingefrorene Bohnen
- **Heute:** Das Alter einer Röstung zählt ab Röstdatum durch. Wer Portionen einfriert (passt gut zu Single Dosing), bekommt zu früh «Frische lässt nach» und einen Startvorschlag, der den Mahlgrad wegen des Alters feiner stellt.
- **Neu:** Auf der Röstung «Eingefroren am …» und «Aufgetaut am …» (oder «Portion aus dem Gefrierfach» beim Bezug). Die Tage im Gefrierfach zählen nicht als Alter: Frische-Hinweis, Mahlgrad-Kurve und Startvorschlag rechnen mit dem «effektiven Alter». Vorrat im Gefrierfach wird getrennt gezeigt.
- **Risiko:** Berührt die zentrale Altersrechnung (`daysSinceRoast`, `ageShift`, `agingCurve`). Neues optionales Feld an der Röstung, beide Handys gleichzeitig aktualisieren. Gefrorene Bohnen brauchen eventuell einen etwas anderen Mahlgrad; das lernt die App nur aus euren Bezügen.

### G2 · Rösterei und Herkunft beim Tippen vorschlagen, Dubletten zusammenführen
- **Heute:** Rösterei und Herkunft sind freie Textfelder. Gross-/Kleinschreibung und Leerzeichen gleicht die App schon aus, aber «Kaffeeküche» und «Kaffeekueche» oder «Äthiopien» und «Ethiopia» zählen als verschieden. Das schwächt die «ähnliche Bohne» im Startvorschlag (`data/profile.js` vergleicht Rösterei und Herkunft wörtlich).
- **Neu:** Beim Tippen erscheinen bekannte Röstereien und Herkunftsländer zum Antippen (wie bei DYE). Unter Mehr eine kleine Liste «Röstereien»: ähnliche Namen werden erkannt und lassen sich mit einem Tipp zusammenführen (wie bei Crema, mit Rückgängig).
- **Risiko:** Klein. Zusammenführen ändert viele Bohnen auf einmal und wird an das andere Handy gesendet; darum mit Rückgängig. Kein neues Schema.

### G3 · Zwei Bezüge vergleichen
- **Heute:** «Was hat sich geändert?» vergleicht nur mit dem vorherigen Bezug.
- **Neu:** Im Bezug-Detail «Vergleichen mit …»: zum Beispiel mit dem besten Bezug der Bohne oder einem Bezug der anderen Person. Beide Bezüge stehen nebeneinander, Unterschiede sind markiert (nutzt die vorhandene Logik `changedLevers`).
- **Nutzen:** Hilft bei «Warum war der von gestern so viel besser?» und zwischen euch beiden.
- **Risiko:** Klein, nur Anzeige. Kein neues Schema.

### G4 · Merkliste «Möchte ich probieren»
- **Heute:** Eine Bohne existiert erst, wenn sie gekauft ist (Röstdatum ist Pflicht oder «unbekannt»).
- **Neu:** In der Bohnenliste ein dritter Umschalter «Merkliste»: Name, Rösterei, Shop-Link, Notiz («Tipp von …»). «Gekauft» macht daraus eine normale Bohne und fragt nach dem Röstdatum. Dank Sync sehen es beide.
- **Risiko:** Mittel. Die Datenumwandlung gibt heute jeder Bohne ohne Röstung eine Röstung «unbekannt»; Merklisten-Einträge müssen davon ausgenommen sein und dürfen nirgends als Bohne zählen (Startvorschlag, Rangliste, Zahlen). Neues optionales Feld, beide Handys gleichzeitig aktualisieren.

### G5 · «Eingestellt nach X Bezügen»
- **Neu:** Auf der Bohnen-Seite pro Röstung: wie viele Bezüge es bis zum ersten guten brauchte (Note ab 7 oder ausgewogen), im Vergleich zur Röstung davor. Zeigt, ob der Startvorschlag hilft.
- **Risiko:** Klein, nur Lesen. Bewusst als Kennzahl, nicht als Punkte oder Abzeichen (keine Spiele).

### G6 · Erinnerung «Bezug noch bewerten»
- **Heute:** Offene Bewertungen stehen als Band im Verlauf. Man sieht es nur, wenn man die App öffnet.
- **Neu:** Optional, unter Mehr einschaltbar: etwa 20 Minuten nach einem unbewerteten Bezug eine Handy-Mitteilung «Wie war dein Flat White?». Antippen öffnet direkt das Bewerten.
- **Risiko:** Kann nerven, darum Standard aus und höchstens eine Mitteilung pro Bezug. Braucht ein neues Plugin und ab Android 13 die Erlaubnis für Mitteilungen.

### G7 · Bohne aus Shop-Link ausfüllen
- **Idee:** Shop-Link einfügen, die App liest Name, Rösterei, Herkunft und Aufbereitung von der Shop-Seite.
- **Warum nicht jetzt:** Jeder Shop ist anders aufgebaut, die Erkennung wäre oft falsch, und ihr legt nur ein paar Bohnen im Monat an. Viel Aufwand für wenig Tipp-Ersparnis.

## Geprüft und verworfen
- **Bluetooth-Waage und Live-Kurven** (Beanconqueror, Crema): Die Barista Touch hat keine Schnittstelle, eine Waage habt ihr nicht erwähnt, und das Mitlaufen beim Bezug kommt der abgelehnten Stoppuhr nahe.
- **Geschmacksnetz mit 7 Dimensionen** (Visualizer, SCA): mehr Tippen pro Bezug; Tags wurden aus demselben Grund gestrichen. Note plus Regler sauer–bitter reicht für die Hinweise.
- **Getrennter Probier-Modus** (EspressoLytics): entspricht dem Oktober-Vorschlag 7, damals nicht gewählt.
- **Startrezepte aus Gemeinschaftsdaten** (Burrfect): braucht einen Server und fremde Daten; Barista bleibt privat.
- **Koffein-Zähler, Standort, Health-Anbindung** (Beanconqueror): hilft nicht beim nächsten Bezug.
- **Foto oder Etikett scannen, QR-Code teilen, NFC-Tags** (Beanstats): Fotos wurden schon verworfen (Firestore-Grenze), Teilen erledigt der Sync, NFC ist eine Art Shortcut.
- **Wasser-Rezepte, Wartungserinnerungen**: ausgeschlossen (Wartung).

## Empfehlung
Zuerst **G2 + G3**: beide klein, kein neues Schema, kein gleichzeitiges Aktualisieren nötig. **G1** lohnt sich nur, wenn ihr Bohnen einfriert; dann ist es die wichtigste Idee, weil sie die Altersrechnung korrigiert. G4 bis G6 nur, wenn ihr sie im Alltag vermisst.

## Entscheid
Yannic hat am 2026-12-25 **G2 und G3** gewählt, der Rest entfällt. Umsetzung siehe `docs/entscheidungen.md`.
