# Nachprüfung Design und Funktionen (17.12.2026)

Letzte Prüfung nach allen 10 Schritten aus `docs/brief-ux-2027.md`. Grundlage: Web-Build (`vite build --mode single`) mit Beispieldaten, Playwright bei 360 × 740 und 412 × 860 (Breite eines Samsung S25), hell und dunkel, dazu eine automatische Zugänglichkeitsprüfung (axe-core) auf Bezug, Verlauf, Bohnen, Bohnen-Seite, Bohne bearbeiten, Mehr und Wissen.

## Ergebnis in einem Satz

Die App entspricht einer modernen Android-App: Navigation unten mit 4 Tabs, Hauptknopf in der Daumenzone, Sheets von unten, klare Leer-Zustände, hell und dunkel sauber, **keine Kontrastfehler** (axe, beide Modi). Gefunden wurden nur Kleinigkeiten, die in diesem PR behoben sind.

## Prüfung gegen moderne Android-Standards

| Kriterium | Stand | Bewertung |
|---|---|---|
| Navigation (unten, 4 Ziele, aktiver Tab markiert) | wie Material 3 Navigation Bar | gut |
| Hauptaktion in der Daumenzone | «Bezug speichern», «+ Neue Bohne» unten | gut |
| Touch-Ziele mind. 48 px | alles ausser Plus/Minus der Zahlenfelder (40 px breit) | **behoben** (48 px, in schmalen Zweier-Reihen 44 bzw. 40 px) |
| Kontrast (WCAG AA) | axe: 0 Fehler hell und dunkel | gut |
| Rückmeldung beim Antippen | Knöpfe ja, Karten und Zeilen (Bohne, Bezug, Auswahl) nein | **behoben** (Karte wird beim Drücken kurz dunkler) |
| Leer-Zustände | je Tab mit Text und Aktion | gut; Bohnen-Tab ohne Bohne zeigte Frische-Erklärung | **behoben** (erst mit Bohne) |
| Fehler-/Ladezustände | Splash, «nicht gespeichert», Sync-Punkt | gut |
| Vorlesen (TalkBack) | 2 Knöpfe sagten etwas anderes als sichtbar (Zubereitung, «Noch bewerten»), Hinweiszeile falsche Rolle | **behoben** |
| Lange Namen | Bohnenzeile beim Bezug kürzte Name **und** Frische («Haus-Blend (Beisp… · wird äl…») | **behoben** (Name hat Vorrang, «Wechseln» nur noch als ▾, unter 380 px nur «24 T») |
| Zahlenfeld per Tastatur | nur die Ziffern selbst tippbar | **behoben** (ganze Zahlfläche öffnet die Tastatur) |
| Bewegung reduzieren | `prefers-reduced-motion` beachtet | gut |
| Rand bis Rand (Android 15) | `adjustMarginsForEdgeToEdge: force`, Safe-Area im CSS | gut, Statusleisten-Farbe am Handy ansehen |
| Grosse Systemschrift | nicht im Browser prüfbar | am Handy testen (Backlog) |

## Was fehlt wirklich (nach Wichtigkeit)

1. **Kein neues Feature, sondern Handy-Tests** (Backlog «Hoch»): Konto-Zuordnung, Zwei-Handy-Test, Update über Schritt 10. Das ist wichtiger als jede Ergänzung.
2. **Haptik** (kurzes Vibrieren bei «Bezug speichern», «Rückgängig» und wenn Plus/Minus an die Grenze kommt). Gehört bei Android-Apps zum «fühlt sich fertig an». Klein, braucht das Capacitor-Plugin `@capacitor/haptics`. Empfehlung: ja.
3. **Design-Wahl «System · Hell · Dunkel»** unter Mehr. Das CSS kann es schon (`data-theme`), heute folgt die App immer dem Handy. Klein, nur eine Einstellung pro Handy. Empfehlung: optional.
4. **Mehr-Seite ist lang** (ca. 2800 px bei 360 px Breite). Selten genutzt, darum niedrig. Später allenfalls Geräte und Standardrezept einklappbar.
5. Bewusst **nicht** empfohlen: Foto der Packung (gross, braucht Speicher in der Cloud), Suche in Bohnen (erst bei vielen Bohnen sinnvoll), Stoppuhr, Shortcuts, Wartung (entschieden: nein).
