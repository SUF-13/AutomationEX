// @ts-check
import { test, expect } from '../../fixtures/test';
import testCases from '../../data/api/testCases.json';
import { expectResponse, sendRequest } from '../../utils/api';

const { verifyLogin, create, update, userDetail } = testCases.account;
const remove = testCases.account.delete;

/**
 * Fills a test case's payload from the user: the listed `userFields`, or the whole user, plus any `changes`.
 * @param {{ method: string, endpoint: string, userFields?: string[], changes?: Record<string, string> }} testCase
 * @param {Record<string, string>} user
 */
function withUser(testCase, user) {
  const { userFields = Object.keys(user), changes } = testCase;
  const fields = Object.fromEntries(userFields.map((field) => [field, user[field]]));
  return { ...testCase, payload: { ...fields, ...changes } };
}

/**
 * Reads the account back and compares every returned field with the user.
 * @param {import('@playwright/test').APIRequestContext} request
 * @param {Record<string, string>} user
 * @param {import('@playwright/test').TestInfo} testInfo
 */
async function expectStoredUser(request, user, testInfo) {
  const result = await sendRequest(request, withUser(userDetail, user), testInfo);
  expectResponse(result, userDetail.expected);

  const stored = Object.entries(testCases.userDetailFields).map(([field, userKey]) => [field, user[userKey]]);
  expect(result.body.user).toMatchObject(Object.fromEntries(stored));
}

test(verifyLogin.title, async ({ request, account }, testInfo) => {
  const result = await sendRequest(request, withUser(verifyLogin, account), testInfo);
  expectResponse(result, verifyLogin.expected);
});

test(create.title, async ({ request, newUser }, testInfo) => {
  const result = await sendRequest(request, withUser(create, newUser), testInfo);
  expectResponse(result, create.expected);
  await expectStoredUser(request, newUser, testInfo);
});

test(remove.title, async ({ request, account }, testInfo) => {
  const result = await sendRequest(request, withUser(remove, account), testInfo);
  expectResponse(result, remove.expected);

  const login = await sendRequest(request, withUser(verifyLogin, account), testInfo);
  expectResponse(login, remove.loginAfterwards);
});

test(update.title, async ({ request, account }, testInfo) => {
  const result = await sendRequest(request, withUser(update, account), testInfo);
  expectResponse(result, update.expected);
  await expectStoredUser(request, { ...account, ...update.changes }, testInfo);
});

test(userDetail.title, async ({ request, account }, testInfo) => {
  await expectStoredUser(request, account, testInfo);
});
