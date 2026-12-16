# Implementation Brief: UX-Umbau nach Audit 2026-12

Kommando `[BRIEF]` (Phase 2). Grundlage: [`docs/audit-2026-12.md`](audit-2026-12.md) mit deinen Entscheiden vom 16.12.2026:
- **A1:** React + Capacitor bleibt.
- **B1:** 4 Tabs, die Auswertung wandert in eine Bohnen-Seite.
- **C1:** Rückgängig statt Bestätigung beim Löschen.
- Alle übrigen Empfehlungen des Audits gelten als freigegeben.

Es wird kein App-Code geändert. Umgesetzt wird Schritt für Schritt mit `[BAU: Schritt N aus docs/brief-ux-2027.md]`, ein PR pro Schritt.

**Abweichung von der Vorlage:** Die Vorlage verlangt Kotlin/Compose. Wegen A1 steht hier alles für React + CSS:
- Kotlin-Signaturen → Props von React-Komponenten
- `ColorScheme` → CSS-Variablen in `src/styles.css`
- `StateFlow` → `useBarista`/`useSync`
- `dp` → CSS-Pixel

Kennzeichnung: `[ASSUMPTION]` = Annahme, `[VERIFY IN CODE]` = vor dem Bau im Code nachprüfen.

---

## 1. Leitplanken

### 1.1 Struktur (bleibt)

```
src/
  App.jsx               Kopf, Tabs, Zurücktaste, Banner
  screens/              ein Bildschirm pro Tab (+ neu: BeanDetailScreen.jsx)
  components/           wiederverwendbare Teile
  data/                 Logik ohne Oberfläche (gut testbar): coffee.js, model.js, profile.js …
  sync/                 Abgleich (merge.js testbar, firebase.js dünn)
  i18n/de.js, en.js     alle Texte, Schlüssel identisch (Test i18n.test.js prüft das)
  styles.css            Tokens (Variablen) + Komponenten-Stile
```

- Neue Logik kommt immer zuerst als reine Funktion in `src/data/` mit Test, erst danach in die Oberfläche.
- Neue Texte immer in `de.js` **und** `en.js`. Deutsch in Schweizer Schreibweise (ss, «…»).

### 1.2 Zustand und Datenfluss

- Daten: nur über `actions.*` aus `useBarista` ändern. Jede Änderung läuft durch `trackChanges` (Löschmarker für den Sync). Ausnahmen (`applyRemote`, `replaceAll`, `resetAll`) sind bewusst. Schritt 3 macht `replaceAll`/`resetAll` sync-fest.
- Einstellungen pro Handy (`prefs`): Sprache, Dosiermethode, WDT/Leveler, Plan, Backup-Stand. Werden **nicht** abgeglichen.
- Reiner UI-Zustand (offen/zu, «Ertrag berührt», «Löschen läuft») bleibt in `useState` der Komponente und wird nie gespeichert.
- **Datenmodell:** Nur Schritt 10 ändert das Schema (Röstdatum «unbekannt»). Das braucht eine Migration (`SCHEMA_VERSION` 6 → 7, `migrate()` in `model.js`) und einen Test in `model.test.js`. Alle anderen Schritte lassen das Schema unverändert.

### 1.3 Regeln für Darstellung und Bedienung

| Regel | Umsetzung |
|---|---|
| Zahlen bündig | Klasse `.num` = `font-variant-numeric: tabular-nums; white-space: nowrap;` an jeder Zahl in Listen, Steppern, Kennzahlen |
| Geld | `formatMoney(value, currency)` → `CHF 0.54` (neu in `data/format.js`) |
| Farbe nie allein | Jede Bedeutungsfarbe hat zusätzlich Text, Zahl oder Symbol |
| Tippflächen | mindestens 48 × 48 px, auch Links (`.link-btn`) |
| Daumenzone | Hauptaktion eines Bildschirms unten (Speichern-Leiste oder untere Aktionsleiste) |
| Schrift | Fliesstext 16 px, Meta 14 px, Beschriftung 13 px, nichts unter 12 px |
| Zurücktaste | Jede neue Ebene (Sheet, Bohnen-Seite) meldet sich bei `pushLayer()` an |

