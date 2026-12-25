// Bildschirm anlassen mit Zeitlimit: an ab touch(), nach AWAKE_MS ohne weitere Berührung wieder freigeben.
// Danach gilt die normale Bildschirmzeit des Handys. Ohne Android-Teil (kommt als `set`), darum testbar.
export const AWAKE_MS = 3 * 60 * 1000;

export function createAwake(set, { ms = AWAKE_MS } = {}) {
  let on = false;
  let timer = null;
  const release = () => {
    clearTimeout(timer);
    timer = null;
    if (on) { on = false; set(false); }
  };
  return {
    touch() {
      clearTimeout(timer);
      timer = setTimeout(release, ms);
      if (!on) { on = true; set(true); }
    },
    release,
  };
}
