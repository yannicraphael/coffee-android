// Anbindung an Android (nur in der APK aktiv, im Browser passiert nichts).
import { Capacitor, registerPlugin } from '@capacitor/core';

export const isNative = Capacitor.isNativePlatform();
const Theme = registerPlugin('Theme'); // android/.../ThemePlugin.java

// Zurücktaste: onBack() liefert true, wenn die App die Taste selbst behandelt hat. Sonst schliesst die App.
// onPause(): App geht in den Hintergrund (z. B. vorgemerktes Löschen jetzt ausführen).
// Im Browser gibt es keine Zurücktaste: Der Klicktest (e2e) ruft dafür window.__baristaBack() auf.
export async function initNative({ onBack, onPause = () => {} }) {
  if (!isNative) {
    window.__baristaBack = () => onBack();
    return () => { delete window.__baristaBack; };
  }
  const { App } = await import('@capacitor/app');
  const handle = await App.addListener('backButton', () => {
    if (!onBack()) App.exitApp();
  });
  const pause = await App.addListener('pause', () => onPause());
  return () => {
    handle.remove();
    pause.remove();
  };
}

// Status- und Navigationsleiste an hell/dunkel anpassen (theme.js): Farbe über das eigene Plugin, dazu der Stil
// im StatusBar-Plugin. Das setzt seinen gemerkten Stil neu, wenn das Handy zwischen hell und dunkel wechselt.
export async function setBars(mode, dark) {
  if (!isNative) return;
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    await StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light });
    await Theme.set({ mode });
  } catch {
    // nur die Leisten, die App selbst ist schon umgestellt
  }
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
