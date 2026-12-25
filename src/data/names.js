// Rösterei und Herkunft: bekannte Namen beim Tippen vorschlagen und ähnliche Schreibweisen erkennen.
// Grund: Der Startvorschlag sucht «ähnliche Bohnen» über Rösterei und Herkunft (data/profile.js).
// «Kaffeeküche» und «Kaffeekueche» oder «Äthiopien» und «Ethiopia» sollen dort als gleich zählen.

export const NAME_FIELDS = ['roaster', 'origin'];

// Vergleichsform: klein, ohne Akzente, Umlaute als ae/oe/ue, nur Buchstaben und Ziffern.
export function fold(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

// Kaffeeländer in Deutsch, Englisch und Landessprache. Schlüssel = einheitliche Form.
const COUNTRIES = {
  ethiopia: ['Äthiopien', 'Ethiopia', 'Etiopia', 'Ethiopie'],
  kenya: ['Kenia', 'Kenya'],
  colombia: ['Kolumbien', 'Colombia', 'Columbia'],
  brazil: ['Brasilien', 'Brazil', 'Brasil'],
  guatemala: ['Guatemala'],
  honduras: ['Honduras'],
  elsalvador: ['El Salvador', 'Salvador'],
  costarica: ['Costa Rica'],
  nicaragua: ['Nicaragua'],
  panama: ['Panama', 'Panamá'],
  mexico: ['Mexiko', 'Mexico', 'México'],
  peru: ['Peru', 'Perú'],
  bolivia: ['Bolivien', 'Bolivia'],
  ecuador: ['Ecuador', 'Ekuador'],
  rwanda: ['Ruanda', 'Rwanda'],
  burundi: ['Burundi'],
  uganda: ['Uganda'],
  tanzania: ['Tansania', 'Tanzania'],
  congo: ['Kongo', 'Congo', 'DR Kongo', 'DR Congo'],
  yemen: ['Jemen', 'Yemen'],
  india: ['Indien', 'India'],
  indonesia: ['Indonesien', 'Indonesia'],
  sumatra: ['Sumatra'],
  java: ['Java'],
  papuanewguinea: ['Papua-Neuguinea', 'Papua New Guinea', 'PNG'],
  vietnam: ['Vietnam', 'Viet Nam'],
  china: ['China'],
  hawaii: ['Hawaii', 'Kona'],
  jamaica: ['Jamaika', 'Jamaica'],
};
const COUNTRY_KEY = new Map(Object.entries(COUNTRIES).flatMap(([key, names]) => names.map((n) => [fold(n), key])));

// Land einer Herkunft: der Teil vor dem ersten Komma («Äthiopien, Guji» → ethiopia). Unbekannte Länder bleiben in Vergleichsform.
export function countryKey(origin) {
  const head = fold(String(origin || '').split(/[,/(]/)[0]);
  return COUNTRY_KEY.get(head) || head;
}

// Vergleichsform eines Werts: Rösterei ganz, Herkunft mit einheitlichem Land und Rest.
export function nameKey(field, value) {
  if (field !== 'origin') return fold(value);
  const parts = String(value || '').split(',');
  return [countryKey(parts[0]), ...parts.slice(1).map(fold)].filter(Boolean).join(',');
}

// Tippfehler-Abstand (Levenshtein), nur für kurze Vergleichsformen gedacht.
function distance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const cur = [i];
    for (let j = 1; j <= b.length; j += 1) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

// Gleich gemeint? Gleiche Vergleichsform oder ein Tippfehler bei Namen ab 6 Zeichen.
export function sameName(field, a, b) {
  const ka = nameKey(field, a);
  const kb = nameKey(field, b);
  if (!ka || !kb) return false;
  if (ka === kb) return true;
  // «Rösterei 1» und «Rösterei 2» sind verschieden, auch wenn nur ein Zeichen abweicht.
  if (/\d$/.test(ka) && /\d$/.test(kb)) return false;
  return ka.length >= 6 && kb.length >= 6 && distance(ka, kb) <= 1;
}

// Bekannte Werte eines Felds mit Anzahl Bohnen, häufigste zuerst (bei Gleichstand der zuletzt geänderte).
export function knownValues(beans, field) {
  const map = new Map();
  for (const b of beans) {
    const v = String(b[field] || '').trim();
    if (!v || b.demo) continue;
    const e = map.get(v) || { value: v, count: 0, last: 0 };
    e.count += 1;
    e.last = Math.max(e.last, b.updatedAt || b.createdAt || 0);
    map.set(v, e);
  }
  return [...map.values()].sort((a, b) => b.count - a.count || b.last - a.last);
}

// Vorschläge beim Tippen (höchstens max). Leeres Feld: die häufigsten. Sonst: Treffer am Anfang,
// dann irgendwo im Namen, dann gleich gemeinte Schreibweisen (z. B. «Ethiopia» → «Äthiopien, Guji»).
// Steht schon genau ein bekannter Wert im Feld, gibt es keine Vorschläge.
export function suggestNames(beans, field, input, max = 4) {
  const known = knownValues(beans, field);
  const typed = String(input || '').trim();
  if (!typed) return known.reduce((out, k) => (out.some((o) => sameName(field, o, k.value)) ? out : [...out, k.value]), []).slice(0, max);
  if (known.some((k) => k.value === typed)) return [];
  const q = fold(typed);
  const rank = (k) => {
    const f = fold(k.value);
    if (q && f.startsWith(q)) return 0;
    if (q && f.includes(q)) return 1;
    if (field === 'origin' && countryKey(typed) && countryKey(typed) === countryKey(k.value)) return 2;
    if (sameName(field, typed, k.value)) return 2;
    return null;
  };
  return known
    .map((k) => ({ ...k, r: rank(k) }))
    .filter((k) => k.r != null)
    .sort((a, b) => a.r - b.r || b.count - a.count)
    // Von gleich gemeinten Schreibweisen nur die erste (häufigste) zeigen.
    .reduce((out, k) => (out.some((o) => sameName(field, o, k.value)) ? out : [...out, k.value]), [])
    .slice(0, max);
}

// Gruppen ähnlicher Schreibweisen (mindestens zwei verschiedene Werte). Der häufigste Wert ist der Vorschlag.
// Rückgabe: [{ field, values: [{ value, count }], target }]
export function duplicateGroups(beans, field) {
  const known = knownValues(beans, field);
  const groups = [];
  for (const k of known) {
    const g = groups.find((x) => x.values.some((v) => sameName(field, v.value, k.value)));
    if (g) g.values.push({ value: k.value, count: k.count });
    else groups.push({ field, values: [{ value: k.value, count: k.count }] });
  }
  return groups.filter((g) => g.values.length > 1).map((g) => ({ ...g, target: g.values[0].value }));
}

export const allDuplicateGroups = (beans) => NAME_FIELDS.flatMap((f) => duplicateGroups(beans, f));

// Zusammenführen: alle Bohnen mit einem der Werte bekommen target. Liefert neue Bohnen und die alten Werte (für Rückgängig).
export function mergeNames(beans, field, values, target, now = Date.now()) {
  const from = new Set(values.filter((v) => v !== target));
  const undo = [];
  const next = beans.map((b) => {
    const v = String(b[field] || '').trim();
    if (!from.has(v)) return b;
    undo.push({ id: b.id, value: b[field] });
    return { ...b, [field]: target, updatedAt: now };
  });
  return { beans: next, undo };
}

// Rückgängig: alte Werte zurück, nur wo noch der zusammengeführte Wert steht.
export function unmergeNames(beans, field, undo, target, now = Date.now()) {
  const old = new Map(undo.map((u) => [u.id, u.value]));
  return beans.map((b) => (old.has(b.id) && b[field] === target ? { ...b, [field]: old.get(b.id), updatedAt: now } : b));
}
