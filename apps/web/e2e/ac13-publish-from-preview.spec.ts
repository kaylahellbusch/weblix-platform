import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import path from 'node:path';
import { base, createBusiness } from './preview-fixture';

test.use({ storageState: process.env.WEBLIX_STORAGE_STATE });

test('AC13: publishing controls work from Details and the preview bar', async ({ page }, testInfo) => {
  const name = `Preview publishing ${crypto.randomUUID().slice(0, 8)} Roofing`;
  const businessPath = await createBusiness(page, name);
  const slug = `preview-${crypto.randomUUID().slice(0, 8)}`;

  await page.goto(`${base()}${businessPath}`);
  await page.getByLabel('Subdomain', { exact: true }).fill(slug);
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Unpublish', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Unpublish', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Publish', exact: true })).toBeVisible();

  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto(`${base()}${businessPath}/preview`);
  const previewBar = page.locator('.preview-status-bar');
  const publicUrl = new URL(base());
  publicUrl.hostname = `${slug}.localhost`;
  await expect(previewBar).toContainText(publicUrl.host);
  const screenshotPath = process.env.PLAYWRIGHT_SCREENSHOT_DIR
    ? path.join(process.env.PLAYWRIGHT_SCREENSHOT_DIR, 'preview-draft-address-375.png')
    : testInfo.outputPath('preview-draft-address-375.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });

  const draftAxe = await new AxeBuilder({ page }).include('.preview-status-bar').analyze();
  expect(draftAxe.violations.filter(violation => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);

  await page.goto(`${base()}${businessPath}`);
  const websiteCard = page.locator('.website-status-card');
  await expect(websiteCard).toBeVisible();
  const detailsAxe = await new AxeBuilder({ page }).include('.website-status-card').analyze();
  expect(detailsAxe.violations.filter(violation => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);

  await page.goto(`${base()}${businessPath}/preview`);
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Unpublish', exact: true })).toBeVisible();
  await expect(page).toHaveURL(`${base()}${businessPath}/preview`);
  await expect(page.getByRole('link', { name: 'View site', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Unpublish', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Publish', exact: true })).toBeVisible();
});
