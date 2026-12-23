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

test('published site preserves a rate-limited message and directs the visitor to business contacts', async ({ browser }) => {
  const fixture = await publicFixture(browser);
  const visitor = await browser.newPage();
  try {
    await visitor.goto(fixture.url);
    await expect(visitor.getByRole('heading', { name: 'Send us a message', exact: true })).toBeVisible();

    for (let index = 1; index <= 5; index += 1) {
      await visitor.getByLabel('Name', { exact: true }).fill(`Synthetic Visitor ${index}`);
      await visitor.getByLabel('Email', { exact: true }).fill(`visitor${index}@example.test`);
      await visitor.getByLabel('Message', { exact: true }).fill(`Synthetic message ${index}`);
      await visitor.getByRole('button', { name: 'Send message', exact: true }).click();
      await expect(visitor.getByRole('status')).toHaveText('Thanks — your message was sent.');
      await visitor.reload();
    }

    const finalValues = {
      name: 'Synthetic Visitor 6',
      phone: '(208) 555-0166',
      email: 'visitor6@example.test',
      message: 'Synthetic message 6',
    };
    await visitor.getByLabel('Name', { exact: true }).fill(finalValues.name);
    await visitor.getByLabel('Phone', { exact: true }).fill(finalValues.phone);
    await visitor.getByLabel('Email', { exact: true }).fill(finalValues.email);
    await visitor.getByLabel('Message', { exact: true }).fill(finalValues.message);
    await visitor.getByRole('button', { name: 'Send message', exact: true }).click();

    await expect(visitor.locator('#contact').getByRole('alert')).toHaveText("We couldn't send your message. Please call (208) 555-0100 or email hello@example.test.");
    await expect(visitor.getByRole('status')).toHaveCount(0);
    for (const [label, value] of Object.entries(finalValues)) {
      const field = label === 'message'
        ? visitor.locator('#contact textarea[name="message"]')
        : visitor.getByLabel(label[0].toUpperCase() + label.slice(1), { exact: true });
      await expect(field).toHaveValue(value);
    }

    await fixture.page.goto(`${fixture.page.url().split('/admin/')[0]}${fixture.path}/messages`);
    await expect(fixture.page.getByRole('article')).toHaveCount(5);
  } finally {
    await visitor.close();
    await fixture.owner.close();
  }
});
