// Ein Bezug mit allen Angaben. Gleiches Fenster im Verlauf und bei «Beste Bezüge» auf der Bohnen-Seite.
// Oben das Wichtige (Note, Geschmack, sechs Werte), Geräte und Änderung zum Bezug davor zum Aufklappen.
// onRate und onBean sind optional: ohne onBean ist der Bohnenname nur Text (z. B. auf der Bohnen-Seite selbst).
import Icon from './Icon.jsx';
import { Bag } from './Drawings.jsx';
import RatingBadge from './RatingBadge.jsx';
import Reveal from './Reveal.jsx';
import ShotHead from './ShotHead.jsx';
import { tasteText } from './ratingText.js';
import { useState } from 'react';
import Sheet from './Sheet.jsx';
import { fullShots } from '../data/quick.js';
import CompareSheet from './CompareSheet.jsx';
import ChangeLine, { signed, useLeverText } from './ChangeLine.jsx';
import TrashIcon from './TrashIcon.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { changedLevers, costPerShot, currentBatch, formatRatio, freshness, isRated, roastGroup } from '../data/coffee.js';
import { formatMoney } from '../data/format.js';

export default function ShotDetailSheet({ shot, data, onClose, onDelete, onEdit, onRate, onBean }) {
  const { t, locale } = useI18n();
  const leverText = useLeverText();
  const [more, setMore] = useState(false);
  const [compareId, setCompareId] = useState(null); // Bezug, für den «Vergleichen» offen ist
  if (!shot) return null;
  const bean = data.beans.find((b) => b.id === shot.beanId);
  const devices = Object.fromEntries(data.devices.map((d) => [d.id, d]));
  const who = (id) => data.people.find((p) => p.id === id);
  const level = freshness(shot.daysSinceRoast, roastGroup(bean?.roastLevel));
  const others = fullShots(data.shots);
  const prev = others.filter((s) => s.beanId === shot.beanId && s.createdAt < shot.createdAt).sort((a, b) => b.createdAt - a.createdAt)[0] || null;
  const rated = isRated(shot);
  const canCompare = others.some((s) => s.beanId === shot.beanId && s.id !== shot.id);

  const taste = tasteText(t, shot);
  const levers = prev ? changedLevers(prev, shot).slice(0, 2) : [];
  const cost = costPerShot((bean?.batches || []).find((b) => b.id === shot.batchId) || currentBatch(bean), shot.dose);
  const values = [
    [t('change.dose'), `${shot.dose} g`], [t('detail.time'), `${shot.time} s`], [t('cmp.yield'), `${shot.yield} g`],
    [t('change.grind'), shot.grind ?? '–'], [t('change.temperature'), signed(Number(shot.temperature) || 0)], [t('cmp.ratio'), formatRatio(shot.yield / shot.dose)],
  ];
  const beanRow = (
    <>
      <span className="line-pic"><Bag beanId={shot.beanId} size={32} /></span>
      <span className="line-main">
        <span className="line-title">{bean?.name || t('history.deletedBean')}</span>
        {shot.daysSinceRoast != null && <span className="line-sub">{t('history.dayN', { n: shot.daysSinceRoast })}{level ? ` · ${t(`fresh.${level}.label`)}` : ''}</span>}
      </span>
    </>
  );

  return (
    // Löschen ohne Rückfrage: die Meldung bietet 5 s «Rückgängig» (App.jsx, requestDelete).
    <Sheet open title={t(`drink.${shot.drink}`)} onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn danger-outline" onClick={() => onDelete(shot)}><TrashIcon />{t('common.delete')}</button>
          {!rated && onRate && <button type="button" className="btn primary" onClick={() => onRate(shot)}>{t('open.rate')}</button>}
          <button type="button" className={`btn ${rated || !onRate ? 'primary' : ''}`} onClick={() => onEdit(shot)}>{t('common.edit')}</button>
        </>
      )}>
      <div className="shot-detail">
        <ShotHead shot={shot} person={who(shot.authorId)}>
          {shot.milkType && <span className="line-sub">{t(`milk.${shot.milkType}`)}{shot.milkMl ? `, ${shot.milkMl} ml` : ''}</span>}
          <span className="badge-row">
            {rated ? <RatingBadge rating={shot.rating} /> : <span className="score wait">{t('open.chip')}</span>}
            {taste && <span className="score">{taste}</span>}
          </span>
        </ShotHead>

        {shot.note && <p className="shot-note"><Icon name="note" size={18} />{shot.note}</p>}

        <dl className="card value-grid">
          {values.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>

        <div className="card line-card">
          {bean && onBean ? (
            <button type="button" className="line-row" onClick={() => onBean(shot)}>{beanRow}<Icon name="right" size={20} className="line-go" /></button>
          ) : <div className="line-row flat">{beanRow}</div>}
          {canCompare && (
            <button type="button" className="line-row cmp-open" onClick={() => setCompareId(shot.id)}>
              <span className="line-pic"><Icon name="compare" /></span>
              <span className="line-main">
                <span className="line-title">{t('cmp.open')}</span>
                {prev && <span className="line-sub">{levers.length ? levers.map(leverText).join(' · ') : t('cmp.sameAsPrev')}</span>}
              </span>
              <Icon name="right" size={20} className="line-go" />
            </button>
          )}
          <button type="button" className="line-row" aria-expanded={more} onClick={() => setMore((v) => !v)}>
            <span className="line-pic"><Icon name="more" /></span>
            <span className="line-main"><span className="line-title">{t('detail.more')}</span></span>
            <Icon name="down" size={20} className={`line-go turn ${more ? 'up' : ''}`} />
          </button>
          <Reveal open={more}>
            <dl className="detail">
              <dt>{t('detail.grinder')}</dt><dd>{devices[shot.grinderId]?.name || '–'}</dd>
              <dt>{t('detail.machine')}</dt><dd>{devices[shot.machineId]?.name || '–'}</dd>
              {shot.dosing === 'timed' && shot.grindTime != null && (<><dt>{t('detail.grindTime')}</dt><dd className="num">{Number(shot.grindTime).toFixed(1)} s</dd></>)}
              {(shot.wdt || shot.leveler) && (<><dt>{t('detail.prep')}</dt><dd>{[shot.wdt && t('prep.wdt'), shot.leveler && t('prep.leveler')].filter(Boolean).join(', ')}</dd></>)}
              {cost != null && (<><dt>{t('detail.cost')}</dt><dd className="num">{formatMoney(cost, data.currency)}</dd></>)}
            </dl>
            {prev && <ChangeLine mode="detail" prev={prev} cur={shot} title={t('change.detail')} />}
          </Reveal>
        </div>
      </div>
      {compareId === shot.id && <CompareSheet key={shot.id} shot={shot} data={data} onClose={() => setCompareId(null)} />}
    </Sheet>
  );
}
