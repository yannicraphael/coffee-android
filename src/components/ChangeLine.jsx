// Was hat sich gegenüber dem vorigen Bezug geändert? Dezent, mit Hinweis bei mehreren Änderungen gleichzeitig.
import { ratingWord } from './ratingText.js';
import { changedLevers } from '../data/coffee.js';
import { balanceKey } from './BalanceSlider.jsx';
import { useI18n } from '../i18n/i18n.jsx';

const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');

export function useLeverText() {
  const { t } = useI18n();
  const val = (key, v) => {
    if (typeof v === 'boolean') return t(v ? 'change.on' : 'change.off');
    if (key === 'temperature') return signed(Number(v));
    if (key === 'time') return `${v}\u00a0s`;
    if (key === 'dose') return `${v}\u00a0g`;
    return String(v);
  };
  return (c) => `${t(`change.${c.key}`)} ${val(c.key, c.from)} → ${val(c.key, c.to)}`;
}

// mode "live": Formular gegen letzten Bezug. mode "detail": gespeicherter Bezug gegen den davor, mit Ergebnis.
export default function ChangeLine({ prev, cur, mode = 'live', title }) {
  const { t } = useI18n();
  const text = useLeverText();
  const levers = changedLevers(prev, cur);
  if (!prev || (!levers.length && mode === 'live')) return null;
  const results = [];
  if (mode === 'detail') {
    if (prev.yield != null && cur.yield != null && prev.yield !== cur.yield) results.push(t('change.res.yield', { a: prev.yield, b: cur.yield }));
    if (prev.rating && cur.rating && prev.rating !== cur.rating) results.push(t('change.res.rating', { a: ratingWord(t, prev.rating), b: ratingWord(t, cur.rating) }));
    if (prev.balance != null && cur.balance != null && prev.balance !== cur.balance) results.push(t('change.res.balance', { a: t(`balance.${balanceKey(prev.balance)}`), b: t(`balance.${balanceKey(cur.balance)}`) }));
  }
  const many = levers.length >= 2;
  return (
    <div className="change-line">
      <div className="muted small"><strong>{title || t('change.title')}</strong>{levers.length ? `: ${levers.map(text).join(' · ')}` : ': –'}</div>
      {results.length > 0 && <div className="muted small">{t('change.result')}: {results.join(' · ')}</div>}
      {many && mode === 'live' && (
        <details className="why">
          <summary>{t('change.many', { n: levers.length })}</summary>
          <p>{t('change.manyWhy')}</p>
        </details>
      )}
    </div>
  );
}