---

## 2. Design-Tokens

Bestehende Variablen bleiben. Neu kommen **semantische** Namen dazu. Schritt 1 legt sie mit den heutigen Werten an (keine sichtbare Änderung), Schritt 6 setzt die neuen Werte.

### 2.1 Farben (`:root` hell, `prefers-color-scheme: dark` und `[data-theme="dark"]` dunkel)

| Token | Zweck | Hell heute → Schritt 6 | Dunkel heute → Schritt 6 |
|---|---|---|---|
| `--primary` | Hauptknopf, Auswahl | `#9b2335` → bleibt | `#eba45a` → bleibt |
| `--on-primary` | Text auf Hauptknopf | `#fff8f3` | `#1c1208` |
| `--danger` | Löschen, Fehler | `#b3261e` → `#8c2a00` (rostbraun, klar anders als Kirschrot) `[ASSUMPTION: am Gerät beurteilen]` | `#ff8f86` → bleibt |
| `--danger-soft` | Hintergrund Fehler | `#fbe2df` → `#f6e0d3` | `#3f2623` |
| `--wait` | «noch warten» (zu frisch) | – → `var(--warn)` | – → `var(--warn)` |
| `--taste-sour` | Regler sauer | `var(--warn)` | `var(--warn)` |
| `--taste-ok` | Regler ausgewogen | `var(--good)` | `var(--good)` |
| `--taste-bitter` | Regler bitter | `var(--bean)` → bleibt `#5a3420` | `#eba45a` → `#8a7868` (neutral, kein Akzent) |
| `--measure` | Rahmen «Messwert noch offen» | – → `var(--warn)` | – → `var(--warn)` |

Regel: Lösch-Knöpfe bekommen zusätzlich ein Papierkorb-Symbol, damit sie nicht nur über Farbe erkennbar sind.

### 2.2 Schrift

| Token | Wert | Verwendung |
|---|---|---|
| `--fs-body` | 16px | Fliesstext |
| `--fs-meta` | 14px | Metazeilen (Verlauf, Bohnenkarte) |
| `--fs-label` | 13px, normal geschrieben, `font-weight: 700` | Feldbeschriftungen (heute 11 px in Grossbuchstaben) |
| `--fs-small` | 12px | nur Tab-Beschriftung und Achsen im Diagramm |

### 2.3 Abstände, Formen, Höhen (4-px-Raster)

| Token | Wert |
|---|---|
| `--sp-1 … --sp-6` | 4, 8, 12, 16, 24, 32 px |
| `--radius` | 14px (bleibt), `--radius-s` 12px |
| `--tabbar-h` | 60px (bleibt) |
| `--savebar-h` | 76px → **64px** (Schritt 4) |
| `--topbar-h` | neu, einzeilig 52px (Schritt 4) |

### 2.4 Komponenten-Richtlinien

- **Knöpfe:** `.btn.primary` = einziger farbiger Knopf pro Bereich. `.btn.danger` nur im Rückgängig-freien Fall (Alles löschen).
- **Sheets:** für kurze Aufgaben (Bewerten, Bohne wählen, Gerät). Längere Inhalte als eigene Seite (Bohnen-Seite).
- **Hinweise:** höchstens **eine** Coach-Zeile pro Bildschirm (`CoachLine`), Rest auf Antippen.
- **Navigation:** 4 Tabs, Wissen über das Buch oben rechts.

---

## 3. Bildschirme

### 3.1 Bezug (Tab 1)

