# Barista

Persönliches Kaffee-Logbuch für Android (Sage Barista Touch, Smart Grinder Pro). Offline-first, Vite + React + Capacitor.

## Entwickeln
```
npm install
npm run dev          # Browser-Vorschau
npm run build        # Web-App nach dist/
npm test             # Rechenlogik prüfen
npm run e2e          # Klicktest auf dist/ (vorher npm run build)
npm run cap:sync     # Web-App ins Android-Projekt kopieren
```

## Test-APK
GitHub → Actions → "Android Test-APK" → letzter Lauf → Artifact `barista-debug-apk`.
Die signierte Release-APK folgt in Phase 5 (Keystore nur als GitHub Secret, nie im Repo).

## Offene Punkte für die APK
Android-Zurücktaste, Statusleiste/Splash/Icon, Bildschirm anlassen am Bezug-Tab, Export über das Teilen-Menü statt Download (`src/platform/files.js`), später Firebase-Sync.
