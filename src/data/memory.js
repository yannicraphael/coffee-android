// Gedächtnis beim Hinweis (Audit 2026-12-27, Nr. 6): Der Hinweis für den nächsten Bezug schaut auf die letzten Bezüge
// dieser Packung, nicht nur auf den letzten. Reine Funktionen, ohne Oberfläche.
//
// Grundlage sind deine eigenen, bewerteten Bezüge derselben Bohne, Packung, Getränke-Gruppe und Mühle.
// Drei Regeln, in dieser Reihenfolge:
//  1. Zurück zum Besten: Die letzten zwei Bezüge (inklusive diesem) sind schlechter als der beste der Packung.
//  2. Pendeln: Du springst bei einem Hebel zwischen zwei Werten hin und her (a, b, a, b), und der Hinweis
//     will wieder zurück. Dann bleibt der bessere Wert und die Zeit ändert sich um 1 s.
//  3. Nichts wiederholen, was schon schlechter war: Dieselbe Änderung vom selben Wert aus hat schon geschadet.
//     Dann kommt der nächste Hebel (Temperatur ↔ Zeit). Beim Mahlgrad gibt es keinen Ersatz, er folgt dem Ertrag.
import { drinkGroup, isRated } from './coffee.js';
import { fullShots } from './quick.js';
import { GOOD_RATING } from './profile.js';
import { makerOf } from './who.js';

