import { beforeEach, describe, expect, it } from 'vitest';
import { createSheetDrag } from '../sheetDrag.js';

describe('Fenster nach unten wegziehen', () => {
  let d;
  beforeEach(() => { d = createSheetDrag(); d.down(300, 0); });

  it('folgt dem Finger nach unten, aber nie nach oben', () => {
    expect(d.move(340, 50)).toBe(40);
    expect(d.move(250, 100)).toBe(0);
  });

  it('langsam: ab 80 px schliessen, darunter zurückfedern', () => {
    d.move(340, 500);
    expect(d.up(380, 1000)).toBe(true);
    d.down(300, 2000);
    d.move(340, 2500);
    expect(d.up(379, 3000)).toBe(false);
  });

  it('schnelles Wischen schliesst schon nach kurzem Weg', () => {
    d.move(320, 20);
    expect(d.up(340, 40)).toBe(true);
  });

  it('Antippen und Zittern schliesst nicht', () => {
    expect(d.up(300, 60)).toBe(false);
    d.down(300, 100);
    expect(d.up(310, 105)).toBe(false);
  });

  it('weit gezogen, dann schnell wieder hoch: bleibt offen', () => {
    d.move(500, 400);
    d.move(480, 440);
    expect(d.up(420, 480)).toBe(false);
  });

  it('kurz gewischt, dann angehalten: zählt nicht als Wischen', () => {
    d.move(340, 40);
    expect(d.up(340, 600)).toBe(false);
  });

  it('nach einem Abbruch passiert nichts', () => {
    d.move(500, 100);
    d.cancel();
    expect(d.active).toBe(false);
    expect(d.up(500, 120)).toBe(false);
  });
});
