// Zwei Bezüge nebeneinander (aus dem Bezug-Detail). Links der gewählte Vergleich, rechts dieser Bezug.
// Abweichende Werte sind hervorgehoben; darunter die Stellgrössen-Zeile wie bei «Gegenüber dem Bezug davor».
import { useState } from 'react';
import Sheet from './Sheet.jsx';
import ChangeLine from './ChangeLine.jsx';
import { balanceKey } from './BalanceSlider.jsx';
import { milkLevels } from './PrepSummary.jsx';
import { compareCandidates } from '../data/compare.js';
import { formatRatio, tempLabel } from '../data/coffee.js';
import { useI18n } from '../i18n/i18n.jsx';

export default function CompareSheet({ shot, data, onClose }) {
  const { t, locale } = useI18n();
  const { list, prev, best, initial } = compareCandidates(data.shots, shot);
  const [otherId, setOtherId] = useState(initial?.id || null);
  const [picking, setPicking] = useState(false);
  const other = list.find((s) => s.id === otherId) || null;
  const who = (id) => data.people.find((p) => p.id === id);
  const date = (s) => new Date(s.createdAt).toLocaleDateString(locale, { day: 'numeric', month: 'numeric' });
  const tag = (s) => (s.id === best?.id ? t('cmp.best') : s.id === prev?.id ? t('cmp.prev') : null);

  const prep = (s) => (s.wdt == null && s.leveler == null ? '–' : [s.wdt && t('prep.wdt'), s.leveler && t('prep.leveler')].filter(Boolean).join(', ') || t('detail.none'));
  const milk = (s) => (s.milkType ? [t(`milk.${s.milkType}`), s.milkMl ? `${s.milkMl} ml` : null, s.milkTemp != null || s.milkFroth != null ? milkLevels(s, t) : null].filter(Boolean).join(', ') : '–');
  const rows = [
    { key: 'by', label: t('detail.by'), get: (s) => who(s.authorId)?.initials || '–', show: data.people.length > 1 },
    { key: 'days', label: t('detail.sinceRoast'), get: (s) => s.daysSinceRoast ?? '–' },
    { key: 'drink', label: t('detail.drink'), get: (s) => t(`drink.${s.drink}`) },
    { key: 'grind', label: t('change.grind'), get: (s) => s.grind ?? '–' },
    { key: 'temp', label: t('change.temperature'), get: (s) => tempLabel(s.temperature, t) },
    { key: 'dose', label: t('change.dose'), get: (s) => `${s.dose} g` },
    { key: 'yield', label: t('cmp.yield'), get: (s) => (s.yield != null ? `${s.yield} g` : '–') },
    { key: 'ratio', label: t('cmp.ratio'), get: (s) => formatRatio(s.yield / s.dose) },
    { key: 'time', label: t('detail.time'), get: (s) => `${s.time} s` },
    { key: 'prep', label: t('detail.prep'), get: prep },
    { key: 'milk', label: t('detail.milk'), get: milk, show: Boolean(shot.milkType || other?.milkType) },
    { key: 'rating', label: t('detail.rating'), get: (s) => (s.rating ? `${s.rating} / 10` : '–') },
    { key: 'balance', label: t('balance.title'), get: (s) => (s.balance != null ? t(`balance.${balanceKey(s.balance)}`) : '–') },
    { key: 'note', label: t('detail.note'), get: (s) => s.note || '–', show: Boolean(shot.note || other?.note), long: true },
  ].filter((r) => r.show !== false);

  return (
    <Sheet open title={t('cmp.title')} onClose={onClose} closeLabel={t('common.back')}>
      {!list.length && <p className="muted">{t('cmp.none')}</p>}
      {other && !picking && (
        <>
          <div className="cmp-pick">
            <span className="muted small">{t('cmp.with')}</span>
            <button type="button" className="detail-link" onClick={() => setPicking(true)}>
              {date(other)}{tag(other) ? ` · ${tag(other)}` : ''}<span aria-hidden="true"> ▾</span>
            </button>
          </div>
          <table className="cmp-table">
            <thead>
              <tr><th scope="col"><span className="sr-only">{t('cmp.value')}</span></th><th scope="col">{date(other)}</th><th scope="col">{t('cmp.this')}</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const a = String(r.get(other));
                const b = String(r.get(shot));
                const diff = a !== b;
                return (
                  <tr key={r.key} className={`${diff ? 'diff' : ''} ${r.long ? 'long' : ''}`}>
                    <th scope="row">{r.label}</th>
                    <td>{a}</td>
                    <td>{b}{diff && <span className="sr-only"> ({t('cmp.differs')})</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <ChangeLine mode="detail" prev={other} cur={shot} title={t('cmp.change')} />
        </>
      )}
      {picking && (
        <ul className="cmp-list" aria-label={t('cmp.choose')}>
          {list.map((s) => (
            <li key={s.id}>
              <button type="button" className={`cmp-item ${s.id === otherId ? 'on' : ''}`} aria-pressed={s.id === otherId}
                onClick={() => { setOtherId(s.id); setPicking(false); }}>
                <span className="num">{date(s)}{tag(s) ? ` · ${tag(s)}` : ''}</span>
                <span className="muted small num">
                  {[who(s.authorId)?.initials, t('detail.grindN', { n: s.grind }), `${s.time} s`, s.yield != null ? `${s.yield} g` : null, s.rating ? `${s.rating}/10` : null].filter(Boolean).join(' · ')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
