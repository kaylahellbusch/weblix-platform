import { test, expect } from '@playwright/test';
import { publicFixture } from './public-site-fixture';

test.use({ storageState: process.env.WEBLIX_STORAGE_STATE });

test('published site sends a contact message to the owner inbox', async ({ browser }) => {
  const fixture = await publicFixture(browser);
  const visitor = await browser.newPage();
  try {
    await visitor.goto(fixture.url);
    await expect(visitor.getByRole('heading', { name: 'Send us a message', exact: true })).toBeVisible();
    const honeypot = visitor.getByLabel('Leave this blank', { exact: true });
    await expect(honeypot).toHaveCount(1);
    const honeypotBox = await honeypot.locator('xpath=ancestor::label[1]').boundingBox();
    expect(honeypotBox?.width).toBeLessThanOrEqual(1);
    expect(honeypotBox?.height).toBeLessThanOrEqual(1);
    await expect(visitor.getByLabel('Email', { exact: true })).toHaveCSS('border-top-width', '1px');
    await expect(visitor.locator('form').filter({ has: visitor.getByRole('heading', { name: 'Send us a message' }) })).toHaveCSS('display', 'grid');
    await visitor.getByLabel('Name', { exact: true }).fill('Synthetic Visitor');
    await visitor.getByLabel('Email', { exact: true }).fill('visitor@example.test');
    await visitor.getByLabel('Message', { exact: true }).fill('Please call about a roof estimate.');
    await visitor.getByRole('button', { name: 'Send message', exact: true }).click();
    await expect(visitor.getByRole('status')).toHaveText('Thanks — your message was sent.');

    await fixture.page.goto(`${fixture.page.url().split('/admin/')[0]}${fixture.path}/messages`);
    await expect(fixture.page.getByText('Synthetic Visitor', { exact: true })).toBeVisible();
    await expect(fixture.page.getByText('Please call about a roof estimate.', { exact: true })).toBeVisible();
    await fixture.page.getByRole('button', { name: 'Mark read', exact: true }).click();
    await expect(fixture.page.getByText('Read', { exact: true })).toBeVisible();
  } finally {
    await visitor.close();
    await fixture.owner.close();
  }
});
