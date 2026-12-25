import { defineConfig } from '@playwright/test';

// Klicktest: öffnet die gebaute App (dist/) in Handygrösse und tippt sich durch die wichtigsten Wege.
// Lokal: npm run build && npm run e2e. Auf GitHub läuft er bei jedem Pull Request (android-debug.yml).
const phone = { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, locale: 'de-CH', timezoneId: 'Europe/Zurich' };

export default defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  timeout: 45000,
  expect: { timeout: 7000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    actionTimeout: 7000,
    baseURL: 'http://localhost:4173',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'hell', use: { ...phone, colorScheme: 'light' } },
    { name: 'dunkel', use: { ...phone, colorScheme: 'dark' } },
  ],
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
});
