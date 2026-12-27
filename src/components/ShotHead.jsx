// Kopf eines Bezugs im Fenster: grosse Tasse, wann und von wem, darunter Schilder oder Text.
import { Cup } from './Drawings.jsx';
import { whenText } from './when.js';
import { drinkerOf, makerOf } from '../data/who.js';
import { useI18n } from '../i18n/i18n.jsx';

export default function ShotHead({ shot, people = [], children }) {
  const { t, locale } = useI18n();
  const name = (id) => people.find((p) => p.id === id)?.name;
  const [maker, drinker] = [makerOf(shot), drinkerOf(shot)];
  const by = maker !== drinker && name(maker) && name(drinker) ? t('who.fromTo', { from: name(maker), to: name(drinker) }) : name(maker);
  return (
    <div className="shot-head">
      <Cup drink={shot.drink} size={64} />
      <div className="line-main">
        <span className="line-sub">{[whenText(t, locale, shot.createdAt), by].filter(Boolean).join(' · ')}</span>
        {children}
      </div>
    </div>
  );
}
