// @ts-check
export class OrderPlacedPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.heading = page.getByTestId('order-placed');
    this.downloadInvoiceLink = page.getByRole('link', { name: 'Download Invoice' });
    this.continueButton = page.getByTestId('continue-button');
  }

  async downloadInvoice() {
    const download = this.page.waitForEvent('download');
    await this.downloadInvoiceLink.click();
    return download;
  }

  async continue() {
    await this.continueButton.click();
  }
}
