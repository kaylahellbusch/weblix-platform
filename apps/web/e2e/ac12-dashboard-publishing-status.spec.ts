import { test, expect } from '@playwright/test';
import { base, createBusiness } from './preview-fixture';

test.use({ storageState: process.env.WEBLIX_STORAGE_STATE });

test('AC12: dashboard cards distinguish drafts from reachable published sites', async ({ page }) => {
  const name = `Dashboard ${crypto.randomUUID().slice(0, 8)} Roofing`;
  const path = await createBusiness(page, name);
  await page.goto(`${base()}/admin`);
  const card = page.locator('li.business-card').filter({ hasText: name });
  await expect(card.getByText('Draft', { exact: true })).toBeVisible();

  const slug = `dashboard-${crypto.randomUUID().slice(0, 8)}`;
  await page.goto(`${base()}${path}`);
  await page.getByLabel('Subdomain', { exact: true }).fill(slug);
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Unpublish', exact: true })).toBeVisible();
  await page.goto(`${base()}/admin`);
  await expect(card.getByText('Published', { exact: true })).toBeVisible();
});
