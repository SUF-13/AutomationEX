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
```

## Architecture

```mermaid
flowchart TD
    subgraph Suites["Test suites and test cases (tests/)"]
        A[auth.spec.js<br/>TC1-5]
        P[products.spec.js<br/>TC6-7]
        C[cart.spec.js<br/>TC8-11]
        K[checkout.spec.js<br/>TC12]
    end

    F["Fixtures (fixtures/test.js)<br/>page objects, ad blocking, account setup and cleanup"]

    subgraph POM["Page Object Model (pages/)"]
        PG[Page classes<br/>Home, Login, Signup, AccountStatus, Products,<br/>ProductDetail, Cart, Checkout, Payment, OrderPlaced]
        CO[Shared components<br/>Header, ProductGrid, CartModal, CartTable]
    end

    subgraph Support["Data and utilities"]
        D[(data/testData.json)]
        U[utils/account.js]
        CFG[playwright.config.js<br/>base URL, browsers, workers]
        R[Logging and reporting<br/>test.step, list and HTML reporters,<br/>screenshots, traces]
    end

    CI[GitHub Actions<br/>.github/workflows/playwright.yml]
    APP((automationexercise.com))

    CI --> Suites
    Suites --> F
    Suites --> D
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
| Fixtures | `fixtures/test.js` | Builds page objects, blocks ad requests, creates and removes test accounts. |
| Page objects | `pages/` | One class per page with its locators and actions. |
| Components | `pages/components/` | Parts shared by several pages. |
| Test data | `data/testData.json` | User details, products, search term, payment card, order comment. |
| Utilities | `utils/account.js` | Unique users; account creation and deletion through the site API. |
| Configuration | `playwright.config.js` | Base URL, `data-qa` test ids, browsers, retries, workers. |
| Logging and reporting | Playwright built-ins | Step log in the HTML report, terminal list output, screenshot and trace on failure. |

## Conventions

- Import `test` and `expect` from `fixtures/test.js`, not from `@playwright/test`.
- To add a page: create a class in `pages/` that takes `page` in its constructor, then register it in `fixtures/test.js`.
- Prefer `getByTestId` (the site's `data-qa` attribute) and role locators; use CSS only where neither exists. No fixed waits.
- Tests are independent. Use the `account` fixture for a registered user and `newUser` for an unregistered one. Both are deleted afterwards.

## Known limitations

- The site is public and shared. Under load it returns "This website is under heavy load (queue full)" (HTTP 503) and the affected test fails; rerun it. Local runs use 2 workers for this reason, and CI retries twice.
- Expected product names and prices in `data/testData.json` mirror the live catalogue and must be updated if it changes.
