// @ts-check
import { CartTable } from './components/CartTable';

export class CheckoutPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.addressHeading = page.getByRole('heading', { name: 'Address Details' });
    this.reviewHeading = page.getByRole('heading', { name: 'Review Your Order' });
    this.deliveryAddressLines = page.locator('#address_delivery li');
    this.billingAddressLines = page.locator('#address_invoice li');
    this.table = new CartTable(page);
    this.totalAmount = this.table.root.locator('tr', { hasText: 'Total Amount' }).locator('.cart_total_price');
    this.commentInput = page.locator('textarea[name="message"]');
    this.placeOrderLink = page.getByRole('link', { name: 'Place Order' });
  }

  /** @param {string} comment */
  async placeOrder(comment) {
    await this.commentInput.fill(comment);
    await this.placeOrderLink.click();
  }
}
