// Zwei Bezüge nebeneinander (aus dem Bezug-Detail). Links der gewählte Vergleich, rechts dieser Bezug.
// Zuerst nur, was anders ist; gleiche Werte sind zugeklappt.
import Icon from './Icon.jsx';
import { signed } from './ChangeLine.jsx';
import { Cup } from './Drawings.jsx';
import RatingBadge from './RatingBadge.jsx';
import Reveal from './Reveal.jsx';
import { tasteText } from './ratingText.js';
import { clockText, dayText } from './when.js';
import { useState } from 'react';
import Sheet from './Sheet.jsx';
import { compareCandidates } from '../data/compare.js';
import { formatRatio } from '../data/coffee.js';
import { whoTag } from '../data/who.js';
import { joinParts } from '../data/format.js';
import { useI18n } from '../i18n/i18n.jsx';

export default function CompareSheet({ shot, data, onClose }) {
  const { t, locale } = useI18n();
  const { list, prev, best, initial } = compareCandidates(data.shots, shot);
  const [otherId, setOtherId] = useState(initial?.id || null);
  const [picking, setPicking] = useState(false);
  const [sameOpen, setSameOpen] = useState(false);
  const other = list.find((s) => s.id === otherId) || null;
  // Tag und Uhrzeit: zwei Bezüge vom selben Morgen sehen sonst gleich aus (FM-27Q1-073).
  const date = (s) => `${dayText(t, locale, s.createdAt, { short: true })}, ${clockText(locale, s.createdAt)}`;
  const tag = (s) => (s.id === best?.id ? t('cmp.best') : s.id === prev?.id ? t('cmp.prev') : null);

  const prep = (s) => ([s.wdt && t('prep.wdt'), s.leveler && t('prep.leveler')].filter(Boolean).join(', ') || '–');
  const milk = (s) => (s.milkType ? [t(`milk.${s.milkType}`), s.milkMl ? `${s.milkMl} ml` : null].filter(Boolean).join(', ') : '–');
  const rows = [
    { key: 'by', label: t('detail.by'), get: (s) => whoTag(s, null, data.people)?.initials || '–', show: data.people.length > 1 },
    { key: 'days', label: t('detail.sinceRoast'), get: (s) => s.daysSinceRoast ?? '–' },
    { key: 'drink', label: t('detail.drink'), get: (s) => t(`drink.${s.drink}`) },
    { key: 'grind', label: t('change.grind'), get: (s) => s.grind ?? '–' },
    { key: 'temp', label: t('change.temperature'), get: (s) => signed(Number(s.temperature) || 0) },
    { key: 'dose', label: t('change.dose'), get: (s) => `${s.dose} g` },
    { key: 'yield', label: t('cmp.yield'), get: (s) => (s.yield != null ? `${s.yield} g` : '–') },
    { key: 'ratio', label: t('cmp.ratio'), get: (s) => formatRatio(s.yield / s.dose) },
    { key: 'time', label: t('detail.time'), get: (s) => `${s.time} s` },
    { key: 'prep', label: t('detail.prep'), get: prep, show: Boolean(shot.wdt || shot.leveler || other?.wdt || other?.leveler) },
    { key: 'milk', label: t('detail.milk'), get: milk, show: Boolean(shot.milkType || other?.milkType) },
    { key: 'balance', label: t('balance.title'), get: (s) => tasteText(t, s) || '–' },
    { key: 'note', label: t('detail.note'), get: (s) => s.note || '–', show: Boolean(shot.note?.trim() || other?.note?.trim()), long: true },
  ].filter((r) => r.show !== false);

  const same = (r) => String(r.get(other)) === String(r.get(shot));
  const row = (r) => (
    <div key={r.key} className={`cmp-row ${r.long ? 'long' : ''}`} role="row">
      <span role="cell">{r.get(other)}</span>
      <span role="rowheader" className="cmp-label">{r.label}</span>
      <span role="cell">{r.get(shot)}</span>
    </div>
  );
  const differs = other ? rows.filter((r) => !same(r)) : [];
  const equal = other ? rows.filter(same) : [];

  return (
    <Sheet open title={t('cmp.title')} onClose={onClose}>
      {!list.length && <p className="muted">{t('cmp.none')}</p>}
      {other && !picking && (
        <div className="shot-detail">
          <div className="card line-card">
            <div className="cmp-head">
              <button type="button" className="cmp-pick" aria-label={`${t('cmp.choose')}: ${date(other)}`} onClick={() => setPicking(true)}>
                <span>{date(other)}<Icon name="down" size={18} /></span>
                <span className="line-sub">{tag(other)}</span>
                <RatingBadge rating={other.rating} />
              </button>
              <div className="cmp-this">
                <span>{date(shot)}</span>
                <span className="line-sub">{t('cmp.this')}</span>
                <RatingBadge rating={shot.rating} />
              </div>
            </div>
            {differs.length ? <div role="table" aria-label={t('cmp.title')}>{differs.map(row)}</div> : <p className="cmp-none muted">{t('cmp.allSame')}</p>}
          </div>
          {equal.length > 0 && (
            <div className="card line-card">
              <button type="button" className="line-row" aria-expanded={sameOpen} onClick={() => setSameOpen((v) => !v)}>
                <span className="line-title">{t('cmp.equal', { n: equal.length })}</span>
                <Icon name="down" size={20} className={`line-go turn ${sameOpen ? 'up' : ''}`} />
              </button>
              <Reveal open={sameOpen}><div role="table" aria-label={t('cmp.equal', { n: equal.length })}>{equal.map(row)}</div></Reveal>
            </div>
          )}
        </div>
      )}
      {picking && (
        <ul className="line-list" aria-label={t('cmp.choose')}>
          {list.map((s) => (
            <li key={s.id}>
              <button type="button" className={`line-row pick-row ${s.id === otherId ? 'on' : ''}`} aria-pressed={s.id === otherId}
                onClick={() => { setOtherId(s.id); setPicking(false); }}>
                <span className="line-pic"><Cup drink={s.drink} size={38} /></span>
                <span className="line-main">
                  <span className="line-title">{date(s)}{tag(s) ? ` · ${tag(s)}` : ''}</span>
                  <span className="line-sub">{joinParts([t('history.grindN', { n: s.grind }), `${s.dose} → ${s.yield} g`, `${s.time} s`])}</span>
                </span>
                <RatingBadge rating={s.rating} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