const LEVER_KEYS = ['grind', 'temperature', 'time'];
const num = (v) => (v == null || v === '' ? null : Number(v));
const pad = (n) => String(n).padStart(2, '0');
const shortDate = (ms) => { const d = new Date(ms); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.`; };

// Ist b schlechter als a? Zuerst die Note, sonst der Regler (weiter weg von «ausgewogen» = schlechter).
export function worse(a, b) {
  if (a?.rating && b?.rating) return b.rating < a.rating;
  if (a?.balance != null && b?.balance != null) return Math.abs(b.balance) > Math.abs(a.balance) || Boolean(b.channel && !a.channel);
  return false;
}
// Wie gut ist ein Bezug? Für «der bessere von zwei Werten». Höher = besser.
const quality = (s) => (s.rating ? s.rating * 10 : 0) - (s.balance != null ? Math.abs(s.balance) * 3 : 0) - (s.channel ? 5 : 0);

// Deine Bezüge dieser Packung, ältester zuerst, ohne den aktuellen.
export function packHistory(shots, shot) {
  const at = shot.createdAt ?? Infinity;
  return fullShots(shots || [])
    .filter((s) => s.id !== shot.id && isRated(s) && s.beanId === shot.beanId
      && (!shot.batchId || s.batchId === shot.batchId)
      && (!makerOf(shot) || makerOf(s) === makerOf(shot))
      && drinkGroup(s.drink) === drinkGroup(shot.drink)
      && (!shot.grinderId || !s.grinderId || s.grinderId === shot.grinderId)
      && s.createdAt < at)
    .sort((a, b) => a.createdAt - b.createdAt);
}

// Welcher eine Hebel ändert sich durch die Aktion, und auf welchen Wert?
function leverOf(action, shot, finerIsLower = true) {
  if (!action) return null;
  if (action.grind) {
    const sign = (action.grind.dir === 'finer') === finerIsLower ? -1 : 1;
    return { key: 'grind', delta: sign * action.grind.steps };
  }
  if (action.temperature) return { key: 'temperature', delta: action.temperature };
  if (action.time) return { key: 'time', delta: action.time };
  return null;
}
const valueOf = (s, key) => (key === 'temperature' ? num(s.temperature) ?? 0 : num(s[key]));
const onlyChanged = (a, b, key) => LEVER_KEYS.every((k) => k === key || valueOf(a, k) === valueOf(b, k)) && valueOf(a, key) !== valueOf(b, key);
const settings = (s) => ({ grind: num(s.grind), temperature: num(s.temperature) ?? 0, time: num(s.time), yield: num(s.yield) });

export function rememberAdvice(tips, { shots, shot, data = null } = {}) {
  if (!shot || !tips?.length) return tips || [];
  const history = packHistory(shots, shot);
  if (!history.length) return tips;
  const seq = [...history, shot];
  const grinder = data?.devices?.find((d) => d.id === (shot.grinderId || data?.active?.grinder));
  const finerIsLower = grinder?.grind?.finerIsLower !== false;
  const machine = data?.devices?.find((d) => d.id === (shot.machineId || data?.active?.machine));
  const tempRange = machine?.params?.temperature || { min: -4, max: 4 };
  const idx = tips.findIndex((x) => x.action);
  const replace = (tip) => (idx >= 0 ? tips.map((x, i) => (i === idx ? tip : x)) : [tip, ...tips]);

  // 1. Zurück zum Besten
  const rated = seq.filter((s) => s.rating);
  const best = rated.reduce((a, b) => (!a || b.rating > a.rating ? b : a), null);
  const lastTwo = seq.slice(-2);
  if (best && best.rating >= GOOD_RATING && lastTwo.length === 2 && !lastTwo.includes(best)
    && lastTwo.every((s) => s.rating && s.rating < best.rating)
    && LEVER_KEYS.some((k) => valueOf(best, k) !== valueOf(shot, k))) {
    return replace({ key: 'advice.backToBest', vars: { date: shortDate(best.createdAt) }, action: { set: settings(best) } });
  }

  const tip = tips[idx];
  const lever = leverOf(tip?.action, shot, finerIsLower);
  if (!lever) return tips;
  const cur = valueOf(shot, lever.key);
  const next = cur + lever.delta;
  const sour = (shot.balance ?? 0) < 0;
  const dt = sour ? 1 : -1;

  // 2. Pendeln: die letzten vier Werte dieses Hebels sind a, b, a, b und der Hinweis will wieder auf a.
  const last4 = seq.slice(-4).map((s) => valueOf(s, lever.key));
  if (last4.length === 4 && last4[0] === last4[2] && last4[1] === last4[3] && last4[0] !== last4[1] && next === last4[0]) {
    const [a, b] = [last4[0], last4[1]];
    const qa = seq.slice(-4).filter((s) => valueOf(s, lever.key) === a).reduce((x, s) => x + quality(s), 0);
    const qb = seq.slice(-4).filter((s) => valueOf(s, lever.key) === b).reduce((x, s) => x + quality(s), 0);
    const keep = qa > qb ? a : b;
    const time = lever.key === 'time' ? null : dt;
    return replace({
      key: `advice.pendulum.${lever.key}`,
      vars: { v: lever.key === 'temperature' ? (keep > 0 ? `+${keep}` : String(keep)) : keep, dt: dt > 0 ? '+1' : '−1' },
      action: { set: { [lever.key]: keep }, ...(time ? { time } : {}) },
    });
  }

  // 3. Dieselbe Änderung vom selben Wert aus war schon einmal schlechter.
  for (let i = 1; i < history.length; i += 1) {
    const a = history[i - 1];
    const b = history[i];
    if (!onlyChanged(a, b, lever.key)) continue;
    if (valueOf(a, lever.key) !== cur || valueOf(b, lever.key) !== next) continue;
    if (!worse(a, b)) continue;
    if (lever.key === 'temperature') {
      const step = 2 * Math.sign(lever.delta);
      return replace({ key: 'advice.tried.temperature', vars: { dt: step > 0 ? '+2' : '−2' }, action: { time: step } });
    }
    if (lever.key === 'time') {
      const d = Math.sign(lever.delta);
      const t0 = num(shot.temperature) ?? 0;
      if (t0 + d >= tempRange.min && t0 + d <= tempRange.max) {
        return replace({ key: 'advice.tried.time', vars: { dv: d > 0 ? '+1' : '−1' }, action: { temperature: d } });
      }
    }
    return tips;
  }
  return tips;
}
