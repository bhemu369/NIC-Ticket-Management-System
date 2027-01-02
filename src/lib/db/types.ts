import type { getDatabase } from "./client.ts";

/** Drizzle handles shared by the web runtime, tests and standalone Node processes. */
export type Database = ReturnType<typeof getDatabase>;
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];
export type QueryExecutor = Pick<Transaction, "execute">;
