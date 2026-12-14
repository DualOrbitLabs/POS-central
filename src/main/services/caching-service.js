import path from "node:path";
import fs from "node:fs/promises";

let store = null;
let cacheDir = null;
const DEFAULT_MAX_AGE_MS = 5 * 60 * 1000;

export async function initCacheStore(customStore = null) {
  if (customStore) {
    store = customStore;
    cacheDir = null;
    return store;
  }

  if (store) return store;

  const [{ app }, { default: Store }] = await Promise.all([
    import("electron"),
    import("electron-store"),
  ]);

  cacheDir = path.join(app.getPath("userData"), "cache");
  await fs.mkdir(cacheDir, { recursive: true });

  store = new Store({
    name: "cache",
    cwd: cacheDir,
    clearInvalidConfig: true,
  });

  return store;
}

export function isCacheInitialized() {
  return store !== null;
}

export function resetCacheStore() {
  store = null;
  cacheDir = null;
}

function requireStore() {
  if (!store) {
    throw new Error(
      "Cache store not initialized. Call initCacheStore() in app.whenReady().",
    );
  }
  return store;
}

function isOldEnough(timestamp, maxAgeMs = DEFAULT_MAX_AGE_MS) {
  return Date.now() - timestamp > maxAgeMs;
}

export function shouldFetchDatum(key, maxAgeMs = DEFAULT_MAX_AGE_MS) {
  const entry = requireStore().get(key, null);
  if (!entry || typeof entry.savedAt !== "number") return true;
  return isOldEnough(entry.savedAt, maxAgeMs);
}

export function saveWithTimestamp(key, value) {
  const entry = { value, savedAt: Date.now() };
  requireStore().set(key, entry);
  return entry;
}

export function loadFromCache(key) {
  const entry = requireStore().get(key, null);
  return entry ? entry.value : null;
}

export function loadEntryFromCache(key) {
  return requireStore().get(key, null);
}

export function clearKey(key) {
  requireStore().delete(key);
}
