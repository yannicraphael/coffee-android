// Streudiagramm Mahlgrad vs. Tage seit Röstung, als schlankes SVG ohne Chart-Bibliothek.
// Punktfarbe = Bewertung (hell = schwach, kräftig = gut). Linie = linearer Trend.
import { useI18n } from '../i18n/i18n.jsx';

function ticks(min, max, count = 5) {
  if (min === max) return [min];
  const span = max - min;
  const raw = span / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => span / s <= count) || raw;
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(Number(v.toFixed(6)));
  return out;
}

// curve: Alterungskurve der Bohne (agingCurve in data/profile.js). Eine Quelle für Linie und Text, damit Diagramm,
// Bohnen-Seite und Startvorschlag dasselbe sagen. Sie nutzt nur gute Bezüge (Note ab 7) und kennt die Richtung der Mühle.
export default function GrindChart({ shots, curve = null }) {
  const { t } = useI18n();
  const pts = shots
    .filter((s) => s.daysSinceRoast != null && s.grind != null)
    .map((s) => ({ x: s.daysSinceRoast, y: Number(s.grind), r: s.rating || 0, id: s.id }));
  if (pts.length < 2) return null;

  const W = 340, H = 220, L = 40, R = 12, T = 14, B = 40;
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  let x0 = Math.min(0, ...xs), x1 = Math.max(...xs) + 1;
  let y0 = Math.floor(Math.min(...ys)) - 1, y1 = Math.ceil(Math.max(...ys)) + 1;
  const xt = ticks(x0, x1), yt = ticks(y0, y1, 4);
  x0 = Math.min(x0, xt[0]); x1 = Math.max(x1, xt[xt.length - 1]);
  y0 = Math.min(y0, yt[0]); y1 = Math.max(y1, yt[yt.length - 1]);
  const sx = (x) => L + ((x - x0) / (x1 - x0)) * (W - L - R);
  const sy = (y) => T + ((y1 - y) / (y1 - y0)) * (H - T - B);
  const perWeek = curve ? Math.abs(curve.slope7) : null;

  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('chart.aria')}>
        {yt.map((v) => (
          <g key={`y${v}`}>
            <line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} className="grid" />
            <text x={L - 8} y={sy(v)} className="tick" textAnchor="end" dominantBaseline="middle">{v}</text>
          </g>
        ))}
        {xt.map((v) => (
          <text key={`x${v}`} x={sx(v)} y={H - B + 16} className="tick" textAnchor="middle">{v}</text>
        ))}
        <line x1={L} x2={W - R} y1={H - B} y2={H - B} className="axis" />
        <text x={(L + W - R) / 2} y={H - 4} className="axis-label" textAnchor="middle">{t('chart.x')}</text>
        {curve && (
          <line x1={sx(curve.min)} y1={sy(curve.at(curve.min))} x2={sx(curve.max)} y2={sy(curve.at(curve.max))} className="trend" />
        )}
        {pts.map((p) => (
          <circle key={p.id} cx={sx(p.x)} cy={sy(p.y)} r={4 + p.r * 0.45}
            className="dot" style={{ fillOpacity: 0.25 + (p.r / 10) * 0.75 }}>
            <title>{t('chart.tip', { x: p.x, y: p.y, r: p.r || '–' })}</title>
          </circle>
        ))}
      </svg>
      <figcaption>
        {t('chart.caption')}{' '}
        {curve ? (curve.dir === 'finer' ? t('chart.finer', { n: perWeek }) : curve.dir === 'coarser' ? t('chart.coarser', { n: perWeek }) : t('chart.flat')) : t('chart.needTrend')}
        {curve && ' ' + t('aging.at', { d1: curve.min, g1: curve.at(curve.min), d2: curve.max, g2: curve.at(curve.max) })}
      </figcaption>
    </figure>
  );
}
