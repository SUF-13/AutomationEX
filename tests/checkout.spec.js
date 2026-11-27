// @ts-check
import { readFile } from 'node:fs/promises';
import { test, expect } from '../fixtures/test';
import { registerHooks } from '../hooks/testHooks';
import testData from '../data/testData.json';
import { attachScreenshot } from '../utils/screenshot';

registerHooks();

const ordered = testData.products;
const total = ordered.reduce((sum, product) => sum + product.price, 0);

test('TC12: Download Invoice after purchase order', async ({
  page, homePage, header, cartModal, cartPage, loginPage, signupPage,
  accountStatusPage, checkoutPage, paymentPage, orderPlacedPage, newUser,
}, testInfo) => {
  test.slow(); // Full purchase journey on a public site.
  await test.step('4. Add products to cart', async () => {
    for (const index of ordered.keys()) {
      await homePage.products.addToCart(index);
      await cartModal.continueShopping();
    }
  });
  await test.step('5-6. Open cart', async () => {
    await header.openCart();
    await expect(page).toHaveURL(/\/view_cart$/);
    await expect(cartPage.breadcrumb).toHaveText('Shopping Cart');
  });
  await test.step('7-8. Proceed to checkout, then Register / Login', async () => {
    await cartPage.proceedToCheckout();
    await cartPage.openRegisterLogin();
  });
  await test.step('9. Sign up and create account', async () => {
    await loginPage.signup(newUser);
    await signupPage.fillAccountInformation(newUser);
    await signupPage.subscribeToMailings();
    await signupPage.fillAddressInformation(newUser);
    await signupPage.createAccount();
  });
  await test.step('10. Verify "ACCOUNT CREATED!" and continue', async () => {
    await expect(accountStatusPage.createdHeading).toHaveText(/account created!/i);
    await accountStatusPage.continue();
  });
  await test.step('11. Verify logged in', async () => {
    await expect(header.loggedInAs).toContainText(`Logged in as ${newUser.name}`);
  });
  await test.step('12-13. Open cart and proceed to checkout', async () => {
    await header.openCart();
    await cartPage.proceedToCheckout();
  });
  await test.step('14. Verify address details and order', async () => {
    await expect(checkoutPage.addressHeading).toBeVisible();
    const address = [
      `${newUser.title}. ${newUser.firstname} ${newUser.lastname}`,
      newUser.company,
      newUser.address1,
      newUser.address2,
      `${newUser.city} ${newUser.state} ${newUser.zipcode}`,
      newUser.country,
      newUser.mobile_number,
    ];
    await expect(checkoutPage.deliveryAddressLines).toContainText(address);
    await expect(checkoutPage.billingAddressLines).toContainText(address);

    await expect(checkoutPage.reviewHeading).toBeVisible();
    await expect(checkoutPage.table.row(ordered[0].id).root).toBeVisible();
    for (const product of ordered) {
      const row = checkoutPage.table.row(product.id);
      await expect(row.name).toHaveText(product.name);
      await expect(row.price).toHaveText(`Rs. ${product.price}`);
      await expect(row.quantity).toHaveText('1');
      await expect(row.total).toHaveText(`Rs. ${product.price}`);
    }
    await expect(checkoutPage.totalAmount).toHaveText(`Rs. ${total}`);
  });
  await test.step('15. Add comment and place order', () => checkoutPage.placeOrder(testData.orderComment));
  await test.step('16. Enter payment details', () => paymentPage.fillCard(testData.card));
  await test.step('17-18. Pay and verify success message', async () => {
    await paymentPage.payAndConfirm();
    await expect(paymentPage.successMessage).toBeVisible();
    await expect(paymentPage.successMessage).toHaveText('Your order has been placed successfully!');
    await paymentPage.submitOrder();
    await expect(orderPlacedPage.heading).toHaveText(/order placed!/i);
    await attachScreenshot(page, testInfo, 'order-placed');
  });
  await test.step('19. Download invoice', async () => {
    const download = await orderPlacedPage.downloadInvoice();
    expect(download.suggestedFilename()).toBe('invoice.txt');
    const path = testInfo.outputPath(download.suggestedFilename());
    await download.saveAs(path);
    expect(await readFile(path, 'utf8')).toContain(`Your total purchase amount is ${total}.`);
  });
  await test.step('20. Continue', () => orderPlacedPage.continue());
  await test.step('21-22. Delete account', async () => {
    await header.deleteAccount();
    await expect(accountStatusPage.deletedHeading).toHaveText(/account deleted!/i);
    await accountStatusPage.continue();
    await expect(header.signupLoginLink).toBeVisible();
  });
});
