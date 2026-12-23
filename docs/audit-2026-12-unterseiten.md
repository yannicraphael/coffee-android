# Audit: Braucht Barista weitere Unterseiten oder Detail-Screens? (23. Dezember 2026)

Stand: `main` nach PR 22 («Aufräumen»). Massstab ist das Gesamtaudit vom selben Tag (`docs/audit-2026-12-gesamt.md`): Die App ist schon breiter, als zwei Personen mit einer Mühle und einer Maschine brauchen. Eine neue Seite muss deshalb eine Frage beantworten, die heute **gar nicht** oder nur mit vielen Taps beantwortbar ist, und darf keine zweite Quelle für dieselbe Information schaffen.

## Kurzurteil

**Keine neue Seite.** Die bestehende Struktur (4 Tabs, Bohnen-Seite, Zahlen-Seite, Wissen, Sheets für Details) deckt alle Fragen ab, die ihr der App stellt. Was fehlt, sind **drei Verbindungen** zwischen Seiten, die es schon gibt. An drei Stellen endet man heute in einer Sackgasse und muss über die Tab-Leiste und Filter neu suchen.

Empfehlung: ein kleines Paket «Verbindungen» (V1 bis V3), das nur bestehende Teile verknüpft. Es kommt kein neuer Bildschirm dazu, nur ein bestehendes Sheet wird an einer zweiten Stelle wiederverwendet.

## Was heute schon da ist (Navigationskarte)

| Ebene | Inhalt | Öffnet weiter zu |
|---|---|---|
| Tab **Bezug** | Formular, Coach-Zeile, Bohnen-Sheet, Zubereitung-Sheet, Bewerten | Bohnen (neue Bohne), Mehr (Backup), Wissen-Kapitel |
| Tab **Verlauf** | Liste, «Noch bewerten», Filter Ich/Beide + Bohne | **Bezug-Detail-Sheet** (Löschen, Bewerten, Bearbeiten), Zahlen-Seite |
| Unterseite **Zahlen** | Bilanz, Geschmack, Vorlieben, Monate | nichts (reine Anzeige) |
| Tab **Bohnen** | Liste Zuletzt/Beste, Archiv | **Bohnen-Seite** |
| Unterseite **Bohnen-Seite** | Frische, Vorrat, Start, Beste Bezüge, Mahlgrad-Diagramm, Klappbereiche | Bezug starten, Bearbeiten-Sheet, Packung-leer-Sheet, Neue Röstung |
| Tab **Mehr** | Konto, Geräte, Rezept, Backup, Daten | Geräte-Sheet, Backup-Sheets |
| **Wissen** (Buch oben) | Kapitel, Glossar, Suche | zurück zur Herkunft |

Belegt (Code): `App.jsx` (Tabs, `goTo`), `HistoryScreen.jsx`, `BeansScreen.jsx`, `BeanDetailScreen.jsx`, `InsightsScreen.jsx`, `MoreScreen.jsx`.

## Sackgassen (Befunde)

| # | Wo | Was fehlt | Taps heute | Taps danach |
|---|---|---|---|---|
| S1 | Bezug-Detail-Sheet (Verlauf) | Der Bohnenname ist reiner Text. Wer bei einem Bezug denkt «wie lief diese Bohne insgesamt?», muss das Sheet schliessen, zum Tab Bohnen wechseln, die Bohne suchen. Zurück landet danach in der Bohnenliste, nicht im Verlauf. | 3 + Suchen | 1 |
| S2 | Bohnen-Seite, Kachel «4 Bezüge» | Die Seite zeigt nur die 3 besten Bezüge. Alle Bezüge dieser Bohne sieht man nur im Verlauf: Tab Verlauf, Bohnen-Filter öffnen, Bohne wählen. | 3 | 1 |
| S3 | Bohnen-Seite, «Beste Bezüge» | Die Zeilen sind nicht antippbar (Belegt (Code): `<li>` ohne Knopf in `BeanDetailScreen.jsx`). Notiz, Zubereitung (WDT, Leveler, Milch) und «Gegenüber dem letzten Bezug» des besten Bezugs sind nur über den Verlauf erreichbar, wo man ihn erst wiederfinden muss. | 3 + Suchen | 1 |

Belegt (Bild): `ux-umbau/aufraeumen/5-bohne-light.png` (Beste Bezüge ohne Pfeil, Kachel «4 Bezüge» ohne Aktion).

## Empfehlung: Paket «Verbindungen»

**V1 Bohne im Bezug-Detail antippbar (löst S1).** Im Detail-Sheet wird die Zeile «Bohne» zu einem Link mit Pfeil `›`. Tippen öffnet die Bohnen-Seite. **Wichtig:** Zurück (Pfeil oder Android-Zurücktaste) führt wieder in den Verlauf, so wie es das Wissen heute schon mit `intent.from` macht. Gelöschte Bohne: kein Link. Aufwand klein: `goTo('beans', { page: beanId, from: 'history' })`, `BeansScreen` liest `intent.page`.

**V2 «Alle Bezüge ansehen» auf der Bohnen-Seite (löst S2).** Die Kachel «Bezüge» wird ein Knopf (wie heute schon «Packung eintragen» bei fehlendem Vorrat). Tippen wechselt in den Verlauf, Bohnen-Filter auf diese Bohne gesetzt. Aufwand klein: `HistoryScreen` bekommt `intent.bean`.

**V3 Beste Bezüge öffnen das Bezug-Detail (löst S3).** Tippen auf einen der besten Bezüge öffnet **dasselbe** Detail-Sheet wie im Verlauf (Löschen, Bewerten, Bearbeiten, Änderungszeile). Dafür wird das Sheet aus `HistoryScreen.jsx` in eine eigene Komponente `ShotDetailSheet.jsx` gezogen, damit es nicht doppelt gepflegt wird. Kein neuer Inhalt.

