import { test, expect } from "@playwright/test";

test("AC5: signup is invite-only unless enabled", async ({ page }) => {
  await page.goto(`${process.env.BASE_URL}/signup`);
  if (process.env.SIGNUP_ENABLED === "true") {
    await expect(page.getByLabel("Email", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Create account" })).toBeVisible();
  } else {
    await expect(page.getByText("Account creation is invite-only.")).toBeVisible();
    await expect(page.getByLabel("Email", { exact: true })).toHaveCount(0);
  }
});
