// @ts-check
import { test, expect, openHomePage } from '../fixtures/test';
import { buildUser } from '../utils/account';

test('TC1: Register User', async ({ homePage, header, loginPage, signupPage, accountStatusPage, newUser }) => {
  await openHomePage(homePage);

  await test.step('4-5. Open Signup / Login', async () => {
    await header.openSignupLogin();
    await expect(loginPage.signupHeading).toBeVisible();
  });
  await test.step('6-7. Sign up with name and email', () => loginPage.signup(newUser));
  await test.step('8. Verify "ENTER ACCOUNT INFORMATION"', async () => {
    await expect(signupPage.accountInfoHeading).toBeVisible();
    await expect(signupPage.email).toHaveValue(newUser.email);
  });
  await test.step('9. Fill title, name, password, date of birth', () => signupPage.fillAccountInformation(newUser));
  await test.step('10-11. Select newsletter and special offers', () => signupPage.subscribeToMailings());
  await test.step('12. Fill address details', () => signupPage.fillAddressInformation(newUser));
  await test.step('13-14. Create account', async () => {
    await signupPage.createAccount();
    await expect(accountStatusPage.createdHeading).toHaveText(/account created!/i);
  });
  await test.step('15-16. Continue and verify logged in', async () => {
    await accountStatusPage.continue();
    await expect(header.loggedInAs).toContainText(`Logged in as ${newUser.name}`);
  });
  await test.step('17-18. Delete account', async () => {
    await header.deleteAccount();
    await expect(accountStatusPage.deletedHeading).toHaveText(/account deleted!/i);
    await accountStatusPage.continue();
    await expect(header.signupLoginLink).toBeVisible();
  });
});

test('TC2: Login User with correct email and password', async ({ homePage, header, loginPage, accountStatusPage, account }) => {
  await openHomePage(homePage);

  await test.step('4-5. Open Signup / Login', async () => {
    await header.openSignupLogin();
    await expect(loginPage.loginHeading).toBeVisible();
  });
  await test.step('6-8. Log in', async () => {
    await loginPage.login(account);
    await expect(header.loggedInAs).toContainText(`Logged in as ${account.name}`);
  });
  await test.step('9-10. Delete account', async () => {
    await header.deleteAccount();
    await expect(accountStatusPage.deletedHeading).toHaveText(/account deleted!/i);
  });
});

test('TC3: Login User with incorrect email and password', async ({ homePage, header, loginPage }) => {
  await openHomePage(homePage);

  await test.step('4-5. Open Signup / Login', async () => {
    await header.openSignupLogin();
    await expect(loginPage.loginHeading).toBeVisible();
  });
  await test.step('6-8. Log in with unregistered credentials', async () => {
    await loginPage.login(buildUser());
    await expect(loginPage.loginError).toBeVisible();
  });
});

test('TC4: Logout User', async ({ page, homePage, header, loginPage, account }) => {
  await openHomePage(homePage);

  await test.step('4-5. Open Signup / Login', async () => {
    await header.openSignupLogin();
    await expect(loginPage.loginHeading).toBeVisible();
  });
  await test.step('6-8. Log in', async () => {
    await loginPage.login(account);
    await expect(header.loggedInAs).toContainText(`Logged in as ${account.name}`);
  });
  await test.step('9-10. Log out and verify login page', async () => {
    await header.logout();
    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.loginHeading).toBeVisible();
    await expect(header.loggedInAs).toBeHidden();
  });
});

test('TC5: Register User with existing email', async ({ homePage, header, loginPage, account }) => {
  await openHomePage(homePage);

  await test.step('4-5. Open Signup / Login', async () => {
    await header.openSignupLogin();
    await expect(loginPage.signupHeading).toBeVisible();
  });
  await test.step('6-8. Sign up with a registered email', async () => {
    await loginPage.signup(account);
    await expect(loginPage.signupError).toBeVisible();
  });
});
