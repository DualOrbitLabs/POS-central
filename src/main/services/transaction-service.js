import crypto from "node:crypto";
import { loadFromCache, saveWithTimestamp } from "./caching-service.js";

const TRANSACTIONS_KEY = "transactions:list";
const SEQUENCE_KEY = "transactions:sequence";
const INITIAL_SEQUENCE = 1000;

export const ALLOWED_PAYMENT_METHODS = new Set([
  "EFECTIVO",
  "TARJETA",
  "TRANSFERENCIA",
]);

export const SYNC_STATUS = Object.freeze({
  PENDING_SYNC: "PENDING_SYNC",
  SYNCED: "SYNCED",
  FAILED: "FAILED",
});

function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

function readTransactions() {
  const stored = loadFromCache(TRANSACTIONS_KEY);
  return Array.isArray(stored) ? stored : [];
}

function writeTransactions(transactions) {
  saveWithTimestamp(TRANSACTIONS_KEY, transactions);
  return transactions;
}

function nextSequence() {
  const current = loadFromCache(SEQUENCE_KEY);
  const next =
    typeof current === "number" && Number.isFinite(current)
      ? current + 1
      : INITIAL_SEQUENCE + 1;
  saveWithTimestamp(SEQUENCE_KEY, next);
  return next;
}

function validateAndNormalizeItems(rawItems, seq) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error(
      "Agrega al menos un concepto antes de registrar la transacción.",
    );
  }

  return rawItems.map((item, idx) => {
    if (!item || typeof item !== "object") {
      throw new Error(`El concepto #${idx + 1} no tiene un formato válido.`);
    }

    const name = String(item.name ?? "").trim();
    if (!name) {
      throw new Error(`El concepto #${idx + 1} requiere una descripción.`);
    }

    const quantity = Number(item.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw new Error(
        `La cantidad de "${name}" debe ser un número mayor a cero.`,
      );
    }

    const unitPrice = Number(item.unitPrice);
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new Error(
        `El precio unitario de "${name}" debe ser un número válido.`,
      );
    }

    return {
      id: item.id ? String(item.id) : `item-${seq}-${idx + 1}`,
      name,
      quantity,
      unitPrice: roundMoney(unitPrice),
    };
  });
}

export const transactionService = {
  list() {
    return readTransactions();
  },

  create(input) {
    if (!input || typeof input !== "object") {
      throw new Error("Los datos de la transacción son inválidos.");
    }

    const existingList = readTransactions();
    const incomingKey = input.idempotencyKey
      ? String(input.idempotencyKey).trim()
      : null;

    if (incomingKey) {
      const duplicate = existingList.find(
        (tx) => tx.idempotencyKey === incomingKey,
      );
      if (duplicate) {
        return duplicate;
      }
    }

    const paymentMethod = input.paymentMethod
      ? String(input.paymentMethod).trim().toUpperCase()
      : "EFECTIVO";

    if (!ALLOWED_PAYMENT_METHODS.has(paymentMethod)) {
      throw new Error(`Método de pago no soportado: ${paymentMethod}.`);
    }

    const provisionalSeq =
      (typeof loadFromCache(SEQUENCE_KEY) === "number"
        ? loadFromCache(SEQUENCE_KEY)
        : INITIAL_SEQUENCE) + 1;

    const items = validateAndNormalizeItems(input.items, provisionalSeq);
    const total = roundMoney(
      items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
    );

    if (total <= 0) {
      throw new Error("El total de la transacción debe ser mayor a cero.");
    }

    const isCash = paymentMethod === "EFECTIVO";
    const amountReceived = isCash ? Number(input.amountReceived) : total;

    if (isCash && (!Number.isFinite(amountReceived) || amountReceived < total)) {
      throw new Error("El efectivo recibido es menor al total a cobrar.");
    }

    const seq = nextSequence();
    const id = crypto.randomUUID();
    const idempotencyKey = incomingKey || id;
    const reference = String(input.reference ?? "").trim() || `Venta #${seq}`;

    const created = {
      id,
      idempotencyKey,
      folio: `POS-${seq}`,
      reference,
      items,
      paymentMethod,
      total,
      amountReceived: roundMoney(amountReceived),
      changeGiven: isCash ? Math.max(0, roundMoney(amountReceived - total)) : 0,
      syncStatus: SYNC_STATUS.PENDING_SYNC,
      syncAttempts: 0,
      lastSyncError: null,
      lastSyncAttemptAt: null,
      syncedAt: null,
      createdAt: new Date().toISOString(),
    };

    writeTransactions([created, ...existingList]);
    return created;
  },

  listPending() {
    return readTransactions()
      .filter(
        (tx) =>
          tx.syncStatus === SYNC_STATUS.PENDING_SYNC ||
          tx.syncStatus === SYNC_STATUS.FAILED,
      )
      .reverse();
  },

  getSyncCounts() {
    const all = readTransactions();
    let pendingCount = 0;
    let failedCount = 0;
    let syncedCount = 0;

    for (const tx of all) {
      if (tx.syncStatus === SYNC_STATUS.SYNCED) {
        syncedCount += 1;
      } else if (tx.syncStatus === SYNC_STATUS.FAILED) {
        failedCount += 1;
      } else if (tx.syncStatus === SYNC_STATUS.PENDING_SYNC) {
        pendingCount += 1;
      }
    }

    return {
      total: all.length,
      syncedCount,
      pendingCount,
      failedCount,
      unsyncedCount: pendingCount + failedCount,
    };
  },

  markSynced(id, syncedAt = new Date().toISOString()) {
    const list = readTransactions();
    let updatedTx = null;

    const nextList = list.map((tx) => {
      if (tx.id !== id) return tx;
      updatedTx = {
        ...tx,
        syncStatus: SYNC_STATUS.SYNCED,
        lastSyncError: null,
        lastSyncAttemptAt: syncedAt,
        syncedAt,
      };
      return updatedTx;
    });

    if (updatedTx) {
      writeTransactions(nextList);
    }
    return updatedTx;
  },

  markSyncFailed(id, errorMessage) {
    const list = readTransactions();
    let updatedTx = null;
    const now = new Date().toISOString();

    const nextList = list.map((tx) => {
      if (tx.id !== id) return tx;
      updatedTx = {
        ...tx,
        syncStatus: SYNC_STATUS.FAILED,
        syncAttempts: (Number(tx.syncAttempts) || 0) + 1,
        lastSyncError: String(errorMessage || "Error desconocido de sincronización"),
        lastSyncAttemptAt: now,
      };
      return updatedTx;
    });

    if (updatedTx) {
      writeTransactions(nextList);
    }
    return updatedTx;
  },
};
