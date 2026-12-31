// Backup als JSON (vollständig, wieder importierbar) und CSV (für Excel, nur Bezüge).
import { currentBatch, tempLabel } from './coffee.js';
import { drinkerOf, makerOf } from './who.js';
import { SCHEMA_VERSION, migrate, validateImport } from './model.js';

// Handy-Einstellungen, die in die Sicherungsdatei kommen (FM-27Q1-057): Sprache, Hell/Dunkel, Vibration, wer du bist.
// Sie gelten weiter pro Handy und werden nicht abgeglichen. Beim Einlesen übernimmt die App nur gültige Werte.
const PREF_CHECKS = {
  lang: (v) => v === 'de' || v === 'en',
  theme: (v) => ['system', 'light', 'dark'].includes(v),
  haptics: (v) => typeof v === 'boolean',
  me: (v) => typeof v === 'string' && v.length > 0,
};
export function backupPrefs(prefs) {
  if (!prefs || typeof prefs !== 'object') return null;
  const out = Object.fromEntries(Object.keys(PREF_CHECKS).filter((k) => PREF_CHECKS[k](prefs[k])).map((k) => [k, prefs[k]]));
  return Object.keys(out).length ? out : null;
}

export function toBackupJson(data, prefs = null) {
  const kept = backupPrefs(prefs);
  return JSON.stringify({ app: 'barista', schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), data, ...(kept ? { prefs: kept } : {}) }, null, 2);
}

// Liefert { data, prefs } oder { error: Fehler-Schlüssel für t() }. prefs ist null, wenn die Datei keine hat.
// «Wer bist du?» nur, wenn es die Person in den Daten gibt.
export function parseBackupJson(text) {
  let obj;
  try {
    obj = JSON.parse(text);
  } catch {
    return { error: 'err.notJson' };
  }
  const error = validateImport(obj);
  if (error) return { error };
  if (Math.max(obj.schemaVersion || 0, obj.data.schemaVersion || 0) > SCHEMA_VERSION) return { error: 'err.newer' };
  try {
    const data = migrate(obj.data);
    const prefs = backupPrefs(obj.prefs);
    if (prefs?.me && !data.people.some((p) => p.id === prefs.me)) delete prefs.me;
    return { data, prefs: prefs && Object.keys(prefs).length ? prefs : null };
  } catch {
    return { error: 'err.broken' };
  }
}

// Export nach einem Ladefehler: lesbares JSON wird verpackt wie ein Backup, sonst bleibt der Text unverändert.
export function rawBackup(raw) {
  try {
    const data = JSON.parse(raw);
    return JSON.stringify({ app: 'barista', schemaVersion: data?.schemaVersion, exportedAt: new Date().toISOString(), data }, null, 2);
  } catch {
    return String(raw || '');
  }
}

// ---------- Automatische Datei in «Dokumente/Barista» ----------
export const FILE_BACKUP_EVERY = 7 * 86400000;
export const FILE_BACKUP_KEEP = 4;

// Fällig: noch keine Datei oder die letzte ist eine Woche alt. Nur mit eigenen Einträgen (ohne Beispieldaten).
export function fileBackupDue(prefs, data, now = Date.now()) {
  if (![...data.beans, ...data.shots].some((e) => !e.demo)) return false;
  return now - (prefs?.fileBackup?.at || 0) >= FILE_BACKUP_EVERY;
}

// Name der nächsten Datei, die Liste danach und welche alten Dateien weg können. Die Uhrzeit macht den Namen
// eindeutig: Nach einer Neuinstallation darf die App ihre früheren Dateien nicht mehr überschreiben.
export function backupFilesNext(prev, now = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  const name = `barista-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}${p(now.getSeconds())}.json`;
  const all = [name, ...(prev?.names || [])];
  return { name, names: all.slice(0, FILE_BACKUP_KEEP), remove: all.slice(FILE_BACKUP_KEEP) };
}

function csvCell(value) {
  const s = value == null ? '' : String(value);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// Verhältnis als Zahl mit Komma (Spalte «Verhältnis 1:x»), sonst liest eine Tabelle «1:2.2» als Uhrzeit (Audit FM-27Q1-029).
// Semikolon und Dezimalkomma, damit Excel mit deutschsprachigen Einstellungen die Spalten direkt erkennt.
export function toShotsCsv(data, t, locale) {
  const beans = Object.fromEntries(data.beans.map((b) => [b.id, b]));
  const devices = Object.fromEntries(data.devices.map((d) => [d.id, d]));
  const num = (n, digits = 1) => (n == null || n === '' ? '' : Number(n).toFixed(digits).replace('.', ','));
  const header = ['date', 'time', 'by', 'for', 'bean', 'roaster', 'roastDate', 'days', 'drink', 'grinder', 'grind', 'machine', 'temp', 'dose', 'yield', 'ratio', 'shotTime', 'grindTime', 'wdt', 'leveler', 'milk', 'balance', 'channel', 'rating', 'note', 'kind'].map((k) => t(`csv.${k}`));
  const rows = [...data.shots]
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((s) => {
      const d = new Date(s.createdAt);
      const bean = beans[s.beanId] || {};
      const batch = (bean.batches || []).find((b) => b.id === s.batchId) || currentBatch(bean);
      return [
        d.toLocaleDateString(locale),
        d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
        (data.people || []).find((p) => p.id === makerOf(s))?.name,
        (data.people || []).find((p) => p.id === drinkerOf(s))?.name,
        bean.name, bean.roaster, batch?.roastDate, s.daysSinceRoast, t(`drink.${s.drink}`),
        devices[s.grinderId]?.name, num(s.grind, Number.isInteger(s.grind) ? 0 : 1),
        devices[s.machineId]?.name, s.quick ? '' : tempLabel(s.temperature, t),
        num(s.dose), num(s.yield), s.quick || !Number(s.dose) ? '' : num(s.yield / s.dose), s.time,
        s.dosing === 'timed' ? num(s.grindTime) : '', s.wdt == null ? '' : t(s.wdt ? 'csv.yes' : 'csv.no'), s.leveler == null ? '' : t(s.leveler ? 'csv.yes' : 'csv.no'),
        s.milkType ? `${t(`milk.${s.milkType}`)}${s.milkMl ? ` ${s.milkMl} ml` : ''}` : '', s.balance == null ? '' : s.balance,
        s.channel ? t('csv.yes') : s.rating || s.balance != null ? t('csv.no') : '', s.rating,
        s.note, t(s.quick ? 'quick.title' : 'csv.shot'),
      ];
    });
  // BOM am Anfang, damit Excel Umlaute korrekt anzeigt.
  return '﻿' + [header, ...rows].map((r) => r.map(csvCell).join(';')).join('\r\n');
}

export function backupFileName(ext) {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `barista-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.${ext}`;
}
