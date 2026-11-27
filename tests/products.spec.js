// @ts-check
import { test, expect, openHomePage } from '../fixtures/test';
import testData from '../data/testData.json';

const [product] = testData.products;
const { term, results } = testData.search;

test('TC6: Verify All Products and product detail page', async ({ page, homePage, header, productsPage, productDetailPage }) => {
  await openHomePage(homePage);

  await test.step('4-5. Open ALL PRODUCTS page', async () => {
    await header.openProducts();
    await expect(page).toHaveURL(/\/products$/);
    await expect(productsPage.allProductsHeading).toBeVisible();
  });
  await test.step('6. Products list is visible', async () => {
    await expect(productsPage.products.cards.first()).toBeVisible();
  });
  await test.step('7-8. View first product', async () => {
    await productsPage.products.viewProduct(0);
    await expect(page).toHaveURL(new RegExp(`/product_details/${product.id}$`));
  });
  await test.step('9. Verify product details', async () => {
    await expect(productDetailPage.name).toHaveText(product.name);
    await expect(productDetailPage.category).toHaveText(`Category: ${product.category}`);
    await expect(productDetailPage.price).toHaveText(`Rs. ${product.price}`);
    await expect(productDetailPage.availability).toHaveText(`Availability: ${product.availability}`);
    await expect(productDetailPage.condition).toHaveText(`Condition: ${product.condition}`);
    await expect(productDetailPage.brand).toHaveText(`Brand: ${product.brand}`);
  });
});

test('TC7: Search Product', async ({ page, homePage, header, productsPage }) => {
  await openHomePage(homePage);

  await test.step('4-5. Open ALL PRODUCTS page', async () => {
    await header.openProducts();
    await expect(page).toHaveURL(/\/products$/);
    await expect(productsPage.allProductsHeading).toBeVisible();
  });
  await test.step('6-7. Search and verify "SEARCHED PRODUCTS"', async () => {
    await productsPage.search(term);
    await expect(productsPage.searchedProductsHeading).toBeVisible();
  });
  await test.step('8. All related products are visible', async () => {
    await expect(productsPage.products.names).toHaveText(results);
    for (const card of await productsPage.products.cards.all()) {
      await expect(card).toBeVisible();
    }
  });
});
