// «Werden wir besser?»: Ø Note pro Monat, eine Linie pro Person. Der Anteil ab Note 7 steht als Text darunter,
// nicht als zweite Linie: zwei verschiedene Skalen in einem Diagramm führen in die Irre.
import { RATING_MAX } from '../data/model.js';
import { useI18n } from '../i18n/i18n.jsx';
import { Legend } from './MonthBars.jsx';

export default function RatingTrend({ trend, series }) {
  const { t, locale } = useI18n();
  const all = trend.flatMap((x) => x.points);
  const x0 = Math.min(...all.map((p) => p.key)); const x1 = Math.max(...all.map((p) => p.key));
  const y0 = Math.max(1, Math.floor(Math.min(...all.map((p) => p.avg))) - 1);
  const y1 = Math.min(RATING_MAX, Math.ceil(Math.max(...all.map((p) => p.avg))) + 1);
  const W = 340, H = 170, L = 28, R = 20, T = 12, B = 26;
  const sx = (k) => L + ((k - x0) / (x1 - x0)) * (W - L - R);
  const sy = (v) => T + ((y1 - v) / (y1 - y0)) * (H - T - B);
  const every = Math.ceil((y1 - y0) / 4);
  const ys = []; for (let v = y0; v <= y1; v += every) ys.push(v);
  const count = x1 - x0 + 1;
  const xs = Array.from({ length: count }, (_, i) => x0 + i);
  const mon = (k, month) => new Date(Math.floor(k / 12), k % 12, 1).toLocaleDateString(locale, { month });
  const shown = series.filter((s) => trend.some((x) => x.id === s.id));
  const n = (v) => v.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const lines = shown.map((s) => {
    const pts = trend.find((x) => x.id === s.id).points;
    const a = pts[0]; const b = pts[pts.length - 1];
    return { ...s, pts, text: t('trend.line', { name: s.name, m1: mon(a.key, 'long'), a: n(a.avg), m2: mon(b.key, 'long'), b: n(b.avg), good: b.good }) };
  });
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${t('trend.title')} ${lines.map((l) => l.text).join(' ')}`}>
        {ys.map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} className="grid" />
            <text x={L - 8} y={sy(v)} className="tick" textAnchor="end" dominantBaseline="middle">{v}</text>
          </g>
        ))}
        {xs.map((k) => <text key={k} x={sx(k)} y={H - 6} className="tick" textAnchor="middle">{mon(k, count > 6 ? 'narrow' : 'short')}</text>)}
        {lines.map((l) => (
          <g key={l.id} className={l.cls}>
            <polyline points={l.pts.map((p) => `${sx(p.key)},${sy(p.avg)}`).join(' ')} className="trend-line" />
            {l.pts.map((p) => <circle key={p.key} cx={sx(p.key)} cy={sy(p.avg)} r="4.5" className="trend-dot"><title>{`${mon(p.key, 'long')}: ${n(p.avg)}`}</title></circle>)}
          </g>
        ))}
      </svg>
      <Legend series={shown} />
      <figcaption>{lines.map((l) => <span key={l.id} className="trend-text">{l.text}</span>)}{t('trend.hint')}</figcaption>
    </figure>
  );
}
