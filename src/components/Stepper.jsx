// Zahleneingabe ohne Tastatur. Gedrückt halten zählt schnell weiter.
import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n/i18n.jsx';

function decimalsOf(step) {
  const s = String(step);
  return s.includes('.') ? s.split('.')[1].length : 0;
}

export default function Stepper({ id, label, value, onChange, step = 1, min = 0, max = 999, unit = '', format, hint }) {
  const { t } = useI18n();
  const timer = useRef(null);
  const valueRef = useRef(value);
  valueRef.current = value;
  const digits = decimalsOf(step);

  const clamp = (v) => Math.min(max, Math.max(min, Number(v.toFixed(digits))));
  const bump = (dir) => onChange(clamp((Number(valueRef.current) || 0) + dir * step));

  const stop = () => {
    clearTimeout(timer.current);
    clearInterval(timer.current);
    timer.current = null;
  };
  const start = (dir) => (e) => {
    e.preventDefault();
    bump(dir);
    stop();
    timer.current = setTimeout(() => {
      timer.current = setInterval(() => bump(dir), 90);
    }, 420);
  };
  useEffect(() => stop, []);

  const shown = format ? format(value) : Number(value).toFixed(digits);
  return (
    <div className="stepper" role="group" aria-labelledby={`${id}-label`}>
      <div className="stepper-label" id={`${id}-label`}>{label}</div>
      <div className="stepper-row">
        <button type="button" className="step-btn" aria-label={t('stepper.dec', { label })} disabled={value <= min}
          onPointerDown={start(-1)} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && bump(-1)} onContextMenu={(e) => e.preventDefault()}>
          −
        </button>
        <output className="stepper-value" id={id} aria-live="polite">
          {shown}{unit && <span className="unit">{unit}</span>}
        </output>
        <button type="button" className="step-btn" aria-label={t('stepper.inc', { label })} disabled={value >= max}
          onPointerDown={start(1)} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && bump(1)} onContextMenu={(e) => e.preventDefault()}>
          +
        </button>
      </div>
      {hint && <div className="stepper-hint">{hint}</div>}
    </div>
  );
}
