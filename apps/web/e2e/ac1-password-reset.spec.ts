import { test, expect } from "@playwright/test";

test("AC1: unknown password reset email gets a neutral message", async ({ page }) => {
  await page.goto(`${process.env.BASE_URL}/reset-password`);
  await page.getByLabel("Email", { exact: true }).fill(`unknown-${Date.now()}@example.com`);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("status")).toContainText("If an account exists for that email");
  await expect(page.getByRole("status")).toContainText("same browser");
});
