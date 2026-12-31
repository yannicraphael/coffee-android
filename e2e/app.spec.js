import { expect, test } from '@playwright/test';

let errors;

test.beforeEach(async ({ page, context }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // Nie nach draussen: Der Test darf die echte Firebase-Datenbank nicht berühren.
  await context.route((url) => url.hostname !== 'localhost', (route) => route.abort());

  await page.goto('/');
  await page.getByRole('button', { name: 'Ohne Konto weiter' }).tap();
  await page.getByText('Yannic', { exact: true }).tap();
  await page.getByRole('button', { name: 'Überspringen' }).tap();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Beispieldaten ansehen' }).tap();
  await expect(page.getByRole('button', { name: 'Bezug speichern' })).toBeVisible();
});

// Kein Bildschirm darf abstürzen, auch nicht still im Hintergrund.
test.afterEach(async ({ page }) => {
  await expect(page.getByText('Etwas ist schiefgelaufen')).toHaveCount(0);
  expect(errors).toEqual([]);
});

const tab = (page, name) => page.getByRole('navigation').getByRole('button', { name, exact: true });

test('Bezug speichern, bewerten, löschen und zurückholen', async ({ page }) => {
  const grind = page.getByRole('textbox', { name: /^Mahlgrad/ });
  const before = Number(await grind.inputValue());
  await page.getByRole('button', { name: /^Mahlgrad.*erhöhen/ }).tap();
  await expect(grind).toHaveValue(String(before + 1));

  // Ertrag ist unberührt, darum fragt die App einmal nach.
  await page.getByRole('button', { name: 'Bezug speichern' }).tap();
  await expect(page.getByRole('alertdialog')).toContainText('Ertrag unverändert');
  await page.getByRole('alertdialog').getByRole('button').last().tap();
  await expect(page.getByText(/^Bezug gespeichert/)).toBeVisible();

  await tab(page, 'Verlauf').tap();
  const rows = page.locator('.shot-row');
  const newest = rows.first();
  await expect(newest).toContainText(`Stufe ${before + 1}`);
  await expect(newest.locator('.score')).toHaveText('wartet');
  const count = await rows.count();

  await newest.tap();
  await page.getByRole('dialog').getByRole('button', { name: 'Bewerten' }).tap();
  const rate = page.getByRole('dialog', { name: 'Bezug bewerten' });
  await rate.getByRole('radio', { name: 'Ausgewogen' }).tap();
  await rate.getByRole('radio', { name: 'Sehr gut', exact: true }).tap();
  await rate.getByRole('button', { name: 'Bewertung speichern' }).tap();
  await expect(rate).toHaveCount(0);
  await expect(newest.locator('.score')).toHaveText('Sehr gut');

  const remove = async () => {
    await newest.tap();
    await page.getByRole('dialog').getByRole('button', { name: 'Löschen' }).tap();
    await expect(rows).toHaveCount(count - 1);
  };
  await remove();
  await page.getByRole('button', { name: 'Rückgängig' }).tap();
  await expect(rows).toHaveCount(count);
  await expect(newest.locator('.score')).toHaveText('Sehr gut');

  // Gespeichert heisst: auch nach einem Neustart noch da. Gelöscht ohne «Rückgängig» heisst: weg.
  await page.reload();
  await tab(page, 'Verlauf').tap();
  await expect(rows).toHaveCount(count);
  await expect(newest.locator('.score')).toHaveText('Sehr gut');
  await remove();
  await expect(page.getByRole('button', { name: 'Rückgängig' })).toHaveCount(0, { timeout: 10000 });
  await page.reload();
  await tab(page, 'Verlauf').tap();
  await expect(rows).toHaveCount(count - 1);
});

