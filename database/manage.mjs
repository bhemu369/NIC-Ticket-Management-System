import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Client } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { migrate } from "drizzle-orm/neon-serverless/migrator";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { developmentTarget } from "../src/config/neon-target.ts";

const migrationsFolder = fileURLToPath(new URL("./migrations/", import.meta.url));
const command = process.argv[2];

function developmentClient() {
  const url = new URL(process.env.DATABASE_URL_UNPOOLED ?? "");
  if (
    process.env.NEON_BRANCH !== "development" ||
    process.env.NEON_BRANCH_ID !== developmentTarget.branchId ||
    url.hostname !== developmentTarget.directHost ||
    url.username !== "neondb_owner" || url.pathname !== "/neondb" ||
    !["postgresql:", "postgres:"].includes(url.protocol) ||
    !["require", "verify-ca", "verify-full"].includes(url.searchParams.get("sslmode"))
  ) {
    throw new Error("Unexpected development target.");
  }
  return new Client({ connectionString: url.href, connectionTimeoutMillis: 10_000 });
}

async function verifyHistory(client) {
  const { rows: [ledger] } = await client.query("SELECT to_regclass('drizzle.__drizzle_migrations') AS name");
  if (!ledger.name) return;
  const files = readMigrationFiles({ migrationsFolder });
  const { rows } = await client.query("SELECT hash, created_at FROM drizzle.__drizzle_migrations ORDER BY created_at");
  for (const [i, row] of rows.entries()) {
    if (row.hash !== files[i]?.hash || Number(row.created_at) !== files[i]?.folderMillis) {
      throw new Error("Migration history differs from the reviewed SQL.");
    }
  }
}

async function applyGrants(client) {
  const grants = await readFile(new URL("./grants.sql", import.meta.url), "utf8");
  await client.query("BEGIN");
  try {
    await client.query(grants);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}

let client;
let stage = "command selection (migrate or check)";
try {
  if (process.argv.length !== 3 || !["migrate", "check", "bootstrap-admin"].includes(command)) {
    throw new Error("Choose an explicit database command.");
  }
  stage = "development owner connection";
  client = developmentClient();
  await client.connect();
  stage = "database identity verification";
  const { rows: [identity] } = await client.query(
    "SELECT current_user AS role, current_database() AS db, current_setting('server_version_num')::int AS version",
  );
  if (identity.role !== "neondb_owner" || identity.db !== "neondb" || Math.floor(identity.version / 10000) !== 18) {
    throw new Error("Unexpected database identity.");
  }

  // The session lock prevents running the fixture during a migration. Disconnect releases it.
  stage = "exclusive development maintenance lock";
  const { rows: [lock] } = await client.query("SELECT pg_try_advisory_lock(81270201) AS acquired");
  if (!lock.acquired) throw new Error("Another database command is running.");

  if (command === "bootstrap-admin") {
    stage = "first Admin assignment";
    const subject = process.env.ADMIN_SUBJECT_REF;
    if (!subject?.trim()) throw new Error("Trusted identity subject required.");
    const result = await client.query(`
      WITH assigned AS (
        INSERT INTO ptm.admin_assignment (account_id)
        SELECT a.id FROM ptm.account a JOIN auth."user" u ON u.id=a.subject_ref
        WHERE a.issuer='better-auth' AND a.subject_ref=$1 AND a.active
          AND NOT EXISTS (SELECT FROM ptm.staff_eligibility WHERE account_id=a.id)
          AND NOT EXISTS (SELECT FROM ptm.participant WHERE account_id=a.id)
        RETURNING account_id
      )
      INSERT INTO ptm.audit_event (process_name,subject_kind,subject_ref,action,changes)
      SELECT 'trusted-owner','account',account_id::text,'bootstrapAdmin','{"admin":true}' FROM assigned
    `, [subject]);
    if (result.rowCount !== 1) throw new Error("Identity unavailable.");
    console.log("First Admin assigned and audited.");
  } else if (command === "check") {
    stage = "schema checks (requires an empty development database with services stopped)";
    const fixture = await readFile(new URL("./tests/schema-checks.sql", import.meta.url), "utf8");
    await client.query(fixture);
    console.log("Schema checks passed. Fixture rows rolled back. Identity sequences may advance.");
  } else {
    stage = "migration history verification";
    await verifyHistory(client);
    stage = "SQL migration";
    await migrate(drizzle(client), { migrationsFolder });
    stage = "runtime grants after migration";
    await applyGrants(client);
    console.log("Development migrations and runtime grants verified.");
  }
} catch {
  // Closing the direct session also rolls back a failed fixture transaction.
  console.error(`Development database command failed at ${stage}.`);
  process.exitCode = 1;
} finally {
  if (client) await client.end().catch(() => { process.exitCode = 1; });
}
