// @ts-check
import { waitForHidden } from '../../utils/waits';

/** The "Added!" popup shown after adding a product to the cart. */
export class CartModal {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.root = page.locator('#cartModal');
    this.continueButton = this.root.getByRole('button', { name: 'Continue Shopping' });
    this.viewCartLink = this.root.getByRole('link', { name: 'View Cart' });
  }

  async continueShopping() {
    await this.continueButton.click();
    // The fading backdrop would swallow the next hover.
    await waitForHidden(this.root);
  }

  async viewCart() {
    await this.viewCartLink.click();
  }
}
