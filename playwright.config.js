// @ts-check
import { defineConfig, devices } from '@playwright/test';
import os from 'node:os';

const BASE_URL = 'https://automationexercise.com';

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  /* The account journeys take over 30s on WebKit against the live site. */
  timeout: 60_000,
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* The public site answers 503 under heavier parallel load. */
  workers: process.env.CI ? 1 : 2,
  globalSetup: './hooks/globalSetup.js',
  globalTeardown: './hooks/globalTeardown.js',
  /* Terminal log, Playwright HTML report (`npx playwright show-report`) and Allure results (`npm run report`). */
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        environmentInfo: { baseURL: BASE_URL, os: `${os.type()} ${os.release()}`, node: process.version },
      },
    ],
  ],
  /* Implicit waits: how long assertions, actions and navigations keep retrying. */
  expect: { timeout: 10_000 },
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL: BASE_URL,
    testIdAttribute: 'data-qa',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    /* The afterEach hook in hooks/testHooks.js takes the failure screenshot. */
    screenshot: 'off',
    trace: 'retain-on-failure',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
