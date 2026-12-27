// Wiederholbarkeit: Wie stark streut der Ertrag bei gleicher Einstellung? Zeigt, ob Unterschiede von der Zubereitung kommen.
import { ratingWord } from './ratingText.js';
import { repeatability } from '../data/profile.js';
import { useI18n } from '../i18n/i18n.jsx';
import { tempLabel } from '../data/coffee.js';
import { joinParts } from '../data/format.js';

const SPREAD_HIGH = 2; // g Ertrag-Streuung, ab der es auffällt (Faustregel)

export default function Repeatability({ shots, className = 'card', hideTitle = false }) {
  const { t } = useI18n();
  const r = repeatability(shots);
  if (!r.same.length && r.doseSd == null) return null;
  const noisy = r.same.some((g) => g.yieldSd >= SPREAD_HIGH);
  return (
    <section className={className}>
      {!hideTitle && <h2 className="card-title">{t('repeat.title')}</h2>}
      {!r.same.length && <p className="muted">{t('repeat.none')}</p>}
      <ul className="tip-list">
        {r.same.map((g) => (
          <li key={[g.grind, g.temperature, g.time, g.dose, g.drink].join()}>
            <strong>{joinParts([t('history.grindN', { n: g.grind }), tempLabel(g.temperature, t), `${g.time} s`, `${g.dose} g`])}</strong>
            {' · '}{t(g.yieldSd ? 'repeat.line' : 'repeat.lineExact', { n: g.n, mean: g.yieldMean, sd: g.yieldSd })}
            {g.ratingMin != null ? ` · ${g.ratingMin === g.ratingMax ? t('repeat.rating1', { n: ratingWord(t, g.ratingMin) }) : t('repeat.ratings', { min: ratingWord(t, g.ratingMin), max: ratingWord(t, g.ratingMax) })}` : ''}
          </li>
        ))}
      </ul>
      {r.doseSd != null && <p className="small">{t('repeat.dose', { n: r.doseN, mean: r.doseMean, sd: r.doseSd })}</p>}
      {r.same.length > 0 && <p className="rule-note"><span className="tag-rule">{t('common.ruleOfThumb')}</span> {t(noisy ? 'repeat.noisy' : 'repeat.steady')}</p>}
    </section>
  );
}