```
┌ Bezug erfassen            ● 📖 ┐   Kopf 52 px, ● nur bei Sync-Problem
│ Haus-Blend · 24 T · wird älter  Wechseln ▾ │  BeanLine (1 Zeile, antippen = Details)
│ ┌ Plan: 1 Stufe feiner      ✕ ┐ │  CoachLine (max. 1)
│ Espresso ▾   Einzeldosis · WDT ✎ │  Kompaktzeile
│ VORHER                           │
│ [−]   Mahlgrad 13   [+]          │  grosser Stepper
│ [−] Dosis 18.0 g [+] [−] Temp 0 [+] │
│ [−] Zeit 26 s [+]                │
│ NACHHER                          │
│ [−] Ertrag 40.0 g [+]  noch nicht gewogen │  Rahmen --measure bis berührt
│ Ratio 1:2.2 · 1.5 g/s · Ziel 36–45 g │
│ Bewertung · jetzt oder später ▾  │
│ + Notiz                          │
├──────────────────────────────────┤
│ [      Bezug speichern       ]   │  64 px
├──────────────────────────────────┤
│ Bezug  Verlauf  Bohnen  Mehr     │
└──────────────────────────────────┘
```

**Abnahme bei 360 × 740 px:** Mahlgrad, Dosis, Temperatur und Zeit sind ohne Scrollen sichtbar, auch mit Coach-Zeile.

**Tipp-Budget:**

| Ablauf | Heute | Ziel |
|---|---|---|
| Gleiche Bohne, nur Ertrag neu | scrollen + 4 | 4 (Ertrag antippen, 2 Ziffern, Speichern) |
| Plan übernommen, Ertrag neu | scrollen + 4 | 4 |
| Bohne wechseln | 2 | 2 |
| Dosiermethode/WDT ändern | 1 | 2 (✎, Chip), selten |

**Interaktionen:**
- **BeanLine** antippen → Sheet «Bohne wählen» (wie heute). Die Infozeilen (Sweet Spot, Vorrat, Vorlage) stehen dort oben.
- **CoachLine:** Priorität 1 Plan → 2 Startvorschlag (Übernehmen/Nein danke) → 3 Frische-Warnung (nur `young`/`old`) → 4 offene Bewertung jünger als 24 h → 5 Backup fällig. ✕ blendet die Meldung bis zur nächsten Bohne bzw. dem nächsten Bezug aus.
- **Ertrag:** `yieldTouched=false` beim Laden. Wird true bei Plus/Minus oder Tastatur. Bei false zeigt die Prüfung vor dem Speichern zusätzlich «Ertrag unverändert {n} g – stimmt das?» (Typ `yieldUntouched`). Speichern bleibt möglich.
- **Kompaktzeile** ✎ → Sheet mit Getränk, Dosiermethode (+ Mahlzeit), WDT, Leveler, bei Milchgetränken Milchart und Menge.
- **Tab-Wechsel:** Formular bleibt erhalten (auch beim Bearbeiten). Beim Bearbeiten eines alten Bezugs fragt die Zurücktaste «Änderungen verwerfen?».

**Zustände:**

| Zustand | Anzeige |
|---|---|
| Keine Bohne | EmptyState mit «Bohne anlegen» und «Beispieldaten» (wie heute) |
| Bohne ohne Röstdatum (nach Schritt 10) | BeanLine «Röstdatum unbekannt», keine Frische-Meldung |
| Prüfung offen | CheckPanel in der Speichern-Leiste (wie heute) |
| Nicht gespeichert (Speicher voll) | Badge im Kopf (wie heute) |

**Edge Cases:** sehr langer Bohnenname → BeanLine kürzt mit «…», voller Name im Sheet. Mahlgrad am Rand (1/60) → Knopf deaktiviert (wie heute). Grosse Systemschrift → Paare (`.pair`) brechen unter 340 px Breite einspaltig um. Querformat → Inhalt max. 560 px breit (wie heute).

### 3.2 Verlauf (Tab 2)

```
│ Ich · Beide │ Alle Bohnen ▾      │  Filter: Person-Schalter + Bohnen-Auswahl
│ NOCH BEWERTEN (2)                │  nur wenn offene eigene Bezüge
│  ? Haus-Blend · 18→40 g · 26 s   │
│ MITTWOCH, 16. DEZEMBER           │
│  9 Fruchtig · Stufe 13 · 18→43 g │
```

