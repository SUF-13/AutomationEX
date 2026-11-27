// @ts-check
/** @typedef {import('@playwright/test').Page} Page */

const AD_HOSTS = /googlesyndication|doubleclick|fundingchoices|adservice|adtrafficquality/;

/** @param {string} url */
export const isAdUrl = (url) => AD_HOSTS.test(url);

/** Ad and consent overlays on the site intercept clicks. @param {Page} page */
export async function blockAds(page) {
  await page.route(AD_HOSTS, (route) => route.abort());
}

/**
 * Runs `trigger`, answers the native alert, confirm or prompt it opens, and returns the dialog's message.
 * @param {Page} page
 * @param {() => Promise<unknown>} trigger
 * @param {{ accept?: boolean, promptText?: string }} [options]
 */
export async function handleDialog(page, trigger, { accept = true, promptText } = {}) {
  const handled = page.waitForEvent('dialog').then(async (dialog) => {
    const message = dialog.message();
    await (accept ? dialog.accept(promptText) : dialog.dismiss());
    return message;
  });
  const [message] = await Promise.all([handled, trigger()]);
  return message;
}
