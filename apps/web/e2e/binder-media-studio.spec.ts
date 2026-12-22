import { expect, test } from './fixtures/runtime.js';

// BINDER Media Studio: the official gateway service is disabled in this
// build. This negative spec replaces the skipped upstream gateway specs:
// the account stays manual/signed_out, official endpoints are refused,
// telemetry cannot be enabled, BYOK config never echoes the key, and the
// page makes no non-loopback requests.
test('official service stays disabled and telemetry stays off', async ({ page, runtime }) => {
  const external: string[] = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (!['127.0.0.1', 'localhost', '::1'].includes(url.hostname)) external.push(request.url());
  });

  const account = await runtime.apiResult('GET', '/gateway/account');
  expect(account.status).toBe(200);
  expect(account.body).toMatchObject({ source: 'manual', authState: 'signed_out', account: null });

  for (const [method, path, body] of [
    ['POST', '/gateway/auth/start', {}],
    ['GET', '/gateway/plans', undefined],
    ['PATCH', '/gateway/source', { source: 'gateway' }]
  ] as const) {
    const result = await runtime.apiResult(method, path, body);
    expect(result.status, `${method} ${path}`).toBe(403);
    expect(JSON.stringify(result.body)).toContain('official_service_disabled');
  }

  const telemetry = await runtime.apiResult('POST', '/telemetry/enabled', { enabled: true });
  expect(telemetry.status).toBe(200);
  expect(telemetry.body).toEqual({ enabled: false });

  const before = await runtime.api<{ config: Record<string, unknown> }>('GET', '/creator-services/config');
  const config = before.config as { llm: Record<string, unknown> };
  config.llm = { ...config.llm, source: 'custom', baseUrl: 'http://127.0.0.1:9/v1', model: 'binder-test-model', apiKey: 'sk-binder-fake-key' };
  const saved = await runtime.apiResult('PATCH', '/creator-services/config', config);
  expect(saved.status).toBe(200);
  expect(JSON.stringify(saved.body)).not.toContain('sk-binder-fake-key');
  const after = await runtime.apiResult('GET', '/creator-services/config');
  expect(after.status).toBe(200);
  expect(JSON.stringify(after.body)).not.toContain('sk-binder-fake-key');
  expect(after.body).toMatchObject({ configuredCredentials: expect.arrayContaining(['llm.apiKey']) });

  await page.goto(`${runtime.origin}/#/chat`);
  // First run shows local/BYOK onboarding, not the shell and never an
  // official sign-in mode.
  const setup = page.getByRole('region', { name: 'Get started with Agent' });
  await expect(setup).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in to OpenCreator' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Sign-in mode' })).toHaveCount(0);
  expect(external).toEqual([]);
});
