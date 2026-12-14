import {
  getSupabaseClient,
  getSupabaseConfigError,
} from "./supabase.js";
import {
  loadFromCache,
  saveWithTimestamp,
  shouldFetchDatum,
} from "./caching-service.js";
import { transactionService } from "./transaction-service.js";

const STATUS_CACHE_KEY = "server_status";
const LAST_SYNCED_KEY = "server:last_synced_at";
const DEFAULT_SYNC_INTERVAL_MS = 30_000;

let syncInFlight = null;
let autoSyncTimer = null;

async function getAppVersion() {
  try {
    const { app } = await import("electron");
    if (app && typeof app.getVersion === "function") {
      return app.getVersion();
    }
  } catch {
    // Running outside Electron (e.g. unit tests)
  }
  return process.env.APP_VERSION || "0.1.0";
}

function getLastSyncedAt() {
  return loadFromCache(LAST_SYNCED_KEY);
}

function setLastSyncedAt(isoTimestamp) {
  saveWithTimestamp(LAST_SYNCED_KEY, isoTimestamp);
  return isoTimestamp;
}

async function fetchStatusRow(supabase) {
  const { data, error } = await supabase.from("status").select("*").single();
  if (error) throw error;
  saveWithTimestamp(STATUS_CACHE_KEY, data);
  return data;
}

async function getStatusRow(supabase, { forceRefresh = false, maxAgeMs } = {}) {
  if (!forceRefresh && !shouldFetchDatum(STATUS_CACHE_KEY, maxAgeMs)) {
    return { data: loadFromCache(STATUS_CACHE_KEY), cached: true };
  }
  const data = await fetchStatusRow(supabase);
  return { data, cached: false };
}

function toRemoteTransactionPayload(tx) {
  return {
    id: tx.id,
    idempotency_key: tx.idempotencyKey || tx.id,
    folio: tx.folio,
    reference: tx.reference,
    items: tx.items,
    payment_method: tx.paymentMethod,
    total: tx.total,
    amount_received: tx.amountReceived,
    change_given: tx.changeGiven,
    created_at: tx.createdAt,
  };
}

