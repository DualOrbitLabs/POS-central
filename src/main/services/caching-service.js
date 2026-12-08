import { app } from "electron";
import path from "node:path";
import fs from "node:fs/promises";
import Store from "electron-store";

let store = null;
let cacheDir = null;
const DEFAULT_MAX_AGE_MS = 5 * 60 * 1000;

export async function initCacheStore() {
  if (store) return store;

  cacheDir = path.join(app.getPath("userData"), "cache");
  await fs.mkdir(cacheDir, { recursive: true });

  store = new Store({
    name: "cache",
    cwd: cacheDir,
    clearInvalidConfig: true,
  });

  return store;
}

function requireStore() {
  if (!store) {
    throw new Error("Cache store not initialized. Call initCacheStore() in app.whenReady().");
  }
  return store;
}

function isOldEnough(timestamp, maxAgeMs = DEFAULT_MAX_AGE_MS) {
  return Date.now() - timestamp > maxAgeMs;
}

export function shouldFetchDatum(key, maxAgeMs = DEFAULT_MAX_AGE_MS) {
  const entry = requireStore().get(key, null);
  if (!entry) return true;
  return isOldEnough(entry.savedAt, maxAgeMs);
}

export function saveWithTimestamp(key, value) {
  requireStore().set(key, { value, savedAt: Date.now() });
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