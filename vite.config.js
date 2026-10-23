import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// "single": alles in eine HTML-Datei packen (nur für das Claude-Artefakt).
// Normaler Build (für Capacitor/APK) erzeugt den Ordner dist/ mit getrennten Dateien.
// Die Build-Nummer kommt aus dem Bau-Workflow (VERSION_CODE = Nummer des GitHub-Laufs).
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [react(), viteSingleFile()] : [react()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    // Im Claude-Artefakt (Modus single) gibt es keinen Sync: Firebase bleibt dort draussen.
    __SYNC__: JSON.stringify(mode !== 'single'),
    __BUILD__: JSON.stringify(process.env.VERSION_CODE || 'dev'),
  },
  test: { environment: 'node', include: ['src/**/*.test.js'] },
}));