- Standardfilter «Beide». Die Bohnen-Auswahl ist ein Sheet statt einer langen Chip-Zeile, damit Namen nicht abgeschnitten werden.
- Detail-Sheet: Bewerten | Bearbeiten | Löschen (mit Papierkorb-Symbol). Löschen → sofort weg, Meldung «Bezug gelöscht · Rückgängig» 5 s (Schritt 8).
- **Zustände:** leer (wie heute), Filter ohne Treffer («Keine Bezüge für diesen Filter» + «Filter aufheben»).
- **Edge Cases:** Hunderte Bezüge → Liste in Tagen gruppiert, Darstellung bleibt flüssig `[ASSUMPTION: bis ca. 2000 Bezüge ohne virtuelles Scrollen; bei Bedarf später]`. Gelöschte Bohne → «Gelöschte Bohne» (wie heute).

### 3.3 Bohnen (Tab 3) und Bohnen-Seite (neu)

Liste:
```
│ Fruchtiger Blend      9 T Sweet Spot │
│ Lokale Rösterei · 4 Bezüge · CHF 0.54│
│ …                                    │
│ Archiv (2) ▾                         │
├──────────────────────────────────────┤
│ [        + Neue Bohne        ]       │  untere Aktionsleiste (wie Speichern)
```

Bohnen-Seite (antippen einer Karte, eigene Ebene, Zurücktaste schliesst):
```
│ ← Fruchtiger Blend        Bearbeiten │
│ 9 Tage · Sweet Spot · bis ca. 21.12. │  Frische
│ Vorrat ca. 180 g · 10 Bezüge         │
│ REZEPT  Stufe 13 · +0 · 27 s · 18→43 g  [Als Start verwenden] │
│ BESTE BEZÜGE (Top 3)                 │  aus StatsScreen
│ MAHLGRAD ÜBER RUHEZEIT  (GrindChart) │
│ WIEDERHOLBARKEIT  (Repeatability)    │
│ TENDENZEN  (BeanProfile ohne Rezeptknöpfe) │
│ RÖSTUNGEN  22.11. (7) · 07.12. (4) [+ Neue Röstung] │
│ Filter: Ich · Beide                  │
```

- «Bearbeiten» öffnet das heutige Formular-Sheet, ohne BeanProfile (der Inhalt steht jetzt auf der Seite).
- Liste sortiert nach letzter Nutzung, danach Röstdatum.
- **Zustände:** keine Bezüge («Noch keine Bezüge mit dieser Bohne» + «Bezug erfassen»), weniger als 2 bewertete Bezüge (Kurve: «Ab 2 bewerteten Bezügen»), archiviert (Hinweis + «Reaktivieren»).

### 3.4 Mehr (Tab 4)

Reihenfolge: Konto und Abgleich · Geräte · Standardrezept und Währung · Backup · Sprache · Einstieg · Daten (Beispieldaten nur bei leerer App; «Alles löschen» nur ohne Sync) · Version.
Titel: «Mehr». Profil-Karte und Wissen-Karte entfallen.

### 3.5 Login und Start

- Login-Bildschirm: zusätzlich «Ohne Konto weiter (nur dieses Handy)» → `prefs.syncOn=false`, `prefs.localOnly=true`. Unter Mehr kann man sich später anmelden.
- Nach dem Login keine Frage «Wer bist du?». Person = Zuordnung Konto → Person (Schritt 7).
- Nur Web-Vorschau ohne Sync: «Wer bist du?» bleibt.

---

## 4. Komponenten und Schnittstellen

