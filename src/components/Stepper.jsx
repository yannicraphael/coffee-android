// Zahleneingabe mit + und − (gedrückt halten zählt schnell weiter) oder per Tastatur: auf die Zahl tippen und eintippen.
// measure: Messwert (z. B. Ertrag). Solange touched=false, ist das Feld markiert (Rahmen --measure).
// onTouch meldet die erste Berührung: Plus/Minus oder eine Eingabe per Tastatur (auch derselbe Wert).
import { useEffect, useRef, useState } from 'react';
import { haptic } from '../platform/haptics.js';
import { useI18n } from '../i18n/i18n.jsx';

function decimalsOf(step) {
  const s = String(step);
  return s.includes('.') ? s.split('.')[1].length : 0;
}

export default function Stepper({ id, label, value, onChange, step = 1, min = 0, max = 999, unit = '', format, hint, measure = false, touched = true, onTouch }) {
  const { t } = useI18n();
  const timer = useRef(null);
  const inputRef = useRef(null);
  const valueRef = useRef(value);
  valueRef.current = value;
  const digits = decimalsOf(step);
  const [draft, setDraft] = useState(null); // Text während der Eingabe per Tastatur

  const clamp = (v) => Math.min(max, Math.max(min, Number(v.toFixed(digits))));
  const bump = (dir) => {
    onTouch?.();
    const before = Number(valueRef.current) || 0;
    const next = clamp(before + dir * step);
    // Erreicht der Wert die Grenze (z. B. Temperatur +4), einmal spürbar anstossen. Danach ist die Taste gesperrt.
    if (next !== before && (next === min || next === max)) haptic.limit();
    onChange(next);
  };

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
  const commit = () => {
    if (draft === null) return;
    const n = parseFloat(String(draft).replace(',', '.').replace('−', '-'));
    if (Number.isFinite(n)) { onTouch?.(); onChange(clamp(n)); }
    setDraft(null);
  };
  const text = draft ?? shown;
  return (
    <div className={`stepper ${measure && !touched ? 'measure' : ''}`} role="group" aria-labelledby={`${id}-label`}>
      <div className="stepper-label" id={`${id}-label`}>{label}</div>
      <div className="stepper-row">
        <button type="button" className="step-btn" aria-label={t('stepper.dec', { label })} disabled={value <= min}
          onPointerDown={start(-1)} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && bump(-1)} onContextMenu={(e) => e.preventDefault()}>
          −
        </button>
        <div className="stepper-value" onClick={(e) => { if (e.target === e.currentTarget) inputRef.current?.focus(); }}>
          <input id={id} ref={inputRef} className="stepper-input" type="text" inputMode={min < 0 ? 'text' : 'decimal'} enterKeyHint="done" autoComplete="off"
            aria-labelledby={`${id}-label`} aria-describedby={hint ? `${id}-hint` : undefined} value={text} style={{ width: `${Math.max(2, String(text).length) + 0.2}ch` }}
            onFocus={(e) => { const el = e.target; requestAnimationFrame(() => el.select()); }}
            onChange={(e) => setDraft(e.target.value)} onBlur={commit}
            onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); else if (e.key === 'Escape') { setDraft(null); e.currentTarget.blur(); } }} />
          {unit && <span className="unit" onClick={() => inputRef.current?.focus()}>{unit}</span>}
        </div>
        <button type="button" className="step-btn" aria-label={t('stepper.inc', { label })} disabled={value >= max}
          onPointerDown={start(1)} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && bump(1)} onContextMenu={(e) => e.preventDefault()}>
          +
        </button>
      </div>
      {hint && <div className="stepper-hint" id={`${id}-hint`}>{hint}</div>}
    </div>
  );
}
