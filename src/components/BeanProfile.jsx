// Profil einer Bohne aus deinen bewerteten Bezügen: bester Bezug und Tendenzen.
import { useI18n } from '../i18n/i18n.jsx';
import { beanProfile } from '../data/profile.js';

const fmt = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');

export default function BeanProfile({ bean, data }) {
  const { t } = useI18n();
  const grinder = data.devices.find((d) => d.id === data.active.grinder);
  const p = beanProfile(bean, data.shots, { recipe: data.recipe, finerIsLower: grinder?.grind?.finerIsLower !== false });
  const b = p.best;
  const tend = p.tendency;
  const lines = tend ? ['grind', 'time', 'temperature'].filter((k) => tend[k]).map((k) => t(`profile.${k}.${tend[k].dir}`, { own: k === 'temperature' ? fmt(tend[k].own) : tend[k].own, base: tend[k].base })) : [];
  return (
    <section className="info-box bean-profile">
      <h3 className="card-title">{t('profile.title')}</h3>
      {b ? (
        <p className="small">{t('profile.best', { rating: b.rating, grind: b.grind, temp: fmt(b.temperature ?? 0), time: b.time, dose: b.dose, yield: b.yield })}</p>
      ) : (
        <p className="muted small">{t('profile.none')}</p>
      )}
      {tend && (
        <>
          <p className="small"><strong>{t('profile.tendency', { n: p.goodCount })}</strong></p>
          {tend.pair && <p className="small">{t(`profile.pair.${tend.pair}`)}</p>}
          {lines.length ? <ul className="tip-list">{lines.map((l) => <li key={l}>{l}</li>)}</ul> : <p className="muted small">{t('profile.noTendency')}</p>}
        </>
      )}
      {!tend && b && <p className="muted small">{t('profile.needMore', { n: p.goodCount })}</p>}
      {p.group && p.group !== 'medium' && <p className="muted small">{t(`profile.expect.${p.group}`)}</p>}
      <p className="muted small">{t('profile.basis')}</p>
    </section>
  );
}
