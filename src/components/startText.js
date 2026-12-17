// Texte zum Startvorschlag (für die Coach-Zeile): kurze Zeile plus Erklärung zum Aufklappen.
import { daysSince } from '../data/coffee.js';

const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');

// people: Personenliste; stammt der Bezug von der anderen Person (suggestion.by), sagt der Text, von wem.
export function startText(t, locale, suggestion, batch, people = []) {
  const { kind, values, shot, from } = suggestion;
  const person = suggestion.by ? people.find((p) => p.id === suggestion.by)?.name : null;
  const vars = {
    rating: shot?.rating, grind: values.grind, temp: signed(values.temperature ?? 0), time: values.time, dose: values.dose, yield: values.yield,
    date: shot ? new Date(shot.createdAt).toLocaleDateString(locale, { day: '2-digit', month: '2-digit' }) : '',
    name: from?.name,
    person,
    why: from ? ['roast', 'origin', 'process', 'roaster', 'variety'].filter((k) => suggestion.matches?.includes(k)).map((k) => t(`start.sim.${k}`)).join(', ') : '',
  };
  const then = shot?.daysSinceRoast;
  const now = batch ? daysSince(batch.roastDate) : null;
  const detail = [
    kind === 'rule' ? t(`start.rule.${suggestion.rule}`, vars) : t(`start.${kind}`, vars),
    person ? t('start.by', vars) : null,
    kind !== 'rule' && then != null && now != null && Math.abs(then - now) >= 3 ? t('start.day', { d: then, n: now }) : null,
    t(`start.how.${kind}`),
  ].filter(Boolean);
  return { text: t(person && kind === 'own' ? 'coach.start.ownBy' : `coach.start.${kind}`, vars), detail };
}
