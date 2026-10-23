import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// "single": alles in eine HTML-Datei packen (nur für das Claude-Artefakt).
// Normaler Build (für Capacitor/APK) erzeugt den Ordner dist/ mit getrennten Dateien.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [react(), viteSingleFile()] : [react()],
}));
