// Plausibilitätsfragen vor dem Speichern: Hinweise, nie ein Speicherverbot.
// Die Knöpfe nehmen erst nach ARM_MS Tipps an: Ein schneller zweiter Tipp auf «Bezug speichern»
// trifft sonst «Stimmt so», und die Frage wurde nie gelesen (Audit FM-27Q1-001).
import { useEffect, useState } from 'react';
import { ratingWord } from './ratingText.js';
import { useI18n } from '../i18n/i18n.jsx';
import { balanceKey } from './BalanceSlider.jsx';

export const ARM_MS = 500;

export default function CheckPanel({ issues, rating, onFix, onOk, idPrefix = '' }) {
  const { t } = useI18n();
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setArmed(true), ARM_MS);
    return () => clearTimeout(timer);
  }, []);
  // aria-disabled statt disabled: Die Knöpfe sollen nicht kurz grau aufblitzen.
  const guard = (fn) => () => { if (armed) fn(); };
  const text = (i) => {
    switch (i.type) {
      case 'balanceHigh': return t('check.balanceHigh', { side: t(`balance.${balanceKey(i.balance)}`), rating: ratingWord(t, rating) });
      case 'grindJump': return t('check.grindJump', i);
      // Note als Wort wie überall («Schlecht»), nicht als Zahl (FM-27Q1-037).
      case 'balanceLow': return t('check.balanceLow', { rating: ratingWord(t, i.rating) });
      default: return t(`check.${i.type}`, i);
    }
  };
  const title = issues.every((i) => ['yieldUntouched', 'yieldBelowDose', 'ratioOdd', 'doseOdd', 'timeOdd', 'grindJump'].includes(i.type)) ? t('check.titleNumbers') : t('shot.check.title');
  return (
    <div className="check-panel" role="alertdialog" aria-labelledby={`${idPrefix}check-title`} aria-describedby={`${idPrefix}check-text`}>
      <div className="check-text">
        <strong id={`${idPrefix}check-title`}>{title}</strong>
        <span id={`${idPrefix}check-text`}>{issues.slice(0, 3).map((i, n) => <span key={i.type + n} className="check-line">{text(i)}</span>)}</span>
      </div>
      <div className="check-actions">
        <button type="button" className="btn" aria-disabled={!armed} onClick={guard(onFix)}>{t('shot.check.fix')}</button>
        <button type="button" className="btn primary" aria-disabled={!armed} onClick={guard(onOk)}>{t('shot.check.ok')}</button>
      </div>
    </div>
  );
}
