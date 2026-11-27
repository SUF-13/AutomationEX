// @ts-check
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from '../fixtures/test';
import { attachScreenshot } from '../utils/screenshot';

/**
 * Call once at the top of each spec file. Hooks declared at the top level of a shared file
 * would only attach to the first spec that imports it.
 * Playwright's own fixtures launch and close the browser, so no hook does that.
 */
export function registerHooks() {
  test.beforeAll(({ browser, browserName }) => {
    console.log(`[suite start] ${path.basename(test.info().file)} on ${browserName} ${browser.version()}`);
  });

  // Steps 1-3 of the test cases.
  test.beforeEach(async ({ page, homePage, logger }) => {
    logger.log(`TEST START ${test.info().title}`);
    await test.step('Navigate to the home page', () => homePage.goto());
    await test.step('Verify home page is visible', async () => {
      await expect(page).toHaveTitle('Automation Exercise');
      await expect(homePage.slider).toBeVisible();
    });
  });

  test.afterEach(async ({ page, logger }) => {
    const testInfo = test.info();
    if (testInfo.status !== testInfo.expectedStatus) {
      logger.log(`TEST FAILED on ${page.url()}`);
      // A broken page must not replace the test's own error with a screenshot error.
      await attachScreenshot(page, testInfo, 'failure-screenshot').catch((error) =>
        logger.log(`Screenshot failed: ${error.message}`),
      );
    }
    logger.log(`TEST END ${testInfo.status} after ${testInfo.duration} ms`);
    // Written to a file, not only into the report, so CI can archive it by name.
    const logPath = testInfo.outputPath('execution.log');
    await writeFile(logPath, logger.text());
    await testInfo.attach('execution.log', { path: logPath, contentType: 'text/plain' });
  });

  test.afterAll(({ browserName }) => {
    console.log(`[suite end] ${path.basename(test.info().file)} on ${browserName}`);
  });
}
