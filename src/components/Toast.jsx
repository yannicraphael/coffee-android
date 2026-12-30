// Kurze Rückmeldung nach einer Aktion ("Bezug gespeichert").
// Mit opts.action = { label, onClick } bekommt die Meldung einen Knopf (z. B. «Rückgängig»).
// toast(...) liefert eine ID; toast.dismiss(id) nimmt genau diese Meldung weg (z. B. wenn das Löschen
// vorzeitig endgültig wurde, Audit FM-27Q1-005). Eine Meldung mit Knopf wird von einer Meldung ohne Knopf
// nicht verdrängt: Die neue kommt erst, wenn die alte weg ist.
import Icon from './Icon.jsx';
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { createToastQueue } from './toastQueue.js';

const noop = () => 0;
noop.dismiss = () => {};
const ToastContext = createContext(noop);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const queue = useRef(null);
  if (!queue.current) queue.current = createToastQueue({ onShow: setToast });
  const show = useCallback((text, opts = {}) => queue.current.show(text, opts), []);
  const api = useMemo(() => Object.assign((text, opts) => show(text, opts), { dismiss: (id) => queue.current.dismiss(id) }), [show]);
  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-zone" aria-live="polite">
        {toast && (
          <div key={toast.key} className={`toast tone-${toast.tone} ${toast.action ? 'has-action' : ''}`} role="status">
            {toast.tone === 'ok' && <Icon name="check" className="toast-check" />}
            <div className="toast-body">
              <div className="toast-text">{toast.text}</div>
              {toast.detail && <div className="toast-detail">{toast.detail}</div>}
            </div>
            {toast.action && (
              <button type="button" className="toast-action" onClick={() => { queue.current.dismiss(toast.key); toast.action.onClick(); }}>
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
