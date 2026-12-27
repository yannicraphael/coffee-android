// Eine Zeile mit dem wichtigsten Hinweis (welcher, entscheidet pickCoach in data/coach.js).
// Text antippen zeigt die Erklärung, falls es eine gibt. ✕ blendet aus (was genau, entscheidet ShotScreen).
// Alle Arten haben dieselbe Form: Aussage gross (text), kurzer Grund darunter (label), höchstens ein Knopf, ✕ aussen.
import { useState } from 'react';
import Icon from './Icon.jsx';
import Reveal from './Reveal.jsx';
import { useI18n } from '../i18n/i18n.jsx';

const ICONS = { fresh: 'calendar', rate: 'pen', backup: 'cloud' };

export default function CoachLine({ item, onDismiss, dismissLabel = null }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  if (!item) return null;
  const { kind, label, text, detail, action } = item;
  const lines = (
    <>
      <span className="coach-value">{text}</span>
      <span className="coach-label">{label}{detail && <Icon name="down" size={16} className={`turn ${open ? 'up' : ''}`} />}</span>
    </>
  );
  return (
    <div className={`coach coach-${kind}`} role="status" aria-live="polite">
      <div className="coach-row">
        <Icon name={ICONS[kind] || 'bulb'} className="coach-icon" />
        {detail
          ? <button type="button" className="coach-text" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{lines}</button>
          : <p className="coach-text">{lines}</p>}
        {action && <button type="button" className="coach-btn" aria-label={action.aria} onClick={action.onClick}>{action.label}</button>}
        {onDismiss && (
          <button type="button" className="coach-x" aria-label={dismissLabel || t('coach.dismiss')} title={dismissLabel || undefined} onClick={onDismiss}>
            <Icon name="close" size={18} />
          </button>
        )}
      </div>
      {detail && <Reveal open={open}><div className="coach-detail">{[].concat(detail).map((d) => <p key={d}>{d}</p>)}</div></Reveal>}
    </div>
  );
}
