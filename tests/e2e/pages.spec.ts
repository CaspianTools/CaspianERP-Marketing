import { test, expect, open } from './fixtures';

/** Every English page, with the words its main heading starts with. */
const PAGES: Array<[path: string, heading: string]> = [
  ['/', 'Keep your operation'],
  ['/modules', 'Eleven modules.'],
  ['/industries', 'Built for operations'],
  ['/pricing', 'One price per user.'],
  ['/security', 'Permissions enforced'],
  ['/about', 'One platform, because'],
  ['/contact', "Let's talk about"],
  ['/privacy', 'Privacy Policy'],
  ['/terms', 'Terms of Service'],
  ['/modules/hr', 'The people record'],
  ['/modules/hseq', 'Safety that runs on'],
  ['/modules/business', 'Targets and projects'],
  ['/modules/efficiency', 'The layer people'],
  ['/modules/procurement', 'Source to pay'],
  ['/modules/manufacturing', 'Production that consumes'],
  ['/modules/crm', 'A pipeline that ends'],
  ['/modules/inventory', 'Stock control that stays'],
  ['/modules/logistics', 'Getting people and material'],
  ['/modules/maintenance', 'A CMMS that already knows'],
  ['/modules/finance', 'A ledger fed by'],
  ['/modules/administration', 'Your ERP,'],
];

/** The six generated languages: each home page, and one deeper page. */
const LANGUAGES = ['az', 'tr', 'ru', 'nb', 'de', 'fr'];

test.describe('Every page loads', () => {
  for (const [path, heading] of PAGES) {
    test(`${path} answers 200 with its heading`, async ({ page }) => {
      await open(page, path);
      await expect(page.locator('h1').first()).toContainText(heading);
      await expect(page).toHaveTitle(/Caspian ERP/);
    });
  }

  for (const lang of LANGUAGES) {
    test(`/${lang} and /${lang}/pricing are served in that language`, async ({ page }) => {
      await open(page, `/${lang}`);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await open(page, `/${lang}/pricing`);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
    });
  }

  test('an unknown address gets the 404 page with status 404', async ({ page, pageErrors }) => {
    const response = await page.goto('/no-such-page');
    expect(response?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('an unplanned journey');
    // The browser logs the 404 of the document itself as a console error;
    // that one is expected here and is the only one allowed.
    const rest = pageErrors.filter((e) => !/status of 404/.test(e));
    pageErrors.splice(0, pageErrors.length, ...rest);
  });

  test('a short link is sent to the app (302), the way hosting does it', async ({ request }) => {
    const response = await request.get('/1abc2def', { maxRedirects: 0 });
    expect(response.status()).toBe(302);
    expect(response.headers()['location']).toBe('https://app.caspianerp.com/s/1abc2def');
  });
});

test.describe('With JavaScript turned off', () => {
  test.use({ javaScriptEnabled: false });

  test('the home page still shows its content and navigation', async ({ page }) => {
    await open(page, '/');
    // .reveal content is hidden until site.js runs; the <noscript> override
    // must show it anyway.
    await expect(page.locator('.reveal').first()).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Pricing' })).toBeVisible();
    await expect(page.locator('.consent')).toHaveCount(0);
  });
});
