import test from 'node:test';
import assert from 'node:assert/strict';
import { SUBSCRIPTION_ACCESS_REQUIRED } from '../extension/modules/subscription-access.js';

test('worker imports CORS subscriptions and requests scoped access only on blocked HTTPS requests', async () => {
  const previousChrome = globalThis.chrome, previousFetch = globalThis.fetch;
  let handler, granted = false, permissionChecks = 0, fetched = [], responseMode = 'blocked';
  const stored = { uiLanguage: 'en' };
  globalThis.chrome = {
    runtime: { onMessage: { addListener: fn => { handler = fn; } }, onInstalled: { addListener() {} }, onStartup: { addListener() {} } },
    action: { setBadgeText: async () => {}, setBadgeBackgroundColor: async () => {} },
    storage: { local: { get: async () => structuredClone(stored), set: async data => Object.assign(stored, data), remove: async keys => keys.forEach(k => delete stored[k]) } },
    permissions: { contains: async ({ origins }) => { permissionChecks++; assert.deepEqual(origins, ['https://sub.example/*']); return granted; } }
  };
  globalThis.fetch = async (url, options) => {
    fetched.push({ url, options });
    if (responseMode === 'blocked') throw new TypeError('Failed to fetch');
    if (responseMode === 'timeout') throw new DOMException('Timeout', 'AbortError');
    return new Response('vless://11111111-1111-4111-8111-111111111111@server.example:443?security=tls#Test', { status: 200 });
  };
  try {
    await import('../extension/service-worker.js?subscriptions-test');
    const send = message => new Promise(resolve => handler(message, { id: 'test' }, resolve));
    let result = await send({ action: 'addSubscription', url: 'http://sub.example/token' });
    assert.equal(result.ok, false); assert.match(result.error, /https/); assert.equal(fetched.length, 0);
    result = await send({ action: 'addSubscription', url: 'https://sub.example/token', name: 'Test' });
    assert.equal(result.ok, false); assert.equal(result.code, SUBSCRIPTION_ACCESS_REQUIRED);
    assert.equal(permissionChecks, 1); assert.equal((stored.subscriptions || []).length, 0);
    responseMode = 'ok';
    result = await send({ action: 'addSubscription', url: 'https://sub.example/token', name: 'Test' });
    assert.equal(result.ok, true); assert.equal(stored.profiles.length, 1); assert.equal(stored.uiLanguage, 'en');
    assert.equal(permissionChecks, 1);
    assert.equal(fetched[0].options.credentials, 'omit');
    assert.equal(fetched[0].options.redirect, 'error');
    assert.equal(fetched[0].options.referrerPolicy, 'no-referrer');
    const id = stored.subscriptions[0].id;
    responseMode = 'blocked';
    result = await send({ action: 'refreshSubscription', id });
    assert.equal(result.code, SUBSCRIPTION_ACCESS_REQUIRED); assert.equal(stored.profiles.length, 1);
    granted = true;
    result = await send({ action: 'refreshSubscription', id });
    assert.equal(result.ok, false); assert.equal(result.code, undefined); assert.match(result.error, /HTTPS/);
    assert.equal(stored.profiles.length, 1);
    responseMode = 'timeout';
    result = await send({ action: 'refreshSubscription', id });
    assert.equal(result.ok, false); assert.match(result.error, /زمان/); assert.equal(stored.profiles.length, 1);
  } finally { globalThis.chrome = previousChrome; globalThis.fetch = previousFetch; }
});
