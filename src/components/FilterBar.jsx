// Filterzeile für Verlauf und Bohnen-Seite: links «Ich · Beide» (nur wenn Bezüge der anderen Person vorkommen),
// rechts optional die Bohnen-Auswahl als Knopf. Die Bohnen stehen in einem Sheet, damit lange Namen ganz lesbar bleiben.
import { useState } from 'react';
import { Bag } from './Drawings.jsx';
import Icon from './Icon.jsx';
import Segmented from './Segmented.jsx';
import Sheet from './Sheet.jsx';
import { useI18n } from '../i18n/i18n.jsx';
import { drinkerOf, makerOf } from '../data/who.js';

export default function FilterBar({ people, me, person, onPerson, beanOptions = null, bean = 'all', onBean, shots = null }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  // «Ich · Beide» nur, wenn die andere Person vorkommt; sonst zeigen beide dasselbe (UM-27Q1-067).
  const others = !shots || shots.some((s) => makerOf(s) !== me || drinkerOf(s) !== me);
  const showPeople = people && people.length > 1 && me && others;
  const showBeans = beanOptions && beanOptions.length > 1 && onBean;
  if (!showPeople && !showBeans) return null;
  const current = beanOptions?.find((o) => o.id === bean);
  const options = showBeans ? [{ id: 'all', label: t('filter.allBeans') }, ...beanOptions] : [];
  return (
    <div className="filter-bar">
      {showPeople && (
        <Segmented label={t('filter.person')} value={person === me ? me : 'all'} onChange={onPerson}
          options={[{ id: me, label: t('filter.me') }, { id: 'all', label: t('filter.both') }]} />
      )}
      {showBeans && (
        <button type="button" className="filter-bean" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <span className="filter-bean-label">{current ? current.label : t('filter.allBeans')}</span>
          <Icon name="down" size={18} />
        </button>
      )}
      {showBeans && (
        <Sheet open={open} title={t('filter.pickBean')} onClose={() => setOpen(false)}>
          <ul className="line-list" role="radiogroup" aria-label={t('filter.pickBean')}>
            {options.map((o) => (
              <li key={o.id}>
                <button type="button" role="radio" aria-checked={o.id === bean} className={`line-row ${o.id === bean ? 'on' : ''}`}
                  onClick={() => { onBean(o.id); setOpen(false); }}>
                  <span className="line-pic">{o.id === 'all' ? <Icon name="bean" /> : <Bag beanId={o.id} size={32} />}</span>
                  <span className="line-main">
                    <span className="line-title">{o.label}</span>
                    {o.meta && <span className="line-sub">{o.meta}</span>}
                  </span>
                  {o.id === bean && <Icon name="check" className="pick-check" />}
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </div>
  );
}
