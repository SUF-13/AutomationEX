// @ts-check
export class Header {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    const nav = page.locator('header .navbar-nav');
    this.productsLink = nav.getByRole('link', { name: 'Products' });
    this.cartLink = nav.getByRole('link', { name: 'Cart' });
    this.signupLoginLink = nav.getByRole('link', { name: 'Signup / Login' });
    this.logoutLink = nav.getByRole('link', { name: 'Logout' });
    this.deleteAccountLink = nav.getByRole('link', { name: 'Delete Account' });
    this.loggedInAs = nav.getByText('Logged in as');
  }

  async openProducts() {
    await this.productsLink.click();
  }

  async openCart() {
    await this.cartLink.click();
  }

  async openSignupLogin() {
    await this.signupLoginLink.click();
  }

  async logout() {
    await this.logoutLink.click();
  }

  async deleteAccount() {
    await this.deleteAccountLink.click();
  }
}
