// @ts-check
import { rm } from 'node:fs/promises';
import path from 'node:path';
import { expect, request } from '@playwright/test';
import { waitUntil } from '../utils/waits';

/** Runs once before all tests. @param {import('@playwright/test').FullConfig} config */
export default async function globalSetup(config) {
  // Allure appends to this folder, so results from earlier runs would show up in the report.
  await rm(path.resolve(__dirname, '..', 'allure-results'), { recursive: true, force: true });

  const { baseURL } = config.projects[0].use;
  const api = await request.newContext({ baseURL });
  try {
    await waitUntil(async () => expect((await api.get('/')).status()).toBe(200), {
      timeout: 60_000,
      message: `${baseURL} did not answer with HTTP 200`,
    });
  } finally {
    await api.dispose();
  }
}
