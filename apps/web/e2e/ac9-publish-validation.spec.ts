import { test, expect } from '@playwright/test';
import { base, createBusiness } from './preview-fixture';

test.use({ storageState: process.env.WEBLIX_STORAGE_STATE });

test('AC9: details publish validation covers missing, invalid, and taken subdomains', async ({ page }) => {
  const first = await createBusiness(page, `First ${crypto.randomUUID().slice(0, 8)} Roofing`);
  await page.goto(`${base()}${first}`);
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByText('Enter a subdomain before publishing.')).toBeVisible();

  await page.getByLabel('Subdomain', { exact: true }).fill('Bad-name');
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByText(/Use lowercase letters/)).toBeVisible();

  const taken = `taken-${crypto.randomUUID().slice(0, 8)}`;
  await page.getByLabel('Subdomain', { exact: true }).fill(taken);
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Unpublish', exact: true })).toBeVisible();

  const second = await createBusiness(page, `Second ${crypto.randomUUID().slice(0, 8)} Roofing`);
  await page.goto(`${base()}${second}`);
  await page.getByLabel('Subdomain', { exact: true }).fill(taken);
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByText('This subdomain is already in use. Choose another one.')).toBeVisible();
});
