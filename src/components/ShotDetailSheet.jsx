// Ein Bezug mit allen Angaben. Gleiches Fenster im Verlauf und bei «Beste Bezüge» auf der Bohnen-Seite.
// onRate und onBean sind optional: ohne onBean ist der Bohnenname nur Text (z. B. auf der Bohnen-Seite selbst).
import { useState } from 'react';
import Sheet from './Sheet.jsx';
import { fullShots } from '../data/quick.js';
import CompareSheet from './CompareSheet.jsx';
import ChangeLine from './ChangeLine.jsx';
import TrashIcon from './TrashIcon.jsx';
import { balanceKey } from './BalanceSlider.jsx';
import { milkLevels } from './PrepSummary.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { costPerShot, currentBatch, formatRatio, freshness, isRated, roastGroup, tempLabel } from '../data/coffee.js';
import { formatMoney } from '../data/format.js';

export default function ShotDetailSheet({ shot, data, onClose, onDelete, onEdit, onRate, onBean }) {
  const { t, locale } = useI18n();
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

  return (
    // Löschen ohne Rückfrage: die Meldung bietet 5 s «Rückgängig» (App.jsx, requestDelete).
    <Sheet open title={t('history.shot')} onClose={onClose} hideClose
      footer={(
        <>
          <button type="button" className="btn danger-outline" onClick={() => onDelete(shot)}><TrashIcon />{t('common.delete')}</button>
          {!rated && onRate && <button type="button" className="btn primary" onClick={() => onRate(shot)}>{t('open.rate')}</button>}
          <button type="button" className={`btn ${rated || !onRate ? 'primary' : ''}`} onClick={() => onEdit(shot)}>{t('common.edit')}</button>
        </>
      )}>
      <dl className="detail">
        <dt>{t('detail.when')}</dt><dd className="num-line">{new Date(shot.createdAt).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' })}</dd>
        {who(shot.authorId) && (<><dt>{t('detail.by')}</dt><dd>{who(shot.authorId).name} ({who(shot.authorId).initials})</dd></>)}
        <dt>{t('detail.bean')}</dt><dd>{bean && onBean
          ? <button type="button" className="detail-link" onClick={() => onBean(shot)}>{bean.name}<span aria-hidden="true"> ›</span></button>
          : bean?.name || '–'}</dd>
        <dt>{t('detail.sinceRoast')}</dt><dd className="num-line">{shot.daysSinceRoast ?? '–'}{level ? ` (${t(`fresh.${level}.label`)})` : ''}</dd>
        <dt>{t('detail.drink')}</dt><dd>{t(`drink.${shot.drink}`)}</dd>
        <dt>{t('detail.grinder')}</dt><dd>{devices[shot.grinderId]?.name || '–'}, {t('detail.grindN', { n: shot.grind })}</dd>
        <dt>{t('detail.machine')}</dt><dd>{devices[shot.machineId]?.name || '–'}, {t('detail.tempN', { t: tempLabel(shot.temperature, t) })}</dd>
        <dt>{t('detail.doseYield')}</dt><dd className="num">{shot.dose} g → {shot.yield} g ({formatRatio(shot.yield / shot.dose)})</dd>
        <dt>{t('detail.time')}</dt><dd className="num">{shot.time} s</dd>
        {shot.dosing === 'timed' && shot.grindTime != null && (<><dt>{t('detail.grindTime')}</dt><dd className="num">{Number(shot.grindTime).toFixed(1)} s</dd></>)}
        {(shot.wdt != null || shot.leveler != null) && (<><dt>{t('detail.prep')}</dt><dd>{[shot.wdt && t('prep.wdt'), shot.leveler && t('prep.leveler')].filter(Boolean).join(', ') || t('detail.none')}</dd></>)}
        {shot.milkType && (<><dt>{t('detail.milk')}</dt><dd>{t(`milk.${shot.milkType}`)}{shot.milkMl ? `, ${shot.milkMl} ml` : ''}{shot.milkTemp != null || shot.milkFroth != null ? `, ${milkLevels(shot, t)}` : ''}</dd></>)}
        {(() => { const c = costPerShot((bean?.batches || []).find((b) => b.id === shot.batchId) || currentBatch(bean), shot.dose); return c != null ? (<><dt>{t('detail.cost')}</dt><dd className="num">{formatMoney(c, data.currency)}</dd></>) : null; })()}
        <dt>{t('detail.rating')}</dt><dd className={shot.rating ? 'num' : undefined}>{shot.rating ? `${shot.rating} / 10` : isRated(shot) ? t('detail.noScore') : t('open.chip')}</dd>
        {shot.balance != null && (<><dt>{t('balance.title')}</dt><dd>{t(`balance.${balanceKey(shot.balance)}`)}</dd></>)}
        {shot.note && (<><dt>{t('detail.note')}</dt><dd>{shot.note}</dd></>)}
      </dl>
      {prev && <ChangeLine mode="detail" prev={prev} cur={shot} title={t('change.detail')} />}
      {canCompare && (
        <button type="button" className="detail-link cmp-open" onClick={() => setCompareId(shot.id)}>{t('cmp.open')}<span aria-hidden="true"> ›</span></button>
      )}
      {compareId === shot.id && <CompareSheet key={shot.id} shot={shot} data={data} onClose={() => setCompareId(null)} />}
    </Sheet>
  );
}
