# Entscheidungen

Ein Eintrag pro Entscheid: Datum, was, warum. Neueste oben. Ältere Einträge sind aus den Projektnotizen nachgetragen.

## 2027-01-01 (Funktions-Audit 2027-q1: Abschluss übertragen)
Übertragen aus `docs/func-audit-master.md` (Pass 0 des Folgeaudits 2027-q1-2). Die Entscheide zu den Challenge-Fragen stehen schon unter 2026-12-30, die gebauten Pakete unter 2026-12-31.
- **Explizit entkräftet FM-27Q1-058 (FG-018) «Fehlermeldung beim Einlesen nennt keine Ursache»:** Es gibt fünf eigene Meldungen (`src/data/exportImport.js`, `src/data/model.js`, `de.js`). «Beschädigt» bleibt nur für den Rest. Geprüft 2026-12-30.
- **Explizit entkräftet FM-27Q1-060 (FG-029) «Rat zu WDT und Leveler widerspricht dem Entscheid»:** WDT und Leveler werden nur nicht mehr erfasst, der Leveler ist immer im Einsatz (Entscheid 2026-12-27). Der Rat bei Kanalbildung bleibt richtig. Geprüft 2026-12-30.
- **Bewusst nicht gebaut:** FM-27Q1-006 (Rückgängig bei «Nur 18 g» bleibt sofort) und FM-27Q1-070 («Geht so» bleibt grau), siehe 2026-12-30.

## 2026-12-31 (UX/UI-Audit 2027-q1: Antworten und Pakete A und B gebaut)
Antwort von Yannic auf die Fragen in `docs/audit-master.md`: «Alles andere gemäss deinen Empfehlungen umsetzen.»
- **Keine Hilfen fürs Vorlesen und keine grosse Schrift:** Ihr nutzt weder TalkBack noch eine externe Tastatur, Sprachsteuerung oder Vorlesen, und die Schriftgrösse am Handy bleibt normal. Alle Funde, die nur dabei auftreten, sind damit entkräftet und werden in künftigen Audits nicht mehr geprüft. Die Bildschirmtastatur gilt weiter.
- **Bewerten vor Frische (UM-27Q1-025):** Auf dem Bezug kommt «Bewertung offen» vor «Sehr frisch» oder «Alte Röstung». Die Frische steht ohnehin in der Bohnenzeile. ✕ blendet die Frische weiterhin für die ganze Packung aus (so gebaut seit 2026-12-25), die anderen Hinweise bis zum nächsten Bezug oder zur nächsten Bohne.
- **«Verworfen» auch beim Bearbeiten (UM-27Q1-027):** Wer «Bezug bearbeiten» mit Änderungen über «Abbrechen» oder die Zurücktaste verlässt, sieht 5 Sekunden «Verworfen» mit «Rückgängig». Ohne Änderung kommt keine Meldung.
- **Beispiele entfernen (UM-27Q1-068):** Nach der ersten eigenen Bohne bietet die Meldung «Bohne angelegt» 8 Sekunden lang «Beispiele entfernen» an. Unter Mehr bleibt es wie bisher.
- **Meldungen in der Kopfzeile (UM-27Q1-002):** Meldungen stehen oben auf der Höhe der Kopfzeile und decken nur den Titel, nicht mehr Bohne, Filter oder Zahlen. Sie sind kurz: «Bezug gespeichert» ohne Zusatzsatz, «18 g gespeichert» ohne Bohnenname.
- **Neue Bohne aus dem Tab Bohnen** lädt weiter ins Bezug-Formular (Entscheid 2026-12-16). Die Zurücktaste führt danach zurück in die Bohnen. Ebenso nach «Bezug erfassen» und «Übernehmen» auf der Bohnen-Seite.
- **Zurücktaste bei der Prüffrage** schliesst nur die Frage, der Bezug bleibt.
- **Stand merken:** Verlauf, Auswertung und Bohnenliste merken sich Filter, Bereich, Sortierung und die Scroll-Stelle beim Tab-Wechsel, solange die App offen ist. Auch Wissen und die Bohnenliste nach einer Bohnen-Seite. Die Auswertung öffnet ohne Wahl den ersten Bereich mit Inhalt.
- **«Ich · Beide»** steht nur da, wenn Bezüge der anderen Person vorkommen.
- **Bildschirmtastatur:** Ist sie offen, verschwindet die Tab-Leiste, und die Speichern-Leiste sitzt direkt darüber.
- **Plus/Minus-Felder in der Zweier-Reihe:** Der Name steht über der ganzen Zelle, «Temperatur» wird auch auf 384 px breiten Handys nie gekürzt.
- **Diagramme:** Sauer ist ein Dreieck, ausgewogen ein Kreis, bitter ein Quadrat; Yannic ein Kreis, Paloma eine Raute, in der Legende gleich. Schrift in Diagrammen mindestens 12 px auf dem Bildschirm. Achse in «Wann kippt der Geschmack?» ab einer Spanne von 1.2 in Schritten von 0.4.
- **Bedienelemente:** Umschalter 48 px hoch, die gewählte Option mit Rand in der Hauptfarbe. Schalter «aus» kräftiger (mindestens 3 : 1). ✕ beim Hinweis 48 × 48 px.
- **Später (P3, nicht gebaut):** stehen in `docs/backlog.md`, Abschnitt H.

## 2026-12-31 (Funktions-Audit 2027-q1: Paket 8 gebaut)
- **Standardrezept ohne «± 4 s»:** Der Wert wurde nie benutzt. Die App meldet die Zeit nicht, gemessen wird am Ertrag.
- **Englisch:** überall «rating» (nicht «score»), «Step {n}» für den Mahlgrad, britisch «dialled», typografische Anführungszeichen. Versionszeile «Barista» wie auf Deutsch. Glossar mit «Basket size».
- **Deutsch:** Startvorschlag «Sobald du bewertest, lernt die App mit», Einstieg «Beim nächsten Bezug ist er schon eingestellt», Profil-Texte ohne «deine» (gelten auch bei «Beide»), Rangliste «3 Noten».
- **Wissen:** Beschriftungen in normaler Schreibweise statt Grossbuchstaben.
- **Aufgeräumt:** 40 Texte, die nirgends mehr vorkamen, sind weg. Ein Test meldet künftig jeden unbenutzten Text.

## 2026-12-31 (Funktions-Audit 2027-q1: Paket 7 gebaut)
- **«Verworfen» mit «Rückgängig»:** Wer ein Fenster mit Getipptem wegwischt, mit ✕ oder der Zurücktaste schliesst, sieht 5 Sekunden lang «Verworfen». «Rückgängig» öffnet das Fenster mit allem Getippten wieder. Gilt für Bohne anlegen und bearbeiten, neue Röstung, Bewerten und Geräte. Ohne Änderung kommt keine Meldung.
- **Zurück-Knopf:** Nach einem Sprung von der Bohnen-Seite in den Verlauf oder die Auswertung steht oben links ein Pfeil zurück, wie bei der Zurücktaste.

## 2026-12-31 (Funktions-Audit 2027-q1: Paket 6 gebaut)
- **«Beste Bezüge» unter «Ich»:** nur Kaffees, die du getrunken hast, wie die Rangliste.
- **«Packung leer»** auf der Bohnen-Seite erst, wenn die Packung knapp oder leer ist. Archivieren geht sonst im Bearbeiten der Bohne.
- **Gleichnamige Bohnen:** In den Filtern steht die Rösterei dahinter, sonst das Röstdatum. Beim Umbenennen ein kurzer Hinweis, ohne Sperre.
- **Rangliste:** «Noch zu wenig Noten» sieht nicht mehr blass wie das Archiv aus; archivierte Bohnen tragen dort das Schild «archiviert».
- **Temperatur in der Auswertung:** halbe Werte runden zum Standard 0 hin (−1.5 → −1, 1.5 → 1), nicht mehr immer Richtung wärmer.
- **Geld** überall als «CHF 0.54», die Hochrechnung aufs Jahr als «CHF 420».
- **Monatsbalken:** über den Jahreswechsel steht unter dem ersten Balken und unter jedem Januar das Jahr («’27»). Vergleich zeigt Tag und Uhrzeit.

