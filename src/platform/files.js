// Datei speichern, plattformabhängig.
// Browser (Vite-Entwicklung): Download über einen temporären Link.
// Claude-Artefakt: Downloads sind dort gesperrt, darum bietet die App zusätzlich "Kopieren" an.
// APK: Datei in den Zwischenordner schreiben und über das Android-Teilen-Menü anbieten
// (Drive, Mail, Dateien). Ein Download-Link funktioniert in der WebView nicht.
import { isNative } from './native.js';

export async function saveFile(fileName, content, mimeType) {
  if (isNative) {
    try {
      const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
      const { uri } = await Filesystem.writeFile({ path: fileName, data: content, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: fileName, url: uri, dialogTitle: fileName });
      return true;
    } catch (e) {
      // Abbrechen im Teilen-Menü ist kein Fehler
      return /cancel/i.test(String(e?.message || e));
    }
  }
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return true;
  } catch {
    return false;
  }
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}
