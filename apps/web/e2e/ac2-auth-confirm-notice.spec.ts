import { test, expect } from "@playwright/test";

test("AC2: invalid confirmation links show the correct notice", async ({ page }) => {
  await page.goto(`${process.env.BASE_URL}/auth/confirm?token_hash=invalid&type=recovery&next=/update-password`);
  await expect(page).toHaveURL(/\/reset-password\?error=expired/);
  await expect(page.getByText("expired or already used")).toBeVisible();

  await page.goto(`${process.env.BASE_URL}/auth/confirm?token_hash=invalid&type=recovery&next=/admin`);
  await expect(page).toHaveURL(/\/login\?notice=confirm/);
  await expect(page.getByText("Try signing in. If that doesn't work, your link may have expired.")).toBeVisible();
});
