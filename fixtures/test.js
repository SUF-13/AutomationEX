// @ts-check
import { test as base, expect } from '@playwright/test';
import { Header } from '../pages/components/Header';
import { CartModal } from '../pages/components/CartModal';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { SignupPage } from '../pages/SignupPage';
import { AccountStatusPage } from '../pages/AccountStatusPage';
import { ProductsPage } from '../pages/ProductsPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { PaymentPage } from '../pages/PaymentPage';
import { OrderPlacedPage } from '../pages/OrderPlacedPage';
import { buildUser, createAccount, deleteAccount } from '../utils/account';

const AD_HOSTS = /googlesyndication|doubleclick|fundingchoices|adservice|adtrafficquality/;

/**
 * @template T
 * @param {new (page: import('@playwright/test').Page) => T} PageObject
 */
const pageObject =
  (PageObject) =>
  /**
   * @param {{ page: import('@playwright/test').Page }} fixtures
   * @param {(value: T) => Promise<void>} use
   */
  async ({ page }, use) =>
    use(new PageObject(page));

export const test = base.extend(
  /**
   * @type {import('@playwright/test').Fixtures<{
   *   header: Header, cartModal: CartModal, homePage: HomePage, loginPage: LoginPage,
   *   signupPage: SignupPage, accountStatusPage: AccountStatusPage, productsPage: ProductsPage,
   *   productDetailPage: ProductDetailPage, cartPage: CartPage, checkoutPage: CheckoutPage,
   *   paymentPage: PaymentPage, orderPlacedPage: OrderPlacedPage,
   *   newUser: ReturnType<typeof buildUser>, account: ReturnType<typeof buildUser>,
   * }, {}, import('@playwright/test').PlaywrightTestArgs>}
   */
  ({
    // Ad overlays on the site intercept clicks.
    page: async ({ page }, use) => {
      await page.route(AD_HOSTS, (route) => route.abort());
      await use(page);
    },

    header: pageObject(Header),
    cartModal: pageObject(CartModal),
    homePage: pageObject(HomePage),
    loginPage: pageObject(LoginPage),
    signupPage: pageObject(SignupPage),
    accountStatusPage: pageObject(AccountStatusPage),
    productsPage: pageObject(ProductsPage),
    productDetailPage: pageObject(ProductDetailPage),
    cartPage: pageObject(CartPage),
    checkoutPage: pageObject(CheckoutPage),
    paymentPage: pageObject(PaymentPage),
    orderPlacedPage: pageObject(OrderPlacedPage),

    // Not registered yet. Removed afterwards, even if the test fails midway.
    newUser: async ({ request }, use) => {
      const user = buildUser();
      await use(user);
      await deleteAccount(request, user);
    },

    // Already registered.
    account: async ({ request, newUser }, use) => {
      await createAccount(request, newUser);
      await use(newUser);
    },
  }),
);

/**
 * Steps 2-3 of most test cases.
 * @param {HomePage} homePage
 */
export async function openHomePage(homePage) {
  await test.step('Navigate to the home page', () => homePage.goto());
  await test.step('Verify home page is visible', async () => {
    await expect(homePage.page).toHaveTitle('Automation Exercise');
    await expect(homePage.slider).toBeVisible();
  });
}

export { expect };
