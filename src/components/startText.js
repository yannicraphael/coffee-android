// Texte zum Startvorschlag (für die Coach-Zeile): kurze Zeile plus Erklärung zum Aufklappen.
import { daysSince } from '../data/coffee.js';

const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');

// people: Personenliste; stammt der Bezug von der anderen Person (suggestion.by), sagt der Text, von wem.
export function startText(t, locale, suggestion, batch, people = []) {
  const { kind, values, shot, from } = suggestion;
  const person = suggestion.by ? people.find((p) => p.id === suggestion.by)?.name : null;
  const vars = {
    rating: shot?.rating ? t(`rating.${shot.rating}`) : '', grind: values.grind, temp: signed(values.temperature ?? 0), time: values.time, dose: values.dose, yield: values.yield,
    date: shot ? new Date(shot.createdAt).toLocaleDateString(locale, { day: '2-digit', month: '2-digit' }) : '',
    name: from?.name,
    person,
    why: from ? ['roast', 'origin', 'process', 'roaster', 'variety'].filter((k) => suggestion.matches?.includes(k)).map((k) => t(`start.sim.${k}`)).join(', ') : '',
  };
  // Mahlgrad ans Bohnenalter angepasst (suggestion.age, siehe ageShift in data/profile.js)
  const age = suggestion.age || null;
  if (age?.steps) {
    const k = Math.abs(age.steps);
    vars.shift = t(`start.shift.${age.dir}.${k === 1 ? 'one' : 'many'}`, { k });
  }
  const then = shot?.daysSinceRoast;
  const now = batch ? daysSince(batch.roastDate) : null;
  const dayLine = age ? t(age.steps && age.source === 'curve' ? 'start.age.curve' : age.steps ? 'start.age.rule' : 'start.age.flat', { d: age.then, n: age.now, from: age.from, to: values.grind })
    : kind !== 'rule' && then != null && now != null && Math.abs(then - now) >= 3 ? t('start.day', { d: then, n: now }) : null;
  // Höchstens zwei Sätze: der Bezug von damals (mit seinem eigenen Mahlgrad), dann Alter bzw. bei der Faustregel das Warum.
  const detail = [
    kind === 'rule' ? t(`start.rule.${suggestion.rule}`, vars) : t(`start.${kind}`, { ...vars, grind: shot?.grind ?? values.grind }),
    person ? t('start.by', vars) : null,
    kind === 'rule' ? t('start.how.rule') : dayLine,
  ].filter(Boolean);
  const labelKey = `coach.startL.${person && kind === 'own' ? 'ownBy' : kind}${vars.shift && kind !== 'rule' ? 'Aged' : ''}`;
  return { label: t(labelKey, vars), text: t(kind === 'rule' ? 'coach.startV.rule' : 'coach.startV', vars), detail };
}
