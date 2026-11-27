// @ts-check
import { isAdUrl } from './popups';

/**
 * Timestamped log of one test: what the test records plus what happens in the browser.
 * @param {import('@playwright/test').Page} page
 * @param {string} baseURL only failed responses from this site are logged
 */
export function createLogger(page, baseURL) {
  /** @type {string[]} */
  const lines = [];
  /** @param {string} message */
  const log = (message) => lines.push(`${new Date().toISOString()} ${message}`);

  page.on('framenavigated', (frame) => {
    if (frame === page.mainFrame()) log(`NAVIGATED ${frame.url()}`);
  });
  page.on('console', (message) => {
    // Blocked ads would otherwise fill the log with load errors.
    if (message.type() === 'error' && !isAdUrl(message.location().url)) log(`CONSOLE ERROR ${message.text()}`);
  });
  page.on('pageerror', (error) => log(`PAGE ERROR ${error.message}`));
  page.on('response', (response) => {
    if (response.status() >= 400 && response.url().startsWith(baseURL)) {
      log(`HTTP ${response.status()} ${response.request().method()} ${response.url()}`);
    }
  });

  return { log, text: () => lines.join('\n') };
}
