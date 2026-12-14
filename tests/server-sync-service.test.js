import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  initCacheStore,
  resetCacheStore,
} from "../src/main/services/caching-service.js";
import { setSupabaseClientOverride } from "../src/main/services/supabase.js";
import {
  SYNC_STATUS,
  transactionService,
} from "../src/main/services/transaction-service.js";
import { serverSyncService } from "../src/main/services/server-sync-service.js";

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

function createFakeSupabase({
  statusHandler,
  upsertHandler,
} = {}) {
  const calls = { status: 0, upserts: [] };

  const client = {
    from(table) {
      if (table === "status") {
        return {
          select() {
            return {
              async single() {
                calls.status += 1;
                if (statusHandler) return statusHandler(calls.status);
                return {
                  data: {
                    maintenance_mode: false,
                    server_message: "OK",
                    min_app_version: "0.1.0",
                  },
                  error: null,
                };
              },
            };
          },
        };
      }

      if (table === "transactions") {
        return {
          async upsert(payload, options) {
            calls.upserts.push({ payload, options });
            if (upsertHandler) return upsertHandler(payload, options);
            return { data: payload, error: null };
          },
        };
      }

      throw new Error(`Unexpected table: ${table}`);
    },
  };

  return { client, calls };
}

describe("server-sync-service", () => {
  beforeEach(async () => {
    serverSyncService.stopAutoSync();
    resetCacheStore();
    await initCacheStore(createMemoryStore());
    setSupabaseClientOverride(undefined);
  });

  afterEach(() => {
    serverSyncService.stopAutoSync();
    setSupabaseClientOverride(undefined);
  });

  it("handles unconfigured Supabase gracefully and keeps offline sales queued", async () => {
    setSupabaseClientOverride(null);

    transactionService.create({
      paymentMethod: "EFECTIVO",
      amountReceived: 100,
      items: [{ name: "Producto 1", quantity: 1, unitPrice: 80 }],
    });

    const status = await serverSyncService.getStatus();
    assert.equal(status.connected, false);
    assert.equal(status.online, false);
    assert.equal(status.state, "unconfigured");
    assert.equal(status.pendingCount, 1);
    assert.equal(status.unsyncedCount, 1);

    const syncResult = await serverSyncService.syncPending();
    assert.equal(syncResult.skipped, true);
    assert.equal(syncResult.syncedCount, 0);
    assert.equal(syncResult.pendingCount, 1);
    assert.equal(transactionService.list()[0].syncStatus, SYNC_STATUS.PENDING_SYNC);
  });

  it("queues sales while offline and syncs them in order once online", async () => {
    // 1. Start offline (network error)
    const offlineFake = createFakeSupabase({
      statusHandler: async () => ({
        data: null,
        error: new Error("fetch failed: ECONNREFUSED"),
      }),
    });
    setSupabaseClientOverride(offlineFake.client);

    const tx1 = transactionService.create({
      paymentMethod: "EFECTIVO",
      amountReceived: 100,
      items: [{ name: "Venta 1", quantity: 1, unitPrice: 50 }],
    });
    const tx2 = transactionService.create({
      paymentMethod: "TARJETA",
      items: [{ name: "Venta 2", quantity: 2, unitPrice: 75 }],
    });

    const offlineStatus = await serverSyncService.getStatus();
    assert.equal(offlineStatus.state, "offline");
    assert.equal(offlineStatus.connected, false);
    assert.equal(offlineStatus.pendingCount, 2);

    const skippedSync = await serverSyncService.syncPending();
    assert.equal(skippedSync.skipped, true);
    assert.equal(skippedSync.pendingCount, 2);

    // 2. Come back online
    const onlineFake = createFakeSupabase();
    setSupabaseClientOverride(onlineFake.client);

    const syncResult = await serverSyncService.syncPending();
    assert.equal(syncResult.skipped, false);
    assert.equal(syncResult.syncedCount, 2);
    assert.equal(syncResult.pendingCount, 0);
    assert.equal(syncResult.failedCount, 0);
    assert.ok(syncResult.lastSyncedAt);

    // Sent in chronological order (oldest first) with idempotency_key conflict target
    assert.equal(onlineFake.calls.upserts.length, 2);
    assert.equal(onlineFake.calls.upserts[0].payload.id, tx1.id);
    assert.equal(onlineFake.calls.upserts[1].payload.id, tx2.id);
    assert.deepEqual(onlineFake.calls.upserts[0].options, {
      onConflict: "idempotency_key",
    });

    const updatedStatus = await serverSyncService.getStatus();
    assert.equal(updatedStatus.connected, true);
    assert.equal(updatedStatus.pendingCount, 0);
    assert.equal(updatedStatus.lastSyncedAt, syncResult.lastSyncedAt);
  });

  it("pauses sync during maintenance mode without losing pending sales", async () => {
    const maintenanceFake = createFakeSupabase({
      statusHandler: async () => ({
        data: {
          maintenance_mode: true,
          server_message: "Mantenimiento programado",
          min_app_version: "0.1.0",
        },
        error: null,
      }),
    });
    setSupabaseClientOverride(maintenanceFake.client);

    transactionService.create({
      paymentMethod: "TARJETA",
      items: [{ name: "Item", quantity: 1, unitPrice: 99 }],
    });

    const status = await serverSyncService.getStatus();
    assert.equal(status.online, true);
    assert.equal(status.connected, false);
    assert.equal(status.maintenance, true);
    assert.equal(status.state, "maintenance");
    assert.equal(status.serverMessage, "Mantenimiento programado");

    const syncResult = await serverSyncService.syncPending();
    assert.equal(syncResult.skipped, true);
    assert.equal(syncResult.syncedCount, 0);
    assert.equal(maintenanceFake.calls.upserts.length, 0);
  });

  it("handles partial failures and retries failed transactions on next sync", async () => {
    let shouldFailFirst = true;
    const tx1 = transactionService.create({
      paymentMethod: "TARJETA",
      items: [{ name: "Falla primero", quantity: 1, unitPrice: 100 }],
    });
    const tx2 = transactionService.create({
      paymentMethod: "TARJETA",
      items: [{ name: "Pasa siempre", quantity: 1, unitPrice: 200 }],
    });

    const flakyFake = createFakeSupabase({
      upsertHandler: async (payload) => {
        if (payload.id === tx1.id && shouldFailFirst) {
          return { data: null, error: new Error("temporary db lock") };
        }
        return { data: payload, error: null };
      },
    });
    setSupabaseClientOverride(flakyFake.client);

    const firstAttempt = await serverSyncService.syncPending();
    assert.equal(firstAttempt.syncedCount, 1);
    assert.equal(firstAttempt.failedCount, 1);
    assert.equal(firstAttempt.pendingCount, 0);
    assert.equal(firstAttempt.unsyncedCount, 1);

    const storedTx1 = transactionService.list().find((t) => t.id === tx1.id);
    const storedTx2 = transactionService.list().find((t) => t.id === tx2.id);
    assert.equal(storedTx1.syncStatus, SYNC_STATUS.FAILED);
    assert.equal(storedTx1.syncAttempts, 1);
    assert.match(storedTx1.lastSyncError, /temporary db lock/);
    assert.equal(storedTx2.syncStatus, SYNC_STATUS.SYNCED);

    // Retry when backend recovers: only tx1 should be retried
    shouldFailFirst = false;
    const retryAttempt = await serverSyncService.syncPending();
    assert.equal(retryAttempt.syncedCount, 1);
    assert.equal(retryAttempt.failedCount, 0);
    assert.equal(retryAttempt.unsyncedCount, 0);
    assert.equal(flakyFake.calls.upserts.length, 3);
    assert.equal(flakyFake.calls.upserts[2].payload.id, tx1.id);
  });

  it("uses status cache until forceRefresh is requested", async () => {
    const fake = createFakeSupabase();
    setSupabaseClientOverride(fake.client);

    const first = await serverSyncService.getStatus();
    assert.equal(first.cached, false);
    assert.equal(fake.calls.status, 1);

    const second = await serverSyncService.getStatus();
    assert.equal(second.cached, true);
    assert.equal(fake.calls.status, 1);

    const forced = await serverSyncService.getStatus({ forceRefresh: true });
    assert.equal(forced.cached, false);
    assert.equal(fake.calls.status, 2);
  });

  it("deduplicates concurrent syncPending() calls", async () => {
    transactionService.create({
      paymentMethod: "TARJETA",
      items: [{ name: "Única", quantity: 1, unitPrice: 50 }],
    });

    const slowFake = createFakeSupabase({
      upsertHandler: async (payload) => {
        await new Promise((resolve) => setTimeout(resolve, 30));
        return { data: payload, error: null };
      },
    });
    setSupabaseClientOverride(slowFake.client);

    const [r1, r2] = await Promise.all([
      serverSyncService.syncPending(),
      serverSyncService.syncPending(),
    ]);

    assert.equal(slowFake.calls.upserts.length, 1);
    assert.equal(r1.syncedCount, 1);
    assert.equal(r2.syncedCount, 1);
  });

  it("auto-sync loop flushes queued sales on interval", async () => {
    const fake = createFakeSupabase();
    setSupabaseClientOverride(fake.client);

    transactionService.create({
      paymentMethod: "EFECTIVO",
      amountReceived: 50,
      items: [{ name: "AutoSync Item", quantity: 1, unitPrice: 50 }],
    });

    const result = await new Promise((resolve) => {
      serverSyncService.startAutoSync({
        intervalMs: 25,
        onSync: (res) => {
          serverSyncService.stopAutoSync();
          resolve(res);
        },
      });
    });

    assert.equal(result.syncedCount, 1);
    assert.equal(transactionService.getSyncCounts().unsyncedCount, 0);
  });
});
