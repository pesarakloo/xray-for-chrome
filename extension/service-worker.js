import { decodeSubscriptionPayload, parseLinkList, profileFingerprint } from "./modules/parser.js";
import { buildXrayConfig } from "./modules/xray-config.js";
import { nativeSend } from "./modules/native.js";
import { DEFAULT_STATE, profileWithSources, readState, writeState, writeLatency, removeLatencies } from "./modules/storage.js";
import { LatencyRunner } from "./modules/latency.js";
import { SUBSCRIPTION_ACCESS_REQUIRED, subscriptionCandidates, subscriptionOrigin } from "./modules/subscription-access.js";
import { parseBypassDomains, chromeProxyConfig } from "./modules/traffic-routing.js";

const latencyRunner = new LatencyRunner({ readState, nativeSend, writeResult: writeLatency });
const CONNECTION_ALARM = "check-xray-connection";
let mutationQueue = Promise.resolve();
function serializeMutation(task) {
  const result = mutationQueue.then(task);
  mutationQueue = result.catch(() => {});
  return result;
}

async function updateBadge(connected) {
  await chrome.action.setBadgeText({ text: connected ? "ON" : "" });
  await chrome.action.setBadgeBackgroundColor({ color: connected ? "#11b981" : "#64748b" });
}

async function ensureProxyControl() {
  const current = await chrome.proxy.settings.get({ incognito: false });
  if (!["controllable_by_this_extension", "controlled_by_this_extension"].includes(current.levelOfControl)) {
    throw new Error("تنظیم پراکسی Chrome توسط Policy یا افزونه‌ی دیگری کنترل می‌شود.");
  }
}

async function enableChromeProxy(port, routing) {
  await ensureProxyControl();
  await chrome.proxy.settings.set({
    scope: "regular",
    value: chromeProxyConfig(port, routing)
  });
  try {
    await chrome.privacy.network.webRTCIPHandlingPolicy.set({
      scope: "regular",
      value: "disable_non_proxied_udp"
    });
  } catch {
    // Some managed Chrome installations do not expose this setting.
  }
}

async function disableChromeProxy() {
  try {
    await chrome.proxy.settings.clear({ scope: "regular" });
  } finally {
    try { await chrome.privacy.network.webRTCIPHandlingPolicy.clear({ scope: "regular" }); }
    catch { /* The setting may be unavailable on managed Chrome installations. */ }
  }
}

async function setConnection(connection) {
  await writeState({ connection });
  await updateBadge(connection.connected);
  if (!chrome.alarms) return;
  if (connection.connected) await chrome.alarms.create(CONNECTION_ALARM, { periodInMinutes: 1 });
  else await chrome.alarms.clear(CONNECTION_ALARM);
}

async function clearConnection() {
  const connection = { ...DEFAULT_STATE.connection };
  try {
    await disableChromeProxy();
  } finally {
    await setConnection(connection);
  }
  return connection;
}

async function connect(profileId) {
  const state = await readState();
  const profile = state.profiles.find((item) => item.id === profileId);
  if (!profile) throw new Error("کانفیگ انتخاب‌شده پیدا نشد.");
  const port = state.connection.port || 10808;
  const config = buildXrayConfig(profile, port);
  await ensureProxyControl();
  try {
    await nativeSend({ action: "start", config, port });
  } catch (error) {
    if (state.connection.connected) await checkNativeStatus().catch(() => {});
    throw error;
  }
  try {
    await enableChromeProxy(port, state.routing);
    const connection = { connected: true, profileId, port, since: new Date().toISOString() };
    await setConnection(connection);
    return connection;
  } catch (error) {
    await nativeSend({ action: "stop" }).catch(() => {});
    await clearConnection().catch(() => {});
    throw error;
  }
}

async function disconnect() {
  try {
    return await clearConnection();
  } finally {
    await nativeSend({ action: "stop" }).catch(() => {});
  }
}

async function saveRouting(message) {
  if (typeof message.enabled !== "boolean") throw new Error("تنظیم تفکیک ترافیک معتبر نیست.");
  const routing = { enabled: message.enabled, domains: parseBypassDomains(message.text) };
  const state = await readState();
  if (state.connection.connected) await enableChromeProxy(state.connection.port, routing);
  try { await writeState({ routing }); }
  catch (error) {
    if (state.connection.connected) {
      try { await enableChromeProxy(state.connection.port, state.routing); }
      catch { await disconnect().catch(() => {}); }
    }
    throw error;
  }
  return routing;
}

