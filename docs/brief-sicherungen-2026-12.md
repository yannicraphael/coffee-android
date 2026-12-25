# Implementation Brief: Sicherungen als eigene Dateien (A7, O5)

Stand 2026-12-25. Grundlage: O5 aus `docs/optimierung-2026-12-25.md`, gewählt von Yannic am 2026-12-25 (`docs/backlog.md`, A7).
Es wird noch kein App-Code geändert. Umgesetzt wird mit `[BAU: Schritt N aus docs/brief-sicherungen-2026-12.md]`, ein PR pro Schritt.

Kennzeichnung: **Belegt** = im Code nachgesehen. `[ASSUMPTION]` = Annahme. `[VERIFY IN CODE]` = beim Bauen zuerst prüfen.
Abweichung von der Vorlage: React statt Kotlin (Entscheid A1). Design-Tokens entfallen, weil sich am Aussehen fast nichts ändert.

---

## 1. Kurz erklärt

**Heute (belegt):** Bohnen, Bezüge, Einstellungen, Sync-Stand und die 7 automatischen Sicherungen liegen in einer einzigen Android-Datei. Ändert sich irgendetwas, schreibt Android die ganze Datei neu, samt allen 7 Kopien.

**Wie gross:** 2900 Bezüge (zwei Personen, zwei Jahre) sind 0,95 MB. Mit 7 Kopien wird die Datei rund 7,6 MB gross. Das wird bei jedem Speichern geschrieben, und ausserdem bei jedem Kontakt zum Server, nur um «Zuletzt abgeglichen» zu merken.

**Neu:** Jede Sicherung ist eine eigene Datei im privaten Ordner der App. Beim Speichern eines Bezugs werden sie nicht mehr angefasst. Geschrieben werden dann statt 7,6 MB noch rund 0,95 MB.

**Zweiter Gewinn:** Geht die Hauptdatei kaputt, sind die Sicherungen nicht mit betroffen. Heute liegen sie in derselben Datei.

**Ehrlich dazu:** Wie viel davon auf dem Handy spürbar ist, ist nicht gemessen `[ASSUMPTION: bei wenigen hundert Bezügen nichts]`.

---

## 2. Was gleich bleibt

- Die 7 Sicherungen, etwa eine pro Tag, und «Zurückholen» unter Mehr.
- Die wöchentliche Datei in «Documents/Barista». Sie ist weiterhin der Schutz, falls die App deinstalliert wird.
- Datenmodell (Schema 7), Sync und Firebase. Sicherungen werden nicht abgeglichen, jedes Handy hat seine eigenen. Yannic und Paloma müssen nicht gleichzeitig aktualisieren.
- Browser-Vorschau und Klicktest: Dort bleibt alles im Browser-Speicher.
- Keine neue Abhängigkeit: `@capacitor/filesystem` ist schon eingebaut.

---

## 3. Entscheide (Empfehlung, gilt ohne Widerspruch)

- **E1 · Ort:** privater App-Ordner (`Directory.Data`, Unterordner `sicherungen/`). Kein öffentlicher Ordner, keine Berechtigung nötig. Die automatische Android-Sicherung erfasst ihn wie bisher (`allowBackup="true"`, belegt; Android begrenzt sie auf 25 MB pro App).
- **E2 · Alte Kopien:** erst löschen, wenn jede neue Datei geschrieben, zurückgelesen und als gleich befunden ist. Vorher nie.
- **E3 · Rückweg:** Eine ältere App-Version lässt sich über eine neuere nicht installieren. Darum braucht es keinen Umzug zurück.
- **E4 · Beschädigter Stand** (`barista.data.broken`, entsteht nur nach einem Ladefehler): bleibt, wo er ist. Nicht Teil dieses Umbaus.

---

## 4. Aufbau

### 4.1 Dateien

```
sicherungen/
  snap-1766690000000.json       Zeitpunkt (ms) im Namen
  snap-1766603600000.json       höchstens 7
  snap-1766690000000.json.tmp   nur während des Schreibens
```

