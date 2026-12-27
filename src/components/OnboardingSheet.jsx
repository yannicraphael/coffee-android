// Kurzer Einstieg in vier Karten, beim ersten Start und jederzeit unter Mehr.
import { useState } from 'react';
import { BigCup, Cup } from './Drawings.jsx';
import Icon from './Icon.jsx';
import RatingBadge from './RatingBadge.jsx';
import Sheet from './Sheet.jsx';
import { useI18n } from '../i18n/i18n.jsx';

const STEPS = ['log', 'rate', 'hint', 'know'];
const ART = {
  log: <BigCup />,
  rate: <><Cup drink="flatwhite" size={84} /><RatingBadge rating={4} /></>,
  hint: <Icon name="bulb" size={84} />,
  know: <Icon name="book" size={84} />,
};

export default function OnboardingSheet({ open, onClose }) {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  const last = i === STEPS.length - 1;
  const step = STEPS[i];
  const finish = () => { setI(0); onClose(); };
  return (
    <Sheet open={open} hideX title={t('intro.title')} onClose={finish} closeLabel={last ? null : t('intro.skip')}
      footer={(
        <>
          {i > 0 && <button type="button" className="btn" onClick={() => setI(i - 1)}>{t('common.back')}</button>}
          <button type="button" className="btn primary big" onClick={last ? finish : () => setI(i + 1)}>{last ? t('intro.start') : t('intro.next')}</button>
        </>
      )}>
      <div className="intro-card">
        <div className="intro-art">{ART[step]}</div>
        <h3 className="intro-h">{t(`intro.${step}.title`)}</h3>
        <p>{t(`intro.${step}.text`)}</p>
        <div className="intro-dots" role="img" aria-label={t('intro.step', { n: i + 1, total: STEPS.length })}>{STEPS.map((s, n) => <span key={s} className={n === i ? 'on' : ''} />)}</div>
      </div>
    </Sheet>
  );
}
