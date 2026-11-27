// @ts-check
import { test, expect, openHomePage } from '../fixtures/test';
import testData from '../data/testData.json';

const [first, second] = testData.products;
const { term, results } = testData.search;

test('TC8: Add Products in Cart', async ({ homePage, header, productsPage, cartModal, cartPage }) => {
  await openHomePage(homePage);

  await test.step('4. Open Products', () => header.openProducts());
  await test.step('5-6. Add first product and continue shopping', async () => {
    await productsPage.products.addToCart(0);
    await cartModal.continueShopping();
  });
  await test.step('7-8. Add second product and view cart', async () => {
    await productsPage.products.addToCart(1);
    await cartModal.viewCart();
  });
  await test.step('9-10. Verify products, prices, quantity and total', async () => {
    await expect(cartPage.table.names).toHaveText([first.name, second.name]);
    for (const product of [first, second]) {
      const row = cartPage.table.row(product.id);
      await expect(row.price).toHaveText(`Rs. ${product.price}`);
      await expect(row.quantity).toHaveText('1');
      await expect(row.total).toHaveText(`Rs. ${product.price}`);
    }
  });
});

test('TC9: Verify Product quantity in Cart', async ({ page, homePage, productDetailPage, cartModal, cartPage }) => {
  const quantity = 4;
  await openHomePage(homePage);

  await test.step('4-5. Open a product from the home page', async () => {
    await homePage.products.viewProduct(0);
    await expect(page).toHaveURL(new RegExp(`/product_details/${first.id}$`));
    await expect(productDetailPage.name).toHaveText(first.name);
  });
  await test.step('6-7. Set quantity to 4 and add to cart', async () => {
    await productDetailPage.setQuantity(quantity);
    await productDetailPage.addToCart();
  });
  await test.step('8. View cart', () => cartModal.viewCart());
  await test.step('9. Verify exact quantity', async () => {
    const row = cartPage.table.row(first.id);
    await expect(row.name).toHaveText(first.name);
    await expect(row.quantity).toHaveText(String(quantity));
    await expect(row.total).toHaveText(`Rs. ${first.price * quantity}`);
  });
});

test('TC10: Remove Products From Cart', async ({ page, homePage, header, cartModal, cartPage }) => {
  await openHomePage(homePage);

  await test.step('4. Add products to cart', async () => {
    for (const index of [0, 1]) {
      await homePage.products.addToCart(index);
      await cartModal.continueShopping();
    }
  });
  await test.step('5-6. Open cart', async () => {
    await header.openCart();
    await expect(page).toHaveURL(/\/view_cart$/);
    await expect(cartPage.breadcrumb).toHaveText('Shopping Cart');
    await expect(cartPage.table.names).toHaveText([first.name, second.name]);
  });
  await test.step('7-8. Remove one product', async () => {
    await cartPage.removeProduct(first.id);
    await expect(cartPage.table.row(first.id).root).toHaveCount(0);
    await expect(cartPage.table.names).toHaveText([second.name]);
  });
});

test('TC11: Search Products and Verify Cart After Login', async ({ page, homePage, header, productsPage, cartModal, cartPage, loginPage, account }) => {
  await test.step('2. Navigate to the home page', () => homePage.goto());
  await test.step('3-4. Open ALL PRODUCTS page', async () => {
    await header.openProducts();
    await expect(page).toHaveURL(/\/products$/);
    await expect(productsPage.allProductsHeading).toBeVisible();
  });
  await test.step('5-7. Search and verify results', async () => {
    await productsPage.search(term);
    await expect(productsPage.searchedProductsHeading).toBeVisible();
    await expect(productsPage.products.names).toHaveText(results);
  });
  await test.step('8. Add the searched products to cart', async () => {
    for (const index of results.keys()) {
      await productsPage.products.addToCart(index);
      await cartModal.continueShopping();
    }
  });
  await test.step('9. Products are visible in cart', async () => {
    await header.openCart();
    await expect(cartPage.table.names).toHaveText(results);
  });
  await test.step('10. Log in', async () => {
    await header.openSignupLogin();
    await loginPage.login(account);
    await expect(header.loggedInAs).toContainText(`Logged in as ${account.name}`);
  });
  await test.step('11-12. Products are still in cart', async () => {
    await header.openCart();
    await expect(cartPage.table.names).toHaveText(results);
  });
});