## 2026-12-31 (Funktions-Audit 2027-q1: Paket 5 gebaut)
- **Bezug nachträglich datieren:** Beim Bearbeiten gibt es die Zeile «Zeitpunkt» mit Datum, Uhrzeit und, wenn die Bohne mehrere hat, der Röstung. Ein Zeitpunkt in der Zukunft lässt sich nicht speichern. Die Tage seit Röstung rechnet die App neu.
- **Sicherungsdatei mit Handy-Einstellungen:** Sprache, Hell/Dunkel, Vibration und «Wer bist du?» kommen mit und werden beim Einlesen übernommen. Abgeglichen werden sie weiterhin nicht. Mit Konto bestimmt das Konto, wer du bist.
- **Längengrenzen:** Notizen höchstens 500 Zeichen, Name, Rösterei, Herkunft und Sorte höchstens 80. Leerzeichen am Rand fallen weg.
- **Ristretto und Lungo:** Ohne eigenen Bezug ist der Ertrag die Mitte des Fensters dieses Getränks (Ristretto 18 g → 24 g).
- Plan für die übrigen Punkte: Pakete 6 bis 8 in `docs/func-audit-master.md`.

## 2026-12-31 (Funktions-Audit 2027-q1: Paket 4 gebaut)
- **Frische:** Mittlere Röstung ist jetzt bis Tag 28 im Sweet Spot (vorher 21), danach bis Tag 42 «wird älter». So steht es auch im Wissen (Espresso 7 bis 28 Tage).
- **Wörter:** «Bezug» statt «Shot», «Abgleich» statt «Sync», «Handy» statt «Gerät» (für das Telefon), «Ertrag» statt «Ausbeute» (nur der Prozentwert heisst «Extraktionsausbeute»), «Zeit» statt «Startzeit» oder «Brühzeit», «das Ziel» statt «dein Rezept» bei den Ertrags-Hinweisen. Keine Stoppuhr im Wissen.
- **Nichts abgekürzt:** «Temperatur» ausgeschrieben; im Diagramm «Wann eine Packung am besten ist» steht «Tag» links, an der Achse nur Zahlen.
- **Einzahl:** «1 Bezug», «1 Bohne», «1 passender Begriff».
- **Kommazahlen im Wissen** mit Punkt wie in der App («1:2.5», «18.0 g»).
- **Anmelden:** Fehler ohne technischen Code; ohne Netz «Prüfe das Internet und versuche es nochmals».

## 2026-12-31 (Funktions-Audit 2027-q1: Paket 3 gebaut)
- **Sicherung einlesen mit Abgleich:** Gelöschtes bleibt gelöscht, der Text unter «Sicherung einlesen» sagt das jetzt.
- **Rückgängig:** Wird vorzeitig endgültig gelöscht (App im Hintergrund), verschwindet die Meldung mit «Rückgängig». Eine Meldung ohne Knopf verdrängt «Rückgängig» nicht mehr, sie kommt danach.
- **Zurücktaste beim Bearbeiten** wirkt wie «Abbrechen»: zurück dorthin, wo man herkam.
- **«Heute» im Verlauf** rechnet beim Zurückkommen in die App und um Mitternacht neu.
- **«Jetzt sichern»** im Bezug öffnet gleich das Teilen-Menü der Sicherung.
- **Beim Bearbeiten eines Bezugs gibt es keine «Neue Bohne»** mehr in der Bohnenauswahl (der Sprung hätte das Bearbeiten beendet).
- **Wissen ist ein Abstecher:** Zurück aus Wissen kommen das Bohnen-Formular und die offene Bohnen-Seite wieder.
- **Geräte:** Jedes Gerät hat einen Stift zum Bearbeiten, ausgemusterte stehen eingeklappt unter «Ausgemustert».

## 2026-12-31 (Funktions-Audit 2027-q1: Paket 2 gebaut)
- **Eine Rechnung pro Zahl:** «leer» heisst 0 g, «bald leer» heisst weniger als eine Dosis (`stockLow`, Feld `level`). Note einer Bohne = Durchschnitt aller Noten, einmal gerundet (`beanRating`). Kosten eines Bezugs = seine Packung × seine Dosis (`shotCost`); die Bohnenliste schreibt dazu, mit welcher Dosis sie rechnet («ca. CHF 1.04 pro 18 g»).
- **Tage** zählen überall nach Mitternacht der Handy-Uhr (`src/data/days.js`), auch «Wann nachbestellen».
- **Ertragsfenster:** Verglichen wird mit den ungerundeten Rändern, angezeigt wird auf 0,5 g gerundet. Das Band in «Wie konstant bist du?» ist dasselbe Fenster wie auf dem Bezug.
- **Auswertung:** keine Hochrechnung «aufs Jahr» ohne Kosten im Fenster; Prozent-Anteile ergeben immer 100.
- **CSV:** Verhältnis als Zahl mit Komma (Spalte «Verhältnis 1:x»), neue Spalte «Sauer und bitter zugleich», Kopf «Bewertung (1 bis 5)». In der App bleibt das Verhältnis mit Punkt (FM-27Q1-079).

## 2026-12-30 (Funktions-Audit 2027-q1: Antworten auf die Challenge-Fragen)
Fragen aus `docs/func-audit-master.md` (Pass 5C). Gebaut wird zuerst nur Paket 1; die übrigen Entscheide gelten für die späteren Pakete.
- **Sicherung einlesen mit Abgleich (FM-27Q1-003):** Gelöschtes bleibt gelöscht. Der Text sagt das ehrlich (Paket 3).
- **«Ich» bei «Beste Bezüge» (FM-27Q1-035):** nur Kaffees, die Yannic selbst getrunken hat, wie in der Rangliste.
- **Frische-Grenze (FM-27Q1-046):** Es gilt das Wissen, Espresso 7 bis 28 Tage. Der Code wird angepasst (Paket 4).
- **Bezug nachträglich datieren (FM-27Q1-062):** Ja, Datum, Uhrzeit und Packung sollen sich beim Bearbeiten ändern lassen.
- **Handy-Einstellungen in der Sicherung (FM-27Q1-057):** Sprache, Hell/Dunkel und «Wer bin ich» kommen in die Sicherungsdatei.
- **«Packung leer?» (FM-27Q1-019):** nur bei knappem Vorrat, und wenn die Packung leer ist (wie Entscheid 2026-12-23).
- **Rest der Packung (FM-27Q1-055):** heisst überall «Bezüge», nicht «Tassen».
- **Kommazahlen (FM-27Q1-079):** im Deutschen mit Punkt wie die App («1:2.5»). Das Wissen wird angeglichen.
- **Brühzeit ausserhalb 21–29 s (FM-27Q1-066):** Die App meldet das nicht. Beim Ausprobieren kommt es vor und soll möglich sein.
- **«Geht so» (FM-27Q1-070):** bleibt grau.
- **Rückgängig bei «Nur 18 g» (FM-27Q1-006):** bleibt sofort, ohne 5 s Vormerkung. Dass das andere Handy den Eintrag kurz sieht, ist in Ordnung.
- **Fenster mit Getipptem schliessen (FM-27Q1-023):** Meldung «Verworfen» mit «Rückgängig», keine Rückfrage (passt zu C1).
- **Abkürzungen in engen Diagrammen (FM-27Q1-043):** auch dort nicht abkürzen (Claudes Empfehlung, Yannic einverstanden). Passt ein Wort nicht an die Achse, kommt es in die Überschrift des Diagramms und die Achse zeigt nur Zahlen (z. B. Überschrift «Mahlgrad nach Tagen seit Röstung», Achse 0, 7, 14). Das folgt der Regel «nie abkürzen, sonst Aufbau ändern».
- **Paket 1 gebaut** (Daten und Eingaben): Doppeltipps auf «Bezug speichern» und «Nur 18 g» zählen nicht doppelt; neu gerechnete Tage seit Röstung gehen ans andere Handy; kein getipptes Röstdatum in der Zukunft; Startvorschlag sagt die richtige Richtung; «1'000», «1.000» und «CHF 24.50» werden als Zahl gelesen; gespeicherte Tage seit Röstung nie unter 0; Beispielbohne wird nicht vorgewählt und bleibt mit echten Bezügen als eigene Bohne stehen.

