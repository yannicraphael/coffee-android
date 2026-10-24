// Zeilen zur aktuellen Packung: Sweet Spot ab Datum und Vorrat (Schätzung aus den erfassten Dosen).
import { daysSince, freshness, roastGroup, stockLeft, sweetSpotFrom } from './coffee.js';

export function batchInfo(t, locale, bean, batch, shots, recipe) {
  if (!batch) return [];
  const group = roastGroup(bean?.roastLevel);
  const level = freshness(daysSince(batch.roastDate), group);
  const lines = [];
  if (level === 'young' || level === 'resting') {
    lines.push(t('fresh.sweetFrom', { date: sweetSpotFrom(batch.roastDate, group).toLocaleDateString(locale, { day: '2-digit', month: '2-digit' }) }));
  }
  const stock = stockLeft(batch, shots, recipe?.dose);
  if (stock) lines.push(stock.shots != null ? t('stock.line', { left: stock.left, n: stock.shots }) : t('stock.lineLeft', { left: stock.left }));
  return lines;
}
