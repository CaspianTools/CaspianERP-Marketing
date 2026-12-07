import { test, expect, open } from './fixtures';

test.describe('Navigation', () => {
  test('the header links go to Modules, Industries and Pricing, and the logo comes home', async ({ page }) => {
    await open(page, '/');
    const nav = page.getByRole('navigation', { name: 'Main' });

    for (const [name, path, heading] of [
      ['Modules', '/modules', 'Eleven modules.'],
      ['Industries', '/industries', 'Built for operations'],
      ['Pricing', '/pricing', 'One price per user.'],
    ]) {
      await nav.getByRole('link', { name, exact: true }).click();
      await expect(page).toHaveURL(path);
      await expect(page.locator('h1')).toContainText(heading);
      await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute('aria-current', 'page');
    }

    await nav.locator('a.brand').click();
    await expect(page).toHaveURL('/');
    await expect(page.locator('h1')).toContainText('Keep your operation');
  });

  test('a module card on /modules opens that module page', async ({ page }) => {
    await open(page, '/modules');
    await page.getByRole('link', { name: '8 tools in Human Resources' }).click();
    await expect(page).toHaveURL('/modules/hr');
    await expect(page.locator('h1')).toContainText('The people record');
  });

  test('the footer reaches Contact, Security and About', async ({ page }) => {
    await open(page, '/');
    const footer = page.locator('footer');
    for (const [name, path] of [
      ['Contact us', '/contact'],
      ['Security', '/security'],
      ['About', '/about'],
    ]) {
      await footer.getByRole('link', { name, exact: true }).first().click();
      await expect(page).toHaveURL(path);
      await expect(page.locator('h1')).toBeVisible();
      await page.goto('/');
    }
  });

  test('the language menu switches to German and keeps the page', async ({ page }) => {
    await open(page, '/pricing');
    await page.locator('summary.lang-button').click();
    await page.locator('.lang-menu').getByRole('link', { name: 'Deutsch' }).click();
    await expect(page).toHaveURL('/de/pricing');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    // Sign in on a localized page carries the language to the app.
    await expect(page.getByRole('navigation').locator('a[href^="https://app.caspianerp.com/de/"]').first()).toBeVisible();
  });

  test('a German browser opening / is sent to /de, and a /tr link is never overridden', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'de-DE' });
    const page = await context.newPage();
    await page.route('**/*', (route) =>
      new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort());
    await page.goto('/');
    await expect(page).toHaveURL(/\/de$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await page.goto('/tr/pricing');
    await expect(page).toHaveURL(/\/tr\/pricing$/);
    await context.close();
  });

  test.describe('On a phone', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('the menu button opens the drawer and its links work', async ({ page }) => {
      await open(page, '/');
      const toggle = page.locator('[data-nav-toggle]');
      const drawer = page.locator('#mobile-menu');
      await expect(drawer).toBeHidden();
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(drawer).toBeVisible();
      await drawer.getByRole('link', { name: 'Pricing', exact: true }).click();
      await expect(page).toHaveURL('/pricing');
      await expect(page.locator('h1')).toContainText('One price per user.');
    });
  });
});

test.describe('Old /en/ addresses', () => {
  test('redirect to the unprefixed English page, keeping the path', async ({ page }) => {
    const response = await page.goto('/en/pricing');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL('/pricing');
    await expect(page.locator('h1')).toContainText('One price per user.');
  });

  test('/en and /en/ go to the home page', async ({ page }) => {
    await page.goto('/en');
    await expect(page).toHaveURL('/');
    await page.goto('/en/');
    await expect(page).toHaveURL('/');
  });

  test('a nested /en/ path keeps every segment', async ({ page }) => {
    await page.goto('/en/modules/crm');
    await expect(page).toHaveURL('/modules/crm');
  });
});
