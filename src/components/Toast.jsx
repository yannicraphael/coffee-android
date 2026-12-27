// Kurze Rückmeldung nach einer Aktion ("Bezug gespeichert").
// Mit opts.action = { label, onClick } bekommt die Meldung einen Knopf (z. B. «Rückgängig»).
import Icon from './Icon.jsx';
import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const hide = useCallback(() => { clearTimeout(timer.current); setToast(null); }, []);
  const show = useCallback((text, opts = {}) => {
    clearTimeout(timer.current);
    setToast({ text, tone: opts.tone || 'ok', detail: opts.detail, action: opts.action || null, key: Date.now() });
    const fallback = opts.action ? 5000 : opts.detail ? 6000 : 2600;
    timer.current = setTimeout(() => setToast(null), opts.duration || fallback);
  }, []);
  return (
    <ToastContext.Provider value={show}>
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
              <button type="button" className="toast-action" onClick={() => { hide(); toast.action.onClick(); }}>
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