## 2026-12-30 (Forensisches Audit abgebrochen)
- **Audit abgebrochen** (Yannic): Der Gemini-Teil kommt nicht mehr, Pass 5 entfällt. Ab jetzt gelten die drei Playbooks in `docs/vorlagen/` (`audit-playbook.md` für UX/UI, `functional-audit-playbook.md`, `technical-audit-playbook.md`). Die offenen Funde stehen im Backlog unter G, alle «unbestätigt».
- **Entwürfe:** Wörter nie trennen (kein «Tempera-tur») und nie abkürzen. Reicht der Platz nicht, ändert sich der Aufbau (Yannic: «überhaupt nicht schön»).
- **Bewusst so, im alten Audit geprüft** (Claude, unbestätigt; nicht erneut als Fund melden, ausser der Code hat sich geändert):
  - Plus/Minus in Zweier-Reihen sehen 44 px aus, die Tippfläche ist 52 px (`styles.css`, `::after`).
  - Zahlenfelder in den Steppern sind klein, ein Tipp in die Mitte setzt aber den Fokus (`Stepper.jsx`).
  - Wertekarte der Bohnen-Seite ist flach und nicht antippbar (Regel «flach = Anzeige»). «Vorrat –» ist erklärt durch «Packungsgrösse eintragen» direkt darunter.
  - «Packungen und Frische» und der Regler sauer–bitter haben neben der Farbe auch Wörter.
  - `--crema` hell hat nur 4,46 : 1, wird aber nicht mehr als Textfarbe verwendet.
  - Speichern-Leiste und Tab-Leiste bleiben bei 130 % lesbar. Kein waagrechter Überlauf in 33 Zuständen.
  - Keine Funktion «Beträge verbergen», darum kein Privacy-Masking nötig. Vornamen und Konto-IDs im Repo: Entscheid D2.
  - Doppeltipp auf «Bezug speichern» mit gewogenem Ertrag speichert nur einmal. Zukünftige Röstung beim Bezug zeigt «Datum prüfen», der Kalender lässt kein Datum nach heute zu.
  - Kein «ß» in App-Texten (zwei Treffer im Code sind Absicht). DE und EN haben dieselben Schlüssel und Platzhalter. «Sie» im Wissen ist immer Fürwort.
  - Löschen von Bezügen und Bohnen mit Rückgängig (C1). Zurück-Weg nach Sprüngen merkt Scrollposition und offenen Bezug.
  - Tastatur: Die App wird unter Android 15 über der Tastatur kürzer (`MainActivity.java`, `ime`-Rand). In allen Fenstern bleiben die Felder sichtbar.

## 2026-12-30 (Aus alten Berichten nachgetragen)
Die alten Audit-, Brief- und Optimierungsberichte unter `docs/` wurden am 2026-12-30 gelöscht (Yannics Ja). Sie bleiben in der Git-Geschichte (letzter Stand: Commit `9ffd4c6`). Was dort entschieden, aber hier noch nicht stand, ist hier nachgetragen. Das Datum in Klammern ist der ursprüngliche Entscheid.

**Bezug-Bildschirm nach dem Audit vom 2026-12-23** (PR 19, Yannic: «Alles, A, B, C und W1»):
- **Startvorschlag nur, wenn er hilft** (A1): bei neuer Bohne oder Röstung oder wenn dein letzter Bezug dieser Röstung nicht gut war. Unbewertet zählt nicht als schlecht. «Übernehmen» und «Nein danke» gelten für diese Röstung und bleiben pro Handy gespeichert (`startWanted` in `data/coach.js`, `prefs.startOff`).
- **Alle Hinweise haben dieselbe Karte** (A2): kleine Überschrift, Aussage gross, ein Rahmen-Knopf rechts, ✕. Ein übernommener Plan zeigt die Änderung («Temperatur 0 → +1») und hat «Rückgängig».
- **Erklärung im Bewerten-Fenster** nur, solange es weniger als 5 bewertete Bezüge gibt (A3).
- **Bohnen-Seite** (B1–B3): «Bezug erfassen» als Rahmen-Knopf im Kopf; ohne Packungsgrösse zeigt die Vorrat-Kachel «Packung eintragen».
- **«Packung leer?»** (W1): Fenster mit «Wieder kaufen?» und «Neue Packung anfangen» (Preis und Grösse von der letzten Packung vorbelegt) oder «Bohne archivieren».

**Regeln fürs Weiterbauen** (Leitplanken aus dem UX-Brief vom 2026-12-16 und dem UI-Audit vom 2026-12-27; `docs/ui-standards.md` gibt es im Repo nicht):
- Neue Logik zuerst als reine Funktion in `src/data/` mit Test, erst danach in die Oberfläche.
- Neue Texte immer in `i18n/de.js` **und** `en.js` (gleiche Schlüssel, Test prüft das). Deutsch in Schweizer Schreibweise (ss, «…»).
- Daten nur über `actions.*` aus `useBarista` ändern, damit `trackChanges` die Löschmarker für den Sync setzt. Einstellungen pro Handy (`prefs`) werden nicht abgeglichen. Reiner Bildschirm-Zustand wird nie gespeichert.
- Eine Schema-Änderung braucht immer eine Migration in `model.js` und einen Test.
- Farbe nie allein: jede Bedeutungsfarbe hat zusätzlich Text, Zahl oder Symbol.
- Tippflächen mindestens 48 × 48 px, auch Links. Hauptaktion eines Bildschirms unten in der Daumenzone.
- Schrift: Fliesstext 16 px, Meta 14 px, Beschriftung 13 px, nichts unter 12 px.
- Jede neue Ebene (Fenster, Unterseite) meldet sich bei `pushLayer()` an, damit die Zurücktaste sie schliesst.
- Bausteine wiederverwenden: Symbole aus `components/Icon.jsx`, Tassen und Packungen aus `Drawings.jsx`, Aufklappen mit `Reveal.jsx`, Schalter mit `SwitchRow.jsx`, Übergänge aus `motion.js`.

**Sicherungen als eigene Dateien** (O5, Brief vom 2026-12-25, noch **nicht gebaut**; im Code gibt es kein `snapshotStore.js`). Gilt, sobald es gebaut wird:
- Schritt 1: «Zuletzt abgeglichen» höchstens einmal pro Minute speichern. Schritt 2: Die 7 Sicherungen im Handy als Dateien statt im App-Speicher, mit einmaligem Umzug. Erst bauen, wenn die Sicherungsdatei (Gerätetest T7) über 200 KB ist.
- E1: privater App-Ordner (`Directory.Data`, Unterordner `sicherungen/`), keine Berechtigung. E2: Alte Kopien erst löschen, wenn jede neue Datei geschrieben, zurückgelesen und gleich ist. E3: kein Umzug zurück nötig. E4: Der beschädigte Stand (`barista.data.broken`) bleibt, wo er ist.
- Bleibt gleich: wöchentliche Datei in «Documents/Barista», Schema, Sync. Sicherungen werden nicht abgeglichen.

**Bewusst nicht umsetzen** (gesammelt aus den Berichten, Grund in Klammern):
- Foto der Packung, Etikett scannen, Bohne aus Shop-Link ausfüllen (G7) (Bilder passen nicht in Firestore, Speicher nur mit Bezahlplan; Shops sind zu verschieden) (2026-12-17, 2026-12-25).
- Wasser (Härte, Filter, Rezepte) und Wartungserinnerungen (gehört zur Wartung) (2026-10-24, 2026-12-17).
- Handy-Mitteilungen, auch «Bezug bewerten» (G6) und «Packung bald leer» (stört; steht schon in der App) (2026-12-23, 2026-12-25).
- G1 eingefrorene Bohnen, G4 Merkliste «Möchte ich probieren», G5 «Eingestellt nach X Bezügen» (2026-12-25, Yannic wählte nur G2 und G3).
- Koffein-Zähler, Standort, Health-Anbindung, Extraktionsgrad (TDS, braucht ein Refraktometer) (2026-12-25, 2026-12-27).
- «Wann gibt es Kaffee?» (Wochentag, Uhrzeit), Serie, Lieblinge: nicht wieder aufnehmen (2026-12-23, bestätigt 2026-12-25).
- Geschmacksnetz mit mehreren Dimensionen, getrennter Probier-Modus, Startrezepte aus fremden Daten (Barista bleibt privat), NFC-Sticker, QR-Code, Bezug als Bild teilen (2026-12-25).
- Stopp nach Gewicht, Live-Kurven, Sprachausgabe (kommt der abgelehnten Stoppuhr nahe). Die Bluetooth-Waage F1 bleibt davon getrennt geparkt (2026-12-25).
- Kein Rückgängig nach «Bezug speichern» (Bearbeiten im Verlauf reicht) (2026-12-25).
- Navigation (2026-12-23, Yannic: «Verworfenes bleibt verworfen»): kein eigener Bildschirm für einen Bezug (Fenster reicht), keine Seite pro Röstung, kein «Nochmal so» an jedem Bezug (keine weitere Quelle für vorbelegte Werte), keine Geräte- oder Personen-Seite, keine antippbaren Punkte im Mahlgrad-Diagramm (zu klein), kein Wischen zum Löschen, kein Herunterziehen zum Aktualisieren, kein Sprung aus dem halb ausgefüllten Bezug zur Bohnen-Seite.
- Nicht vereinfachen: «Nur 18 g» an zwei Orten, «Packung leer?» und «+ Neue Röstung» passen je zu einer anderen Situation (2026-12-25).
- Später, nicht jetzt: Suche in den Bohnen (erst bei vielen Bohnen) (2026-12-17); targetSdk 36 und vorhersagende Zurück-Geste (erst beim nächsten Capacitor-Update, nur für den Play Store nötig) (2026-12-25).

