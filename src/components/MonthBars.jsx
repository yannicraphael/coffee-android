// Balken pro Monat, bei mehreren Reihen gestapelt. Antippen wählt einen Monat, die Zeile darüber zeigt seine Werte.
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

// months: aus monthlySeries. series: [{ id, name, cls }], value(m, id) = Wert dieser Reihe, line(m) = Text zum Monat.
export default function MonthBars({ months, series, value, line, axis = (v) => v, label }) {
  const { locale } = useI18n();
  const [picked, setPicked] = useState(null);
  const cur = months.find((m) => m.key === picked) || months[months.length - 1];
  const total = (m) => series.reduce((a, s) => a + value(m, s.id), 0);
  const top = niceMax(Math.max(...months.map(total)));
  const name = (m, month) => new Date(m.year, m.month, 1).toLocaleDateString(locale, month === 'long' ? { month, year: 'numeric' } : { month });
  const text = (m) => `${name(m, 'long')}: ${line(m)}`;
  return (
    <div className="bars-wrap">
      <p className="bars-line num-line" aria-live="polite"><strong>{name(cur, 'long')}</strong><br />{line(cur)}</p>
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
          </button>
        ))}
      </div>
      <Legend series={series} />
    </div>
  );
}
