// @ts-check
import { expect } from '@playwright/test';
import Ajv from 'ajv';
import testCases from '../data/api/testCases.json';
import schemas from '../data/api/schemas.json';

const ajv = new Ajv({ allErrors: true });

/**
 * Sends the request a test case describes and attaches the exchange to the report.
 * The payload goes in the query string for GET and as form data otherwise.
 * @param {import('@playwright/test').APIRequestContext} request
 * @param {{ method: string, endpoint: string, payload?: Record<string, string> }} testCase
 * @param {import('@playwright/test').TestInfo} testInfo
 */
export async function sendRequest(request, { method, endpoint, payload }, testInfo) {
  const started = Date.now();
  const response = await request.fetch(endpoint, { method, [method === 'GET' ? 'params' : 'form']: payload });
  const text = await response.text();
  const durationMs = Date.now() - started;
  const status = response.status();
  const headers = response.headers();

  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = undefined;
  }

  const exchange = {
    request: { method, url: response.url(), payload: payload?.password ? { ...payload, password: '***' } : payload },
    response: { status, durationMs, headers, body: body ?? text },
  };
  await testInfo.attach(`${method} ${endpoint}`, {
    body: JSON.stringify(exchange, null, 2),
    contentType: 'application/json',
  });

  // The "heavy load" page is HTML, so report it as what it is rather than as a parse error.
  if (body === undefined) {
    throw new Error(`${method} ${endpoint} returned HTTP ${status} without JSON: ${text.slice(0, 200)}`);
  }
  return { status, headers, body, durationMs };
}

/**
 * Checks everything every API response must satisfy. Anything omitted from `expected` comes from the data file's defaults.
 * @param {{ status: number, headers: Record<string, string>, body: any, durationMs: number }} result
 * @param {{ responseCode: number, schema: string, message?: string }} expected
 */
export function expectResponse(result, expected) {
  const { httpStatus, headers, maxResponseTimeMs, responseCode, message, schema } = { ...testCases.defaults, ...expected };

  expect(result.status, 'HTTP status').toBe(httpStatus);
  expect(result.headers, 'response headers').toMatchObject(headers);
  expect(result.durationMs, 'response time in ms').toBeLessThanOrEqual(maxResponseTimeMs);
  // The site answers HTTP 200 even for errors; its real status is in the body.
  expect(result.body.responseCode, `responseCode (message: ${result.body.message})`).toBe(responseCode);
  if (message !== undefined) expect(result.body.message, 'message').toBe(message);

  const validate = ajv.compile(schemas[/** @type {keyof typeof schemas} */ (schema)]);
  validate(result.body);
  expect(validate.errors ?? [], `JSON schema "${schema}"`).toEqual([]);
}
