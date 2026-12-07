import { test, expect, open, FAKE_PRICING, GA_TAG } from './fixtures';

test.describe('The contact form', () => {
  test('renders, refuses an empty message and prepares a draft without sending anything', async ({ page }) => {
    await open(page, '/contact');
    const form = page.locator('form[data-mail-form]');
    for (const label of ['Name', 'Work email', 'Company', 'Team size', 'What are you most interested in?', 'How can we help?']) {
      await expect(form.getByLabel(label, { exact: false }).first()).toBeVisible();
    }

    const posts: string[] = [];
    page.on('request', (request) => {
      if (request.method() !== 'GET') posts.push(`${request.method()} ${request.url()}`);
    });

    // Empty: the browser's own validation stops it, and no draft appears.
    await form.getByRole('button', { name: 'Prepare email' }).click();
    await expect(form.locator('[data-email-preview]')).toBeHidden();

    await form.getByLabel('Name').fill('Sample Visitor');
    await form.getByLabel('Work email').fill('sample.visitor@example.com');
    await form.getByLabel('Company').fill('Example & Co');
    await form.getByLabel('Team size').selectOption('11–50');
    await form.getByLabel('How can we help?').fill('We track permits in spreadsheets.');
    await form.getByRole('button', { name: 'Prepare email' }).click();

    await expect(form.locator('[data-email-preview]')).toBeVisible();
    await expect(page.locator('#email-draft')).toHaveValue(/Sample Visitor/);
    await expect(page.locator('#email-draft')).toHaveValue(/We track permits in spreadsheets\./);
    await expect(form.locator('[data-open-email]')).toHaveAttribute('href', /^mailto:hello@caspianerp\.com\?/);
    await expect(page.locator('[data-form-status]')).toContainText('Nothing has been sent yet.');
    expect(posts).toEqual([]);
  });
});

test.describe('The pricing page', () => {
  test('shows the live price, the yearly price and the user-count total', async ({ page }) => {
    await open(page, '/pricing');
    await expect(page.locator('[data-live-price]')).toHaveText(`$${FAKE_PRICING.perUserMonthly}`);
    await expect(page.locator('[data-price-fallback]')).toBeHidden();
    await expect(page.locator('[data-live-price-yearly]')).toHaveText(`$${FAKE_PRICING.perUserYearly}`);
    await expect(page.locator('[data-live-saving]')).toBeVisible();
    await expect(page.locator('[data-live-yearly-fallback]')).toBeHidden();

    const calc = page.locator('[data-seat-calc]');
    await expect(calc).toBeVisible();
    await calc.locator('[data-seat-range]').fill('25');
    await expect(calc.locator('[data-seat-count]')).toHaveText('25');
    await expect(calc.locator('[data-seat-total-month]')).toHaveText(`$${FAKE_PRICING.perUserMonthly * 25}`);
    await expect(calc.locator('[data-seat-total-year]')).toHaveText(`$${(FAKE_PRICING.perUserYearly * 25).toLocaleString('en-US')}`);
  });

  test.describe('when only a monthly price is published', () => {
    test.use({ siteConfig: { pricing: { perUserMonthly: FAKE_PRICING.perUserMonthly, currency: 'USD' } } });

    test('still says yearly billing exists, without inventing a figure', async ({ page }) => {
      await open(page, '/pricing');
      await expect(page.locator('[data-live-price]')).toHaveText(`$${FAKE_PRICING.perUserMonthly}`);
      await expect(page.locator('[data-live-yearly]')).toBeHidden();
      await expect(page.locator('[data-live-yearly-fallback]')).toHaveText('Yearly billing also available');
      await expect(page.locator('[data-seat-yearly]')).toBeHidden();
    });
  });
});

test.describe('The consent banner', () => {
  test('appears, loads nothing from Google until Accept, and remembers the answer', async ({ page }) => {
    const tags: string[] = [];
    page.on('request', (request) => {
      if (GA_TAG.test(request.url())) tags.push(request.url());
    });

    await open(page, '/');
    const banner = page.locator('.consent');
    await expect(banner).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(tags).toEqual([]);

    await banner.getByRole('button', { name: 'Accept' }).click();
    await expect(banner).toHaveCount(0);
    await expect.poll(() => tags.length).toBeGreaterThan(0);
    expect(tags[0]).toContain('id=G-14GPENV8PG');

    await page.reload();
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.consent')).toHaveCount(0);
  });

  test('Reject closes it and Google is never contacted', async ({ page }) => {
    const tags: string[] = [];
    page.on('request', (request) => {
      if (GA_TAG.test(request.url())) tags.push(request.url());
    });

    await open(page, '/');
    await page.locator('.consent').getByRole('button', { name: 'Reject' }).click();
    await expect(page.locator('.consent')).toHaveCount(0);
    await page.goto('/pricing');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.consent')).toHaveCount(0);
    expect(tags).toEqual([]);
  });
});
