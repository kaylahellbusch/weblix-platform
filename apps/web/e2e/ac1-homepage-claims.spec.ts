import { test, expect } from '@playwright/test';

test('AC1: homepage describes private preview and hosted publishing status without signup CTA', async ({ page }) => {
  if (!process.env.BASE_URL) throw new Error('BASE_URL is required');
  await page.goto(process.env.BASE_URL);

  await expect(page.getByText(
    'Owners can privately preview a roofing website from saved content. Publishing to business subdomains is built but not turned on for this site yet.',
    { exact: true },
  )).toBeVisible();
  await expect(page.getByText(/rendering|live preview|not available yet/i)).toHaveCount(0);
  await expect(page.getByRole('link', { name: /sign up|create account|get started/i })).toHaveCount(0);
});
