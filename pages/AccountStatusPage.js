// @ts-check
/** "Account Created!" and "Account Deleted!" confirmation pages. */
export class AccountStatusPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.createdHeading = page.getByTestId('account-created');
    this.deletedHeading = page.getByTestId('account-deleted');
    this.continueButton = page.getByTestId('continue-button');
  }

  async continue() {
    await this.continueButton.click();
  }
}
