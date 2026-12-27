// Bottom Sheet: Dialog, der von unten einfährt (gut mit dem Daumen erreichbar).
// Schliessen: Griff oder Titel nach unten ziehen (sheetDrag.js), ✕ oben,
// Tippen auf den dunklen Hintergrund, Zurücktaste oder Escape. Immer mit kurzer Bewegung nach unten.
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { pushLayer } from '../platform/backStack.js';
import { createSheetDrag } from './sheetDrag.js';

const CLOSE_MS = 200;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Sheet({ open, title, onClose, children, footer, closeLabel, hideX = false }) {
  const { t } = useI18n();
  const ref = useRef(null);
  // onClose ist bei jedem Rendern eine neue Funktion. Über eine Ref gelesen, damit der Effekt
  // unten nur beim Öffnen läuft. Sonst holt er sich bei jedem Tastendruck den Fokus zurück
  // und Android schliesst die Tastatur.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const backdropRef = useRef(null);
  const dragAreaRef = useRef(null);
  const drag = useRef(null);
  if (!drag.current) drag.current = createSheetDrag();
  const pointer = useRef(null); // Finger, der gerade zieht
  const closing = useRef(null); // Timer, solange das Fenster hinausfährt

  // Fenster um y Pixel nach unten schieben, Hintergrund entsprechend aufhellen. Direkt am Element,
  // damit das Ziehen flüssig bleibt und der Inhalt nicht bei jeder Bewegung neu gerendert wird.
  const place = (y, animate) => {
    const el = ref.current;
    const back = backdropRef.current;
    if (!el || !back) return;
    el.style.animation = 'none';
    el.style.transition = animate ? `transform ${CLOSE_MS}ms ease-out` : 'none';
    back.style.transition = animate ? `background-color ${CLOSE_MS}ms ease-out` : 'none';
    el.style.transform = y > 0 ? `translateY(${y}px)` : '';
    back.style.setProperty('--dim', String(Math.max(0, 1 - y / el.offsetHeight)));
  };
  const dismiss = () => {
    if (closing.current) return;
    if (reducedMotion() || !ref.current) { closeRef.current(); return; }
    place(ref.current.offsetHeight, true);
    ref.current.style.pointerEvents = 'none'; // kein zweiter Tipp, während es hinausfährt
    closing.current = setTimeout(() => {
      closing.current = null;
      closeRef.current();
    }, CLOSE_MS);
  };
  const dismissRef = useRef(dismiss);
  dismissRef.current = dismiss;

  const onDown = (e) => {
    if (e.button > 0 || pointer.current !== null || closing.current || e.target.closest('button')) return;
    pointer.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current.down(e.clientY, e.timeStamp);
  };
  const onMove = (e) => {
    if (e.pointerId === pointer.current) place(drag.current.move(e.clientY, e.timeStamp), false);
  };
  const onUp = (e) => {
    if (e.pointerId !== pointer.current) return;
    pointer.current = null;
    if (drag.current.up(e.clientY, e.timeStamp)) dismiss();
    else place(0, true);
  };
  const onCancel = (e) => {
    if (e.pointerId !== pointer.current) return;
    pointer.current = null;
    drag.current.cancel();
    place(0, true);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && dismissRef.current();
    window.addEventListener('keydown', onKey);
    const popLayer = pushLayer(() => dismissRef.current());
    // Hat ein Feld mit autoFocus den Fokus schon, bleibt er dort (Tastatur offen).
    if (!ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true });
    // Ziehen am Kopf ganz selbst übernehmen: Sonst hält Android ein schnelles Wischen für Schwung-Scrollen
    // und verschluckt den nächsten Tipp nach dem Schliessen.
    const noScroll = (e) => e.cancelable && e.preventDefault();
    const handle = dragAreaRef.current;
    handle?.addEventListener('touchmove', noScroll, { passive: false });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      popLayer();
      handle?.removeEventListener('touchmove', noScroll);
      clearTimeout(closing.current);
      closing.current = null;
      pointer.current = null;
      drag.current.cancel();
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;
  // Direkt am body: So bleibt das Fenster fest stehen, auch wenn sich die Seite darunter gerade bewegt.
  return createPortal(
    <div className="sheet-backdrop" ref={backdropRef} onClick={(e) => e.target === e.currentTarget && dismiss()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <div className="sheet-drag" ref={dragAreaRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel}>
          <div className="sheet-grip" aria-hidden="true" />
          <div className="sheet-head">
            <h2>{title}</h2>
            {!hideX && <button type="button" className="icon-btn" aria-label={t('common.close')} onClick={dismiss}><Icon name="close" /></button>}
          </div>
        </div>
        <div className="sheet-body">{children}</div>
        {(closeLabel || footer) && (
          <div className="sheet-foot">
            {closeLabel && <button type="button" className="btn" onClick={dismiss}>{closeLabel}</button>}
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
