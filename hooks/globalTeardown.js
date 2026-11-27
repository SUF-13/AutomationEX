// @ts-check
import { readFile, rm } from 'node:fs/promises';
import { request } from '@playwright/test';
import { deleteAccount, LEFTOVER_ACCOUNTS_FILE } from '../utils/account';

/** Runs once after all tests: retries accounts whose cleanup failed. @param {import('@playwright/test').FullConfig} config */
export default async function globalTeardown(config) {
  const content = await readFile(LEFTOVER_ACCOUNTS_FILE, 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return '';
    throw error;
  });
  if (!content) return;

  // deleteAccount records an account again if it still cannot delete it.
  await rm(LEFTOVER_ACCOUNTS_FILE);
  const api = await request.newContext({ baseURL: config.projects[0].use.baseURL });
  try {
    for (const line of content.trim().split('\n')) {
      const user = JSON.parse(line);
      await deleteAccount(api, user).then(
        () => console.log(`[teardown] removed leftover account ${user.email}`),
        () => console.warn(`[teardown] could not remove ${user.email}; it will be retried after the next run`),
      );
    }
  } finally {
    await api.dispose();
  }
}
