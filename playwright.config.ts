import { defineConfig, devices } from '@playwright/test';

/**
 * Browser tests: the site served the way Firebase Hosting serves it, opened
 * in a real Chromium and clicked through. Run with `npm run test:e2e`.
 *
 * The server is the Firebase Hosting emulator started by
 * scripts/e2e/serve.mjs on its own port (9106), never reused: something
 * already listening there could be anything. It serves public/ from this
 * checkout under a `demo-` project, offline. Nothing here deploys, signs in
 * or holds a key — the site has no sign-in and no secrets of its own.
 *
 * Every request that would leave the machine is stopped in
 * tests/e2e/fixtures.ts: the live price is answered with made-up figures,
 * the webfont stylesheet with an empty one, and anything else fails the test.
 */
const PORT = 9106;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    // lang.js sends an unprefixed URL to the browser's language; English keeps
    // the tests on the pages they name.
    locale: 'en-US',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], locale: 'en-US' } }],
  webServer: {
    command: 'node scripts/e2e/serve.mjs',
    url: `http://127.0.0.1:${PORT}/robots.txt`,
    reuseExistingServer: false,
    // The first run downloads firebase-tools through npx.
    timeout: 240_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});