export const serverSyncService = {
  async getStatus(options = {}) {
    const counts = transactionService.getSyncCounts();
    const lastSyncedAt = getLastSyncedAt();
    const timestamp = Date.now();
    const supabase = await getSupabaseClient();

    if (!supabase) {
      return {
        connected: false,
        online: false,
        state: "unconfigured",
        maintenance: false,
        serverMessage: null,
        minAppVersion: null,
        outdated: false,
        pendingCount: counts.pendingCount,
        failedCount: counts.failedCount,
        unsyncedCount: counts.unsyncedCount,
        lastSyncedAt,
        cached: false,
        error: getSupabaseConfigError(),
        timestamp,
      };
    }

    try {
      const { data: status, cached } = await getStatusRow(supabase, options);
      const appVersion = await getAppVersion();
      const maintenance = Boolean(status?.maintenance_mode);
      const minAppVersion = status?.min_app_version ?? null;

      return {
        connected: !maintenance,
        online: true,
        state: maintenance ? "maintenance" : "online",
        maintenance,
        serverMessage: status?.server_message ?? null,
        minAppVersion,
        outdated: Boolean(minAppVersion && appVersion !== minAppVersion),
        pendingCount: counts.pendingCount,
        failedCount: counts.failedCount,
        unsyncedCount: counts.unsyncedCount,
        lastSyncedAt,
        cached,
        error: null,
        timestamp,
      };
    } catch (error) {
      const cachedStatus = loadFromCache(STATUS_CACHE_KEY);
      return {
        connected: false,
        online: false,
        state: "offline",
        maintenance: false,
        serverMessage: cachedStatus?.server_message ?? null,
        minAppVersion: cachedStatus?.min_app_version ?? null,
        outdated: false,
        pendingCount: counts.pendingCount,
        failedCount: counts.failedCount,
        unsyncedCount: counts.unsyncedCount,
        lastSyncedAt,
        cached: Boolean(cachedStatus),
        error: error?.message || "No se pudo conectar con el servidor.",
        timestamp,
      };
    }
  },

  async getCurrentVersion() {
    const status = await this.getStatus();
    return status.minAppVersion;
  },

  async isOnMaintenance() {
    const status = await this.getStatus();
    return status.maintenance;
  },

  async syncPending() {
    if (syncInFlight) {
      return syncInFlight;
    }

    syncInFlight = (async () => {
      const pending = transactionService.listPending();
      const status = await this.getStatus({ forceRefresh: true });

      if (pending.length === 0) {
        return {
          syncedCount: 0,
          failedCount: status.failedCount,
          pendingCount: status.pendingCount,
          unsyncedCount: status.unsyncedCount,
          lastSyncedAt: status.lastSyncedAt,
          connected: status.connected,
          online: status.online,
          maintenance: status.maintenance,
          state: status.state,
          error: status.error,
          errors: [],
          skipped: false,
        };
      }

      if (!status.online || status.maintenance) {
        const counts = transactionService.getSyncCounts();
        const reason = status.maintenance
          ? "El servidor está en modo mantenimiento. Las ventas siguen guardadas localmente."
          : status.error ||
            "Sin conexión al servidor. Las ventas siguen guardadas localmente.";

        return {
          syncedCount: 0,
          failedCount: counts.failedCount,
          pendingCount: counts.pendingCount,
          unsyncedCount: counts.unsyncedCount,
          lastSyncedAt: getLastSyncedAt(),
          connected: false,
          online: status.online,
          maintenance: status.maintenance,
          state: status.state,
          error: reason,
          errors: [reason],
          skipped: true,
        };
      }

      const supabase = await getSupabaseClient();
      let syncedCount = 0;
      const errors = [];
      let lastSyncedAt = getLastSyncedAt();

      for (const tx of pending) {
        try {
          const payload = toRemoteTransactionPayload(tx);
          const { error } = await supabase
            .from("transactions")
            .upsert(payload, { onConflict: "idempotency_key" });

          if (error) {
            throw error;
          }

          const now = new Date().toISOString();
          transactionService.markSynced(tx.id, now);
          lastSyncedAt = setLastSyncedAt(now);
          syncedCount += 1;
        } catch (err) {
          const message =
            err?.message || "Error al enviar la transacción al servidor.";
          transactionService.markSyncFailed(tx.id, message);
          errors.push(`${tx.folio || tx.id}: ${message}`);
        }
      }

      const finalCounts = transactionService.getSyncCounts();

      return {
        syncedCount,
        failedCount: finalCounts.failedCount,
        pendingCount: finalCounts.pendingCount,
        unsyncedCount: finalCounts.unsyncedCount,
        lastSyncedAt,
        connected: errors.length === 0 || syncedCount > 0,
        online: true,
        maintenance: false,
        state: "online",
        error: errors.length > 0 ? errors[0] : null,
        errors,
        skipped: false,
      };
    })();

    try {
      return await syncInFlight;
    } finally {
      syncInFlight = null;
    }
  },

  startAutoSync({ intervalMs = DEFAULT_SYNC_INTERVAL_MS, onSync } = {}) {
    this.stopAutoSync();
    autoSyncTimer = setInterval(async () => {
      try {
        const counts = transactionService.getSyncCounts();
        if (counts.unsyncedCount === 0) return;
        const result = await this.syncPending();
        onSync?.(result);
      } catch {
        // Keep background loop resilient
      }
    }, intervalMs);

    if (typeof autoSyncTimer.unref === "function") {
      autoSyncTimer.unref();
    }

    return () => this.stopAutoSync();
  },

  stopAutoSync() {
    if (autoSyncTimer) {
      clearInterval(autoSyncTimer);
      autoSyncTimer = null;
    }
  },
};
