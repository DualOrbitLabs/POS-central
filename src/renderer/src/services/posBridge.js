/**
 * Renderer-side adapter for `window.pos` (exposed by `src/preload/index.js`).
 *
 * Strictly mirrors the 4 IPC capabilities exposed by preload:
 * - window.pos.transactions.list()
 * - window.pos.transactions.create(input)
 * - window.pos.server.getStatus()
 * - window.pos.server.syncPending()
 *
 * When a handler in `src/main` throws the scaffold "is not configured" error,
 * this adapter falls back to an in-memory preview store and surfaces
 * `bridgeSource: 'local-preview'` so UI workflows stay testable without
 * hiding backend configuration status.
 */

export const PAYMENT_METHODS = [
  { id: 'EFECTIVO', label: 'Efectivo', requiresChange: true },
  { id: 'TARJETA', label: 'Tarjeta', requiresChange: false },
  { id: 'TRANSFERENCIA', label: 'Transferencia', requiresChange: false },
];

export const PAYMENT_METHOD_LABELS = Object.fromEntries(
  PAYMENT_METHODS.map((m) => [m.id, m.label]),
);

export const TRANSACTION_STATUS_MAP = {
  SYNCED: { label: 'Sincronizada', tone: 'success' },
  PENDING_SYNC: { label: 'Pendiente de sync', tone: 'warning' },
  FAILED: { label: 'Error de sync', tone: 'error' },
  COMPLETED: { label: 'Completada', tone: 'info' },
  VOIDED: { label: 'Anulada', tone: 'default' },
};

export function formatCurrency(amount = 0) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

// ---------------------------------------------------------------------------
// In-memory fallback store (active only while main services throw not configured)
// ---------------------------------------------------------------------------

const localStore = {
  sequence: 1002,
  lastSyncedAt: null,
  transactions: [
    {
      id: 'tx-1001',
      folio: 'POS-1001',
      reference: 'Venta mostrador #1',
      items: [
        { id: 'i-1', name: 'Servicio estándar', quantity: 1, unitPrice: 180 },
      ],
      paymentMethod: 'EFECTIVO',
      total: 180,
      amountReceived: 200,
      changeGiven: 20,
      syncStatus: 'PENDING_SYNC',
      createdAt: new Date(Date.now() - 25 * 60_000).toISOString(),
    },
    {
      id: 'tx-1002',
      folio: 'POS-1002',
      reference: 'Venta mostrador #2',
      items: [
        { id: 'i-2', name: 'Paquete completo', quantity: 1, unitPrice: 320 },
      ],
      paymentMethod: 'TARJETA',
      total: 320,
      amountReceived: 320,
      changeGiven: 0,
      syncStatus: 'SYNCED',
      createdAt: new Date(Date.now() - 60 * 60_000).toISOString(),
    },
  ],
};

const listeners = new Set();

function emitUpdate() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // Keep subscribers isolated
    }
  });
}

function isNotConfiguredError(error) {
  return String(error?.message || '').includes('is not configured');
}

async function invokePreloadOrFallback(getter, args, fallbackFn) {
  const api = typeof window !== 'undefined' ? window.pos : undefined;
  const fn = api ? getter(api) : undefined;

  if (typeof fn === 'function') {
    try {
      const data = await fn(...args);
      return { data, source: 'ipc' };
    } catch (error) {
      if (!isNotConfiguredError(error)) {
        throw error;
      }
    }
  }

  const data = await fallbackFn(...args);
  return { data, source: 'local-preview' };
}

export const posBridge = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  transactions: {
    async list() {
      const { data, source } = await invokePreloadOrFallback(
        (api) => api.transactions?.list,
        [],
        async () => [...localStore.transactions],
      );
      return { items: Array.isArray(data) ? data : [], bridgeSource: source };
    },

    async create(input) {
      const { data, source } = await invokePreloadOrFallback(
        (api) => api.transactions?.create,
        [input],
        async (payload) => {
          const items = Array.isArray(payload?.items) ? payload.items : [];
          if (items.length === 0) {
            throw new Error('Agrega al menos un concepto antes de registrar la transacción.');
          }

          const total = Math.round(
            items.reduce(
              (sum, item) =>
                sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
              0,
            ) * 100,
          ) / 100;

          if (total <= 0) {
            throw new Error('El total de la transacción debe ser mayor a cero.');
          }

          const paymentMethod = payload?.paymentMethod || 'EFECTIVO';
          const isCash = paymentMethod === 'EFECTIVO';
          const amountReceived = isCash ? Number(payload?.amountReceived) || 0 : total;

          if (isCash && amountReceived < total) {
            throw new Error('El efectivo recibido es menor al total a cobrar.');
          }

          localStore.sequence += 1;
          const seq = localStore.sequence;

          const created = {
            id: `tx-${seq}`,
            folio: `POS-${seq}`,
            reference: String(payload?.reference || '').trim() || `Venta #${seq}`,
            items: items.map((item, idx) => ({
              id: item.id || `item-${seq}-${idx + 1}`,
              name: String(item.name || 'Concepto').trim(),
              quantity: Number(item.quantity) || 1,
              unitPrice: Number(item.unitPrice) || 0,
            })),
            paymentMethod,
            total,
            amountReceived,
            changeGiven: isCash ? Math.max(0, Math.round((amountReceived - total) * 100) / 100) : 0,
            syncStatus: 'PENDING_SYNC',
            createdAt: new Date().toISOString(),
          };

          localStore.transactions.unshift(created);
          emitUpdate();
          return created;
        },
      );
      if (source === 'ipc') {
        emitUpdate();
      }
      return { transaction: data, bridgeSource: source };
    },
  },

  server: {
    async getStatus(options) {
      const { data, source } = await invokePreloadOrFallback(
        (api) => api.server?.getStatus,
        options ? [options] : [],
        async () => {
          const pendingCount = localStore.transactions.filter(
            (tx) => tx.syncStatus === 'PENDING_SYNC',
          ).length;
          const failedCount = localStore.transactions.filter(
            (tx) => tx.syncStatus === 'FAILED',
          ).length;
          return {
            connected: false,
            online: false,
            maintenance: false,
            state: 'offline',
            pendingCount,
            failedCount,
            unsyncedCount: pendingCount + failedCount,
            lastSyncedAt: localStore.lastSyncedAt,
          };
        },
      );
      return {
        ...data,
        bridgeSource: source,
      };
    },

    async syncPending() {
      const { data, source } = await invokePreloadOrFallback(
        (api) => api.server?.syncPending,
        [],
        async () => {
          let syncedCount = 0;
          localStore.transactions = localStore.transactions.map((tx) => {
            if (tx.syncStatus === 'PENDING_SYNC' || tx.syncStatus === 'FAILED') {
              syncedCount += 1;
              return { ...tx, syncStatus: 'SYNCED' };
            }
            return tx;
          });
          localStore.lastSyncedAt = new Date().toISOString();
          emitUpdate();
          return {
            syncedCount,
            failedCount: 0,
            pendingCount: 0,
            unsyncedCount: 0,
            connected: true,
            online: true,
            state: 'online',
            lastSyncedAt: localStore.lastSyncedAt,
          };
        },
      );
      if (source === 'ipc') {
        emitUpdate();
      }
      return {
        ...data,
        bridgeSource: source,
      };
    },
  },
};
