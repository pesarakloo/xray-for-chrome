import { profileFingerprint } from "./parser.js";
import { DEFAULT_ROUTING, readRouting } from "./traffic-routing.js";

export const DEFAULT_STATE = {
  profiles: [],
  subscriptions: [],
  routing: DEFAULT_ROUTING,
  connection: { connected: false, profileId: null, port: 10808, since: null }
};

export function profileWithSources(profile) {
  const { sourceId, ...entry } = profile;
  const sourceIds = Array.isArray(entry.sourceIds) ? entry.sourceIds : sourceId ? [sourceId] : [];
  return { ...entry, sourceIds, manual: entry.manual ?? (!sourceId && !sourceIds.length) };
}

export async function readState() {
  const stored = await chrome.storage.local.get(null);
  const profiles = Array.isArray(stored.profiles) ? stored.profiles.map(profileWithSources) : [];
  const latencies = Object.fromEntries(profiles.flatMap((profile) => {
    const result = stored[`latency:${profile.id}`];
    return result?.kind === "https" && result?.fingerprint === profileFingerprint(profile) ? [[profile.id, result]] : [];
  }));
  return {
    profiles,
    latencies,
    subscriptions: Array.isArray(stored.subscriptions) ? stored.subscriptions : [],
    routing: readRouting(stored.routing),
    connection: { ...DEFAULT_STATE.connection, ...(stored.connection || {}) }
  };
}

export async function writeLatency(id, result) {
  // Separate keys prevent concurrent probes from overwriting each other or profiles.
  await chrome.storage.local.set({ [`latency:${id}`]: result });
}

export async function writeLatencies(results) {
  if (Object.keys(results).length) {
    await chrome.storage.local.set(Object.fromEntries(Object.entries(results).map(([id, result]) => [`latency:${id}`, result])));
  }
}

export async function removeLatencies(ids) {
  if (ids.length) await chrome.storage.local.remove(ids.map((id) => `latency:${id}`));
}

export async function writeState(partial) {
  await chrome.storage.local.set(partial);
}
