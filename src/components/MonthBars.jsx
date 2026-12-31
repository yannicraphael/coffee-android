// Werte pro Monat: oben die Zahl des Monats, darunter ein Balken pro Person, darunter die Monate.
// Die Monatsbalken erscheinen erst ab zwei Monaten. Antippen wählt einen Monat.
// Jeder Balken ist ein Knopf mit vollständigem Vorlesetext, darum braucht es keine eigene Tabelle.
import { useState } from 'react';
import { useI18n } from '../i18n/i18n.jsx';

// Runde Obergrenze knapp über dem Höchstwert (1, 2, 5 × Zehnerpotenz, dazwischen halbe Schritte).
export function niceMax(v) {
  if (!(v > 0)) return 1;
  const mag = 10 ** Math.floor(Math.log10(v));
  return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((m) => m * mag).find((m) => m >= v - 1e-9);
}

export function Legend({ series }) {
  if (series.length < 2) return null;
  return <ul className="legend">{series.map((s) => <li key={s.id}><span className={`legend-dot ${s.cls}`} aria-hidden="true" />{s.name}</li>)}</ul>;
}

// months: aus monthlySeries. series: [{ id, name, cls }], value(m, id) = Wert dieser Reihe, fmt = Wert als Text,
// total(m) = grosse Zahl zum Monat, extra(m) = kleine Zeile darunter.
export default function MonthBars({ months, series, value, total, fmt = String, extra = () => '', axis = (v) => v, label }) {
  const { locale } = useI18n();
  const [picked, setPicked] = useState(null);
  const cur = months.find((m) => m.key === picked) || months[months.length - 1];
  const sum = (m) => series.reduce((a, s) => a + value(m, s.id), 0);
  const top = niceMax(Math.max(...months.map(sum)));
  const name = (m, month) => new Date(m.year, m.month, 1).toLocaleDateString(locale, month === 'long' ? { month, year: 'numeric' } : { month });
  const split = (m) => (series.length > 1 ? series.map((s) => `${s.name} ${fmt(value(m, s.id))}`) : []);
  const text = (m) => [`${name(m, 'long')}: ${total(m)}`, ...split(m), extra(m)].filter(Boolean).join(', ');
  const years = months.length > 1 && months[0].year !== months[months.length - 1].year;
  const most = Math.max(...series.map((s) => value(cur, s.id)), 0);
  return (
    <div className="bars-wrap">
      <div aria-live="polite">
        <div className="bars-now"><strong>{total(cur)}</strong><span>{name(cur, 'long')}</span></div>
        {extra(cur) && <p className="muted small">{extra(cur)}</p>}
      </div>
      {series.length > 1 && (
        <ul className="who-bars">
          {series.map((s) => (
            <li key={s.id} className={s.cls}>
              <span className="who-bar-name">{s.name}</span>
              <span className="who-bar"><span style={{ width: `${most ? (value(cur, s.id) / most) * 100 : 0}%` }} /></span>
              <span className="num">{fmt(value(cur, s.id))}</span>
            </li>
          ))}
        </ul>
      )}
      {months.length > 1 && (
        <div className="bars" role="group" aria-label={label}>
          <span className="bars-grid" aria-hidden="true"><span className="num">{axis(top)}</span></span>
          <span className="bars-grid half" aria-hidden="true"><span className="num">{axis(top / 2)}</span></span>
          {months.map((m) => (
            <button key={m.key} type="button" className={`bar-col ${m.key === cur.key ? 'on' : ''}`} aria-pressed={m.key === cur.key} aria-label={text(m)} onClick={() => setPicked(m.key)}>
              <span className="bar-area">
                {/* Letzte Reihe zuerst im Markup, damit die erste Person unten steht. */}
                {[...series].reverse().map((s) => (value(m, s.id) > 0
                  ? <span key={s.id} className={`bar-part ${s.cls}`} style={{ height: `${(value(m, s.id) / top) * 100}%` }} /> : null))}
              </span>
              <span className="bar-label">{months.length > 6 ? name(m, 'narrow') : name(m, 'short')}</span>
              {/* Über den Jahreswechsel steht unter dem ersten Balken und unter jedem Januar das Jahr (FM-27Q1-030). */}
              {years && <span className="bar-year num">{m.month === 0 || m.key === months[0].key ? `’${String(m.year).slice(2)}` : '\u00a0'}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
