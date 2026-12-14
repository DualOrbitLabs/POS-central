import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import { posBridge } from "../src/renderer/src/services/posBridge.js";

describe("posBridge (IPC integration)", () => {
  afterEach(() => {
    delete globalThis.window;
  });

  it("delegates to window.pos IPC and notifies subscribers on create and sync", async () => {
    const statusCalls = [];
    const stored = [];

    globalThis.window = {
      pos: {
        transactions: {
          async list() {
            return [...stored];
          },
          async create(input) {
            const tx = {
              id: "tx-ipc-1",
              folio: "POS-1001",
              ...input,
              total: 100,
              syncStatus: "PENDING_SYNC",
              createdAt: new Date().toISOString(),
            };
            stored.unshift(tx);
            return tx;
          },
        },
        server: {
          async getStatus(options) {
            statusCalls.push(options);
            return {
              connected: false,
              online: false,
              state: "offline",
              pendingCount: stored.filter((t) => t.syncStatus === "PENDING_SYNC")
                .length,
              failedCount: 0,
              unsyncedCount: stored.filter((t) => t.syncStatus === "PENDING_SYNC")
                .length,
              lastSyncedAt: null,
            };
          },
          async syncPending() {
            stored.forEach((t) => {
              t.syncStatus = "SYNCED";
            });
            return {
              syncedCount: stored.length,
              failedCount: 0,
              pendingCount: 0,
              unsyncedCount: 0,
              connected: true,
              online: true,
              state: "online",
              lastSyncedAt: new Date().toISOString(),
            };
          },
        },
      },
    };

    let updates = 0;
    const unsubscribe = posBridge.subscribe(() => {
      updates += 1;
    });

    try {
      const created = await posBridge.transactions.create({
        paymentMethod: "TARJETA",
        items: [{ name: "Test", quantity: 1, unitPrice: 100 }],
      });
      assert.equal(created.bridgeSource, "ipc");
      assert.equal(updates, 1);

      const status = await posBridge.server.getStatus({ forceRefresh: true });
      assert.equal(status.bridgeSource, "ipc");
      assert.equal(status.pendingCount, 1);
      assert.deepEqual(statusCalls[0], { forceRefresh: true });

      const sync = await posBridge.server.syncPending();
      assert.equal(sync.bridgeSource, "ipc");
      assert.equal(sync.syncedCount, 1);
      assert.equal(updates, 2);
    } finally {
      unsubscribe();
    }
  });
});
