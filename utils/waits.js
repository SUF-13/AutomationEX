// @ts-check
// Explicit waits. Actions and assertions already auto-wait, bounded by the timeouts in playwright.config.js.
import { expect } from '@playwright/test';

/** @typedef {import('@playwright/test').Locator} Locator */

/** @param {Locator} locator @param {number} [timeout] */
export async function waitForVisible(locator, timeout) {
  await locator.waitFor({ state: 'visible', timeout });
}

/** Also resolves when the element is removed. @param {Locator} locator @param {number} [timeout] */
export async function waitForHidden(locator, timeout) {
  await locator.waitFor({ state: 'hidden', timeout });
}

/**
 * Retries `check` until it stops throwing.
 * @param {() => unknown} check
 * @param {{ timeout?: number, message?: string }} [options]
 */
export async function waitUntil(check, { timeout = 20_000, message } = {}) {
  await expect(check, message).toPass({ timeout });
}
