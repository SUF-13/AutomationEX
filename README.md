# AutomationEX

UI test automation framework for [automationexercise.com](https://automationexercise.com/), built with Playwright Test and JavaScript using the Page Object Model.

## Setup and run

```sh
npm ci
npx playwright install                        # download browsers

npx playwright test                           # all tests on Chromium, Firefox and WebKit
npx playwright test --project=chromium        # one browser
npx playwright test tests/cart.spec.js        # one suite
npx playwright test -g "TC12:"                # one test case
npx playwright test --ui                      # interactive mode
npx playwright show-report                    # open the last HTML report
npm run report                                # build and open the Allure report
```

Building the Allure report needs Node 22.18 or newer. Java is not needed.

## Architecture

```mermaid
flowchart TD
    subgraph Suites["Test suites and test cases (tests/)"]
        A[auth.spec.js<br/>TC1-5]
        P[products.spec.js<br/>TC6-7]
        C[cart.spec.js<br/>TC8-11]
        K[checkout.spec.js<br/>TC12]
    end

    H["Hooks (hooks/)<br/>global setup and teardown, before/after each and all"]
    F["Fixtures (fixtures/test.js)<br/>page objects, logger, account setup and cleanup"]

    subgraph POM["Page Object Model (pages/)"]
        PG[Page classes<br/>Home, Login, Signup, AccountStatus, Products,<br/>ProductDetail, Cart, Checkout, Payment, OrderPlaced]
        CO[Shared components<br/>Header, ProductGrid, CartModal, CartTable]
    end

    subgraph Support["Data and utilities"]
        D[(data/testData.json)]
        U[Utilities, utils/<br/>account, waits, navigation,<br/>popups, screenshot, logger]
        CFG[playwright.config.js<br/>base URL, browsers, workers, timeouts]
        R[Reporting<br/>Allure, HTML and list reporters<br/>steps, screenshots, logs, traces]
    end

    CI[GitHub Actions<br/>.github/workflows/playwright.yml]
    APP((automationexercise.com))

    CI --> Suites
    Suites --> F
    Suites --> D
    Suites --> H
    H --> F
    H --> U
    H --> R
    F --> POM
    F --> U
    PG --> CO
    POM --> APP
    U -->|account API| APP
    U --> D
    CFG --> Suites
    Suites --> R
```

| Element | Location | Responsibility |
|---------|----------|----------------|
| Test suites and cases | `tests/*.spec.js` | One suite per feature area. Each numbered step of a test case is a `test.step`; assertions live here. |
| Fixtures | `fixtures/test.js` | Builds page objects and the logger, blocks ad requests, creates and removes test accounts. |
| Hooks | `hooks/` | Run, suite and test setup and teardown. |
| Page objects | `pages/` | One class per page with its locators and actions. |
| Components | `pages/components/` | Parts shared by several pages. |
| Test data | `data/testData.json` | User details, products, search term, payment card, order comment. |
| Utilities | `utils/` | Reusable helpers, listed below. |
| Configuration | `playwright.config.js` | Base URL, `data-qa` test ids, browsers, retries, workers, timeouts, reporters. |

## Reusable methods

| Action | Method |
|--------|--------|
| Log in, sign up | `LoginPage.login(user)`, `LoginPage.signup(user)` |
| Log out, delete account | `Header.logout()`, `Header.deleteAccount()` |
| Navigate | `navigate(page, path)` in `utils/navigation.js`; `Header.openProducts()`, `openCart()`, `openSignupLogin()` |
| Explicit waits | `waitForVisible`, `waitForHidden`, `waitUntil` in `utils/waits.js` |
| Implicit waits | Playwright auto-waiting, bounded by `expect.timeout`, `actionTimeout` and `navigationTimeout` |
| Screenshots | `attachScreenshot(page, testInfo, name)` in `utils/screenshot.js` |
| Native alerts | `handleDialog(page, trigger, options)` in `utils/popups.js` |
| Site popups | `CartModal`; `blockAds(page)` in `utils/popups.js` |
| Logging | `logger.log(message)` through the `logger` fixture |

## Hooks

| Hook | Where | Does |
|------|-------|------|
| Global setup | `hooks/globalSetup.js` | Clears old Allure results and waits for the site to answer. |
| Global teardown | `hooks/globalTeardown.js` | Retries deleting test accounts whose cleanup failed. |
| `beforeAll`, `afterAll` | `hooks/testHooks.js` | Print suite start and end with the browser version. |
| `beforeEach` | `hooks/testHooks.js` | Opens the home page and verifies it (steps 1-3 of the test cases). |
| `afterEach` | `hooks/testHooks.js` | Attaches a screenshot if the test failed, and always the execution log. |

Playwright's built-in fixtures launch and close the browser.

## Reporting

| Report item | Where it comes from |
|-------------|---------------------|
| Summary, pass/fail, execution time | Allure and the Playwright HTML report |
| Steps | `test.step` calls |
| Screenshot of a failure | `afterEach` hook |
| Logs | `execution.log` on each test case: navigations, console errors, page errors, failed responses from the site |
| Trace of a failure | `trace: 'retain-on-failure'` |

Results are written to `allure-results/`, which each run clears first. CI uploads both reports as artifacts.

## Conventions

- Specs import `test` and `expect` from `fixtures/test.js` and call `registerHooks()` once at the top. `tests/utils.spec.js` checks the utilities offline and does neither.
- To add a page: create a class in `pages/` that takes `page` in its constructor, then register it in `fixtures/test.js`.
- Prefer `getByTestId` (the site's `data-qa` attribute) and role locators; use CSS only where neither exists. No fixed waits.
- Tests are independent. Use the `account` fixture for a registered user and `newUser` for an unregistered one. Both are deleted afterwards.

## Known limitations

- The site is public and shared. Under load it returns "This website is under heavy load (queue full)" (HTTP 503) and the affected test fails; rerun it. Local runs use 2 workers for this reason, and CI retries twice.
- Expected product names and prices in `data/testData.json` mirror the live catalogue and must be updated if it changes.
