# Entscheidungen

Ein Eintrag pro Entscheid: Datum, was, warum. Neueste oben. Ältere Einträge sind aus den Projektnotizen nachgetragen.

## 2026-12-16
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