```jsx
// Neu: eine Zeile mit dem wichtigsten Hinweis. Rendert nichts, wenn item null ist.
<CoachLine item={{ kind: 'plan'|'start'|'fresh'|'rate'|'backup', text, actions: [{ label, onClick, primary }] } | null}
           onDismiss={() => void} />

// Neu (data/coach.js, reine Funktion, mit Test): wählt den einen Hinweis.
pickCoach({ plan, suggestion, freshLevel, unratedRecent, backupDue, dismissed }) → item | null

// Neu: einzeilige Bohnenanzeige im Bezug, ersetzt den Knopf-Teil von BeanPicker.
<BeanLine bean batch days level onOpen={() => void} />

// Erweitert: Stepper bekommt Messwert-Modus.
<Stepper … measure={boolean} touched={boolean} onTouch={() => void} />

// Neu: Zusammenfassung Getränk/Dosierung/Vorbereitung + Sheet.
<PrepSummary form onChange={(patch) => void} />

// Neu: Bohnen-Seite.
<BeanDetailScreen bean data actions goTo onEdit={() => void} onBack={() => void} />

// Erweitert: Toast mit Aktion (für Rückgängig).
toast(text, { action: { label, onClick }, duration: 5000 })

// Neu (sync/accounts.js): Konto → Person. UIDs stehen bereits in firestore.rules.
personForUid(uid) → 'p_yz' | 'p_pg' | null

// Neu (data/format.js)
formatMoney(value, currency) → 'CHF 0.54'

// Erweitert (data/coffee.js)
checkShot(shot, { recipe, previous, yieldTouched }) // neuer Typ 'yieldUntouched'
```

**Rückgängig-Vertrag (Schritt 8):** Löschen setzt `pendingDelete = { kind, id, until }` im App-Zustand. Listen blenden den Eintrag sofort aus. Nach 5 s (oder wenn die App in den Hintergrund geht, `App.addListener('pause')`) wird `actions.deleteShot`/`deleteBean` ausgeführt. Erst dann entsteht der Löschmarker und der Sync sendet. Rückgängig = `pendingDelete` leeren. Achtung: `deleteBean` löscht auch alle Bezüge der Bohne, darum bleibt bei Bohnen zusätzlich ein Hinweis mit Anzahl («Bohne und 7 Bezüge gelöscht · Rückgängig»).

---

## 5. Umsetzungspaket

Jeder Schritt = ein PR. Abschluss gemäss `CLAUDE.md` Abschnitt 6 (Was ist neu, Installation, Bitte teste).

