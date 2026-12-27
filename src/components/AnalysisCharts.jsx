// Diagramme der Auswertungsseite als schlanke SVGs ohne Chart-Bibliothek (wie GrindChart).
// Farben kommen aus dem Theme: Regler sauer–bitter über .bal-*, Personen über .who-a/.who-b.
import { Cup } from './Drawings.jsx';
import RatingBadge from './RatingBadge.jsx';
import { ratingWord } from './ratingText.js';
import { RATING_MAX } from '../data/model.js';
import { useI18n } from '../i18n/i18n.jsx';

const W = 340;
const balClass = (b) => (b == null ? 'bal-none' : b <= -2 ? 'bal-m2' : b === -1 ? 'bal-m1' : b === 0 ? 'bal-z' : b === 1 ? 'bal-p1' : 'bal-p2');
const signed = (n) => (Number(n) > 0 ? `+${Number(n)}` : `${Number(n)}`);
const RATING_TICKS = [1, 3, 5];

function TasteLegend() {
  const { t } = useI18n();
  return (
    <ul className="legend">
      <li><span className="legend-dot bal-m2" aria-hidden="true" />{t('balance.m2')}</li>
      <li><span className="legend-dot bal-z" aria-hidden="true" />{t('balance.z')}</li>
      <li><span className="legend-dot bal-p2" aria-hidden="true" />{t('balance.p2')}</li>
    </ul>
  );
}

function RatingAxis({ y, x0, x1 }) {
  const { t } = useI18n();
  return RATING_TICKS.map((n) => (
    <g key={n}>
      <line x1={x0} x2={x1} y1={y(n)} y2={y(n)} className="grid" />
      <text x={0} y={y(n)} className="tick tick-word" dominantBaseline="middle">{ratingWord(t, n)}</text>
    </g>
  ));
}

export function changeLabel(t, c) {
  if (!c) return '';
  if (c.key === 'grind') return t('path.grind', { n: c.to });
  if (c.key === 'temperature') return t('path.temperature', { n: signed(c.to) });
  if (c.key === 'time') return t('path.time', { n: c.to });
  return t('path.dose', { n: c.to });
}