Zusammen ein PR, etwa so gross wie PR 19. Englisch bekommt die zwei neuen Texte mit («Alle Bezüge», Bedienungshilfe für den Bohnen-Link).

Annahme: Ihr schaut euch Bezüge einer Bohne tatsächlich an, nicht nur den Durchschnitt. Wenn das selten vorkommt, reicht V1 allein.

## Geprüft und verworfen

| Kandidat | Warum nicht |
|---|---|
| Eigener Detail-Screen statt Sheet für einen Bezug | Das Sheet zeigt alle Felder, scrollt bei Bedarf und schliesst mit Zurücktaste und Tippen daneben (Belegt (Bild) `ux-umbau/audit-gesamt/21-bezug-detail-light.png`). Eine Vollseite brächte nur einen Wechsel mehr. |
| Seite pro **Röstung** (Bezüge und Kurve einer Packung) | Mit Single Dosing und ein bis zwei Packungen pro Bohne trennt die Mahlgrad-Kurve über Ruhetage die Packungen schon ausreichend. Wäre eine vierte Auswertungsstelle (Gesamtaudit P3). |
| «Nochmal so» / «Als Start» an jedem Bezug | Wäre wieder eine fünfte Quelle für vorbelegte Werte, genau das, was PR 22 mit dem Rezept entfernt hat (Gesamtaudit P1). Der Start auf der Bohnen-Seite nimmt schon den besten Bezug mit Alterskorrektur, der letzte Bezug ist ohnehin Vorlage. |
| Vergleich zweier Bezüge nebeneinander | Die Zeile «Gegenüber dem letzten Bezug» im Detail deckt den häufigen Fall ab. Freie Paarwahl braucht eine Auswahl-Mechanik für einen seltenen Fall. |
| Geräte-Seite (Mühle, Maschine) mit Statistik | Ihr habt je ein Gerät. Alle Werte hängen an der Bohne, nicht am Gerät. |
| Personen-Seite (Yannic / Paloma) | Der Filter «Ich · Beide» auf Verlauf, Zahlen und Bohnen-Seite liefert dasselbe. |
| Punkte im Mahlgrad-Diagramm antippbar | Punkte haben 8 bis 17 px Durchmesser (`GrindChart.jsx`, `r = 4 + Note × 0.45`), gleiche Werte liegen übereinander. Tippziel unter 48 px (ui-standards). V3 erfüllt denselben Zweck über die Liste darüber. |
| Monate auf der Zahlen-Seite antippbar (Verlauf eines Monats) | Kein Handlungsbedarf erkennbar. Der Verlauf ist ohnehin nach Tagen gruppiert und reicht zurück. |
| Wischen zum Löschen im Verlauf | Versteckte Geste, Löschen mit Rückgängig ist mit 3 Taps schon schnell (Gesamtaudit F7). Risiko, aus Versehen zu wischen. |
| Herunterziehen zum Aktualisieren (Sync) | Der Abgleich läuft laufend. Ein Ziehen würde nichts tun, ausser Sicherheit vorzutäuschen. |
| Bohnen-Seite aus dem Bezug-Formular öffnen | Die Coach-Zeile bringt den Start und die Frische schon dorthin, wo du ziehst. Ein Sprung weg vom halb ausgefüllten Formular ist eher störend. |

## Abdeckung

Geprüft: alle 7 Bildschirme in `src/screens`, alle Sheets mit Aktionen (`BeanPicker`, `RateSheet`, `PackEmptySheet`, `BatchSheet`, Detail-Sheet, Geräte-, Backup-, Import-Sheets), `FilterBar`, `GrindChart`, `CoachLine`, Navigation in `App.jsx`. Bilder: `ux-umbau/aufraeumen/` (Stand PR 22). Nicht am Gerät geprüft: wie sich der Rücksprung V1 mit der Android-Zurücktaste anfühlt (Annahme: wie beim Wissen).

## Entscheid und Umsetzung (23. Dezember 2026)

Yannic: V1 bis V3 bauen, Verworfenes bleibt verworfen. Zusätzlich: Alles, was antippbar aussieht, soll es auch sein.

Dafür wurden alle Bildschirme und die 16 Wissens-Einträge mit einem Skript auf Elemente geprüft, die wie ein Knopf aussehen (Rahmen, Schatten, Pillenform, Akzentfarbe), aber keiner sind. **Regel seither: Rahmen mit › führt irgendwohin, flach ist reine Anzeige.**

| Fundstelle | Lösung |
|---|---|
| Bohnen-Seite, Kachel «Tage seit Röstung» | Öffnet und zeigt «Röstungen» |
| Bohnen-Seite, Kachel «Vorrat» | Öffnet die Bearbeitung mit der Packungsgrösse (wie schon «Packung eintragen») |
| Bohnen-Seite, Kachel «Ø Note» | Springt zu «Beste Bezüge» |
| Bohnen-Seite, Kachel «Bezüge» (V2) | Verlauf dieser Bohne. Ohne Personen-Filter, weil die Zahl beide zählt |
| Hinweis «nicht gespeichert» in der Kopfzeile | Führt zu «Mehr», wo die Erklärung steht |
| Zahlen-Seite, drei Kacheln | Flach, ohne Rahmen und Schatten |
| Marke «Faustregel», «Wieder kaufen?» auf der Bohnen-Seite | Nur noch Text |
| Wissen: Legende (sah aus wie Filter), Tabellenkarten (sahen aus wie Kapitel) | Flach |

Zurück führt nach einem Sprung an die gleiche Stelle (Filter, Scrollstand, offenes Fenster), auch nach dem Bearbeiten.
