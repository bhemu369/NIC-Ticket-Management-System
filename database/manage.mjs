import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Client } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { migrate } from "drizzle-orm/neon-serverless/migrator";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { developmentTarget } from "../src/config/neon-target.ts";

const migrationDirectory = fileURLToPath(new URL("./migrations/", import.meta.url));
const maintenanceLockKey = 81270201;

class InvalidCommandUsageError extends Error {}

function parseDatabaseCommand(cliArguments) {
  const [commandName, ...commandArguments] = cliArguments;
  const supportedCommands = ["migrate", "check", "bootstrap-admin"];
  if (!supportedCommands.includes(commandName)) {
    throw new InvalidCommandUsageError("Usage: pnpm db:migrate | pnpm db:check | pnpm db:bootstrap-admin <account-email>");
  }

  if (commandName === "bootstrap-admin") {
    const accountEmail = commandArguments[0]?.trim().toLowerCase();
    if (commandArguments.length !== 1 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(accountEmail ?? "")) {
      throw new InvalidCommandUsageError("Usage: pnpm db:bootstrap-admin <account-email>");
    }
    return { commandName, accountEmail };
  }

  if (commandArguments.length !== 0) throw new InvalidCommandUsageError(`Usage: pnpm db:${commandName}`);
  return { commandName };
}

function createDevelopmentDatabaseClient() {
  const databaseUrl = new URL(process.env.DATABASE_URL_UNPOOLED ?? "");
  const acceptedSslModes = ["require", "verify-ca", "verify-full"];
  const isConfiguredDevelopmentTarget =
    process.env.NEON_BRANCH === "development" &&
    process.env.NEON_BRANCH_ID === developmentTarget.branchId &&
    databaseUrl.hostname === developmentTarget.directHost &&
    databaseUrl.username === "neondb_owner" &&
    databaseUrl.pathname === "/neondb" &&
    ["postgresql:", "postgres:"].includes(databaseUrl.protocol) &&
    acceptedSslModes.includes(databaseUrl.searchParams.get("sslmode"));

  if (!isConfiguredDevelopmentTarget) throw new Error("Unexpected development target.");
  return new Client({ connectionString: databaseUrl.href, connectionTimeoutMillis: 10_000 });
}

async function verifyDevelopmentDatabaseIdentity(databaseClient) {
  const { rows: [databaseIdentity] } = await databaseClient.query(
    "SELECT current_user AS role, current_database() AS db, current_setting('server_version_num')::int AS version"
  );
  const isExpectedDevelopmentDatabase =
    databaseIdentity.role === "neondb_owner" &&
    databaseIdentity.db === "neondb" &&
    Math.floor(databaseIdentity.version / 10_000) === 18;

  if (!isExpectedDevelopmentDatabase) throw new Error("Unexpected database identity.");
}

async function acquireDatabaseMaintenanceLock(databaseClient) {
  const { rows: [lockStatus] } = await databaseClient.query(
    "SELECT pg_try_advisory_lock($1) AS acquired",
    [maintenanceLockKey]
  );
  if (!lockStatus.acquired) throw new Error("Another database command is running.");
}

async function verifyMigrationHistoryMatchesFiles(databaseClient) {
  const { rows: [migrationLedger] } = await databaseClient.query(
    "SELECT to_regclass('drizzle.__drizzle_migrations') AS name"
  );
  if (!migrationLedger.name) return;

  const localMigrations = readMigrationFiles({ migrationsFolder: migrationDirectory });
  const { rows: appliedMigrations } = await databaseClient.query(
    "SELECT hash, created_at FROM drizzle.__drizzle_migrations ORDER BY created_at"
  );
  const historyMatchesFiles = appliedMigrations.every(
    (appliedMigration, index) => appliedMigration.hash === localMigrations[index]?.hash &&
      Number(appliedMigration.created_at) === localMigrations[index]?.folderMillis
  );
  if (!historyMatchesFiles) throw new Error("Migration history differs from the reviewed SQL.");
}

