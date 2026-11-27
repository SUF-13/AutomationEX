// @ts-check
/**
 * Adds a full-page screenshot to the test's entry in the reports.
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').TestInfo} testInfo
 * @param {string} name
 */
export async function attachScreenshot(page, testInfo, name) {
  const body = await page.screenshot({ fullPage: true, scale: 'css' });
  await testInfo.attach(name, { body, contentType: 'image/png' });
}
