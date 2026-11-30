import test from "node:test";
import assert from "node:assert/strict";
import { parseProfileLink } from "../extension/modules/parser.js";

const profileLink = "vless://11111111-1111-4111-8111-111111111111@edge.example:443?security=tls";
const hy2Link = "hysteria2://fixture@edge.example:443?sni=edge.example";

async function withWorker(name, initial, fn) {
  const previousChrome = globalThis.chrome;
  const previousFetch = globalThis.fetch;
  const stored = structuredClone(initial);
  const calls = { fetch: [], proxy: [], native: [], badge: [], alarms: [] };
  const responses = new Map();
  const observed = {};
  let messageListener;
  let alarmListener;
  let running = false;
  let proxyMode = "system";
  globalThis.chrome = {
    runtime: {
      onMessage: { addListener(listener) { messageListener = listener; } },
      onInstalled: { addListener() {} },
      onStartup: { addListener() {} },
      sendNativeMessage(_host, { action }, reply) {
        calls.native.push(action);
        if (action === "start") running = true;
        if (action === "stop") running = false;
        reply({ ok: true, running, port: 10808 });
      }
    },
    alarms: {
      create: async (alarm, details) => calls.alarms.push(["create", alarm, details]),
      clear: async alarm => calls.alarms.push(["clear", alarm]),
      onAlarm: { addListener(listener) { alarmListener = listener; } }
    },
    storage: { local: {
      get: async () => structuredClone(stored),
      set: async values => {
        Object.assign(stored, structuredClone(values));
        observed.connection?.(stored.connection);
      },
      remove: async keys => keys.forEach(key => delete stored[key])
    } },
    proxy: { settings: {
      get: async () => ({ levelOfControl: proxyMode === "system" ? "controllable_by_this_extension" : "controlled_by_this_extension" }),
      set: async ({ value }) => { proxyMode = value.mode; },
      clear: async () => { proxyMode = "system"; calls.proxy.push("clear"); }
    } },
    privacy: { network: { webRTCIPHandlingPolicy: { set: async () => {}, clear: async () => {} } } },
    action: { setBadgeText: async ({ text }) => calls.badge.push(text), setBadgeBackgroundColor: async () => {} },
    permissions: { contains: async () => true }
  };
  globalThis.fetch = async (url, options) => {
    calls.fetch.push(url);
    assert.equal(options.redirect, "error");
    assert.equal(options.credentials, "omit");
    assert.equal(options.headers.Accept.includes("text/html"), false);
    const response = responses.get(url);
    return response?.() ?? new Response("", { status: 404 });
  };
  try {
    await import("../extension/service-worker.js?" + name);
    const send = message => new Promise(resolve => messageListener(message, { id: "fixture" }, resolve));
    await fn({ stored, calls, responses, send, observed, alarm: name => alarmListener({ name }),
      stopCore: () => { running = false; }, proxyMode: () => proxyMode });
  } finally {
    globalThis.chrome = previousChrome;
    globalThis.fetch = previousFetch;
  }
}

