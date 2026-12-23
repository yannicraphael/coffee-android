// Bottom Sheet: Dialog, der von unten einfährt (gut mit dem Daumen erreichbar).
// Schliessen: ✕ oben, "Abbrechen" unten, Tippen auf den dunklen Hintergrund oder Escape.
import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n/i18n.jsx';
import { pushLayer } from '../platform/backStack.js';

export default function Sheet({ open, title, onClose, children, footer, closeLabel, hideClose = false }) {
  const { t } = useI18n();
  const ref = useRef(null);
  // onClose ist bei jedem Rendern eine neue Funktion. Über eine Ref gelesen, damit der Effekt
  // unten nur beim Öffnen läuft. Sonst holt er sich bei jedem Tastendruck den Fokus zurück
  // und Android schliesst die Tastatur.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', onKey);
    const popLayer = pushLayer(() => closeRef.current());
    // Hat ein Feld mit autoFocus den Fokus schon, bleibt er dort (Tastatur offen).
    if (!ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      popLayer();
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className="sheet-backdrop" onClick={(e) => e.target === e.currentTarget && closeRef.current()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <div className="sheet-grip" aria-hidden="true" />
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label={t('common.close')} onClick={() => closeRef.current()}>✕</button>
        </div>
        <div className="sheet-body">{children}</div>
        {(!hideClose || footer) && (
          <div className="sheet-foot">
            {!hideClose && <button type="button" className="btn" onClick={() => closeRef.current()}>{closeLabel || t('common.cancel')}</button>}
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
