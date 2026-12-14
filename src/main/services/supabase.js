// src/main/services/supabase.js
import path from "node:path";

let cachedClient = null;
let envLoaded = false;
let lastConfigError = null;
let overrideClient = undefined;

async function ensureEnvLoaded() {
  if (envLoaded) return;
  envLoaded = true;

  let baseDir = process.cwd();
  try {
    const { app } = await import("electron");
    if (app && typeof app.getAppPath === "function") {
      baseDir = app.getAppPath();
    }
  } catch {
    // Running outside Electron (e.g. unit tests)
  }

  const envPath = path.join(baseDir, ".env");
  try {
    const { default: dotenv } = await import("dotenv");
    dotenv.config({ path: envPath });
  } catch {
    if (typeof process.loadEnvFile === "function") {
      try {
        process.loadEnvFile(envPath);
      } catch {
        // .env file is optional when running offline
      }
    }
  }
}

export function setSupabaseClientOverride(client) {
  overrideClient = client;
  if (client === undefined) {
    cachedClient = null;
    lastConfigError = null;
  }
}

export function getSupabaseConfigError() {
  return lastConfigError;
}

export async function getSupabaseClient() {
  if (overrideClient !== undefined) {
    lastConfigError = overrideClient
      ? null
      : "Supabase client is disabled or not configured.";
    return overrideClient;
  }

  if (cachedClient) return cachedClient;

  await ensureEnvLoaded();

  const url = process.env.SUPABASE_URL?.trim();
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    lastConfigError =
      "Faltan credenciales SUPABASE_URL o SUPABASE_ANON_KEY en el archivo .env.";
    return null;
  }

  try {
    const modName = "@supabase/supabase-js";
    const { createClient } = await import(/* @vite-ignore */ modName);
    cachedClient = createClient(url, anonKey);
    lastConfigError = null;
    return cachedClient;
  } catch (error) {
    lastConfigError = `No se pudo cargar @supabase/supabase-js: ${error.message}`;
    return null;
  }
}