## 2026-12-27 (Für wen? und Auswertung neu)
- **«Für wen?»** im Getränk-Fenster: *Für mich · Für Paloma · Von Paloma*. Ein Bezug kennt jetzt `maker` und `drinker` (`data/who.js`), gespeichert nur, wenn sie von `authorId` abweichen. Alte Bezüge brauchen keine Umrechnung. Nach dem Speichern gilt wieder «für mich».
- **Wer zählt wo:** Noten, Tassen und Kosten beim Trinker, Einstellungen, Rezept und Hinweise beim Macher. Bewerten soll, wer getrunken hat; ohne Abgleich, wer erfasst hat.
- **Auswertung, Einstellen:** Dein Rezept, So reagiert dein Ertrag, Wann kippt der Geschmack, Wie konstant bist du, Einstellweg. Ersetzt «Wo deine guten Bezüge liegen» und «Was hat gewirkt?». Die Wiederholbarkeit zieht von der Bohnen-Seite hierher.
- **Geschmack:** Wann eine Packung am besten ist (ab dem ersten «Gut», gegen den Schnitt derselben Packung, ab 4 Packungen), Temperatur pro Röstgrad (ab 3 Bohnen), Welche Bohne wofür, Lohnt sich die Bohne. Noten als Anteil «Sehr gut» oder «Top» statt als Durchschnitt, weil der Durchschnitt fast immer «Gut» oder «Sehr gut» hiess.
- **Verbrauch:** Was trinken wir, Wann nachbestellen, Tassen und Ausgaben in einer Karte mit Umschalter.
- **Gestrichen:** Notenverlauf, «Wie schmeckt es?», Röstgrad- und Aufbereitungs-Vergleich, Milch pro Woche.
- Keine Nummern und möglichst keine Erklärtexte auf den Karten (Wunsch Yannic).

## 2026-12-27 (Neues Aussehen)
- **Neues Aussehen in fünf Paketen** (`docs/audit-ui-2026-12-27.md`, Yannic: «Alles, Paket 1 bis 5»). Farben und Schriften bleiben.
  - **Paket 1, Fundament (gebaut):** Alle Symbole kommen aus `components/Icon.jsx`, keine Textzeichen mehr (▼ ✎ ✕). Gesperrte Knöpfe sind überall grau. Gewählt heisst überall: zarte Fläche und Rand in der Hauptfarbe. Umschalter füllen ihre Breite, die helle Fläche gleitet (`--seg`, im Dunkeln heller statt dunkler).
  - **Fenster:** Schliessen über ✕, Ziehen, Hintergrund oder Zurücktaste. «Abbrechen» unten entfällt, unten steht nur noch die Hauptaktion. Fenster hängen direkt am `body`, damit sie beim Seitenwechsel ruhig bleiben.
  - **Übergänge:** `components/motion.js` bewegt nur die Teile einer Seite, nie die feste Speichern-Leiste. Alles unter 0,4 s und aus, wenn das Handy Bewegungen reduziert.
  - **Meldungen** erscheinen oben und verdecken keine Zahlen mehr.
  - **Paket 2, Bezug (gebaut):** Drei Karten (Bohne und Getränk, Einstellungen, Ertrag), danach Bewertung und Notiz. Runde Plus/Minus, Name und Zahl in der Mitte. Tassen und Packungen kommen aus `components/Drawings.jsx`; die Packungsfarbe ergibt sich aus der ID der Bohne, es wird nichts gespeichert.
  - **Hinweis auf dem Bezug:** Werte kurz («Stufe 10 · +1 · 25 s», +1 = Temperatur), darunter ein kurzer Grund. Die ausführliche Erklärung steht hinter dem Antippen.
  - **Bewerten:** Zuerst die Note, dann der Regler (antippen oder ziehen). «Sauer und bitter zugleich» ist ein Schalter. Das Schild «Faustregel» beim Rat entfällt, die Erklärung steht unter «Warum?».
  - **Paket 3, Verlauf (gebaut):** Eine Karte pro Tag mit «Heute» und «Gestern». Die Note steht als Wort auf einem Schild (`RatingBadge.jsx`), Farbe von Rostrot bis Grün. Dieselbe Zeile (`ShotRow.jsx`) gilt für «Beste Bezüge». Der Geschmack steht in der Zeile nur, wenn er nicht ausgewogen war.
  - **«Wartet auf Bewertung»:** Für Bezüge von heute nur in der Zeile («wartet»), das Band oben meldet nur noch ältere.
  - **Vergleich:** Zeigt zuerst nur, was anders ist. Gleiche Werte sind zugeklappt, «Zubereitung» erscheint nur bei alten Bezügen mit WDT oder Leveler.
- **Paket 4, Bohnen und Formulare** (Punkte 25 bis 30). Liste: Packung in der Farbe der Bohne, Note als Wort, Vorrat als Balken. Bohnen-Seite: Packung gross, vier Werte in einer Karte, ein Hauptknopf; «Zurück» und «Bearbeiten» stehen in der Kopfzeile. Alles Weitere sind Zeilen in einer Karte (`FoldRow`, `GoRow`). Formulare: Gruppen in Karten, Beispielwerte statt «–», Archivieren und Löschen als Zeilen am Ende. «Wieder kaufen» steht in der Liste nur noch bei archivierten Bohnen.
- **Paket 5, Auswertung, Mehr, Wissen, Start** (Punkte 31 bis 40). Personenfarben im Dunkeln: Yannic Karamell, Paloma ruhiges Blau. Noten in der Auswertung stehen als Wort statt als Durchschnittszahl, Prozente unter dem Balken (`ShareBar`). «Was hat gewirkt?» sagt «hilft» oder «lieber nicht» erst ab 60 %, sonst «unklar». Monatsbalken erst ab zwei Monaten. «Mehr» ist eine Liste mit Unterseiten (`SubPage`, Titel und «Zurück» in der Kopfzeile). «Alle Daten löschen» fehlt weiterhin, solange der Abgleich läuft. Wissen: vier Gruppen, kein Tab leuchtet. Leere Seiten: eine Zeichnung, ein Satz, ein Knopf.

## 2026-12-27 (Milchgetränke bewerten)
- **Bei Milchgetränken nur die Note.** Regler und «Sauer und bitter zugleich» erscheinen erst mit dem Schalter «Espresso pur probiert» (`shot.pure`). Grund: Milch dämpft sauer und bitter, Proteinmilch ist selbst süss und hebt die Note.
- **Hinweis bei Milch ohne «pur probiert»** kommt nur aus dem Ertrag.
- **Lernen:** Bester Bezug, Startvorschlag und die Diagramme «Einstellen» nehmen zuerst Bezüge mit verlässlichem Geschmack (Espresso, Americano, Ristretto, Lungo, pur probiert). Milchgetränke mit nur einer Note zählen, wenn es zu wenig andere gibt. Americano bleibt wie Espresso.

## 2026-12-27 (Auswertung)
- **Eigener Tab «Auswertung»** (Wunsch Yannic): fünf Tabs. Bereiche Einstellen (pro Bohne), Geschmack, Verbrauch. Ersetzt die Seite «Zahlen» hinter dem Symbol im Verlauf und weicht B1 (Auswertung nur in der Bohnen-Seite) auf. Die Bohnen-Seite behält Mahlgrad-Kurve, Wiederholbarkeit und Tendenzen und verlinkt in die Auswertung.
- **Diagramme 8 bis 11, 13, A und B jetzt gebaut**, nicht erst nach dem Daten-Audit. Jedes erscheint erst ab einer Mindestmenge (`data/analysis.js`, MIN).
- **Wissen «Die Getränke»** als eigenes Kapitel, die kurze Liste im Kapitel Espresso fällt weg.

## 2026-12-27 (Alltags-Audit)
Entscheid Yannic nach `docs/audit-2026-12-alltag.md`: «Alles gemäss Empfehlung».
- **Note in fünf Wörtern** (Schlecht · Geht so · Gut · Sehr gut · Top) statt 1–10. Gut ab «Gut». Alte Noten werden umgerechnet (1–3, 4–5, 6–7, 8–9, 10), Schema 8. Ersetzt den Entscheid vom 2026-10-23.
- **Chip «Sauer und bitter zugleich»** neben dem Regler. Hinweis: Puck, nicht Mahlgrad.
- **Americano** als Getränk, ohne Wassermenge (Wasser kommt aus dem Kocher, mal vor, mal nach dem Espresso).
- **WDT und Leveler werden nicht mehr erfasst:** Leveler immer, WDT selten, mit der nächsten Mühle gar nicht. Ersetzt «erfasst werden nur WDT und Leveler» vom 2026-10-23.
- **Lernen nur aus derselben Getränke-Gruppe und Mühle.** Gedächtnis beim Hinweis und «Ertrag wandert» laufen über die bestehende Hinweis-Zeile.
- **Wenig Hinweistexte:** Yannic will nicht überall Erklärungen. Neue Funktionen kommen ohne zusätzlichen Text aus.
- **Diagramme 8–11, 13 und Wissen-Reihenfolge erst nach 2–3 Wochen echter Nutzung** (Daten-Audit).

