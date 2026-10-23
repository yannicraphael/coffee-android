// Kurze Rückmeldung nach einer Aktion ("Bezug gespeichert").
import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const show = useCallback((text, opts = {}) => {
    clearTimeout(timer.current);
    setToast({ text, tone: opts.tone || 'ok', detail: opts.detail, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), opts.duration || (opts.detail ? 6000 : 2600));
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-zone" aria-live="polite">
        {toast && (
          <div key={toast.key} className={`toast tone-${toast.tone}`} role="status">
            <div className="toast-text">{toast.text}</div>
            {toast.detail && <div className="toast-detail">{toast.detail}</div>}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
