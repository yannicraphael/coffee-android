// Sicherung oder CSV direkt ins Teilen-Menü (Dateien, Drive, Mail). Nur eine wirklich gespeicherte Datei zählt als Sicherung.
// Gleich unter «Mehr» und beim Hinweis «Jetzt sichern» im Bezug (FM-27Q1-018).
import { backupFileName, toBackupJson, toShotsCsv } from '../data/exportImport.js';
import { saveFile } from '../platform/files.js';

export async function exportFile(type, { data, prefs, t, locale, updatePrefs, toast }) {
  const json = type === 'json';
  const res = await saveFile(backupFileName(type), json ? toBackupJson(data, prefs) : toShotsCsv(data, t, locale), json ? 'application/json' : 'text/csv;charset=utf-8');
  if (res === 'saved' && json) updatePrefs({ lastBackupAt: Date.now() });
  if (res === 'saved') toast(t('toast.exported'));
  else toast(t(res === 'cancelled' ? 'toast.saveCancelled' : 'crash.exportFailed'), { tone: 'warn' });
  return res;
}
