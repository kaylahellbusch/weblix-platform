import { test, expect } from '@playwright/test';

test('deliberate failure to prove CI goes red', async ({ page }) => {
  await page.goto(`${process.env.BASE_URL}/login`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('CI proof', { timeout: 2000 });
});
