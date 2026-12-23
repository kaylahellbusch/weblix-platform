import { test, expect } from '@playwright/test';
import { base, createBusiness, saveContent } from './preview-fixture';
import { expectMissing } from './public-site-fixture';

test.use({ storageState: process.env.WEBLIX_STORAGE_STATE });

test('AC8: details can publish, view the public site, and unpublish without leaving details', async ({ page }) => {
  const path = await createBusiness(page);
  await saveContent(page, path, 'Details publishing headline', false);
  const slug = `details-${crypto.randomUUID().slice(0, 8)}`;
  const publicUrl = new URL(base());
  publicUrl.hostname = `${slug}.localhost`;

  await page.goto(`${base()}${path}`);
  await page.getByLabel('Subdomain', { exact: true }).fill(slug);
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Unpublish', exact: true })).toBeVisible();
  await expect(page).toHaveURL(`${base()}${path}`);
  await expect(page.getByRole('link', { name: 'View site', exact: true })).toHaveAttribute('href', publicUrl.origin);

  await page.goto(publicUrl.toString());
  await expect(page.getByRole('heading', { name: 'Details publishing headline' })).toBeVisible();

  await page.goto(`${base()}${path}`);
  await page.getByRole('button', { name: 'Unpublish', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Publish', exact: true })).toBeVisible();
  await expect(page).toHaveURL(`${base()}${path}`);
  await expectMissing(page, publicUrl.toString(), 'Details publishing headline');
});
