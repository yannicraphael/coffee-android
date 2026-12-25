// Anbindung an Android (nur in der APK aktiv, im Browser passiert nichts).
import { Capacitor } from '@capacitor/core';

export const isNative = Capacitor.isNativePlatform();

// Zurücktaste: onBack() liefert true, wenn die App die Taste selbst behandelt hat. Sonst schliesst die App.
// onPause(): App geht in den Hintergrund (z. B. vorgemerktes Löschen jetzt ausführen).
export async function initNative({ onBack, onPause = () => {} }) {
  if (!isNative) return () => {};
  const [{ App }, { StatusBar, Style }] = await Promise.all([import('@capacitor/app'), import('@capacitor/status-bar')]);
  const handle = await App.addListener('backButton', () => {
    if (!onBack()) App.exitApp();
  });
  const pause = await App.addListener('pause', () => onPause());
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const applyBars = () => StatusBar.setStyle({ style: mq.matches ? Style.Dark : Style.Light }).catch(() => {});
  applyBars();
  mq.addEventListener('change', applyBars);
  return () => {
    handle.remove();
    pause.remove();
    mq.removeEventListener('change', applyBars);
  };
}

// Bildschirm anlassen oder freigeben (Hände sind nass oder voll). Wie lange, steuert awake.js.
export async function keepScreenAwake(on) {
  if (!isNative) return;
  try {
    const { KeepAwake } = await import('@capacitor-community/keep-awake');
    if (on) await KeepAwake.keepAwake();
    else await KeepAwake.allowSleep();
  } catch {
    // ohne Funktion läuft die App normal weiter
  }
}
