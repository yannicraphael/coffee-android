// Profil einer Bohne aus deinen bewerteten Bezügen: bester Bezug und Tendenzen.
// Auf der Bohnen-Seite nur die Tendenzen (showBest=false): bester Bezug und Rezept stehen dort weiter oben.
import { useI18n } from '../i18n/i18n.jsx';
import { agingCurve, beanProfile } from '../data/profile.js';

const fmt = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');

export default function BeanProfile({ bean, data, onRecipe, showBest = true, showAging = true, showGrind = true, hideTitle = false, title, shots = data.shots, className = 'info-box' }) {
  const { t } = useI18n();
  const grinder = data.devices.find((d) => d.id === data.active.grinder);
  const p = beanProfile(bean, shots, { recipe: data.recipe, finerIsLower: grinder?.grind?.finerIsLower !== false });
  const b = p.best;
  const finerIsLower = grinder?.grind?.finerIsLower !== false;
  const aging = agingCurve(bean, shots, { finerIsLower });
  const rec = bean.recipe;
  const sameAsBest = rec && b && rec.grind === b.grind && rec.time === b.time && (rec.temperature || 0) === (b.temperature || 0) && rec.dose === b.dose && rec.yield === b.yield;
  const tend = p.tendency;
  const lines = tend ? ['grind', 'time', 'temperature'].filter((k) => tend[k] && (showGrind || k !== 'grind')).map((k) => t(`profile.${k}.${tend[k].dir}`, { own: k === 'temperature' ? fmt(tend[k].own) : tend[k].own, base: tend[k].base })) : [];
  return (
    <section className={`${className} bean-profile`}>
      {!hideTitle && <h3 className="card-title">{title || t('profile.title')}</h3>}
      {showBest && (b ? (
        <p className="small">{t('profile.best', { rating: b.rating, grind: b.grind, temp: fmt(b.temperature ?? 0), time: b.time, dose: b.dose, yield: b.yield })}</p>
      ) : (
        <p className="muted small">{t('profile.none')}</p>
      ))}
      {showBest && rec && (
        <p className="small"><strong>{t('recipe.title')}:</strong> {t('recipe.line', { grind: rec.grind, temp: fmt(rec.temperature ?? 0), time: rec.time, dose: rec.dose, yield: rec.yield })}</p>
      )}
      {onRecipe && (
        <div className="row-actions">
          {b && !sameAsBest && <button type="button" className="btn" onClick={() => onRecipe(b)}>{t(rec ? 'recipe.replace' : 'recipe.save')}</button>}
          {rec && <button type="button" className="btn" onClick={() => onRecipe(null)}>{t('recipe.remove')}</button>}
        </div>
      )}
      {showAging && aging && aging.dir !== 'flat' && (
        <p className="small">{t(`aging.${aging.dir}`, { n: Math.abs(aging.slope7) })}</p>
      )}
      {showAging && aging && aging.dir === 'flat' && <p className="small">{t('aging.flat')}</p>}
      {showAging && aging && (
        <p className="muted small">{t('aging.at', { d1: aging.min, g1: aging.at(aging.min), d2: aging.max, g2: aging.at(aging.max) })}</p>
      )}
      {!showBest && !b && <p className="muted small">{t('profile.none')}</p>}
      {showAging && !aging && b && <p className="muted small">{t('aging.need')}</p>}
      {tend && (
        <>
          <p className="small"><strong>{t('profile.tendency', { n: p.goodCount })}</strong></p>
          {showGrind && tend.pair && <p className="small">{t(`profile.pair.${tend.pair}`)}</p>}
          {lines.length ? <ul className="tip-list">{lines.map((l) => <li key={l}>{l}</li>)}</ul> : <p className="muted small">{t('profile.noTendency')}</p>}
        </>
      )}
      {!tend && b && <p className="muted small">{t('profile.needMore', { n: p.goodCount })}</p>}
      {p.group && p.group !== 'medium' && <p className="muted small">{t(`profile.expect.${p.group}`)}</p>}
      <p className="muted small">{t('profile.basis')}</p>
    </section>
  );
}
