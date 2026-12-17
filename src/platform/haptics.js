// Kurzes Vibrieren als Rückmeldung (nur in der APK; im Browser passiert nichts).
// Abschaltbar unter «Mehr» → «Vibration» (gilt pro Handy, prefs.haptics === false heisst aus).
// Wo es vibriert: Bezug gespeichert und Bewertung gespeichert (success), «Rückgängig» getippt (light),
// Plus/Minus stösst an die Grenze eines Zahlenfelds (limit).
import { isNative } from './native.js';

let enabled = true;
export function setHapticsEnabled(on) { enabled = on !== false; }

let api = null;
function load() {
  if (!api) api = import('@capacitor/haptics').catch(() => null);
  return api;
}

async function run(fn) {
  if (!enabled || !isNative) return;
  try {
    const mod = await load();
    if (mod) await fn(mod);
  } catch {
    // Ohne Vibrationsmotor oder Plugin läuft die App normal weiter.
  }
}

export const haptic = {
  success: () => run(({ Haptics, NotificationType }) => Haptics.notification({ type: NotificationType.Success })),
  light: () => run(({ Haptics, ImpactStyle }) => Haptics.impact({ style: ImpactStyle.Light })),
  limit: () => run(({ Haptics, ImpactStyle }) => Haptics.impact({ style: ImpactStyle.Medium })),
};
