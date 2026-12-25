// Coach-Zeile auf dem Bezug-Bildschirm: Es erscheint immer nur der wichtigste Hinweis.
// Reine Funktionen ohne Oberfläche (Texte macht ShotScreen), darum gut testbar.

import { isRated } from './coffee.js';
import { GOOD_RATING } from './profile.js';

const HOUR = 3600000;
const DAY = 24 * HOUR;

// Reihenfolge = Priorität (Brief 3.1): Plan, Startvorschlag, Frische-Warnung, offene Bewertung, Backup.
export const COACH_ORDER = ['plan', 'start', 'fresh', 'rate', 'backup'];

// Offene Bewertungen zeigt der Bezug-Bildschirm nur 24 Stunden lang, danach nur noch der Verlauf.
export const RATE_WINDOW_MS = DAY;

// Backup-Erinnerung: ohne Sync alle 14 Tage, mit Sync nur noch alle 60 Tage als zusätzliche Sicherung.
export const BACKUP_MIN_SHOTS = 5; // vorher gibt es noch nichts Wertvolles zu sichern
export const BACKUP_EVERY_DAYS = 14;
export const BACKUP_EVERY_DAYS_SYNCED = 60;

export function backupDue(prefs, shotCount, { now = Date.now(), synced = false } = {}) {
  if (shotCount < BACKUP_MIN_SHOTS) return false;
  if (prefs?.backupSnooze && prefs.backupSnooze > now) return false;
  // Mit Sync genügt die automatische Datei auf dem Handy; ohne Sync wäre bei Verlust des Handys alles weg.
  const last = Math.max(prefs?.lastBackupAt || 0, synced ? prefs?.fileBackup?.at || 0 : 0);
  if (!last) return true;
  return now - last > (synced ? BACKUP_EVERY_DAYS_SYNCED : BACKUP_EVERY_DAYS) * DAY;
}

// «Später» schiebt die Erinnerung auf: ohne Sync 7 Tage, mit Sync 30 Tage.
export function backupSnoozeUntil({ now = Date.now(), synced = false } = {}) {
  return now + (synced ? 30 : 7) * DAY;
}

// Eigene, noch nicht bewertete Bezüge der letzten 24 Stunden, neuester zuerst.
export function recentUnrated(shots, me, { now = Date.now(), exceptId = null } = {}) {
  return (shots || [])
    .filter((s) => !s.quick && !isRated(s) && s.authorId === me && s.id !== exceptId && now - s.createdAt < RATE_WINDOW_MS)
    .sort((a, b) => b.createdAt - a.createdAt);
}

// Wählt den einen Hinweis. dismissed = Liste der Arten, die du mit ✕ ausgeblendet hast.
// Ergebnis: { kind, ... } oder null.
export function pickCoach({ plan = null, suggestion = null, freshLevel = null, unratedRecent = [], backupDue: due = false, dismissed = [] } = {}) {
  const off = new Set(dismissed);
  const items = {
    plan: plan ? { kind: 'plan', plan } : null,
    start: suggestion ? { kind: 'start', suggestion } : null,
    fresh: freshLevel === 'young' || freshLevel === 'old' ? { kind: 'fresh', level: freshLevel } : null,
    rate: unratedRecent?.length ? { kind: 'rate', shots: unratedRecent } : null,
    backup: due ? { kind: 'backup' } : null,
  };
  for (const kind of COACH_ORDER) {
    if (items[kind] && !off.has(kind)) return items[kind];
  }
  return null;
}

// Frische-Warnung mit ✕ für diese Packung ausgeblendet? off = prefs.freshOff: { [beanId]: batchId }.
// Eine neue Packung derselben Bohne warnt wieder.
export function freshHidden(off, beanId, batchId) {
  return Boolean(batchId && off && off[beanId] === batchId);
}

// Startvorschlag nur, wenn es etwas zu starten gibt (Audit 2026-12-23, A1):
// neue Bohne oder neue Röstung (noch kein Bezug damit), oder der letzte Bezug war nicht gut
// (Note unter 7 oder Regler nicht ausgewogen). Ein unbewerteter letzter Bezug zählt nicht als schlecht.
// off = prefs.startOff: { [beanId]: batchId }. «Nein danke» und «Übernehmen» gelten für diese Röstung.
export function startWanted(shots, { beanId, batchId = null, me = null, off = null } = {}) {
  if (!beanId) return false;
  const key = batchId ?? 'none';
  if (off && off[beanId] === key) return false;
  const pool = (shots || []).filter((s) => !s.quick && s.beanId === beanId && (!batchId || s.batchId === batchId));
  if (!pool.length) return true;
  const own = me ? pool.filter((s) => s.authorId === me) : [];
  const last = (own.length ? own : pool).reduce((a, b) => (b.createdAt > a.createdAt ? b : a));
  if (!isRated(last)) return false;
  const goodRating = last.rating == null || last.rating >= GOOD_RATING;
  const balanced = last.balance == null || Number(last.balance) === 0;
  return !(goodRating && balanced);
}
