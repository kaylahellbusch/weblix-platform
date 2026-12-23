import { test, expect } from '@playwright/test';
import { base } from './preview-fixture';

test.use({ storageState: process.env.WEBLIX_STORAGE_STATE });

test('AC11: creating a business lands on its content editor', async ({ page }) => {
  const name = `Landing ${crypto.randomUUID().slice(0, 8)} Roofing`;
  await page.goto(`${base()}/admin/businesses/new`);
  await page.getByLabel('Business name', { exact: true }).fill(name);
  await page.getByLabel('Industry', { exact: true }).fill('Roofing');
  await page.getByRole('button', { name: 'Create business', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/businesses\/[\da-f-]+\/content$/);
  await expect(page.getByRole('heading', { name: 'Edit website' })).toBeVisible();
});
