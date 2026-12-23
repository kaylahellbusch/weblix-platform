import { test, expect } from '@playwright/test';
import { publicFixture } from './public-site-fixture';
import { base } from './preview-fixture';

test.use({ storageState: process.env.WEBLIX_STORAGE_STATE });

test('AC3: private preview keeps the demo form and published site omits it while keeping contact info', async ({ browser, page }) => {
  const fixture = await publicFixture(browser);
  const publicPage = await browser.newPage();
  try {
    await page.goto(`${base()}${fixture.path}/preview`);
    await expect(page.getByText('Demo only — this form sends nothing.', { exact: true })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Demo contact form' })).toBeVisible();

    await publicPage.goto(fixture.url);
    await expect(publicPage.getByText('Demo only — this form sends nothing.', { exact: true })).toHaveCount(0);
    await expect(publicPage.getByRole('group', { name: 'Demo contact form' })).toHaveCount(0);
    await expect(publicPage.getByRole('link', { name: 'hello@example.test' }).first()).toBeVisible();
  } finally {
    await publicPage.close();
    await fixture.owner.close();
  }
});
