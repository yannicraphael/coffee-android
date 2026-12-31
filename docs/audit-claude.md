# UX/UI-, Layout- und Barrierefreiheits-Audit (Claude) · 2027-q1

Playbook: `docs/vorlagen/audit-playbook.md` (v4.1). Branch: `audit/ux-2027-q1` ab `origin/main` (Commit `50c536e`, nach PR 57).
Stand: **Pass 0 erledigt** (2026-12-31). Nächster Schritt: Pass 1 (Layout, Geometrie, Design-System, 360/384 px, grosse Schrift, Karten-Symmetrie).
Fund-IDs `UC-001` ff. werden ab Pass 1 vergeben. Zuletzt vergebene ID: **keine**.

---

## Pass 0: Aufräumen und Vorbereitung

### 1. Branch
- `git fetch origin`, Branch `audit/ux-2027-q1` neu ab `origin/main` (`50c536e`). Es gab noch keinen Branch `audit/ux-…` auf GitHub. Nichts direkt auf `main`.

### 2. Grundlagen-Dateien
| Datei | Im Repo? | Bemerkung für Pass 1 |
|---|---|---|
| `CLAUDE.md` | fehlt | Liegt nur als Upload in den Projektdateien (Vorlage «App-Werkstatt»). Pass 1 liest diese Fassung und vermerkt: nennt teils Kotlin/Compose, Barista ist React + Capacitor. |
| `docs/ui-standards.md` | fehlt | Liegt nur als Upload («UI- und Compose-Standards»). Pass 1 übersetzt die Regeln sinngemäss auf Web/CSS und vermerkt das unter «Blinde Flecken». |
| `docs/entscheidungen.md` | vorhanden | Massstab inkl. «Regeln fürs Weiterbauen» und «Nicht umsetzen». Neuster Eintrag: 2026-12-31 (Paket 8). |
| `audit-config.json` | fehlt | Keine maschinenlesbaren Regeln. Pass 1 stützt sich auf `docs/entscheidungen.md` und die Upload-Fassung der UI-Standards. |

### 3. Alter Master-Bericht
- `docs/audit-master.md`, `docs/audit-claude.md` (alt) und `docs/audit-gemini.md` gibt es auf `main` nicht. Nichts zu übertragen, nichts zu löschen.
- Die Funde des abgebrochenen Audits vom 2026-12-30 stehen schon unbestätigt in `docs/backlog.md`, Abschnitt G (alte IDs P1-…, P2-…, P3-…). Pass 1 bis 3 prüfen sie neu und vermerken «bekannt: [alte ID]». Ein Teil davon wurde inzwischen in den Paketen 1 bis 8 des Funktions-Audits (PR 50 bis 57) gebaut: auch das prüfe ich in Pass 1 bis 3 nach.

### 4. Andere Dokumente in `docs/`
- `docs/backlog.md`, `docs/entscheidungen.md`: Grundlagen, bleiben.
- `docs/func-audit-claude.md`, `docs/func-audit-gemini.md`, `docs/func-audit-master.md`: Berichte des Schwester-Playbooks (Funktions-Audit 2027-q1), bleiben unberührt.
- `docs/vorlagen/` (drei Playbooks): bleiben.
- Alte Dokumente wie `docs/brief-*`, `docs/erweiterungen-*`, `docs/optimierung-*`, `docs/backlog-erledigt.md`: keine vorhanden. Es gibt nichts zum Löschen vorzuschlagen.

### 5. Prüfvorgaben für Pass 1 bis 3 (aus Projekt-Regeln)
- Prüfgrössen 360 × 800 px und 384 × 832 px, hell und dunkel, Schrift 130 % und 200 %. Methode 130 %/200 %: alle px-Schriftgrössen in den Stilregeln mit dem Faktor multiplizieren (nicht pro Element, das potenziert sich).
- Tastatur bei jedem Formular mitprüfen: Feld fokussieren, dann Fensterhöhe verkleinern (die App verkleinert das WebView um die Tastaturhöhe, `MainActivity.java`).
- In Entwürfen Wörter weder trennen noch abkürzen; lieber den Aufbau ändern.
- Wenig Hinweistexte in der App (Wunsch Yannic); auch Bestehendes kritisch, aber nicht unnötig kritisch hinterfragen.
- Nur Hochformat laut Steckbrief des Funktions-Audits: breite Bildschirme und Querformat nur kurz prüfen.
- Kein App-Code ändern bis und mit Pass 5. Screenshots und Messskripte liegen ausserhalb des Repos in den Projektdateien.

---

## Pass 1: Layout, Geometrie, Design-System
*(folgt)*

## Pass 2: Barrierefreiheit, Tastatur, Mikro-States, System-Chrome
*(folgt)*

## Pass 3: Hierarchie, Ersterlebnis, Typografie, Alltags-Ergonomie
*(folgt)*

## Pass 4: Konsolidierte Pflicht-Outputs
*(folgt)*

## Blinde Flecken (laufend)
- `CLAUDE.md`, `docs/ui-standards.md`, `audit-config.json` fehlen im Repo (siehe oben).
- Kein echtes Android-Gerät: Darstellung im Headless-Browser (Chromium), Tastatur und Systemleisten nur nachgebildet.
