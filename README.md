# AutomationEX

UI and API test automation framework for [automationexercise.com](https://automationexercise.com/), built with Playwright Test and JavaScript using the Page Object Model.

## Setup and run

```sh
npm ci
npx playwright install                        # download browsers

npx playwright test                           # everything: UI on Chromium, Firefox and WebKit, plus API
npx playwright test --project=api             # API tests only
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
        AP[api/*.spec.js<br/>API 1, 2, 5, 7, 11-14]
    end

    H["Hooks (hooks/)<br/>global setup and teardown, before/after each and all"]
    F["Fixtures (fixtures/test.js)<br/>page objects, logger, account setup and cleanup"]

    subgraph POM["Page Object Model (pages/)"]
        PG[Page classes<br/>Home, Login, Signup, AccountStatus, Products,<br/>ProductDetail, Cart, Checkout, Payment, OrderPlaced]
        CO[Shared components<br/>Header, ProductGrid, CartModal, CartTable]
    end

    subgraph Support["Data and utilities"]
        D[(data/testData.json)]
        AD[(data/api/<br/>test cases and JSON schemas)]
        U[Utilities, utils/<br/>account, api, waits, navigation,<br/>popups, screenshot, logger]
        CFG[playwright.config.js<br/>base URL, browsers, workers, timeouts]
        R[Reporting<br/>Allure, HTML and list reporters<br/>steps, screenshots, logs, traces]
    end

    CI[CI<br/>Jenkinsfile with Docker,<br/>GitHub Actions]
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
    AP --> AD
    AP -->|api utility| U
    U --> AD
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
| API test data | `data/api/` | Endpoints, payloads, expected results and JSON schemas. |
| Utilities | `utils/` | Reusable helpers, listed below. |
| Configuration | `playwright.config.js` | Base URL, `data-qa` test ids, browsers, retries, workers, timeouts, reporters. |

## Docker

```sh
docker build -t automationex-tests .
docker run --init --ipc=host --name automationex automationex-tests                 # all tests
docker run --init --ipc=host --rm automationex-tests npx playwright test --project=api
docker cp automationex:/app/allure-results .                                        # collect results
docker rm automationex
```

The image is based on `mcr.microsoft.com/playwright`, which includes the browsers. **Its tag and the `@playwright/test` version must be upgraded together.** Inside the container `CI=true` applies: 1 worker and 2 retries.

## Jenkins

`Jenkinsfile` is a declarative pipeline that checks out the repository, builds the image, runs the UI and API tests in a container, publishes the Allure report, and archives `allure-results/`, `test-results/` (screenshots, logs, traces) and `playwright-report/`.

### Start a local Jenkins

Docker Desktop must be running. Choose your own password:

```sh
echo "JENKINS_ADMIN_PASSWORD=<your password>" > jenkins/.env    # ignored by git
docker compose -f jenkins/docker-compose.yml up -d --build
```

1. Open http://localhost:8080 and log in as `admin`.
2. Run the `automationex` job once. This first build also registers the triggers.
3. Open the build and choose **Allure Report**.

The job reads `Jenkinsfile` from the `main` branch on GitHub, so changes must be pushed first. To use another repository, set `REPO_URL` in `jenkins/.env`.

Stop it with `docker compose -f jenkins/docker-compose.yml down`. Add `-v` to also delete its jobs and history.

### Triggers

| Trigger | Setting |
|---------|---------|
| New commits | Jenkins polls the repository every 5 minutes (`pollSCM`) |
| Schedule | Nightly at about 02:00, Jenkins time (UTC), while the computer and Docker are running (`cron`) |

A GitHub webhook cannot reach a Jenkins on `localhost`. On a public server, `githubPush()` can replace polling.

### Security

The Docker socket mounted into Jenkins gives it root-level control of Docker. The compose file binds Jenkins to this computer only; do not expose it to a network.

## API tests

The `api` project uses Playwright's `request` fixture, so no browser starts. Its results appear in the same HTML and Allure reports as the UI tests.

| Test case | Method and endpoint | Spec |
|-----------|---------------------|------|
| API 1 | GET `/api/productsList` | `tests/api/catalog.spec.js` |
| API 2 | POST `/api/productsList` | `tests/api/catalog.spec.js` |
| API 5 (three search terms) | POST `/api/searchProduct` | `tests/api/catalog.spec.js` |
| API 7 | POST `/api/verifyLogin` | `tests/api/account.spec.js` |
| API 11 | POST `/api/createAccount` | `tests/api/account.spec.js` |
| API 12 | DELETE `/api/deleteAccount` | `tests/api/account.spec.js` |
| API 13 | PUT `/api/updateAccount` | `tests/api/account.spec.js` |
| API 14 | GET `/api/getUserDetailByEmail` | `tests/api/account.spec.js` |

Each response is checked for HTTP status, headers, response time, `responseCode`, message and JSON schema. Each request and response is attached to the report, with the password masked in that attachment.

- `data/api/testCases.json` holds the endpoint, method, payload and expected result of every case. `defaults` holds the expected HTTP status, headers and time limit (5 seconds).
- `data/api/schemas.json` holds the JSON schemas.
- The user payload comes from `data/testData.json`, with a new email for every test.
- To add a product search, add an object to `catalog`; no code change is needed.

How this API behaves:

- It answers **HTTP 200 even for errors**. The documented code (201, 404, 405) is `responseCode` in the body.
- It labels JSON as `text/html; charset=utf-8`. The tests expect what the server sends.
- User details do not include `mobile_number`, so its value cannot be verified.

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
| API calls and checks | `sendRequest(request, testCase, testInfo)`, `expectResponse(result, expected)` in `utils/api.js` |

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

Results are written to `allure-results/`, which each run clears first. GitHub Actions uploads both reports as artifacts; Jenkins publishes the Allure report and archives the results. Each UI test also saves `execution.log`, and a failure screenshot, in its folder under `test-results/`.

## Conventions

- UI and API specs import `test` and `expect` from `fixtures/test.js`. UI specs also call `registerHooks()` once at the top; API specs do not, since it opens the home page. `tests/utils.spec.js` checks the utilities offline and uses neither.
- To add a page: create a class in `pages/` that takes `page` in its constructor, then register it in `fixtures/test.js`.
- Prefer `getByTestId` (the site's `data-qa` attribute) and role locators; use CSS only where neither exists. No fixed waits.
- Tests are independent. Use the `account` fixture for a registered user and `newUser` for an unregistered one. Both are deleted afterwards.

## Known limitations

- The site is public and shared. Under load it returns "This website is under heavy load (queue full)" (HTTP 503) and the affected test fails; rerun it. Local runs use 2 workers for this reason, and CI retries twice.
- Expected product names and prices in `data/testData.json` mirror the live catalogue and must be updated if it changes.
