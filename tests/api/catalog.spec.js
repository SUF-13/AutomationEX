// @ts-check
import { test, expect } from '../../fixtures/test';
import testCases from '../../data/api/testCases.json';
import { expectResponse, sendRequest } from '../../utils/api';

// "T-Shirt" and "tshirt" should count as the same word.
const normalise = (/** @type {string} */ text) => text.toLowerCase().replace(/[\s-]/g, '');

for (const testCase of testCases.catalog) {
  test(testCase.title, async ({ request }, testInfo) => {
    const result = await sendRequest(request, testCase, testInfo);
    expectResponse(result, testCase.expected);

    const { includes, matches } = testCase.expected;
    if (includes) {
      expect(result.body.products).toContainEqual(expect.objectContaining(includes));
    }
    if (matches) {
      for (const { name, category } of result.body.products) {
        expect(normalise(`${name} ${category.category}`)).toContain(matches);
      }
    }
  });
}
