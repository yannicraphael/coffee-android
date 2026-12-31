// Erweiterungen aus docs/audit-features-2026-12.md: Vorrat-Hinweis (B), Sicherungen im Handy (C),
// Bohnen-Rangliste (D) und Monatsübersicht (F). Reine Funktionen ohne Oberfläche, mit Tests.
import { currentBatch, shotCost, stockLeft } from './coffee.js';
import { filterShots } from './beanStats.js';
import { emptyData, migrate } from './model.js';

const DAY = 86400000;
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

// ---------- B: Vorrat ----------
export const STOCK_LOW_SHOTS = 3;

// «Bald leer»: aktuelle Packung reicht noch für höchstens 3 Bezüge. null, wenn unbekannt oder genug da.
// level: 'empty' bei 0 g, 'soon' unter einer Dosis, sonst 'low'. Eine Regel für Liste und Bohnen-Seite (Audit FM-27Q1-011).
export function stockLow(bean, shots, dose) {
  if (!bean || bean.archived) return null;
  const s = stockLeft(currentBatch(bean), shots, dose);
  if (!s || s.shots == null || s.shots > STOCK_LOW_SHOTS) return null;
  return { ...s, level: s.left <= 0 ? 'empty' : s.shots === 0 ? 'soon' : 'low' };
}

// Shop-Link: nur http(s), ohne Schema wird https ergänzt. Alles andere (z. B. javascript:) ergibt null.
export function shopHref(raw) {
  const v = String(raw || '').trim();
  if (!v) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withScheme);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
}

// ---------- D: Rangliste ----------
export const REBUY = ['yes', 'maybe', 'no'];
export const RANK_MIN = 3; // so viele bewertete Bezüge braucht eine Bohne für die Rangliste

// Wert einer Bohne: Durchschnitt ihrer besten 3 Noten (nach Filter Person). Bohnen mit weniger als 3 Noten stehen separat.
export function beanRanking(beans, shots, { person = 'all' } = {}) {
  const pool = filterShots(shots, { person });
  const rows = beans.filter((b) => !b.demo || pool.some((s) => s.beanId === b.id)).map((b) => {
    const ratings = pool.filter((s) => s.beanId === b.id && s.rating).map((s) => s.rating).sort((x, y) => y - x);
    return { bean: b, n: ratings.length, score: ratings.length ? Math.round(mean(ratings.slice(0, 3)) * 10) / 10 : null };
  });
  const ranked = rows.filter((r) => r.n >= RANK_MIN).sort((a, b) => b.score - a.score || b.n - a.n);
  const few = rows.filter((r) => r.n < RANK_MIN).sort((a, b) => b.n - a.n || (b.bean.createdAt || 0) - (a.bean.createdAt || 0));
  return { ranked, few };
}

// ---------- F: Monatsübersicht ----------
export const monthKey = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

// Pro Monat (neueste zuerst): Anzahl Bezüge, Kosten (nur wo Preis und Packungsgrösse bekannt), Ø Note,
// meistgenutzte Bohne und bester Bezug. person filtert wie im Verlauf.
export function monthlySummary(shots, beans, { person = 'all' } = {}) {
  const byId = new Map(beans.map((b) => [b.id, b]));
  const months = new Map();
  for (const s of filterShots(shots, { person })) {
    const k = monthKey(s.createdAt);
    if (!months.has(k)) months.set(k, []);
    months.get(k).push(s);
  }
  return [...months.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([key, list]) => {
    let cost = 0;
    let costed = 0;
    const uses = new Map();
    for (const s of list) {
      const bean = byId.get(s.beanId);
      const c = shotCost(s, bean);
      if (c != null) { cost += c; costed += 1; }
      uses.set(s.beanId, (uses.get(s.beanId) || 0) + 1);
    }
    const rated = list.filter((s) => s.rating);
    const [topId, topN] = [...uses.entries()].sort((a, b) => b[1] - a[1])[0];
    const best = rated.slice().sort((a, b) => b.rating - a.rating || b.createdAt - a.createdAt)[0] || null;
    return {
      key,
      count: list.length,
      cost: costed ? Math.round(cost * 100) / 100 : null,
      costPartial: costed > 0 && costed < list.length,
      avgRating: rated.length ? Math.round(mean(rated.map((s) => s.rating)) * 10) / 10 : null,
      topBean: byId.get(topId) || null,
      topBeanCount: topN,
      best,
    };
  });
}

