// Unterseite: setzt «Zurück» und ihren Titel in die Kopfzeile (Platz dafür in App.jsx, #page-slot).
// Die Zurücktaste des Handys führt ebenfalls zurück.
import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';
import { enterPage } from './motion.js';
import { pushLayer } from '../platform/backStack.js';

export default function SubPage({ title, backLabel, onBack, className = '', children }) {
  const ref = useRef(null);
  const back = useRef(onBack);
  back.current = onBack;
  useEffect(() => pushLayer(() => back.current()), []);
  useLayoutEffect(() => { window.scrollTo(0, 0); enterPage(ref.current, 40); }, []);
  const slot = document.getElementById('page-slot');
  return (
    <div className={`stack ${className}`} ref={ref}>
      {slot && createPortal(
        <>
          <button type="button" className="icon-btn page-back" aria-label={backLabel} onClick={onBack}><Icon name="left" size={24} /></button>
          <h1 className="screen-title">{title}</h1>
        </>,
        slot,
      )}
      {children}
    </div>
  );
}
