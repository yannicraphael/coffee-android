// Zahleneingabe mit + und − (gedrückt halten zählt schnell weiter) oder per Tastatur: auf die Zahl tippen und eintippen.
// + und − zählen erst beim Loslassen (press.js). Wer auf einer Taste zum Scrollen ansetzt, verstellt nichts.
// Runde Tasten aussen, Name und Zahl in der Mitte. big: die wichtigste Zahl einer Karte.
// onTouch meldet die erste Berührung: Plus/Minus oder eine Eingabe per Tastatur (auch derselbe Wert).
import { useEffect, useRef, useState } from 'react';
import { haptic } from '../platform/haptics.js';
import { useI18n } from '../i18n/i18n.jsx';
import Icon from './Icon.jsx';
import { tick } from './motion.js';
import { createPress } from './press.js';

function decimalsOf(step) {
  const s = String(step);
  return s.includes('.') ? s.split('.')[1].length : 0;
}

// Breite des Eingabefelds: Punkt und Vorzeichen sind schmaler als eine Ziffer, sonst rückt die Einheit weg.
const widthOf = (text) => [...String(text)].reduce((w, c) => w + (/\d/.test(c) ? 1.02 : 0.6), 0.1) || 1;

export default function Stepper({ id, label, value, onChange, step = 1, min = 0, max = 999, unit = '', format, big = false, describedBy, onTouch }) {
  const { t } = useI18n();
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
    if (next !== before) tick(inputRef.current, dir);
  };

  const bumpRef = useRef(bump);
  bumpRef.current = bump;
  const presses = useRef(null);
  if (!presses.current) presses.current = { [-1]: createPress(() => bumpRef.current(-1)), [1]: createPress(() => bumpRef.current(1)) };
  useEffect(() => () => { presses.current[-1].cancel(); presses.current[1].cancel(); }, []);
  // An der Grenze wird die Taste gesperrt und meldet kein Loslassen mehr: schnelles Zählen dort beenden.
  useEffect(() => {
    if (value >= max) presses.current[1].cancel();
    if (value <= min) presses.current[-1].cancel();
  }, [value, min, max]);
  const pressHandlers = (dir) => {
    const p = presses.current[dir];
    return {
      onPointerDown: (e) => { if (e.button > 0) return; e.preventDefault(); p.down(e.clientX, e.clientY); },
      onPointerMove: (e) => p.move(e.clientX, e.clientY),
      onPointerUp: () => p.up(),
      onPointerLeave: () => p.cancel(),
      onPointerCancel: () => p.cancel(),
    };
  };

  const shown = format ? format(value) : Number(value).toFixed(digits);
  const commit = () => {
    if (draft === null) return;
    const n = parseFloat(String(draft).replace(',', '.').replace('−', '-'));
    if (Number.isFinite(n)) { onTouch?.(); onChange(clamp(n)); }
    setDraft(null);
  };
  const text = draft ?? shown;
  return (
    <div className={`stepper ${big ? 'big' : ''}`} role="group" aria-labelledby={`${id}-label`}>
      <button type="button" className="step-btn" aria-label={t('stepper.dec', { label })} disabled={value <= min}
        {...pressHandlers(-1)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && bump(-1)} onContextMenu={(e) => e.preventDefault()}>
        <Icon name="minus" />
      </button>
      <div className="stepper-main" onClick={(e) => { if (e.target !== inputRef.current) inputRef.current?.focus(); }}>
        <div className="stepper-label" id={`${id}-label`}>{label}</div>
        <div className="stepper-value">
          <input id={id} ref={inputRef} className="stepper-input" type="text" inputMode={min < 0 ? 'text' : 'decimal'} enterKeyHint="done" autoComplete="off"
            aria-labelledby={`${id}-label`} aria-describedby={describedBy} value={text} style={{ width: `${widthOf(text)}ch` }}
            onFocus={(e) => { const el = e.target; requestAnimationFrame(() => el.select()); }}
            onChange={(e) => setDraft(e.target.value)} onBlur={commit}
            onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); else if (e.key === 'Escape') { setDraft(null); e.currentTarget.blur(); } }} />
          {unit && <span className="unit">{unit}</span>}
        </div>
      </div>
      <button type="button" className="step-btn" aria-label={t('stepper.inc', { label })} disabled={value >= max}
        {...pressHandlers(1)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && bump(1)} onContextMenu={(e) => e.preventDefault()}>
        <Icon name="plus" />
      </button>
    </div>
  );
}
