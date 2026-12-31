// Erster Start auf einem Handy: Wer bist du? Bezüge tragen danach diesen Namen.
// Die Sprache lässt sich schon hier wählen, damit der Text lesbar ist.
import { BigCup } from './Drawings.jsx';
import Segmented from './Segmented.jsx';
import { LANGUAGES, useI18n } from '../i18n/i18n.jsx';

export default function WhoAmI({ people, onPick }) {
  const { t, lang, setLang } = useI18n();
  return (
    <main className="who">
      <BigCup />
      <h1>{t('whoami.title')}</h1>
      <p className="muted">{t('who.text')}</p>
      <div className="who-list">
        {people.map((p) => (
          <button key={p.id} type="button" className="who-btn" onClick={() => onPick(p.id)}>
            <span className="who-initials">{p.initials}</span>
            <span className="who-name">{p.name}</span>
          </button>
        ))}
      </div>
      <Segmented label={t('more.language')} value={lang} onChange={setLang} options={LANGUAGES.map((l) => ({ id: l.id, label: l.label }))} />
    </main>
  );
}
