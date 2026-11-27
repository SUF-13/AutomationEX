// @ts-check
import { ProductGrid } from './components/ProductGrid';

export class HomePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.slider = page.locator('#slider');
    this.products = new ProductGrid(page);
  }

  async goto() {
    await this.page.goto('/');
  }
}