Inhalt einer Datei: `{ schemaVersion, at, beans, shots, devices }`. Das ist die heutige Form aus `makeSnapshot`, ergänzt um `schemaVersion`.

### 4.2 Neues Modul `src/storage/snapshotStore.js`

Zwei Ausführungen mit derselben Form:

```js
// list():      [{ at }]  neueste zuerst, nur aus den Dateinamen, ohne Inhalte zu lesen
// read(at):    Sicherung oder null (fehlt, unlesbar)
// add(snap):   true/false; schreibt zuerst, räumt danach auf (höchstens SNAPSHOT_KEEP)
// migrate():   { moved, left }  einmaliger Umzug, siehe 4.3
createFileSnapshotStore(fs, adapter)   // APK; fs = dünne Hülle um Filesystem, im Test ersetzt
createKeySnapshotStore(adapter)        // Browser: wie heute, ein Eintrag im Speicher
```

- `fs` braucht nur: `readdir`, `read`, `write`, `rename`, `remove`. So ist die ganze Logik ohne Handy testbar.
- **Schreiben:** nach `.tmp` schreiben, zurücklesen, vergleichen, umbenennen. Bricht Android mittendrin ab, bleibt nur eine `.tmp` übrig, nie eine halbe Sicherung.
- `.tmp`-Reste beim nächsten Start löschen. Gelöscht werden nur Dateien, deren Name genau dem Muster entspricht.
- Beide Speicher-Adapter bekommen `removeItem(key)`. In `preferencesAdapter.js` muss es auch den alten localStorage-Eintrag entfernen, sonst holt `getItem` ihn wieder zurück (belegt: Übernahme in `getItem`).
- `[VERIFY IN CODE]` Verhalten von `readdir`, wenn der Ordner noch fehlt, und von `rename` innerhalb von `Directory.Data`.

### 4.3 Umzug (einmalig, darf jederzeit abbrechen)

1. Alten Eintrag `barista.snapshots` lesen. Fehlt er, ist nichts zu tun.
2. Lässt er sich nicht lesen: nichts verändern, nichts löschen.
3. Jede Sicherung als Datei schreiben (wie in 4.2). Gibt es die Datei schon und ist sie gleich, überspringen.
4. Sind **alle** da und geprüft: alten Eintrag löschen.
5. Ist etwas schiefgegangen: alter Eintrag bleibt, nächster Versuch beim nächsten Start. Bis dahin zeigt die App Sicherungen aus beiden Orten, doppelte (gleicher Zeitpunkt) nur einmal.

Der Umzug läuft nach dem Laden der Daten im Hintergrund. Er verzögert den Start nicht und berührt `barista.data` nie. Die neue Tages-Sicherung wartet, bis er fertig ist.

### 4.4 «Zuletzt abgeglichen» seltener speichern

- `sync/useSync.js`, `contact()`: Die Anzeige bleibt sofort aktuell. Gespeichert wird höchstens einmal pro Minute.
- Reine Funktion in `sync/syncState.js`: `shouldSaveContact(savedAt, now)`.
- Folge: Nach einem Neustart kann die Uhrzeit bis zu eine Minute zu alt sein. Der Warnpunkt rechnet mit einem ganzen Tag (belegt: `needsAttention`), ihn betrifft das nicht.

---

## 5. Bildschirme

Am Aussehen ändert sich nichts, darum gibt es keine Entwurfsbilder. Neu sind nur zwei Zustände im Fenster «Frühere Stände», weil die Inhalte erst beim Öffnen gelesen werden:

- **Lädt:** Zeile mit Datum, darunter «Wird gelesen …». `[ASSUMPTION: nur kurz sichtbar]`
- **Nicht lesbar:** Zeile mit Datum, darunter «Diese Sicherung lässt sich nicht lesen», ohne Knopf. Die übrigen bleiben nutzbar.

