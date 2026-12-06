import { test, expect, open } from './fixtures';

test.describe('The home page', () => {
  test('has no broken internal links', async ({ page, request }) => {
    await open(page, '/');
    const hrefs = await page.locator('a[href^="/"]').evaluateAll((links) =>
      [...new Set(links.map((a) => (a as HTMLAnchorElement).getAttribute('href')!.split('#')[0]))]);
    expect(hrefs.length).toBeGreaterThan(10);

    const broken: string[] = [];
    for (const href of hrefs) {
      const response = await request.get(href);
      if (response.status() !== 200) broken.push(`${href} → ${response.status()}`);
    }
    expect(broken).toEqual([]);
  });

  test('has no broken images, and every file it loads answers', async ({ page }) => {
    const failed: string[] = [];
    page.on('response', (response) => {
      if (response.status() >= 400) failed.push(`${response.url()} → ${response.status()}`);
    });
    page.on('requestfailed', (request) => {
      if (new URL(request.url()).hostname === '127.0.0.1') failed.push(`${request.url()} → ${request.failure()?.errorText}`);
    });
    await open(page, '/');
    await page.waitForLoadState('networkidle');

    const images = page.locator('img');
    expect(await images.count()).toBeGreaterThan(0);
    const broken = await images.evaluateAll((imgs) =>
      (imgs as HTMLImageElement[]).filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.src));
    expect(broken).toEqual([]);
    expect(failed).toEqual([]);
  });

  test('is served with the production security headers', async ({ page }) => {
    // The Hosting emulator drops every firebase.json header on Windows: its
    // glob-slasher dependency turns the "/**" source into "\**", which matches
    // nothing. On Linux — CI — they are sent, and the Content-Security-Policy
    // is in force for every test, so a script or request it would block shows
    // up as a console error and fails the test that caused it.
    test.skip(process.platform === 'win32', 'the Hosting emulator sends no firebase.json headers on Windows');
    const response = await open(page, '/');
    const headers = response!.headers();
    expect(headers['content-security-policy']).toContain("default-src 'self'");
    expect(headers['x-content-type-options']).toBe('nosniff');
  });
});
