// Plausibilitätsfragen vor dem Speichern: Hinweise, nie ein Speicherverbot.
import { useI18n } from '../i18n/i18n.jsx';
import { balanceKey } from './BalanceSlider.jsx';

export default function CheckPanel({ issues, rating, onFix, onOk }) {
  const { t } = useI18n();
  const text = (i) => {
    const tags = (i.tags || []).map((x) => t(`tag.${x}`)).join(', ');
    switch (i.type) {
      case 'highNeg': case 'lowPos': return t(`shot.check.${i.type}`, { tags, rating });
      case 'balanceTag': return t('check.balanceTag', { side: t(`balance.${balanceKey(i.balance)}`), tag: t(`tag.${i.tag}`) });
      case 'balanceHigh': return t('check.balanceHigh', { side: t(`balance.${balanceKey(i.balance)}`), rating });
      case 'grindJump': return t('check.grindJump', i);
      default: return t(`check.${i.type}`, i);
    }
  };
  const title = issues.every((i) => ['yieldBelowDose', 'ratioOdd', 'doseOdd', 'timeOdd', 'grindJump'].includes(i.type)) ? t('check.titleNumbers') : t('shot.check.title');
  return (
    <div className="check-panel" role="alertdialog" aria-labelledby="check-title" aria-describedby="check-text">
      <div className="check-text">
        <strong id="check-title">{title}</strong>
        <span id="check-text">{issues.slice(0, 3).map((i, n) => <span key={i.type + n} className="check-line">{text(i)}</span>)}</span>
      </div>
      <div className="check-actions">
        <button type="button" className="btn" onClick={onFix}>{t('shot.check.fix')}</button>
        <button type="button" className="btn primary" onClick={onOk}>{t('shot.check.ok')}</button>
      </div>
    </div>
  );
}
