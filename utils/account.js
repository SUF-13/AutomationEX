// @ts-check
import { appendFileSync } from 'node:fs';
import path from 'node:path';
import { expect } from '@playwright/test';
import testData from '../data/testData.json';
import { waitUntil } from './waits';

/** Accounts that could not be deleted, one JSON object per line. Global teardown retries them. */
export const LEFTOVER_ACCOUNTS_FILE = path.resolve(__dirname, '..', '.leftover-accounts.jsonl');

/** A user with an email that has never been registered. */
export function buildUser() {
  const id = `${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
  return { ...testData.user, email: `qa.auto.${id}@example.com` };
}

/**
 * The site answers HTTP 200 even on failure; the real status is `responseCode` in the body.
 * @param {import('@playwright/test').APIRequestContext} request
 * @param {ReturnType<typeof buildUser>} user
 */
export async function createAccount(request, user) {
  const response = await request.post('/api/createAccount', { form: user });
  expect(await response.json(), 'create account via API').toMatchObject({ responseCode: 201 });
}

/**
 * Safe to call when the account is already gone (404), e.g. after a test deleted it in the UI.
 * Retried because the site's 503 "heavy load" page would otherwise leave the account behind.
 * @param {import('@playwright/test').APIRequestContext} request
 * @param {{ email: string, password: string }} user
 */
export async function deleteAccount(request, { email, password }) {
  try {
    await waitUntil(async () => {
      const response = await request.delete('/api/deleteAccount', { form: { email, password } });
      expect(response.status(), `delete account ${email}`).toBe(200);
      const { responseCode, message } = await response.json();
      expect([200, 404], `delete account ${email}: ${message}`).toContain(responseCode);
    });
  } catch (error) {
    appendFileSync(LEFTOVER_ACCOUNTS_FILE, `${JSON.stringify({ email, password })}\n`);
    throw error;
  }
}
