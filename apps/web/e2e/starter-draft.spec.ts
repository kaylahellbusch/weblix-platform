import { join } from 'node:path';
import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { base, createBusiness, saveContent } from './preview-fixture';
import { publicFixture } from './public-site-fixture';

test.use({ storageState: process.env.WEBLIX_STORAGE_STATE });

function screenshotPath(testInfo: TestInfo, name: string) {
  return process.env.PLAYWRIGHT_SCREENSHOT_DIR
    ? join(process.env.PLAYWRIGHT_SCREENSHOT_DIR, `${testInfo.testId}-${name}.png`)
    : testInfo.outputPath(`${name}.png`);
}

async function expectNoHorizontalScroll(page: Page, width: number) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
}

test.describe('starter draft', () => {
  test('reload without saving and leaving through Cancel preserve stored content', async ({ page }) => {
    const name = `Starter Draft Cancel ${crypto.randomUUID().slice(0, 8)}`;
    const path = await createBusiness(page, name);
    const savedHeadline = `${name} saved headline`;
    await saveContent(page, path, savedHeadline, false);

    await page.getByRole('button', { name: 'Start with a draft', exact: true }).click();
    await page.getByRole('checkbox', { name: 'Roof repair', exact: true }).check();
    await page.getByRole('button', { name: 'Confirm draft', exact: true }).click();
    await page.getByRole('button', { name: 'Replace content', exact: true }).click();
    await expect(page.getByLabel('Headline (up to 160 characters)', { exact: true })).toHaveValue('Roofing services in Boise, ID');
    await page.reload();
    await expect(page.getByLabel('Headline (up to 160 characters)', { exact: true })).toHaveValue(savedHeadline);

    await page.getByRole('button', { name: 'Start with a draft', exact: true }).click();
    await page.getByRole('checkbox', { name: 'Roof repair', exact: true }).check();
    await page.getByRole('button', { name: 'Confirm draft', exact: true }).click();
    await page.getByRole('button', { name: 'Replace content', exact: true }).click();
    await expect(page.getByLabel('Headline (up to 160 characters)', { exact: true })).toHaveValue('Roofing services in Boise, ID');
    await page.getByRole('link', { name: 'Cancel', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Discard unsaved changes?' })).toBeVisible();
    await page.getByRole('button', { name: 'Discard changes', exact: true }).click();
    await page.waitForURL(`${base()}${path}`);
    await page.goto(`${base()}${path}/content`);
    await expect(page.getByLabel('Headline (up to 160 characters)', { exact: true })).toHaveValue(savedHeadline);
  });

  test('published content stays unchanged until Save and updates after Save', async ({ browser }) => {
    const fixture = await publicFixture(browser);
    const editor = fixture.page;
    const publicPage = await fixture.owner.newPage();
    await publicPage.goto(fixture.url);
    await expect(publicPage.getByRole('heading', { name: `Published headline ${fixture.slug}` })).toBeVisible();

    await editor.goto(`${base()}${fixture.path}/content`);
    await editor.getByRole('button', { name: 'Start with a draft', exact: true }).click();
    await editor.getByRole('checkbox', { name: 'Roof repair', exact: true }).check();
    await editor.getByRole('button', { name: 'Confirm draft', exact: true }).click();
    await editor.getByRole('button', { name: 'Replace content', exact: true }).click();
    await publicPage.reload();
    await expect(publicPage.getByRole('heading', { name: `Published headline ${fixture.slug}` })).toBeVisible();

    await editor.getByRole('button', { name: 'Save changes', exact: true }).click();
    await expect(editor.getByRole('status')).toHaveText('Website content saved.');
    await publicPage.reload();
    await expect(publicPage.getByRole('heading', { name: 'Roofing services in Boise, ID' })).toBeVisible();
    await publicPage.close();
  });

  test('keyboard-only flow ticks a service, confirms, and saves', async ({ page }) => {
    const name = `Starter Draft Keyboard ${crypto.randomUUID().slice(0, 8)}`;
    await createBusiness(page, name);
    await page.getByRole('button', { name: 'Start with a draft', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Start with a draft' })).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    for (let index = 0; index < 20; index++) await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Confirm draft', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Start with a draft', exact: true })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('status')).toHaveText('Website content saved.');
    await expect(page.getByLabel('Service 1 title (up to 120 characters)', { exact: true })).toHaveValue('Roof repair');
  });

  test('captures panel, confirmation, and filled form at mobile and desktop widths', async ({ page }, testInfo) => {
    const name = `Starter Draft Evidence ${crypto.randomUUID().slice(0, 8)}`;
    const path = await createBusiness(page, name);
    await saveContent(page, path, `${name} saved headline`, false);

    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.getByRole('button', { name: 'Start with a draft', exact: true }).click();
      await page.getByRole('checkbox', { name: 'Roof repair', exact: true }).check();
      await page.screenshot({ path: screenshotPath(testInfo, `panel-${width}`), fullPage: true });
      await expectNoHorizontalScroll(page, width);
      await page.getByRole('button', { name: 'Confirm draft', exact: true }).click();
      await page.screenshot({ path: screenshotPath(testInfo, `confirmation-${width}`), fullPage: true });
      await expectNoHorizontalScroll(page, width);
      await page.getByRole('button', { name: 'Replace content', exact: true }).click();
      await expect(page.locator('.introduction-panel')).toHaveAttribute('open', '');
      await page.screenshot({ path: screenshotPath(testInfo, `filled-form-${width}`), fullPage: true });
      await expectNoHorizontalScroll(page, width);
    }
  });
});