test("normal and explicit-format links from Marzban and PasarGuard import from the same origin", async () => {
  await withWorker("panel-formats", {}, async ({ stored, responses, calls, send }) => {
    const add = url => send({ action: "addSubscription", name: "Fixture", url });
    const b64 = Buffer.from(profileLink + "\n" + hy2Link).toString("base64");
    const marzban = "https://marzban.example/sub/test-token/";
    const marzbanJson = "https://marzban.example/sub/test-token/v2ray-json?fixture=1";
    const marzbanList = "https://marzban.example/sub/test-token/v2ray?fixture=1";
    const pasar = "https://pasarguard.example/custom/subscription/test-token?fixture=1";
    const pasarLinks = "https://pasarguard.example/custom/subscription/test-token/links?fixture=1";
    responses.set(marzban, () => new Response(b64));
    responses.set(marzbanJson, () => Response.json({ outbounds: [] }));
    responses.set(marzbanList, () => new Response(b64));
    responses.set(pasar, () => new Response("Client not supported", { status: 406 }));
    responses.set(pasarLinks, () => new Response(hy2Link + "\n" + profileLink, {
      headers: { "subscription-userinfo": "download=7; total=99" }
    }));
    for (const url of [marzban, marzbanJson, pasar]) assert.equal((await add(url)).data.added, 2);
    assert.equal(stored.profiles.length, 2);
    assert.ok(stored.profiles.every(profile => profile.sourceIds.length === 3));
    assert.equal(stored.subscriptions[2].url, pasar);
    assert.equal(stored.subscriptions[2].userInfo, "download=7; total=99");
    assert.deepEqual(calls.fetch.slice(-2), [pasar, pasarLinks]);

    const denied = "https://pasarguard.example/sub/protected";
    responses.set(denied, () => new Response("Requires authorization", { status: 403 }));
    assert.match((await add(denied)).error, /403/);
    assert.equal(calls.fetch.at(-1), denied);
  });
});

test("shared, manual and legacy profile ownership persists through refresh and deletion", async () => {
  const first = "https://one.example/sub/a";
  const second = "https://two.example/sub/b";
  const legacy = parseProfileLink(profileLink, "legacy-id");
  await withWorker("profile-ownership", {
    profiles: [legacy], subscriptions: [{ id: "legacy-id", url: first, count: 1 }]
  }, async ({ stored, responses, send }) => {
    responses.set(second, () => new Response(profileLink));
    const result = await send({ action: "addSubscription", name: "Second", url: second });
    assert.equal(result.ok, true);
    const secondId = result.data.id;
    assert.deepEqual(stored.profiles[0].sourceIds, ["legacy-id", secondId]);
    assert.equal(stored.profiles[0].id, legacy.id);
    assert.equal((await send({ action: "connect", profileId: legacy.id })).ok, true);
    assert.equal((await send({ action: "deleteSubscription", id: "legacy-id" })).ok, true);
    assert.equal(stored.connection.connected, true);
    assert.deepEqual(stored.profiles[0].sourceIds, [secondId]);
    assert.equal(stored.subscriptions[0].count, 1);
    assert.equal((await send({ action: "importManual", text: profileLink + "#Manual" })).ok, true);
    responses.set(second, () => new Response(hy2Link));
    assert.equal((await send({ action: "refreshSubscription", id: secondId })).ok, true);
    const manual = stored.profiles.find(profile => profile.id === legacy.id);
    assert.ok(manual.manual);
    assert.equal(manual.name, "Manual");
    assert.deepEqual(manual.sourceIds, []);
    assert.equal((await send({ action: "deleteSubscription", id: secondId })).ok, true);
    assert.equal(stored.profiles.length, 1);
    assert.equal(stored.connection.connected, true);
  });
});

test("a native host that stops clears the browser proxy, badge, stored connection and alarm", async () => {
  const profile = parseProfileLink(profileLink);
  await withWorker("core-liveness", { profiles: [profile] }, async ({
    stored, calls, send, observed, stopCore, alarm, proxyMode
  }) => {
    assert.equal((await send({ action: "connect", profileId: profile.id })).ok, true);
    assert.equal(proxyMode(), "fixed_servers");
    assert.equal(calls.badge.at(-1), "ON");
    const name = calls.alarms.at(-1)[1];
    assert.deepEqual(calls.alarms.at(-1), ["create", name, { periodInMinutes: 1 }]);
    stopCore();
    const finished = new Promise(resolve => {
      observed.connection = connection => {
        if (!connection.connected) resolve();
      };
    });
    alarm(name);
    await finished;
    const status = await send({ action: "nativeStatus" });
    assert.equal(status.data.connection.connected, false);
    assert.equal(stored.connection.connected, false);
    assert.equal(calls.badge.at(-1), "");
    assert.deepEqual(calls.alarms.at(-1), ["clear", name]);
    assert.equal(proxyMode(), "system");
  });
});