// ---------- C: Sicherungen im Handy ----------
export const SNAPSHOT_KEEP = 7;
export const SNAPSHOT_EVERY = 20 * 3600000; // etwa einmal pro Tag (auch wenn die App morgens etwas früher startet)

// Kopie ohne Beispieldaten. Nur Bohnen, Bezüge und Geräte zählen für «Gelöschtes zurückholen».
// Rezept, Währung, aktive Geräte, Personen und Löschmarker kommen mit, damit «Mit Sicherung weitermachen» nach
// einem Ladefehler nichts auf den Standard zurücksetzt (FM-27Q1-034).
const SNAPSHOT_EXTRA = ['recipe', 'currency', 'active', 'people', 'tombstones', 'metaUpdatedAt', 'lastBeanId'];
export function makeSnapshot(data, now = Date.now()) {
  const extra = Object.fromEntries(SNAPSHOT_EXTRA.filter((k) => data[k] !== undefined).map((k) => [k, data[k]]));
  return {
    at: now,
    beans: data.beans.filter((b) => !b.demo),
    shots: data.shots.filter((s) => !s.demo),
    devices: data.devices,
    ...extra,
  };
}

// Vollständiger Datenstand aus einer Sicherung (nach einem Ladefehler). Wirft, wenn auch sie beschädigt ist.
// Ältere Sicherungen ohne Rezept und Co. bekommen den Standard.
export function snapshotData(snap, t) {
  const extra = Object.fromEntries(SNAPSHOT_EXTRA.filter((k) => snap[k] !== undefined).map((k) => [k, snap[k]]));
  return migrate({ ...emptyData(t), ...extra, beans: snap.beans, shots: snap.shots, devices: snap.devices });
}

// Neueste Sicherung, die sich laden lässt, oder null.
export function usableSnapshot(list) {
  return (list || []).find((s) => {
    try { return snapshotData(s).beans.length > 0; } catch { return false; }
  }) || null;
}

export function snapshotDue(list, now = Date.now()) {
  if (!list?.length) return true;
  return now - (list[0].at || 0) >= SNAPSHOT_EVERY;
}

// Neueste zuerst, höchstens SNAPSHOT_KEEP. Leere Daten (z. B. frisch installiert) werden nicht gesichert.
export function addSnapshot(list, snap) {
  if (!snap.beans.length && !snap.shots.length) return list || [];
  return [snap, ...(list || [])].slice(0, SNAPSHOT_KEEP);
}

// Was steht in der Sicherung, fehlt aber heute? (gelöscht oder verloren)
export function missingFrom(data, snap) {
  const have = (kind) => new Set(data[kind].map((e) => e.id));
  const hb = have('beans');
  const hs = have('shots');
  const beans = snap.beans.filter((b) => !hb.has(b.id));
  const shots = snap.shots.filter((s) => !hs.has(s.id));
  return { beans, shots };
}

// Gelöschtes zurückholen: Fehlende Bohnen und Bezüge kommen zurück, mit neuem Zeitstempel, damit sie
// beim Abgleich gegen den Löschmarker gewinnen und auch auf dem anderen Handy wieder erscheinen.
// Vorhandene Einträge bleiben unverändert (nichts Neueres wird überschrieben).
// Ein zurückgeholter Bezug, dessen Bohne fehlt und nicht in der Sicherung steht, bleibt weg.
export function restoreMissing(data, snap, now = Date.now()) {
  const { beans, shots } = missingFrom(data, snap);
  const beanIds = new Set([...data.beans, ...beans].map((b) => b.id));
  const backShots = shots.filter((s) => beanIds.has(s.beanId));
  const touch = (e) => ({ ...e, updatedAt: now });
  const dropTombs = (tombs = {}, list) => {
    const out = { ...tombs };
    for (const e of list) delete out[e.id];
    return out;
  };
  return {
    ...data,
    beans: [...data.beans, ...beans.map(touch)],
    shots: [...data.shots, ...backShots.map(touch)],
    tombstones: {
      ...(data.tombstones || {}),
      beans: dropTombs(data.tombstones?.beans, beans),
      shots: dropTombs(data.tombstones?.shots, backShots),
    },
  };
}

export const daysAgo = (ts, now = Date.now()) => Math.floor((now - ts) / DAY);
