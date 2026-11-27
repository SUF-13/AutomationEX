// @ts-check
export class ProductDetailPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    const info = page.locator('.product-information');
    this.name = info.getByRole('heading');
    this.category = info.locator('p', { hasText: 'Category:' });
    this.price = info.locator('span > span');
    this.availability = info.locator('p', { hasText: 'Availability:' });
    this.condition = info.locator('p', { hasText: 'Condition:' });
    this.brand = info.locator('p', { hasText: 'Brand:' });
    this.quantityInput = info.locator('#quantity');
    this.addToCartButton = info.getByRole('button', { name: 'Add to cart' });
  }

  /** @param {number} quantity */
  async setQuantity(quantity) {
    await this.quantityInput.fill(String(quantity));
  }

  async addToCart() {
    await this.addToCartButton.click();
  }
}
