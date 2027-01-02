import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { getTableName, is, Table } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/pg-core";
import { readMigrationFiles } from "drizzle-orm/migrator";
import * as schema from "../../src/lib/db/schema.ts";
import { developmentTarget } from "../../src/config/neon-target.ts";
import { runtimeDatabaseConfig } from "../../src/lib/db/runtime.ts";

const migrations = readMigrationFiles({
  migrationsFolder: fileURLToPath(new URL("../migrations/", import.meta.url)),
});

const sample = {
  DATABASE_URL: `postgresql://app_user:dummy@${developmentTarget.pooledHost}/neondb?sslmode=require`,
  NEON_BRANCH: "development", NEON_BRANCH_ID: developmentTarget.branchId,
  NODE_ENV: "development",
};

test("runtime requires TLS, a pooled branch and the intended role", () => {
  assert.equal(runtimeDatabaseConfig(sample, "app_user").max, 5);
  assert.throws(() => runtimeDatabaseConfig(sample, "worker_user"), /runtime role/);
  assert.throws(() => runtimeDatabaseConfig({...sample, DATABASE_URL: sample.DATABASE_URL.replace("-pooler", "")}, "app_user"), /pooled/);
  assert.throws(() => runtimeDatabaseConfig({...sample, DATABASE_URL: sample.DATABASE_URL.replace("sslmode=require", "sslmode=disable")}, "app_user"), /TLS/);
  assert.throws(() => runtimeDatabaseConfig({...sample, NEON_BRANCH: "production"}, "app_user"), /production/);
  assert.throws(() => runtimeDatabaseConfig({...sample, NEON_BRANCH_ID: "br-unrelated"}, "app_user"), /reviewed/);
  assert.throws(() => runtimeDatabaseConfig({...sample, DB_POOL_MAX: "100"}, "app_user"), /DB_POOL_MAX/);
});

test("every domain table has a typed Drizzle mapping and primary key", () => {
  const baseline = readFileSync(new URL("../../docs/schema.sql", import.meta.url), "utf8");
  const names = [...baseline.matchAll(/^CREATE TABLE (?:ptm\.)?(\w+) \(/gm)].map(m => m[1]).sort();
  const tables = Object.values(schema).filter(v => is(v, Table));
  assert.equal(names.length, 40);
  assert.deepEqual(tables.map(getTableName).sort(), names);
  for (const table of tables) {
    const cfg = getTableConfig(table);
    assert.ok(cfg.columns.length > 0);
    assert.equal(cfg.schema, "ptm");
    assert.ok(cfg.primaryKeys.length === 1 || cfg.columns.some(c => c.primary), cfg.name);
  }
});

test("workflow columns are available in the Drizzle query mappings", () => {
  const fields = [
    [schema.projectMember, "revision", true],
    [schema.workRelation, "removed_at", false],
    [schema.subscription, "removed_at", false],
    [schema.publicationFollower, "removed_at", false],
    [schema.releaseAudience, "late_evidence_ref", false],
  ];
  for (const [table, name, required] of fields) {
    const column = getTableConfig(table).columns.find(c => c.name === name);
    assert.equal(column?.notNull, required, getTableName(table) + "." + name);
  }
});

test("journal migrations match the standalone schema without nested transaction control", () => {
  assert.ok(migrations.length >= 2);
  assert.match(migrations[0].hash, /^[a-f0-9]{64}$/);
  const sql = migrations.flatMap(migration => migration.sql).join("\n");
  const standalone = readFileSync(new URL("../../docs/schema.sql", import.meta.url), "utf8");
  const ddl = (text) => text.slice(text.indexOf("CREATE SCHEMA ptm;")).replace(/\nCOMMIT;\s*$/, "").replace(/\n{2,}/g, "\n").trim();
  assert.equal(ddl(sql), ddl(standalone), "Standalone SQL and the migrations have diverged");
  assert.match(sql, /CREATE SCHEMA ptm;/);
  assert.equal([...sql.matchAll(/^CREATE TABLE /gm)].length, 45);
  assert.doesNotMatch(sql, /^COMMIT;/m);
  assert.ok(migrations[0].sql.length > 60);
});
