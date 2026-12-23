import { test, expect } from '@playwright/test';
import { base, createBusiness, saveContent } from './preview-fixture';

test.use({ storageState: process.env.WEBLIX_STORAGE_STATE });

test('AC10: the editor opens the saved-content preview and returns to editing', async ({ page }) => {
  const path = await createBusiness(page);
  await saveContent(page, path, 'Saved editor headline', false);
  await page.goto(`${base()}${path}/content`);
  await page.getByRole('link', { name: 'Preview', exact: true }).click();
  await expect(page).toHaveURL(`${base()}${path}/preview`);
  await expect(page.getByRole('heading', { name: 'Saved editor headline' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to editing', exact: true }).click();
  await expect(page).toHaveURL(`${base()}${path}/content`);
});