## 2026-12-25 (Optimierung)
Entscheid Yannic nach `docs/optimierung-2026-12-25.md` und dem neuen `docs/backlog.md`: alles nach Empfehlung, mit diesen Abweichungen.
- **Bauen:** O1 bis O8 (O5 nach den schnellen Fixes). Reihenfolge im Backlog.
- **D4 neu gewählt:** In der App selbst wählen, ob sie hell oder dunkel ist, unabhängig vom Handy (Auswahl «Wie Handy · Hell · Dunkel», Standard «Wie Handy»). Ersetzt die Empfehlung «Nein».
- **D3:** Wissen bleibt auf Englisch gepflegt («unbedingt»). Jede Textänderung in `knowledge/de.js` auch in `en.js`.
- **D1:** Branch-Schutz einschalten, solange das Repo öffentlich ist. **D2:** Vornamen und Konto-IDs bleiben im Repo.
- **F1 Bluetooth-Waage: warten.** Keine passende Waage vorhanden; die Mahlkönig-Waage läuft über WLAN und die Hersteller-Cloud, nicht über Bluetooth. Gebaut wird erst, wenn eine unterstützbare Waage (z. B. Decent, Bookoo, Acaia, Felicita) da ist; dann als Einstellung unter Mehr → Geräte. Nicht vorab blind einbauen, weil es sich ohne Waage nicht testen lässt.
- **Nicht:** F2 Widget («brauche ich nicht»), D5 Test-APK mit festem Schlüssel (Test-App wird nicht benutzt).

## 2026-12-25 (Schnelleingabe und Diagramme)
Entscheid Yannic nach `docs/audit-2026-12-verbrauch.md`: A1 und B1 bis B4 bauen. A2 (Packung nachwiegen) **nicht**, weil die Packung selbst auch Gewicht hat.
- **«Nur 18 g»** neben «Bezug speichern» und auf der Bohnen-Seite: speichert sofort einen Bezug mit `quick: true`, nur mit Bohne, Packung, Dosis, Getränk, Person und Zeit. 5 s «Rückgängig». Im Bezug gilt die Dosis aus dem Formular, auf der Bohnen-Seite die aus dem Standardrezept.
- **Zählt** für Vorrat, Kosten, Tassen und Frische-Anteile, **nie** für Startvorschlag, Hinweise, Vorlage, Vergleich, Kurven, Noten oder «Noch bewerten» (`fullShots` in `data/quick.js`).
- **Verlauf:** eine graue Zeile pro Tag, aufklappbar. Ein Eintrag lässt sich löschen oder «Zum Bezug ergänzen».
- **Diagramme auf «Zahlen»** (`data/trends.js`): Tassen und Ausgaben pro Monat (gestapelt nach Person, Balken antippbar), Packungsdauer mit Frische-Anteilen, Ø Note pro Monat. Kosten rechnen nach verbrauchten Bohnen, nicht nach Einkauf.
- **Abweichung vom Audit:** Der Anteil ab Note 7 steht als Text statt als zweite Linie, weil zwei Skalen in einem Diagramm in die Irre führen.
- Auf «Zahlen» heisst es jetzt «Tassen» statt «Bezüge». CSV hat neu die Spalte «Art».
- Kein neues Schema. **Beide Handys gleichzeitig aktualisieren:** Ein alter Build zeigt «Nur Verbrauch» als leeren, unbewerteten Bezug.

## 2026-12-25 (Ideen aus ähnlichen Apps)
Entscheid Yannic nach `docs/audit-ideen-extern-2026-12-25.md`: G2 und G3 bauen, G1 und G4 bis G7 nicht.
- **G2 Rösterei und Herkunft:** Unter den Feldern im Bohnen-Formular stehen bekannte Namen zum Antippen (häufigste zuerst, gleich gemeinte Schreibweisen nur einmal). Gleich gemeint heisst: gleich ohne Gross/Klein, Akzente und Umlaut-Schreibweise, ein Tippfehler bei Namen ab 6 Zeichen (nicht bei Nummern), und bei der Herkunft dasselbe Land in Deutsch, Englisch oder Landessprache. Unter Mehr erscheint «Doppelte Namen» nur, wenn es solche gibt: Schreibweise wählen, «Alle als …», mit Rückgängig. Logik in `data/names.js`.
- **Ähnliche Bohne:** Der Startvorschlag zählt bei der Herkunft jetzt das Land (vor dem ersten Komma), auch in anderer Sprache. «Äthiopien, Guji» und «Ethiopia, Yirgacheffe» gelten als gleiche Herkunft. Rösterei und Sorte ohne Akzente und Umlaut-Schreibweise.
- **G3 Bezüge vergleichen:** Im Bezug-Detail «Mit anderem Bezug vergleichen». Vorgewählt ist der beste Bezug der Bohne, ausser dieser ist mindestens so gut, dann der davor. Nur Bezüge derselben Bohne. Abweichende Werte sind hinterlegt, darunter die Stellgrössen-Zeile. Logik in `data/compare.js`.
- Kein neues Schema.

## 2026-12-23 (Verbindungen)
Entscheid Yannic nach `docs/audit-2026-12-unterseiten.md`: V1 bis V3 bauen, keine neue Seite.
- **Sprünge zwischen Verlauf und Bohnen-Seite:** Bohne im Bezug-Detail, Kachel «Bezüge» und «Beste Bezüge» sind antippbar. Zurück führt an die gleiche Stelle (`trail` in `App.jsx`).
- **Regel für die Oberfläche:** Was wie ein Knopf aussieht, ist einer. Kachel mit Rahmen und › führt irgendwohin, reine Anzeige ist flach.
- Kein neues Schema.

## 2026-12-23 (Umbau 2: Aufräumen)
Entscheid Yannic: «alles nach deiner Empfehlung» (Vorschlag nach `docs/audit-2026-12-gesamt.md`).
- **Rezept pro Bohne gestrichen** (P1): Es stand neben dem Startvorschlag und schaltete ihn ab. Der Start kommt jetzt nur noch vom besten Bezug, mit Mahlgrad nach Bohnenalter. Auf der Bohnen-Seite lädt «Als Start verwenden» genau diese Werte. Ein früher gespeichertes Rezept bleibt unbenutzt in den Daten. Das Standardrezept unter Mehr bleibt.
- **Bewerten wirkt überall gleich** (P2): Nach jeder Bewertung entsteht der Vorschlag für den nächsten Bezug automatisch (`planAfterRating` in `data/plan.js`), der Knopf «Für den nächsten Bezug übernehmen» entfällt. Nur dein jüngster Bezug der Bohne zählt. War er ausgewogen, verschwindet ein alter Vorschlag.
- **«Zahlen» und Monate sind eine Seite**: Serie, Lieblinge, «Wann gibt es Kaffee?» und der bohnenübergreifende Sweet Spot sind weg, weil daraus nichts folgt.
- **Bohne mit Bezügen löschen** geht erst im Archiv (P4). Ohne Bezüge weiterhin sofort.
- **Weniger Doppeltes**: «Wieder kaufen?» wählt man im Fenster «Packung leer?» (bei archivierten Bohnen auf der Bohnen-Seite), «Packung leer?» erscheint nur bei knappem oder unbekanntem Vorrat, «+ Neue Röstung» steht nicht mehr im Bearbeiten-Fenster, das Kürzel im Verlauf nur bei Bezügen der anderen Person, das Sieb nur noch in den Daten.
- **Nur Hochformat** (U1): Im Querformat blieb zu wenig Platz über der Speichern-Leiste.
- Kein neues Schema.

