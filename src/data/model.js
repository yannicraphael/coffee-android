// Datenmodell: Bohnen, Geräte, Standardrezept und einzelne Bezüge getrennt.
// schemaVersion erlaubt spätere Änderungen am Modell, ohne alte Daten zu verlieren (siehe migrate).
import { parseDate, toIso } from './coffee.js';

export const SCHEMA_VERSION = 8;

// Gespeichert werden nur die IDs, die Anzeige kommt aus i18n (drink.<id>).
export const DRINKS = ['espresso', 'americano', 'ristretto', 'lungo', 'flatwhite', 'cappuccino', 'cortado', 'latte', 'other'];

// Getränke mit Milch: hier werden Milchart und Menge erfasst.
export const MILK_DRINKS = ['flatwhite', 'cappuccino', 'cortado', 'latte'];
// Nur noch die drei Milchsorten, die Yannic und Paloma nutzen (2026-12-27). Ältere Bezüge mit Fettarm, Soja, Mandel
// oder Andere behalten ihre Sorte und zeigen sie weiter an (Texte milk.<id> bleiben in i18n).
// Temperatur und Schaumstufe der Maschine werden nicht mehr erfasst: beide schäumen von Hand.
export const MILK_TYPES = ['whole', 'protein', 'oat'];
export const PROCESSES = ['washed', 'natural', 'honey', 'other'];
// Röstgrad wie auf Packungen: 1 (hell) bis 5 (dunkel). Ältere Daten hatten hell/mittel/dunkel.
export const ROAST_LEVELS = [1, 2, 3, 4, 5];
const OLD_ROAST = { light: 2, medium: 3, dark: 4 };
export const CURRENCIES = ['CHF', 'EUR'];

// Version 1 hat das Getränk als deutschen Text gespeichert.
const OLD_DRINKS = { Espresso: 'espresso', 'Flat White': 'flatwhite', Cappuccino: 'cappuccino', Cortado: 'cortado', Latte: 'latte', Andere: 'other' };

