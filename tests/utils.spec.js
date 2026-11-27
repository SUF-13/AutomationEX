// @ts-check
// Checks the shared utilities against local markup, so no hooks and no visit to the site.
import { test, expect } from '@playwright/test';
import testCases from '../data/api/testCases.json';
import { expectResponse } from '../utils/api';
import { handleDialog } from '../utils/popups';
import { attachScreenshot } from '../utils/screenshot';
import { waitForHidden, waitForVisible, waitUntil } from '../utils/waits';

test('waits follow an element appearing and disappearing', async ({ page }) => {
  await page.setContent('<p hidden>ready</p>');
  const text = page.getByText('ready');

  await page.evaluate(() => setTimeout(() => document.querySelector('p')?.removeAttribute('hidden'), 200));
  await waitForVisible(text);
  expect(await text.isVisible()).toBe(true);

  await page.evaluate(() => setTimeout(() => document.querySelector('p')?.remove(), 200));
  await waitForHidden(text);
  expect(await text.count()).toBe(0);
});

test('waitUntil retries until the check passes', async () => {
  let attempts = 0;
  await waitUntil(() => expect(++attempts).toBe(3));
  expect(attempts).toBe(3);
});

test('handleDialog accepts and dismisses native dialogs', async ({ page }) => {
  await page.setContent(`<button onclick="this.textContent = confirm('Proceed?')">Ask</button>`);
  const button = page.getByRole('button');

  expect(await handleDialog(page, () => button.click())).toBe('Proceed?');
  await expect(button).toHaveText('true');

  await handleDialog(page, () => button.click(), { accept: false });
  await expect(button).toHaveText('false');
});

test('expectResponse accepts a good API response and rejects bad ones', () => {
  const good = { status: 200, headers: testCases.defaults.headers, durationMs: 10, body: { responseCode: 200, message: 'ok' } };
  const expected = { responseCode: 200, schema: 'message' };
  expectResponse(good, expected);

  const bad = {
    'HTTP status': { ...good, status: 503 },
    headers: { ...good, headers: {} },
    'response time': { ...good, durationMs: 60_000 },
    responseCode: { ...good, body: { responseCode: 400, message: 'ok' } },
    schema: { ...good, body: { responseCode: 200 } },
  };
  for (const [reason, result] of Object.entries(bad)) {
    expect(() => expectResponse(result, expected), reason).toThrow();
  }
});

test('attachScreenshot adds a PNG to the report', async ({ page }, testInfo) => {
  await page.setContent('<h1>Screenshot</h1>');
  await attachScreenshot(page, testInfo, 'sample');
  expect(testInfo.attachments.at(-1)).toMatchObject({ name: 'sample', contentType: 'image/png' });
});
