import { test, expect } from "@playwright/test";

test("AC1: signed-out entry, reload and reset restore synthetic state without storage", async ({ page }) => {
  await page.goto(`${process.env.BASE_URL}/`);
  await page.getByRole("link", { name: "Try demo", exact: true }).first().click();
  await expect(page).toHaveURL(`${process.env.BASE_URL}/demo`);
  await expect(page.getByRole("heading", { name: "Your businesses" })).toBeVisible();
  await expect(page.getByText("Reload restores the current page’s initial state.", { exact: false })).toBeVisible();
  await expect(page.getByText("Reset demo returns to the business grid", { exact: false })).toBeVisible();
  const storage = await page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }));
  await page.getByRole("button", { name: "Compact", exact: true }).click();
  await page.getByRole("searchbox").fill("No such business");
  await page.reload();
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(page.getByRole("button", { name: "Grid", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Try CSV review" }).click();
  await page.getByLabel("CSV text", { exact: true }).fill("name,industry\nVisitor text,Test");
  await page.getByRole("button", { name: "Review CSV", exact: true }).click();
  await page.reload();
  await expect(page.getByLabel("CSV text", { exact: true })).not.toHaveValue(/Visitor text/);
  await expect(page.getByRole("region", { name: "CSV review" })).toHaveCount(0);
  await page.getByLabel("CSV text", { exact: true }).fill("temporary");
  await page.getByRole("link", { name: "Reset demo", exact: true }).click();
  await expect(page.getByRole("button", { name: "Grid", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Try CSV review" }).click();
  await expect(page.getByLabel("CSV text", { exact: true })).not.toHaveValue("temporary");
  expect(await page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }))).toEqual(storage);
});
