// @ts-check
import { CartTable } from './components/CartTable';

export class CartPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.breadcrumb = page.locator('.breadcrumbs .active');
    this.table = new CartTable(page);
    this.proceedToCheckoutButton = page.getByText('Proceed To Checkout');
    // Popup shown to visitors who are not logged in.
    this.registerLoginLink = page.locator('#checkoutModal').getByRole('link', { name: 'Register / Login' });
  }

  /** @param {number} productId */
  async removeProduct(productId) {
    await this.table.row(productId).deleteButton.click();
  }

  async proceedToCheckout() {
    await this.proceedToCheckoutButton.click();
  }

  async openRegisterLogin() {
    await this.registerLoginLink.click();
  }
}
