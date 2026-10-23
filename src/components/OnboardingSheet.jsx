// Kurzer Einstieg in vier Karten, beim ersten Start und jederzeit unter Mehr.
import { useState } from 'react';
import Sheet from './Sheet.jsx';
import { useI18n } from '../i18n/i18n.jsx';

const STEPS = ['log', 'rate', 'hint', 'know'];

export default function OnboardingSheet({ open, onClose }) {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  const last = i === STEPS.length - 1;
  const step = STEPS[i];
  const finish = () => { setI(0); onClose(); };
  return (
    <Sheet open={open} title={t('intro.title')} onClose={finish} closeLabel={t('intro.skip')} hideClose={last}
      footer={(
        <>
          {i > 0 && <button type="button" className="btn" onClick={() => setI(i - 1)}>{t('common.back')}</button>}
          <button type="button" className="btn primary big" onClick={last ? finish : () => setI(i + 1)}>{last ? t('intro.start') : t('intro.next')}</button>
        </>
      )}>
      <div className="intro-card">
        <p className="k-kicker">{t('intro.step', { n: i + 1, total: STEPS.length })}</p>
        <h3 className="intro-h">{t(`intro.${step}.title`)}</h3>
        <p>{t(`intro.${step}.text`)}</p>
        <div className="intro-dots" aria-hidden="true">{STEPS.map((s, n) => <span key={s} className={n === i ? 'on' : ''} />)}</div>
      </div>
    </Sheet>
  );
}
