import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  initCacheStore,
  resetCacheStore,
} from "../src/main/services/caching-service.js";
import {
  SYNC_STATUS,
  transactionService,
} from "../src/main/services/transaction-service.js";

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

describe("transaction-service", () => {
  beforeEach(async () => {
    resetCacheStore();
    await initCacheStore(createMemoryStore());
  });

  it("creates and lists cash transactions with change calculation", () => {
    const tx = transactionService.create({
      reference: "Caja 1",
      paymentMethod: "EFECTIVO",
      amountReceived: 200,
      items: [
        { name: "Café Americano", quantity: 2, unitPrice: 45.5 },
        { name: "Pan dulce", quantity: 1, unitPrice: 29 },
      ],
    });

    assert.equal(tx.folio, "POS-1001");
    assert.equal(tx.total, 120);
    assert.equal(tx.amountReceived, 200);
    assert.equal(tx.changeGiven, 80);
    assert.equal(tx.syncStatus, SYNC_STATUS.PENDING_SYNC);
    assert.ok(tx.id);
    assert.ok(tx.idempotencyKey);

    const list = transactionService.list();
    assert.equal(list.length, 1);
    assert.equal(list[0].id, tx.id);
  });

  it("deduplicates transactions by idempotencyKey", () => {
    const payload = {
      idempotencyKey: "idem-sale-001",
      paymentMethod: "TARJETA",
      items: [{ name: "Servicio", quantity: 1, unitPrice: 250 }],
    };

    const first = transactionService.create(payload);
    const second = transactionService.create(payload);

    assert.equal(second.id, first.id);
    assert.equal(second.folio, first.folio);
    assert.equal(transactionService.list().length, 1);
  });

  it("rejects invalid payloads", () => {
    assert.throws(
      () => transactionService.create({ items: [] }),
      /Agrega al menos un concepto/,
    );
    assert.throws(
      () =>
        transactionService.create({
          paymentMethod: "CRYPTO",
          items: [{ name: "Item", quantity: 1, unitPrice: 10 }],
        }),
      /Método de pago no soportado/,
    );
    assert.throws(
      () =>
        transactionService.create({
          paymentMethod: "EFECTIVO",
          amountReceived: 50,
          items: [{ name: "Item", quantity: 1, unitPrice: 100 }],
        }),
      /efectivo recibido es menor/,
    );
  });

  it("tracks pending, failed, and synced transitions in chronological order", () => {
    const first = transactionService.create({
      paymentMethod: "TARJETA",
      items: [{ name: "A", quantity: 1, unitPrice: 100 }],
    });
    const second = transactionService.create({
      paymentMethod: "TRANSFERENCIA",
      items: [{ name: "B", quantity: 1, unitPrice: 150 }],
    });

    // list() is newest-first, listPending() is oldest-first
    assert.equal(transactionService.list()[0].id, second.id);
    assert.equal(transactionService.listPending()[0].id, first.id);

    transactionService.markSyncFailed(first.id, "timeout");
    let counts = transactionService.getSyncCounts();
    assert.deepEqual(counts, {
      total: 2,
      syncedCount: 0,
      pendingCount: 1,
      failedCount: 1,
      unsyncedCount: 2,
    });

    transactionService.markSynced(first.id);
    transactionService.markSynced(second.id);
    counts = transactionService.getSyncCounts();
    assert.deepEqual(counts, {
      total: 2,
      syncedCount: 2,
      pendingCount: 0,
      failedCount: 0,
      unsyncedCount: 0,
    });
    assert.equal(transactionService.listPending().length, 0);
  });
});
