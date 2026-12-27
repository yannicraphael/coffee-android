// Eine Zeile mit dem wichtigsten Hinweis (welcher, entscheidet pickCoach in data/coach.js).
// Text antippen zeigt die Erklärung, falls es eine gibt. ✕ blendet aus (was genau, entscheidet ShotScreen).
// Alle Arten haben dieselbe Form: kleine Überschrift (label), Aussage gross (text), höchstens ein Knopf.
import { useState } from 'react';
import Icon from './Icon.jsx';
import { useI18n } from '../i18n/i18n.jsx';

export default function CoachLine({ item, onDismiss, dismissLabel = null }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  if (!item) return null;
  const { kind, label, text, detail, actions = [] } = item;
  return (
    <div className={`coach coach-${kind}`} role="status" aria-live="polite">
      <div className="coach-row">
        {detail ? (
          <button type="button" className="coach-text" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {label && <span className="coach-label">{label}</span>}
            <span className="coach-value">{text}{'\u00a0'}<Icon name="down" size={16} className={`coach-more turn ${open ? 'up' : ''}`} /></span>
          </button>
        ) : (
          <p className="coach-text">
            {label && <span className="coach-label">{label}</span>}
            <span className="coach-value">{text}</span>
          </p>
        )}
        {onDismiss && (
          <button type="button" className="coach-x" aria-label={dismissLabel || t('coach.dismiss')} title={dismissLabel || undefined} onClick={onDismiss}>
            <Icon name="close" size={18} />
          </button>
        )}
      </div>
      {open && detail && <div className="coach-detail">{[].concat(detail).map((d) => <p key={d}>{d}</p>)}</div>}
      {actions.length > 0 && (
        <div className="coach-actions">
          {actions.map((a) => (
            <button key={a.label} type="button" className={a.primary ? 'btn primary' : a.outline ? 'btn outline' : 'btn'} onClick={a.onClick}>{a.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}
