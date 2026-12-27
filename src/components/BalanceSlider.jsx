// Regler «sauer bis bitter» in fünf Stufen auf einer Farbskala, das gewählte Wort steht darunter.
// Das Werkzeug, mit dem Baristas einstellen: Die Richtung (feiner oder gröber) lässt sich daraus direkt ableiten.
// Antippen oder ziehen. Nochmal auf den Knopf tippen hebt die Auswahl auf.
import { useRef } from 'react';
import { BALANCE_LEVELS } from '../data/coffee.js';
import { useI18n } from '../i18n/i18n.jsx';

export const balanceKey = (n) => (n < 0 ? `m${Math.abs(n)}` : n > 0 ? `p${n}` : 'z');

export default function BalanceSlider({ value, onChange }) {
  const { t } = useI18n();
  const trackRef = useRef(null);
  const drag = useRef({ x: null, moved: false });
  const index = BALANCE_LEVELS.indexOf(value);
  const set = index >= 0;

  const onDown = (e) => { drag.current = { x: e.clientX, moved: false }; };
  const onMove = (e) => {
    const d = drag.current;
    if (d.x === null || (!d.moved && Math.abs(e.clientX - d.x) < 8)) return;
    d.moved = true;
    const box = trackRef.current.getBoundingClientRect();
    const i = Math.floor(((e.clientX - box.left) / box.width) * BALANCE_LEVELS.length);
    const next = BALANCE_LEVELS[Math.min(BALANCE_LEVELS.length - 1, Math.max(0, i))];
    if (next !== value) onChange(next);
  };
  const onEnd = () => { drag.current.x = null; };
  // Nach dem Ziehen folgt noch ein Klick auf dieselbe Stufe: Der darf die Auswahl nicht aufheben.
  const pick = (n) => {
    if (drag.current.moved) { drag.current.moved = false; return; }
    onChange(value === n ? null : n);
  };

  return (
    <div className={`slider ${set ? `bal-${balanceKey(value)}` : ''}`}>
      <div className="slider-track" role="radiogroup" aria-label={t('balance.aria')} ref={trackRef}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onEnd} onPointerCancel={onEnd} onPointerLeave={onEnd}>
        {BALANCE_LEVELS.map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={t(`balance.${balanceKey(n)}`)} onClick={() => pick(n)} />
        ))}
        <span className="slider-knob" aria-hidden="true" style={{ transform: `translateX(${(set ? index : 2) * 100}%)`, opacity: set ? 1 : 0 }} />
      </div>
      <div className="slider-words" aria-hidden="true">
        <span>{t('balance.m2')}</span>
        <strong>{set ? t(`balance.${balanceKey(value)}`) : ''}</strong>
        <span>{t('balance.p2')}</span>
      </div>
    </div>
  );
}
