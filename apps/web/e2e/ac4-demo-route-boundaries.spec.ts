import { test, expect } from "@playwright/test";

test("AC4: crafted demo URLs do not select private records or unlock protected routes", async ({ page, request }) => {
  await page.goto(`${process.env.BASE_URL}/demo?businessId=00000000-0000-4000-8000-000000000001&owner_id=other`);
  await expect(page.locator(".business-card")).toHaveCount(3);
  for (const path of ["/demo/businesses/00000000-0000-4000-8000-000000000001", "/demo/businesses/juniper/settings", "/demo/businesses/juniper/preview", "/demo/businesses/juniper/content/edit"]) {
    const response = await request.get(`${process.env.BASE_URL}${path}`);
    expect(response.status()).toBe(404);
  }
  const response = await request.post(`${process.env.BASE_URL}/demo/csv`, { data: { businessId: "private", content: { headline: "crafted" }, confirm: true } });
  expect(response.status()).toBe(405);
  for (const path of ["/admin", "/admin/businesses/00000000-0000-4000-8000-000000000001/content"]) {
    await page.goto(`${process.env.BASE_URL}${path}?demo=true`);
    await expect(page).toHaveURL(/\/login/);
  }
});