Texte in Deutsch **und** Englisch. Die Statuszeile unter Mehr («7 Stände, neuester vom …») kommt aus den Dateinamen.

**Fehler-Bildschirm** (Daten lassen sich nicht laden): Er braucht die neueste brauchbare Sicherung. Er liest dafür die Dateien der Reihe nach, neueste zuerst, und beim ersten Treffer ist Schluss. Er muss auch funktionieren, wenn der Umzug noch nie lief.

---

## 6. Umsetzung

### Schritt 1 · «Zuletzt abgeglichen» höchstens einmal pro Minute speichern

- **Dateien:** `sync/useSync.js`, `sync/syncState.js`, Test in `sync.test.js`.
- **Fertig, wenn:** zehn Kontakte in einer Minute einmal speichern, die Anzeige trotzdem jedes Mal nachzieht und der Warnpunkt gleich reagiert wie heute.
- **Risiko:** sehr klein. Keine Nutzerdaten betroffen.

### Schritt 2 · Sicherungen als Dateien, mit Umzug

- **Dateien:** neu `storage/snapshotStore.js`; `storage/storage.js`, beide Adapter, `data/useBarista.js`, `screens/MoreScreen.jsx`, Fehler-Bildschirm, `i18n/de.js`, `i18n/en.js`.
- **Risiko:** mittel. Betroffen sind die Sicherungen, nie die eigentlichen Daten.
- **Tests (müssen alle vor dem Merge grün sein):**
  1. 7 alte Sicherungen werden 7 Dateien mit gleichem Inhalt, alter Eintrag danach weg.
  2. Abbruch nach jeder einzelnen Datei: nichts verloren, der nächste Start beendet den Umzug.
  3. Schreiben scheitert (Speicher voll): alter Eintrag bleibt unverändert, alle Sicherungen weiter sichtbar.
  4. Zurückgelesener Inhalt weicht ab: gilt als gescheitert.
  5. Alter Eintrag beschädigt: bleibt unangetastet, die App startet normal.
  6. Umzug zweimal: keine Doppelten.
  7. Achte Sicherung: zuerst wird geschrieben, dann die älteste gelöscht. Scheitert das Schreiben, wird nichts gelöscht.
  8. Eine beschädigte Datei: die anderen bleiben nutzbar.
  9. Fremde Dateien im Ordner werden nie gelöscht.
  10. Fehler-Bildschirm findet die neueste brauchbare Sicherung, vor und nach dem Umzug.
  11. Klicktest (`npm run e2e`) bleibt grün.
- **Fertig, wenn:** Tests und Klicktest grün sind und der Gerätetest unten klappt.

### Reihenfolge

Schritt 1 kann sofort gebaut werden. Vor Schritt 2 zuerst T7 (Dateigrösse ansehen):

- **Unter 200 KB:** Schritt 2 parken. Der Nutzen ist heute nicht spürbar, und jeder Umbau am Speicher ist ein Risiko.
- **Ab 200 KB:** Schritt 2 bauen.

---

## 7. Gerätetest für Schritt 2 (Yannic)

Die Test-APK hilft hier nicht, weil sie eigene, leere Daten hat. Der Umzug lässt sich nur mit der echten App prüfen, darum zuerst sichern.

1. **Vor dem Update:** Mehr → Sicherung speichern, und die Datei ausserhalb des Handys ablegen.
2. Unter Mehr merken: Wie viele Stände, neuester von wann?
3. Neue APK als Update installieren (nicht deinstallieren) und öffnen. Bohnen und Bezüge da?
4. Mehr → «Frühere Stände»: gleiche Anzahl wie vorher (ein neuer Stand von heute kann dazukommen, höchstens 7).
5. App ganz schliessen, neu öffnen, Punkt 4 wiederholen.
6. Eine unwichtige Bohne löschen, 5 Sekunden warten, und sie über «Frühere Stände» zurückholen. Sie muss dafür schon in einem früheren Stand sein.

Erst wenn das bei Yannic klappt, bekommt Paloma die Version.