test('alle Bildschirme öffnen', async ({ page, colorScheme }) => {
  const title = page.locator('.topbar');
  const background = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
  expect(await background()).toBe(colorScheme === 'dark' ? '#161210' : '#f4ece3');

  await tab(page, 'Verlauf').tap();
  await expect(title).toContainText('Verlauf');
  await expect(page.locator('.shot-row').first()).toBeVisible();

  await tab(page, 'Auswertung').tap();
  await expect(title).toContainText('Auswertung');
  await expect(page.getByRole('heading', { name: 'So hast du die Packung eingestellt' })).toBeVisible();
  await page.getByRole('radio', { name: 'Geschmack' }).tap();
  await expect(page.getByRole('heading', { name: 'Note pro Getränk' })).toBeVisible();
  await page.getByRole('radio', { name: 'Verbrauch' }).tap();
  await expect(page.getByRole('heading', { name: 'Was trinken wir?' })).toBeVisible();

  await tab(page, 'Bohnen').tap();
  await expect(title).toContainText('Bohnen');
  await page.locator('.bean-card').first().tap();
  await expect(page.getByRole('button', { name: 'Als Start verwenden' }).first()).toBeVisible();

  await tab(page, 'Mehr').tap();
  await expect(title).toContainText('Mehr');
  await expect(page.getByRole('heading', { name: 'Kaffee' })).toBeVisible();

  await page.getByRole('button', { name: 'Wissen' }).tap();
  await expect(title).toContainText('Wissen');
  await page.getByText('Fehlersuche und Dial-in').filter({ visible: true }).first().tap();
  await expect(page.getByText('Der Ablauf in der App')).toBeVisible();

  await tab(page, 'Bezug').tap();
  await expect(page.getByRole('button', { name: 'Bezug speichern' })).toBeVisible();
});

// «Für wen?» (2026-12-27): Kaffee für Paloma, im Verlauf als «YZ → PG», der nächste ist wieder für mich.
test('Kaffee für Paloma erfassen', async ({ page }) => {
  const mine = await page.locator('.prep-drink').textContent();
  await page.locator('.prep-summary').tap();
  const prep = page.getByRole('dialog', { name: 'Getränk und Zubereitung' });
  await expect(prep.getByRole('radiogroup', { name: 'Für wen?' }).getByRole('radio')).toHaveText(['Für mich', 'Für Paloma', 'Von Paloma']);
  await prep.getByRole('radio', { name: 'Für Paloma' }).tap();
  await prep.getByRole('button', { name: 'Schliessen' }).tap().catch(() => page.keyboard.press('Escape'));
  await expect(page.locator('.prep-parts')).toContainText('für Paloma');
  await page.locator('#yield').fill('41');
  await page.getByRole('button', { name: 'Bezug speichern' }).tap();
  await expect(page.getByText(/^Bezug gespeichert/)).toBeVisible();
  await expect(page.locator('.prep-parts')).not.toContainText('Paloma');
  await expect(page.locator('.prep-drink')).toHaveText(mine);
  await tab(page, 'Verlauf').tap();
  await expect(page.locator('.shot-row').first()).toContainText('YZ → PG');
  await page.locator('.shot-row').first().tap();
  await expect(page.getByRole('dialog')).toContainText('Von Yannic für Paloma');
});

// Alltags-Audit 2026-12-27: Americano, Note in Worten, «Sauer und bitter zugleich», keine WDT/Leveler-Schalter mehr.
test('Americano erfassen und mit «Sauer und bitter zugleich» bewerten', async ({ page }) => {
  await page.locator('.prep-summary').tap();
  const prep = page.getByRole('dialog', { name: 'Getränk und Zubereitung' });
  await expect(prep.getByRole('checkbox', { name: 'WDT' })).toHaveCount(0);
  await prep.getByRole('radio', { name: 'Americano' }).tap();
  await prep.getByRole('button', { name: 'Schliessen' }).tap().catch(() => page.keyboard.press('Escape'));
  await expect(page.locator('.prep-drink')).toHaveText('Americano');

  await page.locator('#yield').fill('41');
  await page.getByRole('button', { name: 'Bezug speichern' }).tap();
  await expect(page.getByText(/^Bezug gespeichert/)).toBeVisible();

  await tab(page, 'Verlauf').tap();
  const newest = page.locator('.shot-row').first();
  await expect(newest).toContainText('Americano');
  await newest.tap();
  await page.getByRole('dialog').getByRole('button', { name: 'Bewerten' }).tap();
  const rate = page.getByRole('dialog', { name: 'Bezug bewerten' });
  await rate.getByRole('switch', { name: 'Sauer und bitter zugleich' }).tap();
  await expect(rate).toContainText('Puck gleichmässiger vorbereiten');
  await rate.getByRole('radio', { name: 'Gut', exact: true }).tap();
  await rate.getByRole('button', { name: 'Bewertung speichern' }).tap();
  await expect(rate).toHaveCount(0);
  await expect(newest.locator('.score')).toHaveText('Gut');
  await expect(newest).toContainText('Sauer und bitter zugleich');
});