| # | Schritt | Ziel | Dateien | Akzeptanz | Risiko |
|---|---|---|---|---|---|
| 1 | **Design-Tokens** | Semantische Variablen aus 2.1–2.3 anlegen und verwenden, Werte unverändert | `styles.css` | Screenshots vorher/nachher pixelgleich (hell, dunkel) | keins |
| 2 | **Pipeline** | Release automatisch bei Push auf `main` (ausser nur `docs/**`), `versionName` = `1.<Build>`, Debug-Build mit App-ID `ch.yannic.barista.debug`, `keystore-setup.yml` löschen, Artefakte nur 3 Tage aufbewahren | `.github/workflows/*`, `android/app/build.gradle` | Merge erzeugt Release; Debug-APK installiert sich neben der echten App | gleicher Keystore bleibt Pflicht; App-ID der echten App unverändert |
| 3 | **Sync-fest löschen/importieren** (Audit 2.2) | `resetAll`/`replaceAll` setzen `barista.sync` zurück und laden alles neu; «Alles löschen» bei aktivem Sync ausgeblendet | `useBarista.js`, `useSync.js`, `storage.js`, `MoreScreen.jsx`, Test in `sync.test.js` | Test: nach Reset werden alle Server-Dokumente geladen | Sync-Logik → am Gerät mit 2 Handys prüfen |
| 4 | **Bezug-Kopf entschlacken** (2.1, 2.4, 2.9) | `CoachLine` + `pickCoach`, `BeanLine`, Kopf einzeilig, Speichern 64 px, Links auf 2 reduziert; Banner-Regeln (Backup mit Sync alle 60 Tage, offene Bewertung > 24 h nur im Verlauf); Einstieg-Texte korrigiert | `ShotScreen.jsx`, `App.jsx`, `BackupReminder.jsx`, neue Komponenten, `de.js`/`en.js`, Test `coach.test.js` | Abnahme 3.1 bei 360 × 740 | keins (kein Schema) |
| 5 | **Vorher/Nachher und Ertrag** (2.3, 2.11) | Feldreihenfolge, Ertrag als Messwert, Prüfung `yieldUntouched`, `PrepSummary` | `ShotScreen.jsx`, `Stepper.jsx`, `coffee.js`, `CheckPanel.jsx`, Tests | Ertrag unberührt → Hinweis beim Speichern; berührt → keiner | keins |
| 6 | **Farben, Schrift, Zahlen** (2.6, 2.14, 2.15) | Token-Werte aus 2.1/2.2 setzen, Papierkorb-Symbol, `.num`, `formatMoney`, «…» in `de.js` | `styles.css`, `format.js`, Screens, `de.js` | Löschen und Speichern hell klar unterscheidbar; kein Text < 12 px; `CHF 0.54` | rein optisch; am Gerät hell/dunkel prüfen |
| 7 | **Identität und Sync-Status** (2.5, 2.10) | `personForUid`, WhoAmI/Profil-Karte nur ohne Sync, Sync-Punkt im Kopf (> 24 h Fehler), «Ohne Konto weiter» | `App.jsx`, `useSync.js` (uid weitergeben), `sync/accounts.js`, `LoginScreen.jsx`, `MoreScreen.jsx` | Paloma meldet sich an → Bezüge automatisch PG | falsche UID-Zuordnung = falsches Kürzel → vor dem Merge UIDs prüfen |
| 8 | **Rückgängig beim Löschen** (C1, 2.7) | Toast mit Aktion, `pendingDelete`, Bestätigung entfällt (ausser «Alles löschen») | `Toast.jsx`, `App.jsx`, `HistoryScreen.jsx`, `BeansScreen.jsx` | Löschen + Rückgängig innert 5 s → nichts beim anderen Handy angekommen | Sync: Löschmarker erst nach Ablauf |
| 9 | **4 Tabs und Bohnen-Seite** (B1, 2.8, 2.16, 2.17) | `BeanDetailScreen`, Auswertung-Tab entfernt, «+ Neue Bohne» unten, Sortierung nach Nutzung, Verlauf mit «Noch bewerten» und Bohnen-Sheet | `App.jsx`, `BeansScreen.jsx`, neuer Screen, `StatsScreen.jsx` (Teile wiederverwenden, dann löschen), `HistoryScreen.jsx`, `FilterBar.jsx` | alle Inhalte der alten Auswertung auf der Bohnen-Seite; Zurücktaste schliesst Seite | Navigation → nach dem Bau gemeinsam am Handy durchgehen |
| 10 | **Bewerten und Röstdatum** (2.12, 2.13, Röstdatum «unbekannt») | RateSheet speichert mit Regler **oder** Note; Formular bleibt bei Tab-Wechsel; Röstdatum «unbekannt» | `RateSheet.jsx`, `App.jsx`, `BeansScreen.jsx`, `DateField.jsx`, `model.js` (Schema 7 + Migration), `coffee.js`, `profile.js`, Tests | Migration-Test: Daten aus Schema 6 bleiben vollständig; Bohne ohne Datum erscheint nicht in Mahlgrad-Kurve | **Datenmodell:** Backup vor dem Update, Update über Vorversion testen, Sync mit altem Build des anderen Handys prüfen (beide gleichzeitig aktualisieren) |

### Checkliste pro PR (Review und Sichtprüfung)

- [ ] Hell und dunkel angeschaut (Screenshots 360 × 740 im PR)
- [ ] Zahlen bündig, keine abgeschnittenen Einheiten
- [ ] Hauptaktion in der Daumenzone, Tippflächen ≥ 48 px
- [ ] Zurücktaste schliesst neue Ebenen
- [ ] `npm test` grün; neue Logik hat Tests
- [ ] Texte in `de.js` und `en.js`, Schweizer Schreibweise
- [ ] Update über die Vorversion (nicht Neuinstallation) getestet
- [ ] `docs/entscheidungen.md` und `docs/backlog.md` nachgeführt