## 2026-12-23 (Umbau 1: Daten sicher)
Entscheid Yannic: «alles nach deiner Empfehlung» (Vorschlag nach `docs/audit-2026-12-gesamt.md`).
- **Ladefehler überschreibt nichts mehr** (R1): `storage.load` liefert bei einem Fehler keine leeren Daten mehr, sondern `error`. Die App speichert und synchronisiert dann nicht und zeigt `LoadErrorScreen`: Daten sichern, neu starten, mit einer Sicherung im Handy oder leer weitermachen. Der beschädigte Stand bleibt unter `barista.data.broken`. Danach lädt der Sync zuerst alles vom Server.
- **Neuere Daten in älterer App** (R6): Die App lädt sie nicht und bittet um ein Update. Gilt auch beim Einlesen einer Sicherung. Einträge vom anderen Handy tragen keine Versionsnummer, darum weiterhin beide Handys gleichzeitig aktualisieren.
- **Sicherung mit einem Knopf** (R2): «Sicherung speichern» öffnet direkt das Teilen-Menü, die Textansicht mit «Kopieren» ist weg. Abbrechen zählt nicht als Sicherung. In der App heisst es überall «Sicherung» statt «Backup».
- **Gleiches Röstdatum** (R5): Das Fenster sagt, dass es die Röstung schon gibt, und bietet «Als zweite Packung anlegen» an. Preis und Packungsgrösse werden auch vom Bezug aus vorbelegt.
- **Datei ausserhalb der App** (N1): Einmal pro Woche schreibt die APK eine Datei nach «Documents/Barista», die letzten 4 bleiben. Der Ordner übersteht das Deinstallieren. Ohne Berechtigung ab Android 11; auf älteren Geräten steht unter Mehr, dass es nicht klappt. Mit Sync ersetzt sie die Erinnerung, ohne Sync nicht. `[AM GERÄT]` noch nicht geprüft.
- Kein neues Schema.

## 2026-12-17 (UI-Pakete, Diagramme, Zahlen)
- **Alle drei UI-Pakete aus `docs/audit-ui-2026-12-17.md` umgesetzt** (Entscheid Yannic: «alles umsetzen»), im selben PR wie der Startvorschlag nach Alter. Sheets: ohne Speichern nur ✕, mit Eingabe «Abbrechen · Speichern». Hinweiskarte: Werte gross, nur «Bezug speichern» ist voll gefärbt.
- **Diagramme:** Eine Alterungskurve (`agingCurve`) für Diagramm, Text und Startvorschlag; Richtung der Mühle beachtet; Einheit «pro Woche»; Streuung als Stichprobe (n−1).
- **Neue Seite «Zahlen»** (Verlauf → Balken-Symbol): Auswertungen aus vorhandenen Daten, kein neues Schema, nichts wird synchronisiert.
- **Mehr:** Geräte, Standardrezept, Backup und Daten sind eingeklappt, Sprache, Vibration und Einstieg in einer Karte «Einstellungen». Die Wissen-Karte entfällt (das Buch oben rechts führt dorthin).

## 2026-12-17 (Startvorschlag nach Bohnenalter)
- **Startvorschlag beachtet das Bohnenalter** (Entscheid Yannic nach dem Barista-Audit). War der beste Bezug bei einem anderen Alter der Bohne (Tage seit Röstung) als heute, passt der Vorschlag den **Mahlgrad** an. Ältere Bohne → feiner, frischere → gröber.
  - Gibt es für die Bohne eine eigene Mahlgrad-Kurve (Bohnen-Seite, ab 4 guten Bezügen über 6 Tage), rechnet die App damit, höchstens 7 Tage über die gemessene Spanne hinaus. Zeigt die Kurve kaum Veränderung, bleibt der Mahlgrad gleich.
  - Sonst Faustregel: ab 7 Tagen Unterschied 1 Stufe pro 10 Tage, höchstens 2. Insgesamt höchstens 3 Stufen, immer in den Grenzen der Mühle.
  - Gilt für «dein bester Bezug», den der anderen Person und die ähnliche Bohne (dort immer Faustregel). Nicht für die Faustregel nach Röstgrad und nicht für ein gespeichertes Rezept der Bohne (das bleibt, wie du es gespeichert hast).
  - Die Coach-Zeile sagt es («Dein bester Bezug, 1 Stufe feiner: Stufe 13 …»), «Wie kommt das?» erklärt Alter damals und heute. Temperatur und Zeit bleiben unverändert. Röstung ohne Datum: keine Anpassung.
  - Logik `ageShift` in `data/profile.js`, Tests in `data/__tests__/ageStart.test.js`.

## 2026-12-17 (Erweiterungen)
- **Alle sechs Erweiterungen aus `docs/audit-features-2026-12.md`** (Entscheid Yannic: «alle umsetzen»). Logik in `data/extras.js` (mit Tests), Startvorschlag in `data/profile.js`.
  - **A Startvorschlag pro Person:** zuerst dein bester Bezug der Bohne, dann der der anderen Person («Wie Palomas bester Bezug …»), dann ähnliche Bohne (zuerst deine Bezüge), dann Faustregel. Auch die Vorlage des Formulars (Getränk, Mahlgrad, Milch) kommt zuerst aus deinem letzten Bezug. Das gespeicherte Rezept einer Bohne gilt weiter für beide.
  - **B Vorrat:** Reicht die aktuelle Packung noch für höchstens 3 Bezüge, steht in der Bohnenliste «noch ca. 2 Bezüge» und auf der Bohnen-Seite «Zeit, nachzukaufen». Neues optionales Feld **Shop-Link** (Bohne bearbeiten → Details); auf der Bohnen-Seite öffnet «Im Shop nachkaufen» ihn im Browser des Handys. Nur http(s), ohne Schema wird https ergänzt. Bewusst keine Coach-Zeile im Bezug (dort bleibt höchstens ein Hinweis).
  - **C Sicherung im Handy:** Beim Start, höchstens etwa einmal pro Tag (20 h), legt die App still eine Kopie von Bohnen, Bezügen und Geräten ab (ohne Beispieldaten), die letzten 7 bleiben (Schlüssel `barista.snapshots`, wird nicht synchronisiert). Mehr → Backup → «Frühere Stände» zeigt, was heute fehlt, und «Zurückholen» bringt **nur Fehlendes** zurück, mit neuem Zeitstempel. So gewinnt es beim Abgleich gegen den Löschmarker und erscheint auch auf dem anderen Handy wieder. Vorhandenes wird nie überschrieben. Bestätigung mit zweitem Tipp.
  - **D Rangliste und «Wieder kaufen?»:** Bohnenliste mit Umschalter «Zuletzt · Beste». «Beste» sortiert nach Durchschnitt der besten 3 Noten (ab 3 Noten, Archiv inklusive, Filter «Ich · Beide»); Bohnen mit weniger Noten stehen darunter. Auf der Bohnen-Seite «Wieder kaufen? Ja · Vielleicht · Nein» (Feld `rebuy`), in der Liste als kleines Schild.
  - **E Milch:** Bei Milchgetränken zusätzlich Milchtemperatur (40–77 °C) und Schaumstufe (1–8) der Barista Touch (Felder `milkTemp`, `milkFroth`). Bereiche `[ANNAHME]` nach Testbericht (110–170 °F, 8 Schaumstufen): an der Maschine prüfen. Alte Bezüge bekommen beim Bearbeiten keine erfundenen Werte.
  - **F Monatsübersicht:** Verlauf → «Monatsübersicht»: pro Monat Anzahl, Kosten (nur wo Preis und Packungsgrösse bekannt, sonst mit *), Ø Note, meistgenutzte Bohne, bester Bezug. Folgt dem Filter «Ich · Beide».
  - **Kein neues Schema** (alle Felder optional). Trotzdem **beide Handys gleichzeitig aktualisieren**: Ein alter Build kennt die neuen Felder nicht und könnte sie beim Bearbeiten eines Bezugs verlieren.

## 2026-12-17
- **Haptik** (Entscheid Yannic nach `docs/audit-2026-12-nachpruefung.md`). Kurzes Vibrieren bei «Bezug speichern» und «Bewertung speichern» (Erfolg), beim Tippen auf «Rückgängig» (leicht) und wenn Plus/Minus die Grenze eines Zahlenfelds erreicht (mittel). Plugin `@capacitor/haptics`, Logik in `platform/haptics.js`. Abschaltbar unter Mehr → «Vibration» (pro Handy, Standard an). Ersetzt das bisherige `navigator.vibrate`, das in der APK ohne Berechtigung nichts tat.
- **Feinschliff nach der Nachprüfung** (`docs/audit-2026-12-nachpruefung.md`). Plus/Minus der Zahlenfelder 48 px breit (Material-Minimum); auf Handys unter 380 px in Zweier-Reihen 44 px, in Karten und Sheets 40 px, damit Zahl und Einheit nicht abgeschnitten werden. Tippbare Karten und Zeilen werden beim Drücken kurz dunkler. Bohnenzeile beim Bezug: Name hat Vorrang, «Wechseln» steht auf Handys (unter 480 px) nur noch als ▾ (vorher unter 400 px), unter 380 px fällt das Frische-Wort weg (Tage und Farbpunkt bleiben, Warnungen kommen weiter als Hinweiszeile). Vorlese-Texte an den sichtbaren Text angeglichen.

