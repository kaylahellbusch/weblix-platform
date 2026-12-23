import { test, expect } from '@playwright/test';
import { base, createBusiness } from './preview-fixture';

test.use({ storageState: process.env.WEBLIX_STORAGE_STATE });

test('brand color saves through the editor and appears in private preview', async ({ page }) => {
  const path = await createBusiness(page, `Brand Color ${crypto.randomUUID().slice(0, 8)}`);
  await page.setViewportSize({ width: 375, height: 900 });
  await page.getByRole('radio', { name: 'Plum' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeEnabled();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('status')).toHaveText('Website content saved.');
  await page.goto(`${base()}${path}/preview`);
  await expect(page.locator('article.granite-preview')).toHaveCSS('--brand-color', /#6b21a8|rgb\(107, 33, 168\)/i);
  await expect(page.getByRole('link', { name: 'Contact us' })).toHaveCSS('background-color', 'rgb(107, 33, 168)');
  await expect(page.locator('article.granite-preview')).toHaveCount(1);
});
