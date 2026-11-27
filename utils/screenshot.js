// @ts-check
/**
 * Saves a full-page screenshot in the test's output folder and adds it to the reports.
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').TestInfo} testInfo
 * @param {string} name
 */
export async function attachScreenshot(page, testInfo, name) {
  const path = testInfo.outputPath(`${name}.png`);
  await page.screenshot({ path, fullPage: true, scale: 'css' });
  await testInfo.attach(name, { path, contentType: 'image/png' });
}
