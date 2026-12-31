// Diagramme der Auswertungsseite als schlanke SVGs ohne Chart-Bibliothek (wie GrindChart).
// Farben kommen aus dem Theme: Regler sauer–bitter über .bal-*, Personen über .who-a/.who-b.
import { Cup } from './Drawings.jsx';
import { ratingWord } from './ratingText.js';
import { RATING_MAX } from '../data/model.js';
import { useI18n } from '../i18n/i18n.jsx';

const W = 340;
const balClass = (b) => (b == null ? 'bal-none' : b <= -2 ? 'bal-m2' : b === -1 ? 'bal-m1' : b === 0 ? 'bal-z' : b === 1 ? 'bal-p1' : 'bal-p2');
const signed = (n) => (Number(n) > 0 ? `+${Number(n)}` : `${Number(n)}`);
const RATING_TICKS = [1, 3, 5];

// Farbe nie allein (UM-27Q1-017, 018): Sauer ist ein Dreieck, ausgewogen ein Kreis, bitter ein Quadrat;
// bei zwei Personen ist die erste ein Kreis, die zweite eine Raute. Die Legende zeigt dieselben Formen.
const tasteShape = (b) => (b == null || b === 0 ? 'circle' : b < 0 ? 'triangle' : 'square');
export function Mark({ shape, cx, cy, r, className }) {
  if (shape === 'triangle') {
    const k = r * 1.25;
    return <polygon className={className} points={`${cx},${cy - k} ${cx + k * 0.95},${cy + k * 0.7} ${cx - k * 0.95},${cy + k * 0.7}`} />;
  }
  if (shape === 'square') { const k = r * 0.88; return <rect className={className} x={cx - k} y={cy - k} width={2 * k} height={2 * k} rx={1.5} />; }
  if (shape === 'diamond') { const k = r * 1.2; return <polygon className={className} points={`${cx},${cy - k} ${cx + k},${cy} ${cx},${cy + k} ${cx - k},${cy}`} />; }
  return <circle className={className} cx={cx} cy={cy} r={r} />;
}
function LegendMark({ shape, className }) {
  return <svg className="legend-mark" viewBox="0 0 16 16" aria-hidden="true"><Mark shape={shape} cx={8} cy={8.5} r={5.5} className={className} /></svg>;
}

