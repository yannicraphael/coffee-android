// Datei speichern, plattformabhängig.
// Browser (Vite-Entwicklung): Download über einen temporären Link.
// APK: Datei in den Zwischenordner schreiben und über das Android-Teilen-Menü anbieten
// (Drive, Mail, Dateien). Ein Download-Link funktioniert in der WebView nicht.
import { isNative } from './native.js';

// Ergebnis: 'saved', 'cancelled' (Teilen-Menü abgebrochen, nichts gesichert) oder 'failed'.
export async function saveFile(fileName, content, mimeType) {
  if (isNative) {
    try {
      const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
      const { uri } = await Filesystem.writeFile({ path: fileName, data: content, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: fileName, url: uri, dialogTitle: fileName });
      return 'saved';
    } catch (e) {
      return /cancel/i.test(String(e?.message || e)) ? 'cancelled' : 'failed';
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
    return 'saved';
  } catch {
    return 'failed';
  }
}

// Datei in den öffentlichen Ordner «Dokumente/Barista» schreiben und alte eigene Dateien (remove) löschen.
// Der Ordner bleibt beim Deinstallieren erhalten. Ab Android 11 braucht das keine Berechtigung;
// auf älteren Geräten schlägt es fehl und die App meldet das unter Mehr.
export async function writeDocument(name, content, remove = []) {
  try {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
    const directory = Directory.Documents;
    await Filesystem.writeFile({ path: `Barista/${name}`, data: content, directory, encoding: Encoding.UTF8, recursive: true });
    for (const old of remove) {
      try { await Filesystem.deleteFile({ path: `Barista/${old}`, directory }); } catch { /* schon weg */ }
    }
    return true;
  } catch (err) {
    console.warn('Datei-Sicherung fehlgeschlagen', err);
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
