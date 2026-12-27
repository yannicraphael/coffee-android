// Ein Bezug als Zeile, gleich im Verlauf und bei «Beste Bezüge» (UI-Audit 2026-12-27, Nr. 20, 21, 27):
// Tasse links, Getränk und Werte in der Mitte, Note als Wort und Uhrzeit rechts.
// waiting: noch nicht bewertet und von heute, dann steht «wartet» in der Zeile. Ältere meldet das Band oben im Verlauf.
import { Cup } from './Drawings.jsx';
import RatingBadge from './RatingBadge.jsx';
import { tasteText } from './ratingText.js';
import { joinParts } from '../data/format.js';
import { useI18n } from '../i18n/i18n.jsx';

export default function ShotRow({ shot, beanName = null, when, who = null, waiting = false, onOpen }) {
  const { t } = useI18n();
  // Ausgewogen ist der Normalfall und steht nur im Bezug selbst.
  const taste = shot.channel || shot.balance ? tasteText(t, shot) : null;
  return (
    <button type="button" className="line-row shot-row" onClick={onOpen}>
      <span className="line-pic"><Cup drink={shot.drink} size={40} /></span>
      <span className="line-main">
        <span className="line-title">{t(`drink.${shot.drink}`)}{who && <span className="who-tag" title={who.name}>{who.initials}</span>}</span>
        {beanName && <span className="shot-bean">{beanName}</span>}
        <span className="line-sub">{joinParts([t('history.grindN', { n: shot.grind }), `${shot.dose} → ${shot.yield} g`, `${shot.time} s`])}</span>
        {taste && <span className="line-sub">{taste}</span>}
      </span>
      <span className="shot-side">
        {waiting ? <span className="score wait">{t('open.short')}</span> : <RatingBadge rating={shot.rating} />}
        <span className="line-sub">{when}</span>
      </span>
    </button>
  );
}
