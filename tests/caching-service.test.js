import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  clearKey,
  initCacheStore,
  isCacheInitialized,
  loadEntryFromCache,
  loadFromCache,
  resetCacheStore,
  saveWithTimestamp,
  shouldFetchDatum,
} from "../src/main/services/caching-service.js";

function createMemoryStore() {
  const data = new Map();
  return {
    get(key, fallback = null) {
      return data.has(key) ? data.get(key) : fallback;
    },
    set(key, value) {
      data.set(key, value);
    },
    delete(key) {
      data.delete(key);
    },
  };
}

describe("caching-service", () => {
  beforeEach(() => {
    resetCacheStore();
  });

  it("throws when accessed before initCacheStore()", () => {
    assert.equal(isCacheInitialized(), false);
    assert.throws(() => loadFromCache("any"), /Cache store not initialized/);
  });

  it("saves, loads, and clears values with timestamps", async () => {
    await initCacheStore(createMemoryStore());
    assert.equal(isCacheInitialized(), true);

    const saved = saveWithTimestamp("sample", { ok: true });
    assert.equal(typeof saved.savedAt, "number");
    assert.deepEqual(loadFromCache("sample"), { ok: true });
    assert.equal(loadEntryFromCache("sample").savedAt, saved.savedAt);

    clearKey("sample");
    assert.equal(loadFromCache("sample"), null);
  });

  it("evaluates shouldFetchDatum based on TTL", async () => {
    const store = createMemoryStore();
    await initCacheStore(store);

    assert.equal(shouldFetchDatum("status", 1000), true);

    saveWithTimestamp("status", { online: true });
    assert.equal(shouldFetchDatum("status", 60_000), false);

    // Simulate expired entry
    store.set("status", { value: { online: true }, savedAt: Date.now() - 5000 });
    assert.equal(shouldFetchDatum("status", 1000), true);
  });
});