function mergeProfiles(existing, incoming) {
  const seen = new Map(existing.map((profile) => [profileFingerprint(profile), profile]));
  for (const entry of incoming) {
    const profile = profileWithSources(entry);
    const fingerprint = profileFingerprint(profile);
    const old = seen.get(fingerprint);
    seen.set(fingerprint, old ? {
      ...profile,
      id: old.id,
      name: old.manual && !profile.manual ? old.name : profile.name,
      manual: old.manual || profile.manual,
      sourceIds: [...new Set([...old.sourceIds, ...profile.sourceIds])]
    } : profile);
  }
  return Array.from(seen.values());
}

async function importManual(text) {
  const { profiles: incoming, errors } = parseLinkList(text);
  const state = await readState();
  const profiles = mergeProfiles(state.profiles, incoming);
  await writeState({ profiles });
  return { added: incoming.length, skipped: errors.length };
}

async function readSubscriptionBody(response) {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return text + decoder.decode();
      bytes += value.byteLength;
      if (bytes > 5_000_000) {
        await reader.cancel();
        throw new Error("حجم سابسکریپشن بیش از حد مجاز است.");
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

async function fetchSubscription(url, subscriptionId) {
  const origin = subscriptionOrigin(url);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    let firstError;
    for (const candidate of subscriptionCandidates(url)) {
      const response = await fetch(candidate, {
        cache: "no-store",
        redirect: "error",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
        headers: { Accept: "text/plain, application/octet-stream, */*" }
      });
      if (!response.ok) {
        const error = new Error("خطای دریافت سابسکریپشن: HTTP " + response.status);
        await response.body?.cancel();
        if (![404, 406, 415, 422].includes(response.status)) throw error;
        firstError ??= error;
        continue;
      }
      const text = await readSubscriptionBody(response);
      try {
        return {
          ...parseLinkList(decodeSubscriptionPayload(text), subscriptionId),
          userInfo: response.headers.get("subscription-userinfo") || ""
        };
      } catch (error) {
        firstError ??= error;
      }
    }
    throw firstError;
  } catch (error) {
    if (error.name === "AbortError") throw new Error("زمان دریافت سابسکریپشن تمام شد.");
    if (error instanceof TypeError) {
      // Chrome can read a response without host access when the provider allows CORS.
      if (!await chrome.permissions.contains({ origins: [origin] })) {
        const accessError = new Error("برای دریافت این اشتراک، دسترسی به دامنهٔ آن را تأیید کنید.");
        accessError.code = SUBSCRIPTION_ACCESS_REQUIRED;
        throw accessError;
      }
      throw new Error("دریافت اشتراک ناموفق بود؛ اتصال شبکه و لینک مستقیم HTTPS بدون تغییر مسیر را بررسی کنید.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

async function storeSubscriptionProfiles(state, profiles, subscriptions) {
  const remaining = new Set(profiles.map(profile => profile.id));
  if (state.connection.connected && !remaining.has(state.connection.profileId)) {
    await disconnect();
  }
  await writeState({ profiles, subscriptions });
  await removeLatencies(state.profiles.filter(profile => !remaining.has(profile.id)).map(profile => profile.id));
}

function excludeSubscription(profile, id) {
  return { ...profile, sourceIds: profile.sourceIds.filter(sourceId => sourceId !== id) };
}

async function syncSubscription(state, subscription) {
  const { profiles: incoming, errors, userInfo } = await fetchSubscription(subscription.url, subscription.id);
  const kept = state.profiles.map(profile => excludeSubscription(profile, subscription.id));
  const profiles = mergeProfiles(kept, incoming).filter(profile => profile.manual || profile.sourceIds.length);
  const count = profiles.filter(profile => profile.sourceIds.includes(subscription.id)).length;
  const subscriptions = state.subscriptions.map(item => item.id === subscription.id ? {
    ...item, updatedAt: new Date().toISOString(), count, userInfo
  } : item);
  await storeSubscriptionProfiles(state, profiles, subscriptions);
  return { added: count, skipped: errors.length };
}

async function refreshSubscription(subscriptionId) {
  const state = await readState();
  const subscription = state.subscriptions.find(item => item.id === subscriptionId);
  if (!subscription) throw new Error("سابسکریپشن پیدا نشد.");
  return syncSubscription(state, subscription);
}

async function addSubscription(name, url) {
  const id = globalThis.crypto.randomUUID();
  const state = await readState();
  if (state.subscriptions.some((item) => item.url === url)) {
    throw new Error("این سابسکریپشن قبلاً اضافه شده است.");
  }
  const subscription = { id, name: (name || "Subscription").slice(0, 80), url, updatedAt: null, count: 0 };
  const result = await syncSubscription({ ...state, subscriptions: [...state.subscriptions, subscription] }, subscription);
  return { id, ...result };
}

async function deleteSubscription(id) {
  const state = await readState();
  const profiles = state.profiles.map(profile => excludeSubscription(profile, id))
    .filter(profile => profile.manual || profile.sourceIds.length);
  await storeSubscriptionProfiles(state, profiles, state.subscriptions.filter(item => item.id !== id));
}

async function deleteProfile(id) {
  const state = await readState();
  const removed = state.profiles.find(profile => profile.id === id);
  if (!removed) return;
  const profiles = state.profiles.filter(profile => profile.id !== id);
  const subscriptions = state.subscriptions.map(item => removed.sourceIds.includes(item.id)
    ? { ...item, count: profiles.filter(profile => profile.sourceIds.includes(item.id)).length }
    : item);
  await storeSubscriptionProfiles(state, profiles, subscriptions);
}

async function checkNativeStatus(restore = false) {
  const { connection, routing } = await readState();
  try {
    const status = await nativeSend({ action: "status" }, 5000);
    if (connection.connected) {
      if (!status.running || (status.port && status.port !== connection.port)) {
        return { ...status, connection: await clearConnection() };
      }
      if (restore) {
        await enableChromeProxy(connection.port, routing);
        await setConnection(connection);
      } else {
        const proxy = await chrome.proxy.settings.get({ incognito: false });
        if (["controlled_by_other_extensions", "not_controllable"].includes(proxy.levelOfControl)) {
          return { ...status, connection: await clearConnection() };
        }
      }
    }
    return { ...status, connection };
  } catch (error) {
    if (connection.connected) await clearConnection().catch(() => {});
    throw error;
  }
}

async function reconcile() {
  if ((await readState()).connection.connected) await checkNativeStatus(true).catch(() => {});
  else await updateBadge(false);
}

async function handleMessage(message) {
  switch (message?.action) {
    case "state": return { ...await readState(), ping: latencyRunner.status() };
    case "pingState": return { latencies: (await readState()).latencies, ping: latencyRunner.status() };
    case "pingProfiles": return latencyRunner.start({ profileId: message.profileId, missingOnly: Boolean(message.missingOnly) });
    case "cancelPings": return latencyRunner.cancel();
    case "connect": return connect(message.profileId);
    case "disconnect": return disconnect();
    case "saveRouting": return saveRouting(message);
    case "importManual": return importManual(message.text);
    case "addSubscription": return addSubscription(message.name, message.url);
    case "refreshSubscription": return refreshSubscription(message.id);
    case "deleteSubscription": await deleteSubscription(message.id); return { ok: true };
    case "deleteProfile": await deleteProfile(message.id); return { ok: true };
    case "nativeStatus": return checkNativeStatus();
    case "logs": return nativeSend({ action: "logs" });
    default: throw new Error("درخواست افزونه شناخته نشد.");
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const mutations = ["connect", "disconnect", "saveRouting", "importManual", "addSubscription", "refreshSubscription", "deleteSubscription", "deleteProfile", "nativeStatus"];
  const task = () => handleMessage(message);
  (mutations.includes(message?.action) ? serializeMutation(task) : task())
    .then((data) => sendResponse({ ok: true, data }))
    .catch((error) => sendResponse({ ok: false, error: error.message || String(error), code: error.code }));
  return true;
});

chrome.runtime.onInstalled.addListener(() => serializeMutation(reconcile));
chrome.runtime.onStartup.addListener(() => serializeMutation(reconcile));
chrome.alarms?.onAlarm.addListener(alarm => {
  if (alarm.name === CONNECTION_ALARM) {
    serializeMutation(async () => {
      if ((await readState()).connection.connected) await checkNativeStatus().catch(() => {});
      else await chrome.alarms.clear(CONNECTION_ALARM);
    });
  }
});
serializeMutation(reconcile);
