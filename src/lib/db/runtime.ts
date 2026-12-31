import { developmentTarget } from "../../config/neon-target.ts";

// Server-side runtime configuration; shared by Next.js and standalone Node.
export type RuntimeRole = "app_user" | "worker_user";

export function runtimeDatabaseConfig(env: NodeJS.ProcessEnv, expectedRole: RuntimeRole) {
  const value = env.DATABASE_URL;
  if (!value) throw new Error("DATABASE_URL is required.");
  let url: URL;
  try { url = new URL(value); } catch { throw new Error("Invalid DATABASE_URL."); }
  if (!["postgresql:", "postgres:"].includes(url.protocol) ||
      !url.hostname.split(".")[0].endsWith("-pooler") ||
      !url.hostname.endsWith(".neon.tech") ||
      !["require", "verify-ca", "verify-full"].includes(url.searchParams.get("sslmode") ?? "") ||
      url.username !== expectedRole || url.pathname !== "/neondb") {
    throw new Error("Expected a TLS-enabled pooled Neon URL for the configured runtime role.");
  }
  if (env.NEON_BRANCH !== "development" && env.NEON_BRANCH !== "production") {
    throw new Error("NEON_BRANCH must be development or production.");
  }
  if (env.NEON_BRANCH === "development" &&
      (env.NEON_BRANCH_ID !== developmentTarget.branchId || url.hostname !== developmentTarget.pooledHost)) {
    throw new Error("Development database target does not match the reviewed Neon branch.");
  }
  if (env.NODE_ENV === "development" && env.NEON_BRANCH !== "development") {
    throw new Error("Local development cannot use the production branch.");
  }
  const max = Number(env.DB_POOL_MAX ?? "5");
  if (!Number.isInteger(max) || max < 1 || max > 20) {
    throw new Error("DB_POOL_MAX must be an integer between 1 and 20.");
  }
  return { connectionString: value, max };
}

export function reportIdlePoolError(error: Error) {
  const code = (error as Error & { code?: unknown }).code;
  const safeCode = typeof code === "string" && /^[A-Z0-9_]{1,24}$/.test(code) ? code : "UNKNOWN";
  // Do not log the error object, connection string, SQL or customer data.
  console.error("Neon idle pool error", { code: safeCode });
}