## 2026-12-16
- **Bewerten und Röstdatum** (Brief Schritt 10, Audit 2.12, 2.13, Röstdatum «unbekannt»).
  - **Bewerten mit Regler oder Note:** «Bewertung speichern» geht, sobald der Regler sauer–bitter **oder** die Note gesetzt ist. Ein Bezug nur mit Regler gilt als bewertet (nicht mehr unter «Noch bewerten»), im Verlauf steht statt der Note «–». Ohne Regler gibt es wie bisher keinen Hinweis für den nächsten Bezug.
  - **Formular bleibt beim Tab-Wechsel:** Das Bezug-Formular bleibt geladen, auch beim Wechsel zu Verlauf, Bohnen und Mehr. Ein angefangenes **Bearbeiten** bleibt ebenfalls offen, bis du speicherst oder abbrichst; das neue Formular wartet daneben. Darum keine Rückfrage beim Verlassen nötig. Nur «Als Start verwenden» und eine neu angelegte Bohne laden ausdrücklich eine Bohne ins neue Formular.
  - **Röstdatum «unbekannt»:** Pflicht bleibt, aber neben dem Datum gibt es den Schalter «Röstdatum unbekannt» (Formular und «+ Neue Röstung»). Dann: kein Frische-Hinweis, beim Bezug «ohne Datum», Bezüge nicht in der Mahlgrad-Kurve. Eine Röstung ohne Datum zählt nach dem Tag, an dem sie erfasst wurde.
  - **Schema 7:** Röstung ohne Datum = `roastDate: null`. Die Migration ändert bestehende Daten nicht (Test: kompletter Schema-6-Stand bleibt gleich); nur leere Daten werden zu `null`, und eine Bohne ganz ohne Röstung bekommt eine Röstung «unbekannt».
  - **Beide Handys gleichzeitig aktualisieren.** Ein alter Build zeigt eine Röstung ohne Datum als «Invalid Date» und verlangt beim Bearbeiten ein Datum. Abstürzen sollte er nicht.
- **4 Tabs und Bohnen-Seite** (Brief Schritt 9, Entscheid B1, Audit 2.8, 2.16, 2.17).
  - Der Tab «Auswertung» ist weg. Alles daraus steht auf der neuen **Bohnen-Seite** (Bohne antippen): Frische mit Sweet Spot «bis ca.», Vorrat, Rezept mit «Als Start verwenden», bestes Ergebnis und Top 3, Mahlgrad über Ruhezeit, Wiederholbarkeit, Tendenzen, Röstungen mit «+ Neue Röstung». Filter «Ich · Beide».
  - Die Seite ist zum **Lesen**. Ändern nur über «Bearbeiten» oben rechts (Formular-Sheet, ohne Bohnenprofil). Rezept speichern, ersetzen und entfernen sitzt jetzt auf der Seite statt im Formular. Zurücktaste schliesst die Seite.
  - «Als Start verwenden» (mit Rezept) bzw. «Bezug erfassen» (ohne) wechselt zum Bezug und lädt diese Bohne.
  - Bohnenliste nach **letzter Nutzung** sortiert (wie die Auswahl beim Bezug), Karten nur noch Name, Frische, Rösterei, Anzahl, Kosten. «+ Neue Bohne» unten in der Daumenzone.
  - Verlauf: Filter «Ich · Beide» statt YZ/PG-Chips, Bohnen-Auswahl als Sheet (lange Namen ganz lesbar). Oben «Noch bewerten (n)» mit deinen offenen Bezügen, Antippen öffnet direkt das Bewerten. Filter ohne Treffer zeigt «Filter aufheben».
- **Rückgängig beim Löschen** (Brief Schritt 8, Entscheid C1, Audit 2.7).
  - Bezug und Bohne werden mit **einem Tipp** gelöscht, ohne Rückfrage. Unten erscheint 5 s lang «Bezug gelöscht · Rückgängig» bzw. «Bohne und 3 Bezüge gelöscht · Rückgängig». «Rückgängig» stellt alles wieder her.
  - Technisch wird nur **vorgemerkt** (`data/pendingDelete.js`): Die Bildschirme blenden den Eintrag aus, die gespeicherten Daten bleiben gleich. Erst nach 5 s, beim nächsten Löschen oder wenn die App in den Hintergrund geht, wird wirklich gelöscht. Erst dann sendet der Sync den Löschmarker. Wer innert 5 s «Rückgängig» tippt, hat beim anderen Handy also nie etwas ausgelöst.
  - Der Lösch-Knopf der Bohne zeigt die Anzahl («Mit 3 Bezügen löschen»), damit vor dem Tippen klar ist, was mitgeht.
  - «Alle Daten löschen» behält die Bestätigung (dort gibt es kein Rückgängig).
- **Identität und Sync-Status** (Brief Schritt 7, Audit 2.5, 2.10).
  - **Konto = Person:** Wer sich anmeldet, ist über sein Konto als Person bekannt (`sync/accounts.js`, `personForUid`). Die Frage «Wer bist du?» und die Profil-Karte unter Mehr gibt es nur noch ohne Anmeldung (Web-Vorschau oder «Ohne Konto weiter»). Ein unbekanntes Konto fällt auf die bisherige Wahl zurück. Ein Test prüft, dass dieselben Konto-IDs in `firestore.rules` stehen.
  - **Sync-Punkt im Kopf:** Wolke mit Ausrufezeichen und rotem Punkt, nur wenn der letzte Kontakt zum Server über 24 h her ist **und** der Abgleich gerade klemmt (Fehler, abgemeldet oder eine Minute nach dem Start noch kein Kontakt). Wer die App zwei Tage nicht geöffnet hat, sieht beim Start also keinen Punkt. Antippen führt zu «Mehr»; dort steht «Konto und Abgleich» jetzt zuoberst, mit Hinweis.
  - «Zuletzt abgeglichen» zählt nur noch echten Kontakt zum Server (vorher auch Daten aus dem Zwischenspeicher des Handys, also auch offline).
  - **«Ohne Konto weiter (nur dieses Handy)»** auf dem Anmelde-Bildschirm. Unter Mehr steht dann «Anmelden». Abmelden führt wie bisher zum Anmelde-Bildschirm.
- **Farben, Schrift, Zahlen** (Brief Schritt 6, Audit 2.6, 2.14, 2.15). Optik des Themes bleibt, nur die Bedeutungsfarben ändern sich:
  - Löschen/Fehler im hellen Modus **rostbraun** `#8c2a00` (Hintergrund `#f6e0d3`) statt Rot, damit «Endgültig löschen» nicht wie «Bezug speichern» (Kirschrot) aussieht. Lösch-Knöpfe haben zusätzlich ein **Papierkorb-Symbol**. Dunkel unverändert.
  - «Zu frisch» (noch warten) ist jetzt **gelb** (Warnfarbe) statt rot. «Alt» bleibt Fehlerfarbe.
  - Regler «bitter» im Dunkeln **neutral** `#8a7868` statt Karamell, damit es nicht wie «ausgewählt» aussieht. Hell unverändert.
  - Feldbeschriftungen 13 px, fett, **normal geschrieben** statt in Grossbuchstaben (auch die Tagestitel im Verlauf). Nichts mehr unter 12 px (Kürzel YZ/PG und «Faustregel» von 11 auf 12 px). Bohnenauswahl-Zeilen 14 px. Link «+ Neue Röstung» 48 px hoch.
  - Geld in Schweizer Schreibweise: `formatMoney` → «CHF 0.54» (Verlauf, Bohnenliste). Deutsche Texte und Wissen mit «…» statt „…“ (ein Test prüft das).
  - Abweichung vom Brief: Die Textschrift DM Sans hat **keine gleich breiten Ziffern** (auch die Vollversion nicht), `tabular-nums` wirkt dort nicht. Darum stehen Zahlen (`.num`, `.num-line`) in der Titelschrift Bricolage, die das kann und schon bei Steppern, Noten und Kennzahlen verwendet wird. Betroffen: Metazeile im Verlauf, «Beste Einstellungen», Detailwerte im Bezug-Sheet, Datum in der Bohnenauswahl.
