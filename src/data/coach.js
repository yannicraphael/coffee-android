// Coach-Zeile auf dem Bezug-Bildschirm: Es erscheint immer nur der wichtigste Hinweis.
// Reine Funktionen ohne Oberfläche (Texte macht ShotScreen), darum gut testbar.

import { drinkGroup, isRated } from './coffee.js';
import { GOOD_RATING } from './profile.js';
import { makerOf, ratesIt } from './who.js';

const HOUR = 3600000;
const DAY = 24 * HOUR;

// Reihenfolge = Priorität (Brief 3.1): Plan, Ertrag wandert (Audit 2026-12-27, Nr. 7), Startvorschlag, offene Bewertung,
// Frische-Warnung, Backup. Bewerten kommt vor der Frische: Die Frische steht ohnehin in der Bohnenzeile (UM-27Q1-025).
export const COACH_ORDER = ['plan', 'drift', 'start', 'rate', 'fresh', 'backup'];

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

// Noch nicht bewertete Bezüge, die du getrunken hast, aus den letzten 24 Stunden, neuester zuerst.
export function recentUnrated(shots, me, { now = Date.now(), exceptId = null, synced = true } = {}) {
  return (shots || [])
    .filter((s) => !s.quick && !isRated(s) && ratesIt(s, me, { synced }) && s.id !== exceptId && now - s.createdAt < RATE_WINDOW_MS)
    .sort((a, b) => b.createdAt - a.createdAt);
}

// Wählt den einen Hinweis. dismissed = Liste der Arten, die du mit ✕ ausgeblendet hast.
// Ergebnis: { kind, ... } oder null.
export function pickCoach({ plan = null, drift = null, suggestion = null, freshLevel = null, unratedRecent = [], backupDue: due = false, dismissed = [] } = {}) {
  const off = new Set(dismissed);
  const items = {
    plan: plan ? { kind: 'plan', plan } : null,
    drift: drift ? { kind: 'drift', drift } : null,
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
  const own = me ? pool.filter((s) => makerOf(s) === me) : [];
  const last = (own.length ? own : pool).reduce((a, b) => (b.createdAt > a.createdAt ? b : a));
  if (!isRated(last)) return false;
  const goodRating = last.rating == null || last.rating >= GOOD_RATING;
  const balanced = (last.balance == null || Number(last.balance) === 0) && !last.channel;
  return !(goodRating && balanced);
}

// Ertrag wandert (Nr. 7): Deine letzten drei Bezüge dieser Packung hatten dieselbe Einstellung (Mahlgrad, Temperatur,
// Zeit, Dosis), aber der Ertrag sinkt oder steigt stetig um zusammen mindestens 3 g. Dann lieber jetzt eine Stufe
// ändern, bevor er aus dem Zielfenster fällt. Sinkt der Ertrag, fliesst es langsamer: gröber. Steigt er: feiner.
// form = aktuelle Werte im Formular; hat man dort schon etwas geändert, kommt kein Hinweis.
export const DRIFT_MIN_G = 3;
export function yieldDrift(shots, { beanId, batchId = null, me = null, drink = 'espresso', grinderId = null, form = null } = {}) {
  if (!beanId) return null;
  const same = (a, b) => ['grind', 'temperature', 'time', 'dose'].every((k) => Number(a[k] ?? 0) === Number(b[k] ?? 0));
  const last3 = (shots || [])
    .filter((s) => !s.quick && s.beanId === beanId && (!batchId || s.batchId === batchId) && (!me || makerOf(s) === me)
      && drinkGroup(s.drink) === drinkGroup(drink) && (!grinderId || !s.grinderId || s.grinderId === grinderId) && Number(s.yield))
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(-3);
  if (last3.length < 3 || !same(last3[0], last3[1]) || !same(last3[1], last3[2])) return null;
  if (form && !same(form, last3[2])) return null;
  const ys = last3.map((s) => Number(s.yield));
  const down = ys[0] > ys[1] && ys[1] > ys[2];
  const up = ys[0] < ys[1] && ys[1] < ys[2];
  if (!(down || up) || Math.abs(ys[2] - ys[0]) < DRIFT_MIN_G) return null;
  return { dir: down ? 'coarser' : 'finer', yields: ys, at: last3[2].id };
}
