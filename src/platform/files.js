// Datei speichern, plattformabhängig.
// Browser (Vite-Entwicklung): Download über einen temporären Link.
// Claude-Artefakt: Downloads sind dort gesperrt, darum bietet die App zusätzlich "Kopieren" an.
// APK (Phase 4): diese Funktion wird durch @capacitor/filesystem + @capacitor/share ersetzt,
// damit die Datei über das Android-Teilen-Menü (Drive, Mail, Dateien) gesichert werden kann.

export async function saveFile(fileName, content, mimeType) {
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