async function applyRuntimeDatabaseGrants(databaseClient) {
  const grantSql = await readFile(new URL("./grants.sql", import.meta.url), "utf8");
  await databaseClient.query("BEGIN");
  try {
    await databaseClient.query(grantSql);
    await databaseClient.query("COMMIT");
  } catch (error) {
    await databaseClient.query("ROLLBACK");
    throw error;
  }
}

async function runDevelopmentMigrations(databaseClient) {
  await verifyMigrationHistoryMatchesFiles(databaseClient);
  await migrate(drizzle(databaseClient), { migrationsFolder: migrationDirectory });
  await applyRuntimeDatabaseGrants(databaseClient);
  console.log("Development migrations and runtime grants verified.");
}

async function runDevelopmentSchemaChecks(databaseClient) {
  const schemaCheckSql = await readFile(new URL("./tests/schema-checks.sql", import.meta.url), "utf8");
  await databaseClient.query(schemaCheckSql);
  console.log("Schema checks passed. Fixture rows rolled back. Identity sequences may advance.");
}

async function assignFirstAdminByEmail(databaseClient, accountEmail) {
  const assignmentResult = await databaseClient.query(
    `WITH assigned AS (
      INSERT INTO ptm.admin_assignment (account_id)
      SELECT a.id
      FROM ptm.account a
      JOIN auth."user" u ON u.id = a.subject_ref
      WHERE a.issuer = 'better-auth'
        AND lower(u.email) = $1
        AND a.active
        AND NOT EXISTS (SELECT FROM ptm.staff_eligibility WHERE account_id = a.id)
        AND NOT EXISTS (SELECT FROM ptm.participant WHERE account_id = a.id)
      RETURNING account_id
    )
    INSERT INTO ptm.audit_event (process_name, subject_kind, subject_ref, action, changes)
    SELECT 'trusted-owner', 'account', account_id::text, 'bootstrapAdmin', '{"admin":true}'
    FROM assigned`,
    [accountEmail]
  );

  if (assignmentResult.rowCount !== 1) {
    throw new Error("Account unavailable or not eligible for first Admin assignment.");
  }
  console.log("First Admin assigned and audited.");
}

async function executeDatabaseCommand(parsedCommand, databaseClient) {
  switch (parsedCommand.commandName) {
    case "migrate":
      await runDevelopmentMigrations(databaseClient);
      return;
    case "check":
      await runDevelopmentSchemaChecks(databaseClient);
      return;
    case "bootstrap-admin":
      await assignFirstAdminByEmail(databaseClient, parsedCommand.accountEmail);
  }
}

async function runDatabaseMaintenanceCli() {
  let databaseClient;
  let currentStage = "command selection";

  try {
    const parsedCommand = parseDatabaseCommand(process.argv.slice(2));
    currentStage = "development owner connection";
    databaseClient = createDevelopmentDatabaseClient();
    await databaseClient.connect();

    currentStage = "database identity verification";
    await verifyDevelopmentDatabaseIdentity(databaseClient);

    currentStage = "exclusive development maintenance lock";
    await acquireDatabaseMaintenanceLock(databaseClient);

    currentStage = parsedCommand.commandName === "check"
      ? "development schema checks"
      : `${parsedCommand.commandName} command`;
    await executeDatabaseCommand(parsedCommand, databaseClient);
  } catch (error) {
    // Don't print driver errors: they can contain connection details.
    if (error instanceof InvalidCommandUsageError) console.error(error.message);
    else console.error(`Development database command failed during ${currentStage}.`);
    process.exitCode = 1;
  } finally {
    // Closing the direct connection releases the session-level maintenance lock.
    if (databaseClient) {
      try {
        await databaseClient.end();
      } catch {
        process.exitCode = 1;
      }
    }
  }
}

await runDatabaseMaintenanceCli();
