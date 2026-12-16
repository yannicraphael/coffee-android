// Texte zum Startvorschlag (für die Coach-Zeile): kurze Zeile plus Erklärung zum Aufklappen.
import { daysSince } from '../data/coffee.js';

const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');

export function startText(t, locale, suggestion, batch) {
  const { kind, values, shot, from } = suggestion;
  const vars = {
    rating: shot?.rating, grind: values.grind, temp: signed(values.temperature ?? 0), time: values.time, dose: values.dose, yield: values.yield,
    date: shot ? new Date(shot.createdAt).toLocaleDateString(locale, { day: '2-digit', month: '2-digit' }) : '',
    name: from?.name,
    why: from ? ['roast', 'origin', 'process', 'roaster', 'variety'].filter((k) => suggestion.matches?.includes(k)).map((k) => t(`start.sim.${k}`)).join(', ') : '',
  };
  const then = shot?.daysSinceRoast;
  const now = batch ? daysSince(batch.roastDate) : null;
  const detail = [
    kind === 'rule' ? t(`start.rule.${suggestion.rule}`, vars) : t(`start.${kind}`, vars),
    kind !== 'rule' && then != null && now != null && Math.abs(then - now) >= 3 ? t('start.day', { d: then, n: now }) : null,
    t(`start.how.${kind}`),
  ].filter(Boolean);
  return { text: t(`coach.start.${kind}`, vars), detail };
}
