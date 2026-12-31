import "server-only";
import { getDatabase as sharedDatabase, getPostgresPool as sharedPool } from "./client";

export function getDatabase() { return sharedDatabase("app_user"); }
export function getPostgresPool() { return sharedPool("app_user"); }
export { closeDatabase } from "./client";
