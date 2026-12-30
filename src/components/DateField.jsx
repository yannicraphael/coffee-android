// Datum eintippen (TT.MM.JJJJ, nur Ziffern nötig, Trennzeichen setzt das Feld selbst)
// oder über den Kalender-Knopf wählen. Gibt das Datum als ISO-Text (JJJJ-MM-TT) zurück,
// solange es unvollständig oder ungültig ist einen leeren Text.
// Mit onUnknown (nur Röstdatum): Schalter «Datum unbekannt». Dann ist das Feld ausgeblendet und unknown = true.
import Icon from './Icon.jsx';
import SwitchRow from './SwitchRow.jsx';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/i18n.jsx';
import { toIso } from '../data/coffee.js';

import { isoToText, maskDigits, sepFor, textToIso } from './dateText.js';

export default function DateField({ id, value, onChange, max, showToday = true, unknown = false, onUnknown = null }) {
  const { t, lang } = useI18n();
  const sep = sepFor(lang);
  const inputRef = useRef(null);
  const caretRef = useRef(null);
  const [text, setText] = useState(isoToText(value, sep));
  const [touched, setTouched] = useState(false);

  // Wert kam von aussen (Kalender, Heute) oder das Trennzeichen hat gewechselt: Anzeige nachziehen.
  // Tippt man selbst, bleibt der Text unangetastet, auch wenn er (noch) kein gültiges Datum ist.
  useEffect(() => {
    const own = textToIso(text, max) || '';
    if (own !== (value || '') || (value && text !== isoToText(value, sep))) setText(isoToText(value, sep));
  }, [value, sep]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cursor nach dem Neuformatieren an die Stelle setzen, an der man gerade tippt.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (caretRef.current != null && el && document.activeElement === el) {
      el.setSelectionRange(caretRef.current, caretRef.current);
    }
    caretRef.current = null;
  }, [text]);

  const onType = (e) => {
    const raw = e.target.value;
    const caret = e.target.selectionStart ?? raw.length;
    const digitsBefore = raw.slice(0, caret).replace(/\D/g, '').length;
    const next = maskDigits(raw.replace(/\D/g, ''), sep);
    let pos = 0;
    let seen = 0;
    while (pos < next.length && seen < digitsBefore) {
      if (/\d/.test(next[pos])) seen += 1;
      pos += 1;
    }
    caretRef.current = pos;
    setText(next);
    onChange(textToIso(next, max) || '');
  };

  // Zweistelliges Jahr (z. B. 010226) beim Verlassen zu 2026 ergänzen.
  const onBlur = () => {
    setTouched(true);
    const digits = text.replace(/\D/g, '');
    if (digits.length === 6) {
      const next = maskDigits(`${digits.slice(0, 4)}20${digits.slice(4)}`, sep);
      setText(next);
      onChange(textToIso(next, max) || '');
    }
  };

  const complete = text.replace(/\D/g, '').length >= 8;
  // Ein getipptes Datum nach max (Röstdatum in der Zukunft) gilt nicht, gleich wie im Kalender (Audit FM-27Q1-009).
  const future = Boolean(max && textToIso(text) && textToIso(text) > max);
  const invalid = future || ((touched || complete) && text && !textToIso(text));
  const unknownSwitch = onUnknown && (
    <SwitchRow checked={unknown} label={t('date.unknown')} onChange={(on) => { setTouched(false); onUnknown(on); }} />
  );
  if (unknown) {
    return (
      <div className="date-field">
        {unknownSwitch}
        <p className="muted small">{t('date.unknownNote')}</p>
      </div>
    );
  }
  return (
    <div className="date-field">
      <div className="date-row">
        <input id={id} ref={inputRef} type="text" inputMode="numeric" autoComplete="off" placeholder={t('date.placeholder')}
          value={text} onChange={onType} onBlur={onBlur} aria-invalid={invalid || undefined} />
        {showToday && (
          <button type="button" className="btn date-today" onClick={() => { setTouched(true); onChange(toIso(new Date())); }}>
            {t('date.today')}
          </button>
        )}
        <label className="date-cal" title={t('date.calendar')}>
          <Icon name="calendar" size={24} />
          <span className="visually-hidden">{t('date.calendar')}</span>
          {/* Unsichtbares Kalenderfeld über dem Knopf: Tippen öffnet den Kalender des Systems. */}
          <input type="date" className="date-native" value={value || ''} max={max} tabIndex={-1}
            onClick={(e) => { try { e.currentTarget.showPicker?.(); } catch { /* Tippen reicht auf dem Handy */ } }}
            onChange={(e) => { setTouched(true); onChange(e.target.value); }} />
        </label>
      </div>
      {invalid && <div className="field-error">{t(future ? 'date.future' : 'date.invalid')}</div>}
      {unknownSwitch}
    </div>
  );
}