// 2026-12-27: Nur noch Vollmilch, Protein und Hafer; Milchtemperatur und Schaumstufe entfallen (von Hand geschäumt).
test('Flat White mit Proteinmilch erfassen, ohne Temperatur und Schaumstufe', async ({ page }) => {
  await page.locator('.prep-summary').tap();
  const prep = page.getByRole('dialog', { name: 'Getränk und Zubereitung' });
  await prep.getByRole('radio', { name: 'Flat White' }).tap();
  const milk = prep.getByRole('radiogroup', { name: 'Milch' });
  await expect(milk.getByRole('radio')).toHaveText(['Vollmilch', 'Protein', 'Hafer']);
  await expect(prep.getByText('Milchtemperatur')).toHaveCount(0);
  await expect(prep.getByText('Schaumstufe')).toHaveCount(0);
  await milk.getByRole('radio', { name: 'Protein' }).tap();
  await prep.getByRole('button', { name: 'Schliessen' }).tap().catch(() => page.keyboard.press('Escape'));
  await expect(page.locator('.prep-parts')).toContainText('Protein 140 ml');

  await page.locator('#yield').fill('40');
  await page.getByRole('button', { name: 'Bezug speichern' }).tap();
  await expect(page.getByText(/^Bezug gespeichert/)).toBeVisible();

  await tab(page, 'Verlauf').tap();
  await page.locator('.shot-row').first().tap();
  await expect(page.getByRole('dialog')).toContainText('Protein, 140 ml');
});

// 2026-12-27: Milchgetränk nur mit Note bewerten, Regler erst mit «Espresso pur probiert».
test('Flat White nur mit Note bewerten, Regler nach Wahl', async ({ page }) => {
  await page.locator('.prep-summary').tap();
  const prep = page.getByRole('dialog', { name: 'Getränk und Zubereitung' });
  await prep.getByRole('radio', { name: 'Flat White' }).tap();
  await prep.getByRole('button', { name: 'Schliessen' }).tap().catch(() => page.keyboard.press('Escape'));
  await page.locator('#yield').fill('40');
  await page.getByRole('button', { name: 'Bezug speichern' }).tap();
  await expect(page.getByText(/^Bezug gespeichert/)).toBeVisible();

  await tab(page, 'Verlauf').tap();
  const newest = page.locator('.shot-row').first();
  await newest.tap();
  await page.getByRole('dialog').getByRole('button', { name: 'Bewerten' }).tap();
  const rate = page.getByRole('dialog', { name: 'Bezug bewerten' });
  await expect(rate.getByText('Wie gut war der Flat White?')).toBeVisible();
  await expect(rate.getByRole('radiogroup', { name: 'Geschmack von sauer bis bitter' })).toHaveCount(0);
  const pure = rate.getByRole('switch', { name: 'Espresso pur probiert' });
  await pure.tap();
  await expect(rate.getByRole('radiogroup', { name: 'Geschmack von sauer bis bitter' })).toBeVisible();
  await rate.getByRole('radio', { name: 'Etwas sauer' }).tap();
  await pure.tap(); // wieder aus: der Regler zählt nicht
  await rate.getByRole('radio', { name: 'Sehr gut', exact: true }).tap();
  await rate.getByRole('button', { name: 'Bewertung speichern' }).tap();
  await expect(rate).toHaveCount(0);
  await expect(newest.locator('.score')).toHaveText('Sehr gut');
  await expect(newest).not.toContainText('sauer');
});

