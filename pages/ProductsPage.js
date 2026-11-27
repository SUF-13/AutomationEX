// @ts-check
import { ProductGrid } from './components/ProductGrid';

export class ProductsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.allProductsHeading = page.getByRole('heading', { name: 'All Products' });
    this.searchedProductsHeading = page.getByRole('heading', { name: 'Searched Products' });
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.products = new ProductGrid(page);
  }

  /** @param {string} term */
  async search(term) {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }
}