// 8 · Einstellweg: Linie = Note, Punkt = Regler, darunter die eine Änderung zum vorigen Bezug.
export function PackPath({ path }) {
  const { t } = useI18n();
  const H = 190, L = 66, R = 24, T = 12, B = 54;
  const dx = path.length > 1 ? (W - L - R) / (path.length - 1) : 0;
  const x = (i) => L + i * dx;
  const y = (n) => T + ((RATING_MAX - n) / (RATING_MAX - 1)) * (H - T - B);
  const steps = path.map((p) => (p.change ? changeLabel(t, p.change) : ''));
  const aria = path.map((p, i) => `${i + 1}: ${ratingWord(t, p.rating)}${steps[i] ? `, ${steps[i]}` : ''}`).join('; ');
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${t('path.title')}. ${aria}`}>
        <RatingAxis y={y} x0={L - 8} x1={W - R} />
        <polyline className="path-line" points={path.map((p, i) => `${x(i)},${y(p.rating)}`).join(' ')} />
        {path.map((p, i) => (
          <g key={p.id}>
            <circle cx={x(i)} cy={y(p.rating)} r={7} className={`bal-dot-svg ${balClass(p.balance)} ${p.channel ? 'is-channel' : ''}`} />
            {steps[i] && (
              <text x={x(i)} y={H - B + 18 + (i % 2) * 15} className={`tick step-label ${path.length > 9 ? 'tight' : ''}`} textAnchor="middle">{steps[i]}</text>
            )}
            <text x={x(i)} y={H - 4} className="tick" textAnchor="middle">{i + 1}</text>
          </g>
        ))}
      </svg>
      <TasteLegend />
    </figure>
  );
}

function ticks(min, max, step) {
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(v);
  return out;
}

// 9 · Zeit gegen Ertrag: Farbe = Regler, Grösse = Note, Feld = Bereich der guten Bezüge.
export function GoodZone({ data }) {
  const { t } = useI18n();
  const { pts, zone } = data;
  const H = 210, L = 40, R = 10, T = 22, B = 28;
  const ts = pts.map((p) => p.time), ys = pts.map((p) => p.out);
  const t0 = Math.floor(Math.min(...ts)) - 1, t1 = Math.ceil(Math.max(...ts)) + 1;
  const y0 = Math.floor(Math.min(...ys)) - 1, y1 = Math.ceil(Math.max(...ys)) + 1;
  const sx = (v) => L + ((v - t0) / (t1 - t0)) * (W - L - R);
  const sy = (v) => T + ((y1 - v) / (y1 - y0)) * (H - T - B);
  const tStep = t1 - t0 > 12 ? 4 : 2, yStep = y1 - y0 > 12 ? 4 : 2;
  const pad = 6;
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img"
        aria-label={zone ? t('zone.aria', { t0: zone.t0, t1: zone.t1, y0: zone.y0, y1: zone.y1 }) : t('zone.title')}>
        {ticks(y0, y1, yStep).map((v) => (
          <g key={`y${v}`}>
            <line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} className="grid" />
            <text x={L - 6} y={sy(v)} className="tick" textAnchor="end" dominantBaseline="middle">{v}</text>
          </g>
        ))}
        {ticks(t0, t1, tStep).map((v) => <text key={`x${v}`} x={sx(v)} y={H - 6} className="tick" textAnchor={sx(v) > W - 24 ? 'end' : 'middle'}>{`${v} s`}</text>)}
        {zone && (
          <>
            <rect x={sx(zone.t0) - pad} y={sy(zone.y1) - pad} width={sx(zone.t1) - sx(zone.t0) + 2 * pad} height={sy(zone.y0) - sy(zone.y1) + 2 * pad}
              rx={8} className="zone" />
            <text x={(sx(zone.t0) + sx(zone.t1)) / 2} y={Math.max(12, sy(zone.y1) - pad - 5)} className="tick zone-label" textAnchor="middle">{t('zone.label')}</text>
          </>
        )}
        {pts.map((p) => (
          <circle key={p.id} cx={sx(p.time)} cy={sy(p.out)} r={3 + p.rating * 1.5} className={`bal-dot-svg ${balClass(p.balance)} ${p.channel ? 'is-channel' : ''}`}>
            <title>{`${p.time} s · ${p.out} g · ${ratingWord(t, p.rating)}`}</title>
          </circle>
        ))}
      </svg>
      <figcaption>{t('zone.caption')}{zone ? <><br />{t('zone.line', { t0: zone.t0, t1: zone.t1, y0: zone.y0, y1: zone.y1 })}</> : null}</figcaption>
    </figure>
  );
}

// 10 · Was hat gewirkt? Eine Zeile pro Änderung: wie oft es danach besser oder schlechter war, und ein klares Schild.
export function WhatWorked({ rows }) {
  const { t } = useI18n();
  return rows.map((r) => {
    // Ein klares Schild erst ab 60 %, sonst wäre «7 von 13» schon ein Rat.
    const verdict = r.better >= r.n * 0.6 ? 'yes' : r.worse >= r.n * 0.6 ? 'no' : 'open';
    return (
      <div key={r.key} className="line-row flat">
        <span className="line-main">
          <span className="line-title">{t(`worked.${r.key}`)}</span>
          <span className="line-sub">{t(verdict === 'no' ? 'worked.nWorse' : 'worked.nBetter', { x: verdict === 'no' ? r.worse : r.better, of: r.n })}</span>
        </span>
        <span className={`score ${{ yes: 'score-4', no: 'score-1', open: '' }[verdict]}`}>{t(`worked.is.${verdict}`)}</span>
      </div>
    );
  });
}

// 11 · Note nach Tagen seit Röstung: Linie über die Abschnitte, Feld = dein bester Bereich.
export function AgeCurve({ data }) {
  const { t } = useI18n();
  const { bins, best } = data;
  const H = 180, L = 66, R = 10, T = 26, B = 24;
  const d1 = Math.max(28, bins[bins.length - 1].to + 1);
  const sx = (d) => L + (d / d1) * (W - L - R);
  const y = (n) => T + ((RATING_MAX - n) / (RATING_MAX - 1)) * (H - T - B);
  const mid = (b) => (b.from + b.to + 1) / 2;
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('age.best', { from: best.from, to: best.to })}>
        <rect x={sx(best.from)} y={T - 4} width={sx(best.to + 1) - sx(best.from)} height={H - T - B + 8} rx={6} className="zone" />
        <RatingAxis y={y} x0={L - 8} x1={W - R} />
        <polyline className="path-line" points={bins.map((b) => `${sx(mid(b))},${y(b.avg)}`).join(' ')} />
        {bins.map((b) => <circle key={b.from} cx={sx(mid(b))} cy={y(b.avg)} r={3.5} className="age-dot"><title>{t('age.tip', { from: b.from, to: b.to, n: b.n })}</title></circle>)}
        {ticks(0, d1, 7).map((d) => <text key={d} x={sx(d)} y={H - 6} className="tick" textAnchor={sx(d) > W - 24 ? 'end' : 'middle'}>{t('age.day', { n: d })}</text>)}
        <text x={(sx(best.from) + sx(best.to + 1)) / 2} y={14} className="tick zone-label" textAnchor="middle">{t('age.best', { from: best.from, to: best.to })}</text>
      </svg>
      <figcaption>{t('age.caption')}</figcaption>
    </figure>
  );
}

// A · Ihr zwei: pro Bohne zwei Punkte auf derselben Notenskala, der Name steht darüber.
export function PairCompare({ rows, people }) {
  const { t } = useI18n();
  const L = 24, R = 24, row = 54, H = rows.length * row + 22;
  const sx = (n) => L + ((n - 1) / (RATING_MAX - 1)) * (W - L - R);
  const say = (n) => ratingWord(t, Math.round(n));
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img"
        aria-label={rows.map((r) => `${r.name}: ${people[0].name} ${say(r.a)}, ${people[1].name} ${say(r.b)}`).join('; ')}>
        {rows.map((r, i) => {
          const yy = i * row + 34;
          // Liegen beide fast gleich, rücken die Punkte so weit auseinander, dass man beide sieht.
          let xa = sx(r.a); let xb = sx(r.b);
          if (Math.abs(xa - xb) < 10) { const mid = (xa + xb) / 2; const dir = xa > xb ? -1 : 1; xa = mid - 5 * dir; xb = mid + 5 * dir; }
          return (
            <g key={r.beanId}>
              <text x={0} y={yy - 20} className="pair-name" dominantBaseline="middle">{r.name.length > 40 ? `${r.name.slice(0, 39)}…` : r.name}</text>
              <line x1={sx(1)} x2={sx(RATING_MAX)} y1={yy} y2={yy} className="grid" />
              <line x1={xa} x2={xb} y1={yy} y2={yy} className="pair-gap" />
              <circle cx={xa} cy={yy} r={8} className="pair-dot who-a" />
              <circle cx={xb} cy={yy} r={8} className="pair-dot who-b" />
            </g>
          );
        })}
        {RATING_TICKS.map((n) => <text key={n} x={sx(n)} y={H - 4} className="tick" textAnchor="middle">{ratingWord(t, n)}</text>)}
      </svg>
      <ul className="legend">
        <li><span className="legend-dot who-a" aria-hidden="true" />{people[0].name}</li>
        <li><span className="legend-dot who-b" aria-hidden="true" />{people[1].name}</li>
      </ul>
    </figure>
  );
}

// B · Note pro Getränk: Tasse, Balken bis zur Ø Note, Note als Wort.
export function DrinkBars({ rows }) {
  const { t } = useI18n();
  return rows.map((r) => (
    <div key={r.drink} className="line-row flat">
      <span className="line-pic"><Cup drink={r.drink} size={36} /></span>
      <span className="line-main">
        <span className="line-title">{t(`drink.${r.drink}`)}</span>
        <span className="line-sub">{t('beans.shots', { n: r.n })}</span>
        <span className="drink-track" aria-hidden="true"><span className="drink-fill" style={{ width: `${(r.avg / RATING_MAX) * 100}%` }} /></span>
      </span>
      <RatingBadge rating={Math.round(r.avg)} />
    </div>
  ));
}
