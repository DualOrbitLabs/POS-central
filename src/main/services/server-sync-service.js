import { app } from "electron";
import { supabase } from "./supabase.js";
import {
  loadFromCache,
  saveWithTimestamp,
  shouldFetchDatum,
} from "./caching-service.js";

const CACHE_KEY = "server_status";

// Fetch the full status row, cache it, return it.
async function fetchStatusRow() {
  const { data, error } = await supabase.from("status").select("*").single();
  if (error) throw error;
  saveWithTimestamp(CACHE_KEY, data);
  return data;
}

// Cache-aware accessor
async function getStatusRow(maxAgeMs) {
  if (!shouldFetchDatum(CACHE_KEY, maxAgeMs)) {
    return loadFromCache(CACHE_KEY);
  }
  return fetchStatusRow();
}

export const serverSyncService = {
  async getStatus() {
    try {
      const status = await getStatusRow();
      const appVersion = app.getVersion();

      return {
        online: true,
        maintenance: !!status.maintenance_mode,
        serverMessage: status.server_message ?? null,
        minAppVersion: status.min_app_version,
        outdated: appVersion !== status.min_app_version,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error("Supabase status check failed:", error.message);
      return { online: false, error: error.message, outdated: false };
    }
  },

  async getCurrentVersion() {
    try {
      const status = await getStatusRow();
      return status.min_app_version;
    } catch (error) {
      console.error("getCurrentVersion failed:", error.message);
      return null;
    }
  },

  async isOnMaintenance() {
    try {
      const status = await getStatusRow();
      return !!status.maintenance_mode;
    } catch (error) {
      console.error("isOnMaintenance failed:", error.message);
      return false; // fail open? or fail closed? you decide
    }
  },

  syncPending() {
    throw new Error("syncPending not implemented yet.");
  },
};