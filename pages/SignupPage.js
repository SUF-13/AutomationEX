// @ts-check
/** @typedef {ReturnType<typeof import('../utils/account').buildUser>} User */

/** "Enter Account Information" form. */
export class SignupPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.accountInfoHeading = page.getByText(/enter account information/i);
    this.name = page.getByTestId('name');
    this.email = page.getByTestId('email');
    this.password = page.getByTestId('password');
    this.newsletter = page.getByLabel('Sign up for our newsletter!');
    this.specialOffers = page.getByLabel('Receive special offers from our partners!');
    this.createAccountButton = page.getByTestId('create-account');
  }

  /** Email is prefilled and read-only, so it is not typed here. @param {User} user */
  async fillAccountInformation(user) {
    await this.page.getByLabel(`${user.title}.`, { exact: true }).check();
    await this.name.fill(user.name);
    await this.password.fill(user.password);
    await this.page.getByTestId('days').selectOption(user.birth_date);
    await this.page.getByTestId('months').selectOption(user.birth_month);
    await this.page.getByTestId('years').selectOption(user.birth_year);
  }

  async subscribeToMailings() {
    await this.newsletter.check();
    await this.specialOffers.check();
  }

  /** @param {User} user */
  async fillAddressInformation(user) {
    const fields = {
      first_name: user.firstname,
      last_name: user.lastname,
      company: user.company,
      address: user.address1,
      address2: user.address2,
      state: user.state,
      city: user.city,
      zipcode: user.zipcode,
      mobile_number: user.mobile_number,
    };
    await this.page.getByTestId('country').selectOption(user.country);
    for (const [testId, value] of Object.entries(fields)) {
      await this.page.getByTestId(testId).fill(value);
    }
  }

  async createAccount() {
    await this.createAccountButton.click();
  }
}
