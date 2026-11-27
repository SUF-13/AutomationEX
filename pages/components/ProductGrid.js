// @ts-check
/** Product cards, shown on the home and products pages. */
export class ProductGrid {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.cards = page.locator('.features_items .product-image-wrapper');
    this.names = page.locator('.features_items .productinfo p');
  }

  /** @param {number} index zero-based card position */
  async viewProduct(index) {
    await this.cards.nth(index).getByRole('link', { name: 'View Product' }).click();
  }

  /** Hovers the card and clicks the button on the overlay. @param {number} index */
  async addToCart(index) {
    const card = this.cards.nth(index);
    await card.hover();
    await card.locator('.product-overlay .add-to-cart').click();
  }
}