// Audit FM-27Q1-001: Ein schneller zweiter Tipp auf «Bezug speichern» darf nicht «Stimmt so» treffen.
test('Doppeltipp auf «Bezug speichern» lässt die Prüffrage stehen', async ({ page }) => {
  await tab(page, 'Verlauf').tap();
  const rows = page.locator('.shot-row');
  const count = await rows.count();
  await tab(page, 'Bezug').tap();
  const save = page.getByRole('button', { name: 'Bezug speichern' });
  const box = await save.boundingBox();
  const x = box.x + box.width - 20;
  const y = box.y + box.height / 2;
  await page.touchscreen.tap(x, y);
  await expect(page.getByRole('alertdialog')).toContainText('Ertrag unverändert');
  await page.touchscreen.tap(x, y); // trifft jetzt «Stimmt so», zählt aber noch nicht
  await page.waitForTimeout(700);
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Stimmt so' }).tap();
  await expect(page.getByText(/^Bezug gespeichert/)).toBeVisible();
  await tab(page, 'Verlauf').tap();
  await expect(rows).toHaveCount(count + 1);
});

// Audit FM-27Q1-015 und 009: Packungsgrösse mit Tausendertrennzeichen, kein Röstdatum in der Zukunft.
test('Neue Bohne: 1\'000 g wird gelesen, Röstdatum morgen gesperrt', async ({ page }) => {
  await tab(page, 'Bohnen').tap();
  await page.getByRole('button', { name: /Neue Bohne/ }).first().tap();
  const sheet = page.getByRole('dialog');
  const grams = sheet.getByRole('textbox', { name: 'Packung', exact: true });
  await grams.fill("1'000");
  await grams.blur();
  await expect(grams).toHaveValue('1000');
  // Morgen nach der Uhr des Handys (Zeitzone der App), nicht nach der Uhr des Testrechners.
  const tomorrow = await page.evaluate(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}${pad(d.getMonth() + 1)}${d.getFullYear()}`;
  });
  await sheet.getByRole('textbox', { name: 'Röstdatum', exact: true }).fill(tomorrow);
  await expect(sheet.getByText('Das Röstdatum liegt in der Zukunft. Bitte prüfen.')).toBeVisible();
});

const back = (page) => page.evaluate(() => window.__baristaBack());

// Audit FM-27Q1-007: Die Zurücktaste beim Bearbeiten führt dorthin zurück, wo man herkam.
test('Zurücktaste im Bearbeiten landet im Verlauf', async ({ page }) => {
  await tab(page, 'Verlauf').tap();
  await page.locator('.shot-row').first().tap();
  await page.getByRole('dialog').getByRole('button', { name: 'Bearbeiten' }).tap();
  await expect(page.locator('.topbar')).toContainText('Bezug bearbeiten');
  expect(await back(page)).toBe(true);
  await expect(page.locator('.topbar')).toContainText('Verlauf');
  await expect(page.locator('.shot-row').first()).toBeVisible();
});

// Audit FM-27Q1-021: «Warum?» im Bohnen-Formular verwirft das Formular nicht.
test('«Warum?» im Bohnen-Formular und zurück: das Formular ist noch da', async ({ page }) => {
  await tab(page, 'Bohnen').tap();
  await page.getByRole('button', { name: /Neue Bohne/ }).first().tap();
  await page.getByRole('dialog').getByRole('textbox', { name: 'Name', exact: true }).fill('Test-Bohne');
  await page.getByRole('dialog').getByRole('button', { name: /^Details zur Bohne/ }).tap();
  await page.getByRole('dialog').getByRole('button', { name: /Warum\?/ }).first().tap();
  await expect(page.locator('.topbar')).toContainText('Wissen');
  await back(page);
  await expect(page.getByRole('dialog').getByRole('textbox', { name: 'Name', exact: true })).toHaveValue('Test-Bohne');
});

// Audit FM-27Q1-033: Ein zweites Gerät lässt sich bearbeiten und ausmustern.
test('«Ausmustern» bei einem zweiten Gerät', async ({ page }) => {
  await tab(page, 'Mehr').tap();
  await page.getByRole('button', { name: /^Geräte/ }).tap();
  await page.getByRole('button', { name: 'Neues Gerät' }).first().tap();
  const sheet = page.getByRole('dialog');
  await sheet.getByRole('textbox', { name: 'Name', exact: true }).fill('Zweitmühle');
  await sheet.getByRole('button', { name: 'Speichern' }).tap();
  await expect(sheet).toHaveCount(0);
  // Die neue Mühle ist jetzt aktiv, die alte nicht: Ihr Stift öffnet sie, dort gibt es «Ausmustern».
  const rows = page.locator('.device-line');
  const old = rows.filter({ hasNot: page.locator('.pick-check') }).first();
  await old.getByRole('button', { name: /bearbeiten$/ }).tap();
  await page.getByRole('dialog').getByRole('button', { name: 'Ausmustern' }).tap();
  await expect(page.getByRole('button', { name: /^Ausgemustert/ })).toBeVisible();
});

// Paket 5, FM-27Q1-062: Datum und Uhrzeit eines Bezugs lassen sich beim Bearbeiten ändern.
test('Bezug bearbeiten: Uhrzeit ändern', async ({ page }) => {
  await tab(page, 'Verlauf').tap();
  await page.locator('.shot-row').first().tap();
  await page.getByRole('dialog').getByRole('button', { name: 'Bearbeiten' }).tap();
  await page.getByRole('button', { name: /^Zeitpunkt/ }).tap();
  // Gestern, damit 06:30 nie in der Zukunft liegt (Testrechner läuft in UTC, App in Zürich: im Browser rechnen).
  const yesterday = await page.evaluate(() => { const d = new Date(Date.now() - 86400000); return `${String(d.getDate()).padStart(2, '0')}${String(d.getMonth() + 1).padStart(2, '0')}${d.getFullYear()}`; });
  await page.locator('#edit-day').fill(yesterday);
  await page.locator('#edit-clock').fill('06:30');
  await expect(page.getByText('Dieser Zeitpunkt liegt in der Zukunft.')).toHaveCount(0);
  await page.getByRole('button', { name: 'Änderung speichern' }).tap();
  await expect(page.getByText('Änderung gespeichert')).toBeVisible();
  await expect(page.locator('.shot-row', { hasText: '06:30' })).toHaveCount(1);
});

// Paket 5, FM-27Q1-067: Ristretto ohne eigenen Bezug wird nicht mit 41 g vorbelegt.
test('Ristretto: Ertrag passt zum Getränk', async ({ page }) => {
  await page.locator('.prep-summary').tap();
  const prep = page.getByRole('dialog', { name: 'Getränk und Zubereitung' });
  await prep.getByRole('radio', { name: 'Ristretto' }).tap();
  await prep.getByRole('button', { name: 'Schliessen' }).tap().catch(() => page.keyboard.press('Escape'));
  await expect(page.locator('#yield')).toHaveValue('24.0');
});

// Paket 7, FM-27Q1-023: Fenster mit Getipptem schliessen zeigt «Verworfen» mit «Rückgängig».
test('Neue Bohne wegwischen und mit «Rückgängig» zurückholen', async ({ page }) => {
  await tab(page, 'Bohnen').tap();
  await page.getByRole('button', { name: /Neue Bohne/ }).first().tap();
  const sheet = page.getByRole('dialog');
  await sheet.getByRole('textbox', { name: 'Name', exact: true }).fill('Kenia Test');
  await sheet.getByRole('button', { name: 'Schliessen' }).tap();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('Verworfen')).toBeVisible();
  await page.getByRole('button', { name: 'Rückgängig' }).tap();
  await expect(page.getByRole('dialog').getByRole('textbox', { name: 'Name', exact: true })).toHaveValue('Kenia Test');
});

test('Leeres Fenster schliessen meldet nichts', async ({ page }) => {
  await tab(page, 'Bohnen').tap();
  await page.getByRole('button', { name: /Neue Bohne/ }).first().tap();
  await page.getByRole('dialog').getByRole('button', { name: 'Schliessen' }).tap();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('Verworfen')).toHaveCount(0);
});

// Paket 7, FM-27Q1-022: Nach dem Sprung von der Bohnen-Seite in den Verlauf gibt es oben «Zurück».
test('Bohnen-Seite → Alle Bezüge → Zurück', async ({ page }) => {
  await tab(page, 'Bohnen').tap();
  await page.locator('.bean-card').first().tap();
  await page.getByRole('button', { name: /^Alle Bezüge/ }).tap();
  await expect(page.locator('.topbar')).toContainText('Verlauf');
  await page.locator('.topbar').getByRole('button', { name: 'Zurück' }).tap();
  await expect(page.getByRole('button', { name: /^Alle Bezüge/ })).toBeVisible();
});

// UX-Audit 2027-q1, Paket A: Zurücktaste, Stand merken, «Verworfen» beim Bearbeiten.
test('Zurücktaste schliesst nur die Prüffrage, der Bezug bleibt', async ({ page }) => {
  await page.getByRole('button', { name: 'Bezug speichern' }).tap();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  expect(await back(page)).toBe(true);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Bezug speichern' })).toBeVisible();
});

test('Bohnen-Seite → Bezug erfassen → Zurücktaste führt auf die Bohnen-Seite', async ({ page }) => {
  await tab(page, 'Bohnen').tap();
  await page.locator('.bean-card').first().tap();
  await page.getByRole('button', { name: 'Bezug erfassen' }).first().tap();
  await expect(page.locator('.topbar')).toContainText('Bezug erfassen');
  expect(await back(page)).toBe(true);
  await expect(page.getByRole('button', { name: /^Alle Bezüge/ })).toBeVisible();
});

test('Verlauf merkt sich «Ich» beim Tab-Wechsel', async ({ page }) => {
  await tab(page, 'Verlauf').tap();
  await page.getByRole('radio', { name: 'Ich' }).tap();
  await tab(page, 'Bezug').tap();
  await tab(page, 'Verlauf').tap();
  await expect(page.getByRole('radio', { name: 'Ich' })).toBeChecked();
});

test('Bezug bearbeiten, ändern und abbrechen: «Verworfen» mit «Rückgängig»', async ({ page }) => {
  await tab(page, 'Verlauf').tap();
  await page.locator('.shot-row').first().tap();
  await page.getByRole('dialog').getByRole('button', { name: 'Bearbeiten' }).tap();
  const grind = page.getByRole('textbox', { name: /^Mahlgrad/ });
  const before = Number(await grind.inputValue());
  await page.getByRole('button', { name: /^Mahlgrad.*erhöhen/ }).tap();
  await expect(grind).toHaveValue(String(before + 1));
  await page.getByRole('button', { name: 'Abbrechen' }).tap();
  await expect(page.locator('.topbar')).toContainText('Verlauf');
  await page.locator('.toast').getByRole('button', { name: 'Rückgängig' }).tap();
  await expect(page.locator('.topbar')).toContainText('Bezug bearbeiten');
  await expect(page.getByRole('textbox', { name: /^Mahlgrad/ })).toHaveValue(String(before + 1));
});

test('Ohne Änderung abbrechen meldet nichts', async ({ page }) => {
  await tab(page, 'Verlauf').tap();
  await page.locator('.shot-row').first().tap();
  await page.getByRole('dialog').getByRole('button', { name: 'Bearbeiten' }).tap();
  await page.getByRole('button', { name: 'Abbrechen' }).tap();
  await expect(page.locator('.topbar')).toContainText('Verlauf');
  await expect(page.getByText('Verworfen')).toHaveCount(0);
});
