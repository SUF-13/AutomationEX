// @ts-check
/** Product table, shared by the cart and checkout pages. */
export class CartTable {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.root = page.locator('#cart_info');
    this.names = this.root.locator('.cart_description h4');
  }

  /** @param {number} productId */
  row(productId) {
    const root = this.root.locator(`#product-${productId}`);
    return {
      root,
      name: root.locator('.cart_description h4'),
      price: root.locator('.cart_price'),
      quantity: root.locator('.cart_quantity'),
      total: root.locator('.cart_total'),
      deleteButton: root.locator('.cart_quantity_delete'),
    };
  }
}
