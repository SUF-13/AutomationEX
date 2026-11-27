// @ts-check
/**
 * Opens a path under `baseURL`, failing with the status code when the site does not serve the page.
 * @param {import('@playwright/test').Page} page
 * @param {string} path
 */
export async function navigate(page, path) {
  const response = await page.goto(path);
  if (!response?.ok()) throw new Error(`GET ${path} returned HTTP ${response?.status()}`);
}