- **Bezug: Vorher/Nachher und Ertrag als Messwert** (Brief Schritt 5, Audit 2.3, 2.11). Reihenfolge jetzt wie an der Maschine: **Vorher** (Mahlgrad, Dosis + Temperatur, Zeit), **Nachher** (Ertrag, darunter Ratio und Fluss), dann Bewertung und Notiz. Der vorbelegte Ertrag hat einen farbigen Rahmen und «noch nicht gewogen», bis du ihn mit Plus/Minus oder per Tastatur berührst. Ist er beim Speichern unberührt, fragt die Prüfung «Ertrag unverändert 40 g – stimmt das?». «Stimmt so» speichert, «Korrigieren» springt ins Ertragsfeld (Tastatur geht auf).
  - Beim Bearbeiten eines alten Bezugs gilt der Ertrag als gewogen (kein Rahmen, keine Frage). Nachträgliches Bewerten prüft den Ertrag nicht.
  - Getränk, Dosierung der Mühle, WDT/Leveler und Milch stehen als **eine Zeile** («Espresso · Einzeldosis · WDT ✎»). Antippen öffnet ein Sheet mit allen Auswahlen.
  - Abweichung vom Brief: Die **Mahlzeit** (Dosierung «Nach Zeit») bleibt im Vorher-Block unter dem Mahlgrad statt im Sheet, weil sie bei jedem Bezug eingestellt wird.
  - Damit Mahlgrad, Dosis, Temperatur und Zeit bei 360 × 740 auch mit dem grössten Hinweis (Startvorschlag) ohne Scrollen sichtbar sind: Abstand im Formular 12 px (vorher 14), Plus/Minus im Bezug 52 px hoch (Mahlgrad 56 px), beides über der Mindestgrösse von 48 px.
  - Rahmenfarbe `--measure` = `--warn` (vorher nur vorbereitet). Unter 340 px Breite stehen die Paare einspaltig.
- **Bezug-Kopf entschlackt** (Brief Schritt 4, Audit 2.1, 2.4, 2.9). Auf dem Bezug-Bildschirm steht oben nur noch die Bohne als eine Zeile und **höchstens ein Hinweis** (Coach-Zeile). Reihenfolge: übernommener Plan, Startvorschlag, Frische-Warnung (nur «sehr frisch» und «alt»), offene Bewertung, Backup. ✕ blendet einen Hinweis bis zum nächsten Bezug oder zur nächsten Bohne aus. Kopfzeile einzeilig (52 px, ohne «Barista»-Schriftzug), Speichern-Leiste 64 px.
  - Offene Bewertungen erscheinen auf dem Bezug-Bildschirm nur noch 24 Stunden lang, danach nur im Verlauf.
  - Backup-Erinnerung mit Sync nur noch alle 60 Tage («zusätzliche Sicherung»), «Später» schiebt sie dann um 30 Tage (ohne Sync wie bisher 14 bzw. 7 Tage).
  - Details zur Bohne (Frische ausgeschrieben, Sweet Spot ab, Vorrat, Vorlage) stehen jetzt oben im Sheet «Bohne wählen». Auf schmalen Handys (unter 400 px) steht statt «Wechseln» nur ▾, damit Name und Frische Platz haben.
  - Wissen-Links auf dem Bezug-Bildschirm nur noch beim Regler sauer–bitter und in der Hinweisbox «Nächster Bezug». Der Rest ist über das Buch oben rechts erreichbar.
  - Startvorschlag: kurze Zeile, Erklärung beim Antippen; Knöpfe «Übernehmen» und «Nein danke» (statt ✕). Backup: «Später» und «Jetzt sichern» (statt ✕).
  - Umsetzung: `pickCoach` (in `data/coach.js`) wählt nur die Art des Hinweises; die Texte baut `ShotScreen`. So bleibt die Logik ohne Übersetzungen testbar.
  - Texte: Einstieg ohne Tags, Hinweise richten sich nach dem Ertrag, Sync statt «bis der Sync läuft»; Titel «Mehr» statt «Geräte & Backup»; «2 Bezüge warten» statt «2 Bezug wartet».
- **Sync-fest löschen und Backup einlesen** (Brief Schritt 3, Audit 2.2). Nach «Alles löschen» und nach dem Einlesen eines Backups vergisst das Handy seinen Sync-Stand und lädt beim nächsten Abgleich **alles** aus der Cloud, nicht nur die letzten 24 h. Gesendet wird erst, wenn alles geladen ist; so überschreibt ein älteres Backup keine neueren Einträge (neuere Änderung gewinnt). «Alle Daten löschen» ist bei eingeschaltetem Sync ausgeblendet, weil es nur dieses Handy leeren würde.
  - Gleiches «zuerst alles laden» gilt beim allerersten Abgleich eines Handys (noch kein Sync-Stand gespeichert). Handys mit bestehendem Sync-Stand laufen unverändert weiter.
- **Pipeline umgestellt** (Brief Schritt 2). Nach jedem Merge auf `main` baut GitHub automatisch die signierte APK und legt sie als Release ab (ausser wenn nur `docs/` geändert wurde). Version auf dem Handy = `1.<Build>` (z. B. 1.16). Die Test-APK aus Pull Requests heisst «Barista Test», hat die App-ID `ch.yannic.barista.debug` und installiert sich neben der echten App (eigene Daten, eigenes Login). `keystore-setup.yml` gelöscht, Build-Dateien in Actions nur noch 3 Tage aufbewahrt. App-ID und Schlüssel der echten App unverändert.
  - Release-Workflow lädt keine Actions-Build-Datei mehr hoch (die APK liegt im Release). Grund: Bei vollem Speicher hätte der Upload das Release blockiert. Bei der Test-APK lässt ein voller Speicher die Prüfung nicht mehr rot werden.
  - Test-APK nur noch bei Pull Requests (und auf Knopfdruck), nicht mehr bei jedem Push, damit nicht doppelt gebaut wird.
- **Design-Tokens angelegt** (Brief Schritt 1). In `src/styles.css` gibt es jetzt semantische Namen (`--primary`, `--danger`, `--wait`, `--taste-*`, `--measure`, `--fs-*`, `--sp-1` bis `--sp-6`, `--radius-s`). Neue Stile verwenden nur noch diese Namen; die alten Grundfarben bleiben als Quelle. Aussehen unverändert (Screenshots vorher/nachher pixelgleich, hell und dunkel).
  - Zusätzlich `--wait-soft` (Hintergrund «zu frisch»), damit Schritt 6 Text und Hintergrund gemeinsam umstellen kann.
  - `--topbar-h` kommt erst mit Schritt 4, weil die Kopfzeile heute keine feste Höhe hat.
  - Korrektur zum Brief: Feldbeschriftungen sind heute schon 13 px (nicht 11 px), aber in Grossbuchstaben. Schritt 6 ändert nur noch Schreibweise und Gewicht.
- **Technik bleibt React + Capacitor** (Audit Entscheid A1). Ein Neubau in Kotlin/Compose brächte keinen sichtbaren Nutzen und kostet Wochen. Die Compose-Vorgaben der Vorlagen werden sinngemäss auf React/CSS übertragen.
- **4 Tabs, Auswertung in der Bohnen-Seite** (B1). Alles zu einer Bohne an einem Ort, ein Tab weniger.
- **Rückgängig statt Bestätigung beim Löschen** (C1). Ersetzt den Entscheid vom 2026-10-23. Grund: Mit dem Sync wirkt Löschen auf beide Handys, Rückgängig ist schneller und verzeiht mehr.
- **Übrige Empfehlungen aus `docs/audit-2026-12.md` freigegeben.** Umsetzung nach `docs/brief-ux-2027.md`.
- Alte GitHub-Build-Artefakte gelöscht (Speicher voll). APKs liegen weiterhin unter Releases.

## 2026-10-24
- Zielfenster je Getränk (Ristretto, Lungo), Rezept pro Bohne, Alterungskurve, Vorrat und Sweet Spot, Wiederholbarkeit. Wasser/Härte bewusst nicht.

## 2026-10-23
- **Bewertung:** Note 1–10, Regler sauer–bitter, Freitext. Geschmacks-Tags gestrichen (der Regler reicht).
- **Lernen mit der App:** keine Spiele, keine Testfragen. Die App führt, aber nicht dominant. Startvorschlag aus eigenem besten Bezug, ähnlicher Bohne oder Faustregel.
- **Hinweise richten sich nach dem Ertrag:** An der Barista Touch ist die Zeit der Hebel, der Ertrag der Messwert.
- **Röstgrad 1–5** wie auf Packungen. Röstdatum ist Pflicht, mit Frische-Hinweis.
- **Sync:** Firebase (Firestore europe-west6, Login mit E-Mail/Passwort, Registrierung gesperrt). Geteilt: Bohnen, Bezüge, Mühle, Maschine. Kürzel YZ (Yannic) und PG (Paloma).
- **Bewusst nicht:** Stoppuhr (Maschine läuft über die Zeit), Android-Shortcuts, Wartung.
- Zweistufig erfassen (erst speichern, später bewerten); Hinweis für den nächsten Bezug übernehmen.
- Zubereitung: immer Doppelsieb und Tampen; erfasst werden nur WDT und Leveler. Standard Einzeldosis.
- Sprache Deutsch und Englisch, pro Handy.
- Theme: hell Latte + Kirschrot, dunkel Espresso-Graphit + Karamell als einziger Akzent.
- Signierte Release-APK über GitHub Actions, Keystore nur in GitHub Secrets.
