import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { reportIdlePoolError, runtimeDatabaseConfig, type RuntimeRole } from "./runtime.ts";
import * as schema from "./schema.ts";

function createDatabase(role: RuntimeRole) {
  if (typeof window !== "undefined") throw new Error("Database access is server-side only.");
  const config = runtimeDatabaseConfig(process.env, role);
  const pool = new Pool({
    ...config,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });
  pool.on("error", reportIdlePoolError);
  return { pool, db: drizzle(pool, { schema }), role };
}

type DatabaseState = ReturnType<typeof createDatabase>;
const globalForDatabase = globalThis as typeof globalThis & {
  neonTicketDatabase?: DatabaseState;
  neonTicketDatabaseClosing?: Promise<void>;
};

function getState(role: RuntimeRole) {
  if (globalForDatabase.neonTicketDatabaseClosing) throw new Error("Database pool is shutting down.");
  const existing = globalForDatabase.neonTicketDatabase;
  if (existing && existing.role !== role) throw new Error("A process may use only one runtime database role.");
  return globalForDatabase.neonTicketDatabase ??= createDatabase(role);
}

// Standalone Node worker must call these with worker_user, never with owner credentials.
export function getPostgresPool(role: RuntimeRole) { return getState(role).pool; }
export function getDatabase(role: RuntimeRole) { return getState(role).db; }

export async function closeDatabase() {
  if (globalForDatabase.neonTicketDatabaseClosing) return globalForDatabase.neonTicketDatabaseClosing;
  const state = globalForDatabase.neonTicketDatabase;
  if (!state) return;
  const closing = Promise.resolve().then(() => state.pool.end());
  globalForDatabase.neonTicketDatabaseClosing = closing;
  try { await closing; }
  finally {
    delete globalForDatabase.neonTicketDatabase;
    delete globalForDatabase.neonTicketDatabaseClosing;
  }
}
