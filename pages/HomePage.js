// @ts-check
import { ProductGrid } from './components/ProductGrid';
import { navigate } from '../utils/navigation';

export class HomePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.slider = page.locator('#slider');
    this.products = new ProductGrid(page);
  }

  async goto() {
    await navigate(this.page, '/');
  }
}
