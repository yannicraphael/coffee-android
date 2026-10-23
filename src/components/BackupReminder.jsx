// Erinnerung an das Backup. Die Daten liegen nur auf diesem Handy, bis der Sync eingerichtet ist.
import { useI18n } from '../i18n/i18n.jsx';
import { daysSince, toIso } from '../data/coffee.js';

const DAY = 86400000;
const MIN_SHOTS = 5; // vorher gibt es noch nichts Wertvolles zu sichern
const EVERY_DAYS = 14;

export function backupDue(prefs, shotCount, now = Date.now()) {
  if (shotCount < MIN_SHOTS) return false;
  if (prefs.backupSnooze && prefs.backupSnooze > now) return false;
  if (!prefs.lastBackupAt) return true;
  return now - prefs.lastBackupAt > EVERY_DAYS * DAY;
}

export default function BackupReminder({ prefs, updatePrefs, goTo }) {
  const { t } = useI18n();
  const days = prefs.lastBackupAt ? daysSince(toIso(new Date(prefs.lastBackupAt))) : null;
  return (
    <aside className="open-rating backup" role="status">
      <span>{days == null ? t('backup.never') : t('backup.ago', { n: days })}</span>
      <span className="row-actions">
        <button type="button" className="btn" onClick={() => updatePrefs({ backupSnooze: Date.now() + 7 * DAY })}>{t('backup.later')}</button>
        <button type="button" className="btn primary" onClick={() => goTo('more')}>{t('backup.now')}</button>
      </span>
    </aside>
  );
}
