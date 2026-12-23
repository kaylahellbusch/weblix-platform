import { test, expect } from '@playwright/test';
import { publicFixture } from './public-site-fixture';

test('AC1/AC2: published tenant exposes matching metadata and sharing files', async ({ browser, page }) => {
  test.setTimeout(90000);
  const fixture = await publicFixture(browser);
  try {
    await page.goto(fixture.url);
    await expect(page).toHaveTitle(fixture.name);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toBeTruthy();
    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe(fixture.url.replace(/\/$/, ''));
    expect(await page.locator('meta[property="og:title"]').getAttribute('content')).toBe(fixture.name);
    expect(await page.locator('meta[property="og:description"]').getAttribute('content')).toBe(description);
    expect(await page.locator('meta[property="og:url"]').getAttribute('content')).toBe(fixture.url.replace(/\/$/, ''));

    const robots = await (await page.request.get(`${fixture.url}robots.txt`)).text();
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain(`Sitemap: ${fixture.url}sitemap.xml`);
    const sitemap = await (await page.request.get(`${fixture.url}sitemap.xml`)).text();
    expect(sitemap.match(/<loc>/g)).toHaveLength(1);
    expect(sitemap).toContain(`<loc>${fixture.url}</loc>`);
  } finally { await fixture.owner.close(); }
});