function TasteLegend() {
  const { t } = useI18n();
  return (
    <ul className="legend">
      <li><LegendMark shape="triangle" className="legend-shape bal-m2" />{t('balance.m2')}</li>
      <li><LegendMark shape="circle" className="legend-shape bal-z" />{t('balance.z')}</li>
      <li><LegendMark shape="square" className="legend-shape bal-p2" />{t('balance.p2')}</li>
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
            <Mark shape={tasteShape(p.balance)} cx={x(i)} cy={y(p.rating)} r={7} className={`bal-dot-svg ${balClass(p.balance)} ${p.channel ? 'is-channel' : ''}`} />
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

// 1 · Dein Rezept
export function RecipeCard({ r }) {
  const { t } = useI18n();
  const cells = [[t('recipe.grind'), r.grind], [t('detail.time'), `${r.time}\u00a0s`], [t('recipe.temp'), signed(r.temperature)], [t('cmp.yield'), `${r.yield}\u00a0g`]];
  return (
    <>
      <dl className="value-four">{cells.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <p className="line-foot muted">{t('recipe.from', { n: r.n })}</p>
    </>
  );
}

// Eine Zeile mit Namen links und einem kräftigen Wert rechts.
export function ValueRow({ title, sub, value, children }) {
  return (
    <div className="line-row flat">
      <span className="line-main"><span className="line-title">{title}</span>{sub && <span className="line-sub">{sub}</span>}{children}</span>
      <span className="row-value">{value}</span>
    </div>
  );
}

// 2 · So reagiert dein Ertrag
export function YieldReaction({ data }) {
  const { t, locale } = useI18n();
  const g = (v) => `${v > 0 ? '+' : '−'}\u00a0${Math.abs(v).toLocaleString(locale, { maximumFractionDigits: 1 })}\u00a0g`;
  return (
    <>
      {data.rows.map((r) => <ValueRow key={r.lever} title={t(`react.${r.lever}`)} value={g(r.g)} />)}
      {data.all && <p className="line-foot muted">{t('react.all')}</p>}
    </>
  );
}

// 3 · Wann kippt der Geschmack? Drei Reihen (sauer, ausgewogen, bitter) über dem Verhältnis.
export function TasteRatio({ data }) {
  const { t } = useI18n();
  const { pts, zone } = data;
  const L = 96, R = 14, row = 38, top = 24, H = 150;
  const all = pts.map((p) => p.ratio);
  const x0 = Math.floor((Math.min(...all) - 0.05) * 5) / 5; const x1 = Math.max(x0 + 0.8, Math.ceil((Math.max(...all) + 0.05) * 5) / 5);
  const sx = (v) => L + ((v - x0) / (x1 - x0)) * (W - L - R);
  const rows = [[-1, 'balance.m2', 'bal-m2'], [0, 'balance.z', 'bal-z'], [1, 'balance.p2', 'bal-p2']];
  const fmt = (v) => `1:${v.toFixed(1)}`;
  const text = !zone ? null : fmt(zone.from) === fmt(zone.to) ? t('tip.one', { r: fmt(zone.from), g: zone.g0 }) : t('tip.line', { a: fmt(zone.from), b: fmt(zone.to), g0: zone.g0, g1: zone.g1 });
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={text || t('tip.title')}>
        {zone && <rect x={sx(zone.from) - 10} y={6} width={sx(zone.to) - sx(zone.from) + 20} height={top + 2 * row + 12} rx={8} className="zone" />}
        {rows.map(([key, label, cls], i) => {
          const y = top + i * row;
          // Fast gleiche Werte rücken nach oben und unten, damit man jeden Punkt sieht.
          const seen = [];
          return (
            <g key={key}>
              <line x1={L - 6} x2={W - R} y1={y} y2={y} className="grid" />
              <text x={0} y={y} className="tick" dominantBaseline="middle">{t(label)}</text>
              {pts.filter((p) => p.row === key).sort((a, b) => a.ratio - b.ratio).map((p) => {
                const near = seen.filter((v) => Math.abs(sx(v) - sx(p.ratio)) < 9).length;
                seen.push(p.ratio);
                return <circle key={p.id} cx={sx(p.ratio)} cy={y + [0, -9, 9][near % 3]} r={6} className={`bal-dot-svg ${cls}`} />;
              })}
            </g>
          );
        })}
        {/* Ab einer Spanne von 1.2 in Schritten von 0.4, sonst laufen rechts die letzten zwei Zahlen ineinander (UM-27Q1-026). */}
        {ticks(x0, x1, x1 - x0 >= 1.2 ? 0.4 : 0.2).map((v) => <text key={v.toFixed(1)} x={sx(v)} y={H - 6} className="tick" textAnchor={sx(v) > W - 24 ? 'end' : 'middle'}>{fmt(v)}</text>)}
      </svg>
      {text && <figcaption>{text}</figcaption>}
    </figure>
  );
}

// 4 · Wie konstant bist du? Jeder Ertrag bei derselben Einstellung, dahinter euer Zielfenster.
export function Steady({ data, min, max }) {
  const { t, locale } = useI18n();
  const H = 78;
  const x0 = Math.floor(Math.min(min, ...data.ys)) - 2, x1 = Math.ceil(Math.max(max, ...data.ys)) + 2;
  const sx = (v) => 10 + ((v - x0) / (x1 - x0)) * (W - 20);
  const seen = [];
  return (
    <>
      <p className="steady-line"><strong>±{'\u00a0'}{data.sd.toLocaleString(locale)}{'\u00a0'}g</strong> <span className="muted">{t('steady.at', { grind: data.grind, time: data.time, n: data.n })}</span></p>
      <figure className="chart">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={data.ys.map((y) => `${y} g`).join(', ')}>
          <rect x={sx(min)} y={8} width={sx(max) - sx(min)} height={44} rx={8} className="zone" />
          <line x1={10} x2={W - 10} y1={30} y2={30} className="grid" />
          {[...data.ys].sort((a, b) => a - b).map((y, i) => {
            const near = seen.filter((v) => Math.abs(sx(v) - sx(y)) < 9).length;
            seen.push(y);
            return <circle key={i} cx={sx(y)} cy={30 + [0, -11, 11][near % 3]} r={5.5} className="bal-dot-svg bal-none" />;
          })}
          {[min, max].map((v) => <text key={v} x={sx(v)} y={H - 6} className="tick" textAnchor="middle">{`${v} g`}</text>)}
        </svg>
      </figure>
    </>
  );
}

// 5 · Wann eine Packung am besten ist: über der Linie besser als der Schnitt derselben Packung, darunter schwächer.
export function PackAge({ data }) {
  const { t } = useI18n();
  const { bins, best } = data;
  const H = 180, L = 74, R = 10, T = 28, B = 24;
  const d1 = Math.max(28, bins[bins.length - 1].to + 1);
  const lim = Math.max(0.6, ...bins.map((b) => Math.abs(b.avg)));
  const sx = (d) => L + (d / d1) * (W - L - R);
  const y = (v) => T + ((lim - v) / (2 * lim)) * (H - T - B);
  const midOf = (b) => (b.from + b.to + 1) / 2;
  const label = best ? t('age.best', { from: best.from, to: best.to }) : t('age.none');
  // Beschriftung nie über den Rand: nahe am Rand links- oder rechtsbündig.
  const cx = best ? (sx(best.from) + sx(best.to + 1)) / 2 : 0;
  const end = cx > W - 80; const start = cx < L + 50;
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        {best && <rect x={sx(best.from)} y={T - 4} width={sx(best.to + 1) - sx(best.from)} height={H - T - B + 8} rx={6} className="zone" />}
        {[[lim, 'age.better'], [0, 'age.mean'], [-lim, 'age.weaker']].map(([v, key]) => (
          <g key={key}><line x1={L - 8} x2={W - R} y1={y(v)} y2={y(v)} className="grid" /><text x={0} y={y(v)} className="tick tick-word" dominantBaseline="middle">{t(key)}</text></g>
        ))}
        <polyline className="path-line" points={bins.map((b) => `${sx(midOf(b))},${y(b.avg)}`).join(' ')} />
        {bins.map((b) => <circle key={b.from} cx={sx(midOf(b))} cy={y(b.avg)} r={3.5} className="age-dot"><title>{t('age.tip', { from: b.from, to: b.to, n: b.n })}</title></circle>)}
        {/* Nicht abgekürzt (Entscheid FM-27Q1-043): das Wort «Tag» links in der Wörter-Spalte, an der Achse nur Zahlen. */}
        <text x={0} y={H - 6} className="tick tick-word">{t('age.axis')}</text>
        {ticks(0, d1, 7).map((d) => <text key={d} x={sx(d)} y={H - 6} className="tick" textAnchor={sx(d) > W - 24 ? 'end' : 'middle'}>{d}</text>)}
        {best && <text x={end ? W - 2 : start ? L - 8 : cx} y={14} className="tick zone-label" textAnchor={end ? 'end' : start ? 'start' : 'middle'}>{label}</text>}
      </svg>
      {!best && <figcaption>{label}</figcaption>}
    </figure>
  );
}

// 6 · Welche Temperatur passt? Pro Röstgrad ein Punkt auf der Skala der Maschine (Strich = 0).
export function TempRows({ rows, range }) {
  const { t } = useI18n();
  const { min, max } = range || { min: -4, max: 4 };
  const pos = (v) => `${((v - min) / (max - min)) * 100}%`;
  return rows.map((r) => (
    <div key={r.key} className="line-row flat">
      <span className="line-main"><span className="line-title">{t(`ins.roast.${r.key}`)}</span><span className="line-sub">{t('temp.beans', { n: r.beans })}</span></span>
      <span className="temp-scale" aria-hidden="true"><i style={{ left: pos(0) }} /><b style={{ left: pos(r.temp) }} /></span>
      <span className="row-value temp">{signed(r.temp).replace('-', '−')}</span>
    </div>
  ));
}

// Welche Bohne wofür? Pro Bohne eine kleine Tabelle: Getränk, Balken, Anteil.
export function BeanDrinks({ rows }) {
  const { t } = useI18n();
  return rows.map((r) => (
    <div key={r.beanId} className="line-row flat">
      <span className="line-main">
        <span className="line-title">{r.name}</span>
        {r.drinks.map((d) => (
          <span key={d.drink} className="mini-bar">
            <span className="line-sub">{t(`drink.${d.drink}`)}</span>
            <span className="drink-track" aria-hidden="true"><span className="drink-fill" style={{ width: `${d.share}%` }} /></span>
            <span className="num">{d.share}{'\u00a0'}%</span>
          </span>
        ))}
      </span>
    </div>
  ));
}

// 8 · Was trinken wir? Ein Balken pro Getränk, in den Farben der Personen.
export function DrinkCounts({ rows, series }) {
  const { t } = useI18n();
  const most = Math.max(...rows.map((r) => r.n));
  return (
    <ul className="cup-bars">
      {rows.map((r) => (
        <li key={r.drink}>
          <span className="cup-bar-head"><span>{t(`drink.${r.drink}`)}</span><span className="num">{r.n}</span></span>
          <span className="cup-bar" style={{ width: `${(r.n / most) * 100}%` }} aria-hidden="true">
            {series.map((s) => (r.parts[s.id] ? <span key={s.id} className={s.cls} style={{ flex: r.parts[s.id] }} /> : null))}
          </span>
          {series.length > 1 && <span className="visually-hidden">{series.map((s) => `${s.name} ${r.parts[s.id] || 0}`).join(', ')}</span>}
        </li>
      ))}
    </ul>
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
              <Mark shape="circle" cx={xa} cy={yy} r={8} className="pair-dot who-a" />
              <Mark shape="diamond" cx={xb} cy={yy} r={8} className="pair-dot who-b" />
            </g>
          );
        })}
        {/* Äussere Wörter bündig an den Rand, sonst schneidet die Karte «Schlecht» an. */}
        {RATING_TICKS.map((n) => {
          const edge = n === 1 ? 'start' : n === RATING_MAX ? 'end' : 'middle';
          return <text key={n} x={edge === 'start' ? 0 : edge === 'end' ? W : sx(n)} y={H - 4} className="tick" textAnchor={edge}>{ratingWord(t, n)}</text>;
        })}
      </svg>
      <ul className="legend">
        <li><LegendMark shape="circle" className="legend-shape pair-dot who-a" />{people[0].name}</li>
        <li><LegendMark shape="diamond" className="legend-shape pair-dot who-b" />{people[1].name}</li>
      </ul>
    </figure>
  );
}

// Note pro Getränk: Anteil «Sehr gut»/«Top», darunter die Verteilung von «Schlecht» bis «Top».
export function DrinkBars({ rows }) {
  const { t } = useI18n();
  return rows.map((r) => (
    <div key={r.drink} className="line-row flat">
      <span className="line-pic"><Cup drink={r.drink} size={36} /></span>
      <span className="line-main">
        <span className="line-title">{t(`drink.${r.drink}`)}</span>
        <span className="line-sub">{t('beans.shots', { n: r.n })}</span>
        <span className="dist-bar" role="img" aria-label={r.dist.map((n, i) => (n ? `${ratingWord(t, i + 1)} ${n}` : null)).filter(Boolean).join(', ')}>
          {r.dist.map((n, i) => (n ? <span key={i} className={`dist-${i + 1}`} style={{ flex: n }} /> : null))}
        </span>
      </span>
      <span className="row-value">{r.share}{'\u00a0'}%</span>
    </div>
  ));
}
