// Backup als JSON (vollständig, wieder importierbar) und CSV (für Excel, nur Bezüge).
import { currentBatch, formatRatio, tempLabel } from './coffee.js';
import { SCHEMA_VERSION, migrate, validateImport } from './model.js';

export function toBackupJson(data) {
  return JSON.stringify({ app: 'barista', schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), data }, null, 2);
}

// Liefert { data } oder { error: Fehler-Schlüssel für t() }.
export function parseBackupJson(text) {
  let obj;
  try {
    obj = JSON.parse(text);
  } catch {
    return { error: 'err.notJson' };
  }
  const error = validateImport(obj);
  if (error) return { error };
  return { data: migrate(obj.data) };
}

function csvCell(value) {
  const s = value == null ? '' : String(value);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// Semikolon und Dezimalkomma, damit Excel mit deutschsprachigen Einstellungen die Spalten direkt erkennt.
export function toShotsCsv(data, t, locale) {
  const beans = Object.fromEntries(data.beans.map((b) => [b.id, b]));
  const devices = Object.fromEntries(data.devices.map((d) => [d.id, d]));
  const num = (n, digits = 1) => (n == null || n === '' ? '' : Number(n).toFixed(digits).replace('.', ','));
  const header = ['date', 'time', 'by', 'bean', 'roaster', 'roastDate', 'days', 'drink', 'grinder', 'grind', 'machine', 'temp', 'dose', 'yield', 'ratio', 'shotTime', 'grindTime', 'wdt', 'leveler', 'milk', 'balance', 'rating', 'note'].map((k) => t(`csv.${k}`));
  const rows = [...data.shots]
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((s) => {
      const d = new Date(s.createdAt);
      const bean = beans[s.beanId] || {};
      const batch = (bean.batches || []).find((b) => b.id === s.batchId) || currentBatch(bean);
      return [
        d.toLocaleDateString(locale),
        d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
        (data.people || []).find((p) => p.id === s.authorId)?.name,
        bean.name, bean.roaster, batch?.roastDate, s.daysSinceRoast, t(`drink.${s.drink}`),
        devices[s.grinderId]?.name, num(s.grind, Number.isInteger(s.grind) ? 0 : 1),
        devices[s.machineId]?.name, tempLabel(s.temperature, t),
        num(s.dose), num(s.yield), formatRatio(s.yield / s.dose), s.time,
        s.dosing === 'timed' ? num(s.grindTime) : '', s.wdt == null ? '' : t(s.wdt ? 'csv.yes' : 'csv.no'), s.leveler == null ? '' : t(s.leveler ? 'csv.yes' : 'csv.no'),
        s.milkType ? `${t(`milk.${s.milkType}`)}${s.milkMl ? ` ${s.milkMl} ml` : ''}${s.milkTemp != null ? ` ${s.milkTemp}°C` : ''}${s.milkFroth != null ? ` ${t('milk.frothN', { n: s.milkFroth })}` : ''}` : '', s.balance == null ? '' : s.balance, s.rating,
        s.note,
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
