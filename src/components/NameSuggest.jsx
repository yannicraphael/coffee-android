// Bekannte Röstereien oder Herkünfte unter dem Textfeld zum Antippen (data/names.js).
// Verhindert neue Doppel-Schreibweisen wie «Kaffeekueche» neben «Kaffeeküche».
import { suggestNames } from '../data/names.js';
import { useI18n } from '../i18n/i18n.jsx';

export default function NameSuggest({ beans, field, value, onPick, selfId }) {
  const { t } = useI18n();
  const list = suggestNames(beans.filter((b) => b.id !== selfId), field, value);
  if (!list.length) return null;
  return (
    <div className="name-suggest" role="group" aria-label={t('names.suggest')}>
      {list.map((v) => (
        <button key={v} type="button" className="chip" onClick={() => onPick(v)}>{v}</button>
      ))}
    </div>
  );
}
