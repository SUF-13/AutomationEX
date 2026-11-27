// @ts-check
export class PaymentPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.form = page.locator('#payment-form');
    this.nameOnCard = page.getByTestId('name-on-card');
    this.cardNumber = page.getByTestId('card-number');
    this.cvc = page.getByTestId('cvc');
    this.expiryMonth = page.getByTestId('expiry-month');
    this.expiryYear = page.getByTestId('expiry-year');
    this.payButton = page.getByTestId('pay-button');
    this.successMessage = page.locator('#success_message');
  }

  /** @param {typeof import('../data/testData.json')['card']} card */
  async fillCard(card) {
    await this.nameOnCard.fill(card.name);
    await this.cardNumber.fill(card.number);
    await this.cvc.fill(card.cvc);
    await this.expiryMonth.fill(card.expiryMonth);
    await this.expiryYear.fill(card.expiryYear);
  }

  /**
   * Clicks "Pay and Confirm Order" but stays on the page: the success message
   * otherwise vanishes as soon as the form navigates away. Follow with `submitOrder`.
   */
  async payAndConfirm() {
    await this.form.evaluate((form) => form.addEventListener('submit', (event) => event.preventDefault(), { once: true }));
    await this.payButton.click();
  }

  async submitOrder() {
    // The pay button has id="submit", which shadows form.submit().
    await this.form.evaluate((form) => HTMLFormElement.prototype.submit.call(form));
  }
}
