import { test, expect } from "@playwright/test";

test("AC3: demo interactions issue no mutations or privileged API calls", async ({ page }) => {
  const prohibited: string[] = [];
  page.on("request", request => {
    const url = new URL(request.url());
    if (request.method() !== "GET" || /supabase|\/rest\/v1|\/api\/|\/admin/.test(url.href)) prohibited.push(`${request.method()} ${url.pathname}`);
  });
  await page.goto(`${process.env.BASE_URL}/demo`);
  await expect(page.getByRole("heading", { name: "Your businesses" })).toBeVisible();
  await page.getByRole("button", { name: "Compact", exact: true }).click();
  await page.getByRole("link", { name: "View content example for Juniper Flower Studio" }).click();
  await expect(page.getByRole("button", { name: /save|publish|confirm/i })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /preview/i })).toHaveCount(0);
  await page.getByRole("link", { name: /Back to Businesses/ }).last().click();
  await page.getByRole("link", { name: "Try CSV review", exact: true }).click();
  await page.getByLabel("CSV text", { exact: true }).fill('name,industry,email\n<script>alert(1)</script>,Test,hello@synthetic.example');
  await page.getByRole("button", { name: "Review CSV", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("1 valid, 0 invalid, 0 duplicate");
  await expect(page.getByRole("cell", { name: "<script>alert(1)</script>", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /save|publish|confirm/i })).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("nothing has been imported");
  expect(prohibited).toEqual([]);
});
