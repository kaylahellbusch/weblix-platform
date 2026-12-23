import { test, expect } from "@playwright/test";

test("AC3: signed-out update password redirects to login", async ({ page }) => {
  await page.goto(`${process.env.BASE_URL}/update-password`);
  await expect(page).toHaveURL(/\/login/);
});
