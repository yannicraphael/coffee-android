// Reine Abgleich-Logik ohne Netzwerk (gut testbar). Regeln:
// - Jeder Eintrag (Bohne, Bezug, Gerät) hat einen Zeitstempel (stamp). Die neuere Änderung gewinnt.
// - Gelöschtes wird als Löschmarker (tombstone) gemerkt, sonst kämen Einträge vom anderen Handy zurück.
// - Beispieldaten (demo) werden nie abgeglichen.
import { normalizeShot } from '../data/model.js';

export const KINDS = ['beans', 'shots', 'devices'];

export const stamp = (e) => (e && (e.updatedAt || e.createdAt)) || 0;

export function emptyTombstones() {
  return { beans: {}, shots: {}, devices: {} };
}

const ids = (list) => new Set(list.map((e) => e.id));

// Vergleicht zwei Datenstände: gelöschte Einträge werden zu Löschmarkern, geänderte Rezept-/Währungs-/Geräte-Auswahl
// bekommt einen neuen metaUpdatedAt. Wird nach jeder lokalen Änderung aufgerufen.
export function trackChanges(prev, next, now = Date.now()) {
  if (!prev || prev === next) return next;
  let out = next;
  for (const kind of KINDS) {
    const still = ids(next[kind]);
    const gone = prev[kind].filter((e) => !still.has(e.id) && !e.demo);
    if (gone.length) {
      const tombs = { ...(out.tombstones?.[kind] || {}) };
      for (const e of gone) tombs[e.id] = now;
      out = { ...out, tombstones: { ...(out.tombstones || emptyTombstones()), [kind]: tombs } };
    }
  }
  const metaChanged = JSON.stringify(sharedMeta(prev)) !== JSON.stringify(sharedMeta(next));
  if (metaChanged) out = { ...out, metaUpdatedAt: now };
  return out;
}

export function sharedMeta(d) {
  return { recipe: d.recipe, currency: d.currency, active: d.active };
}

// Wendet Dokumente vom Server auf die lokalen Daten an. remote = { beans: [], shots: [], devices: [], meta: doc | null }
export function mergeRemote(data, remote) {
  let out = { ...data, tombstones: { ...emptyTombstones(), ...(data.tombstones || {}) } };
  for (const kind of KINDS) {
    const docs = remote[kind] || [];
    if (!docs.length) continue;
    let list = out[kind];
    const tombs = { ...out.tombstones[kind] };
    let changed = false;
    for (const doc of docs) {
      const local = list.find((e) => e.id === doc.id);
      if (doc.deleted) {
        if (!local) {
          tombs[doc.id] = Math.max(tombs[doc.id] || 0, doc.updatedAt || 0);
        } else if (!local.demo && stamp(local) <= (doc.updatedAt || 0)) {
          list = list.filter((e) => e.id !== doc.id);
          tombs[doc.id] = doc.updatedAt || 0;
          changed = true;
        }
        continue;
      }
      const tomb = tombs[doc.id];
      if (tomb && tomb >= stamp(doc)) continue;
      // Noten vom anderen Handy auf die Fünferskala bringen (model.js, Schema 8).
      const entity = kind === 'shots' ? normalizeShot({ ...doc }) : { ...doc };
      if (!local) {
        list = [...list, entity];
        changed = true;
      } else if (!local.demo && stamp(entity) > stamp(local)) {
        list = list.map((e) => (e.id === doc.id ? entity : e));
        changed = true;
      }
    }
    out = { ...out, [kind]: changed ? list : out[kind], tombstones: { ...out.tombstones, [kind]: tombs } };
  }
  const meta = remote.meta;
  if (meta && (meta.updatedAt || 0) > (out.metaUpdatedAt || 0)) {
    out = { ...out, metaUpdatedAt: meta.updatedAt, recipe: { ...out.recipe, ...(meta.recipe || {}) }, currency: meta.currency || out.currency, active: { ...out.active, ...(meta.active || {}) } };
  }
  return out;
}

// Firestore verträgt kein undefined: Eintrag als reines JSON.
export const clean = (obj) => JSON.parse(JSON.stringify(obj));

// Was muss zum Server? state.pushed merkt, welcher Stand pro Eintrag schon dort ist.
// Liefert [{ key, kind, id, doc }], key dient zum Abhaken in state.pushed.
export function pendingPushes(data, pushed = {}) {
  const out = [];
  for (const kind of KINDS) {
    for (const e of data[kind]) {
      if (e.demo) continue;
      const ts = stamp(e);
      const key = `${kind}/${e.id}`;
      if (!(key in pushed) || pushed[key] < ts) out.push({ key, kind, id: e.id, ts, doc: { ...clean(e), updatedAt: ts } });
    }
    for (const [id, ts] of Object.entries(data.tombstones?.[kind] || {})) {
      const key = `${kind}/${id}`;
      if (!(key in pushed) || pushed[key] < ts) out.push({ key, kind, id, ts, doc: { id, deleted: true, updatedAt: ts } });
    }
  }
  const mts = data.metaUpdatedAt || 0;
  if (mts && (!('meta' in pushed) || pushed.meta < mts)) {
    out.push({ key: 'meta', kind: 'meta', id: 'shared', ts: mts, doc: { ...clean(sharedMeta(data)), updatedAt: mts } });
  }
  return out;
}
