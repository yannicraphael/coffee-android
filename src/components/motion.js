// Weiche Übergänge (Audit 2026-12-27, Nr. 6). Bewegt werden nur die Teile einer Seite, nie ihr Rahmen:
// Ein verschobener Rahmen würde die fest stehende Speichern-Leiste mitziehen.
const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function parts(el, out = []) {
  for (const child of el.children) {
    if (child.hidden || child.classList.contains('save-bar')) continue;
    if (child.querySelector('.save-bar')) parts(child, out);
    else out.push(child);
  }
  return out;
}

// Seite einblenden. dx = Startversatz in Pixeln: positiv von rechts (vorwärts), negativ von links (zurück).
export function enterPage(el, dx = 18) {
  if (!el?.animate || reduced()) return;
  const height = window.innerHeight;
  for (const p of parts(el)) {
    // Was unter dem Bildschirmrand liegt, sieht man nicht: nicht bewegen (lange Verläufe bleiben flüssig).
    if (p.getBoundingClientRect().top > height) continue;
    p.animate([{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: EASE });
  }
}

// Zahl nach Plus oder Minus kurz nachrücken lassen.
export function tick(el, dir) {
  if (!el?.animate || reduced()) return;
  el.animate([{ opacity: 0.3, transform: `translateY(${dir * 7}px)` }, { opacity: 1, transform: 'none' }], { duration: 160, easing: EASE });
}