// Schema 8 (Audit 2026-12-27, Nr. 3): Note in fünf Wörtern statt 1 bis 10. Neue Noten tragen rs: 5.
// Ältere Noten (ohne rs) werden beim Laden und beim Abgleich umgerechnet, auch wenn ein Handy noch die alte Version hat.
export const RATING_MAX = 5;
// Längengrenzen für Freitext (FM-27Q1-074): Notizen und kurze Felder wie Name, Rösterei, Herkunft, Sorte.
export const NOTE_MAX = 500;
export const TEXT_MAX = 80;
export function to5(r) {
  const n = Number(r);
  if (!n) return null;
  return n <= 3 ? 1 : n <= 5 ? 2 : n <= 7 ? 3 : n <= 9 ? 4 : 5;
}
export function normalizeShot(s) {
  if (!s || s.rs === RATING_MAX || s.rating == null || s.rating === '') return s;
  return { ...s, rating: to5(s.rating), rs: RATING_MAX };
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function defaultDevices(t) {
  return [
    {
      id: 'dev_sgp',
      kind: 'grinder',
      name: 'Sage Smart Grinder Pro',
      grind: { type: 'stepped', min: 1, max: 60, step: 1, finerIsLower: true },
      note: t ? t('device.sgpNote') : '',
      retired: false,
    },
    {
      id: 'dev_bt',
      kind: 'machine',
      name: 'Sage Barista Touch',
      // Nur Temperatur (-4..+4, 0 = Standard) und Brühzeit sind an dieser Maschine einstellbar.
      // Pre-Infusion und Druck-/Flussprofil sind fürs nächste Gerät vorgesehen, in V1 ohne Eingabefeld.
      params: { temperature: { min: -4, max: 4 }, preinfusion: false, profile: false },
      note: '',
      retired: false,
    },
    { id: 'dev_nc', kind: 'basket', name: 'Normcore', note: '', retired: false },
  ];
}

// Personen, die gemeinsam Bezüge erfassen. Das Profil "wer bin ich" ist eine Einstellung pro Handy (prefs), nicht Teil der Daten.
export function defaultPeople() {
  return [
    { id: 'p_yz', name: 'Yannic', initials: 'YZ' },
    { id: 'p_pg', name: 'Paloma', initials: 'PG' },
  ];
}

export function defaultRecipe() {
  // Ohne «± 4 s»: Die App meldet die Zeit nicht, gemessen wird am Ertrag (FM-27Q1-066).
  return { dose: 18, yieldMin: 36, yieldMax: 45, time: 25 };
}

export function emptyData(t) {
  return {
    schemaVersion: SCHEMA_VERSION,
    beans: [],
    devices: defaultDevices(t),
    active: { grinder: 'dev_sgp', machine: 'dev_bt', basket: 'dev_nc' },
    recipe: defaultRecipe(),
    currency: 'CHF',
    people: defaultPeople(),
    shots: [],
    lastBeanId: null,
    // Sync: Löschmarker und Zeitstempel der gemeinsamen Einstellungen (siehe sync/merge.js).
    tombstones: { beans: {}, shots: {}, devices: {} },
    metaUpdatedAt: 0,
  };
}

// Hebt ältere Datenstände auf die aktuelle Version. Unbekannte Felder bleiben erhalten.
export function migrate(input) {
  if (!input || typeof input !== 'object') return emptyData();
  const base = emptyData();
  const data = {
    ...base,
    ...input,
    beans: Array.isArray(input.beans) ? input.beans : [],
    shots: Array.isArray(input.shots) ? input.shots : [],
    devices: Array.isArray(input.devices) && input.devices.length ? input.devices : base.devices,
    active: { ...base.active, ...(input.active || {}) },
    recipe: { ...base.recipe, ...(input.recipe || {}) },
    people: Array.isArray(input.people) && input.people.length ? input.people : base.people,
    tombstones: { ...base.tombstones, ...(input.tombstones || {}) },
  };
  data.shots = data.shots.map((s) => (OLD_DRINKS[s.drink] ? { ...s, drink: OLD_DRINKS[s.drink] } : s));
  data.shots = data.shots.map(normalizeShot);
  data.beans = data.beans.map((b) => (OLD_ROAST[b.roastLevel] ? { ...b, roastLevel: OLD_ROAST[b.roastLevel] } : b));
  // Version 1/2: Röstdatum direkt an der Bohne. Neu: Bohne hat Röstungen (batches), Bezüge verweisen per batchId.
  data.beans = data.beans.map((b) => {
    if (Array.isArray(b.batches)) return b;
    const { roastDate, ...rest } = b;
    return { ...rest, batches: roastDate ? [{ id: `batch_${b.id}`, roastDate, createdAt: b.createdAt || 0 }] : [] };
  });
  // Version 7: Röstdatum darf «unbekannt» sein (roastDate null). Leere oder fehlende Daten werden zu null,
  // und eine Bohne ganz ohne Röstung (aus Version 1/2 ohne Datum) bekommt eine Röstung mit unbekanntem Datum,
  // damit ihre Bezüge einer Röstung zugeordnet sind und das Formular sie bearbeiten kann. Bekannte Daten bleiben unverändert.
  data.beans = data.beans.map((b) => {
    const batches = b.batches.map((x) => (x.roastDate ? x : { ...x, roastDate: null }));
    if (batches.length) return batches.some((x, i) => x !== b.batches[i]) ? { ...b, batches } : b;
    return { ...b, batches: [{ id: `batch_${b.id}`, roastDate: null, createdAt: b.createdAt || 0 }] };
  });
  data.shots = data.shots.map((s) => {
    if (s.batchId) return s;
    const bean = data.beans.find((b) => b.id === s.beanId);
    return { ...s, batchId: bean?.batches?.[0]?.id ?? null };
  });
  // Bezüge einer Röstung ohne Datum haben keine Tage seit Röstung (sonst landen sie in der Mahlgrad-Kurve).
  const unknown = new Set(data.beans.flatMap((b) => b.batches.filter((x) => !x.roastDate).map((x) => x.id)));
  data.shots = data.shots.map((s) => (unknown.has(s.batchId) && s.daysSinceRoast != null ? { ...s, daysSinceRoast: null } : s));
  // Bezüge aus der Zeit vor den Profilen stammen von Yannic (bisher einziger Nutzer).
  data.shots = data.shots.map((s) => (s.authorId ? s : { ...s, authorId: data.people[0].id }));
  data.schemaVersion = SCHEMA_VERSION;
  return data;
}

// Prüft eine importierte Datei, bevor sie die vorhandenen Daten ersetzt. Liefert einen Fehler-Schlüssel oder null.
export function validateImport(obj) {
  if (!obj || typeof obj !== 'object') return 'err.notObject';
  if (obj.app !== 'barista') return 'err.notBarista';
  if (!obj.data || !Array.isArray(obj.data.shots) || !Array.isArray(obj.data.beans)) return 'err.missing';
  return null;
}

// Beispieldaten, klar als solche markiert (demo: true), damit man die App ohne eigene Einträge ausprobieren kann.
export function demoData(t, today = new Date()) {
  const day = 86400000;
  const roastA = toIso(new Date(today.getTime() - 24 * day));
  const roastB = toIso(new Date(today.getTime() - 9 * day));
  const beans = [
    { id: 'demo_bean_a', name: t('demo.beanA'), roaster: t('demo.roaster'), batches: [{ id: 'demo_batch_a', roastDate: roastA, createdAt: today.getTime() - 22 * day }], note: t('demo.noteA'), demo: true, archived: false, createdAt: today.getTime() - 22 * day },
    { id: 'demo_bean_b', name: t('demo.beanB'), roaster: t('demo.roaster'), batches: [{ id: 'demo_batch_b', roastDate: roastB, createdAt: today.getTime() - 7 * day }], note: t('demo.noteB'), demo: true, archived: false, createdAt: today.getTime() - 7 * day },
  ];
  const plan = [
    // [Bohne, Tage nach Röstung, Mahlgrad, Dosis, Ertrag, Zeit, Temp, Bewertung, Tags, Getränk]
    ['demo_bean_a', 6, 16, 18, 40, 21, 0, 5, ['sauer', 'duenn'], 'espresso'],
    ['demo_bean_a', 7, 14, 18, 38, 25, 0, 7, ['ausgewogen'], 'flatwhite'],
    ['demo_bean_a', 10, 14, 18, 39, 27, 1, 8, ['suess', 'schokoladig'], 'espresso'],
    ['demo_bean_a', 14, 13, 18, 40, 26, 1, 8, ['ausgewogen', 'koerper'], 'flatwhite'],
    ['demo_bean_a', 18, 12, 18, 38, 29, 0, 6, ['bitter'], 'espresso'],
    ['demo_bean_a', 21, 12, 18, 41, 25, 0, 7, ['schokoladig'], 'flatwhite'],
    ['demo_bean_a', 23, 11, 18, 40, 26, 0, 7, ['ausgewogen'], 'espresso'],
    ['demo_bean_b', 5, 15, 18, 42, 22, 2, 6, ['sauer', 'fruchtig'], 'espresso'],
    ['demo_bean_b', 7, 13, 18, 42, 26, 2, 8, ['fruchtig', 'suess'], 'espresso'],
    ['demo_bean_b', 8, 13, 18, 43, 27, 2, 9, ['suess', 'ausgewogen'], 'flatwhite'],
  ];
  const shots = plan.map(([beanId, days, grind, dose, out, time, temp, rating, tags, drink], i) => {
    const bean = beans.find((b) => b.id === beanId);
    const createdAt = parseDate(bean.batches[0].roastDate).getTime() + days * day + 7 * 3600000 + i * 60000;
    return {
      id: `demo_shot_${i}`, beanId, batchId: bean.batches[0].id, authorId: i % 3 === 2 ? 'p_pg' : 'p_yz', createdAt, updatedAt: createdAt, daysSinceRoast: days,
      grinderId: 'dev_sgp', machineId: 'dev_bt', basketId: 'dev_nc',
      drink, grind, dose, yield: out, time, temperature: temp, rating: to5(rating), rs: RATING_MAX, balance: tags.includes('sauer') ? -1 : tags.includes('bitter') ? 1 : 0, note: '', demo: true,
    };
  });
  // Ein Bezug ohne Bewertung, damit die zweistufige Erfassung ("später bewerten") sichtbar ist.
  const createdAt = today.getTime() - 3600000;
  shots.push({
    id: 'demo_shot_open', beanId: 'demo_bean_b', batchId: 'demo_batch_b', authorId: 'p_yz', createdAt, updatedAt: createdAt, daysSinceRoast: 9,
    grinderId: 'dev_sgp', machineId: 'dev_bt', basketId: 'dev_nc',
    drink: 'espresso', grind: 13, dose: 18, yield: 42, time: 26, temperature: 2, rating: null, balance: null, note: '', demo: true,
  });
  return { beans, shots };
}
