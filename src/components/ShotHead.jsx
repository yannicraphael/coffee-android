// Kopf eines Bezugs im Fenster: grosse Tasse, wann und von wem, darunter Schilder oder Text.
import { Cup } from './Drawings.jsx';
import { whenText } from './when.js';
import { useI18n } from '../i18n/i18n.jsx';

export default function ShotHead({ shot, person, children }) {
  const { t, locale } = useI18n();
  return (
    <div className="shot-head">
      <Cup drink={shot.drink} size={64} />
      <div className="line-main">
        <span className="line-sub">{[whenText(t, locale, shot.createdAt), person?.name].filter(Boolean).join(' · ')}</span>
        {children}
      </div>
    </div>
  );
}
