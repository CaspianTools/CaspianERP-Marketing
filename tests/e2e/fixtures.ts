import { test as base, expect, type Page } from '@playwright/test';

/**
 * Made-up figures for the live price on /pricing. The real ones live in
 * Stripe and reach the page from the app's public endpoint; the tests never
 * ask it. They are deliberately not today's prices, so a test can never pass
 * by reading the real ones.
 */
export const FAKE_PRICING = { perUserMonthly: 12, perUserYearly: 120, currency: 'USD' };

export const SITE_API = 'https://app.caspianerp.com/api/public/site';
export const GA_TAG = /^https:\/\/www\.googletagmanager\.com\/gtag\/js/;

type Fixtures = {
  /** What the app's public endpoint answers with; a test can override it. */
  siteConfig: Record<string, unknown>;
  /** Requests that tried to leave the machine and were stopped. */
  offsite: string[];
  /** Console errors and uncaught exceptions seen while the test ran. */
  pageErrors: string[];
};

/**
 * Every page in every test runs behind this: nothing leaves the machine, and a
 * console error or an uncaught exception fails the test once it has finished.
 */
export const test = base.extend<Fixtures>({
  siteConfig: [{ pricing: FAKE_PRICING }, { option: true }],
  offsite: async ({}, run) => {
    await run([]);
  },
  pageErrors: async ({}, run) => {
    await run([]);
  },
  page: async ({ page, offsite, pageErrors, siteConfig }, run) => {
    await page.context().route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.hostname === '127.0.0.1') return route.continue();
      if (route.request().url().startsWith(SITE_API)) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify(siteConfig),
        });
      }
      // The Inter webfont: an empty stylesheet, so the page falls back to the
      // system font instead of waiting on Google.
      if (url.hostname === 'fonts.googleapis.com') {
        return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
      }
      // Google Analytics, which consent.js loads only after "Accept". An empty
      // script: the request is what the consent tests look for.
      if (GA_TAG.test(route.request().url())) {
        return route.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
      }
      offsite.push(route.request().url());
      return route.abort('blockedbyclient');
    });
    page.on('console', (message) => {
      if (message.type() === 'error') pageErrors.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => pageErrors.push(`pageerror: ${error.message}`));

    await run(page);

    expect(offsite, 'requests that tried to leave the machine').toEqual([]);
    expect(pageErrors, 'console errors and uncaught exceptions').toEqual([]);
  },
});

export { expect };

/** Opens a path and checks it answered 200 with a visible main heading. */
export async function open(page: Page, path: string) {
  const response = await page.goto(path);
  expect(response?.status(), `status of ${path}`).toBe(200);
  await expect(page.locator('main h1, h1').first()).toBeVisible();
  return response;
}
