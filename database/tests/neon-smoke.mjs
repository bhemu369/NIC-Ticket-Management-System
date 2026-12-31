import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { HeadBucketCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { closeDatabase, getDatabase } from "../../src/lib/db/client.ts";
import {
  evidenceBucket as bucket, getObjectStorage, closeObjectStorage,
  uploadTicketEvidence, downloadTicketEvidence, deleteTicketEvidence,
} from "../../src/lib/storage/client.ts";

const write = process.argv.includes("--write-storage");
const role = "app_user";
let failed = false;
let stage = "target verification";
let uploaded = false;
const key = `smoke/${randomUUID()}.txt`;

try {
  // The clients validate the development branch ID and endpoint before connecting.
  if (process.env.NEON_BRANCH !== "development") throw new Error("Development only.");
  if (process.argv.slice(2).some(arg => arg !== "--write-storage")) throw new Error("Unknown smoke option.");
  stage = "database connection and read-only transaction";
  const db = getDatabase(role);
  await db.transaction(async (tx) => {
    const result = await tx.execute(sql`SELECT current_user AS role, current_database() AS db, current_setting('server_version_num')::int AS version, EXISTS (SELECT 1 FROM ptm.account) AS has_accounts`);
    const row = result.rows[0];
    if (row.role !== role || row.db !== "neondb" || Math.floor(Number(row.version) / 10000) !== 18) throw new Error("DB identity mismatch.");
  }, { accessMode: "read only" });
  console.log(`PostgreSQL 18 / Drizzle transaction verified (${role}).`);
  stage = "evidence bucket read";
  const storage = getObjectStorage();
  await storage.send(new HeadBucketCommand({ Bucket: bucket }));
  console.log("Private evidence bucket reachable.");
  if (write) {
    stage = "synthetic evidence round trip";
    const bytes = Buffer.from("Synthetic development smoke payload");
    await uploadTicketEvidence(key, bytes, "text/plain");
    uploaded = true;
    const result = await downloadTicketEvidence(key);
    if (!Buffer.from(result.body).equals(bytes)) throw new Error("Object mismatch.");
    await deleteTicketEvidence(key);
    uploaded = false;
    try {
      await storage.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
      throw new Error("Temporary object still exists.");
    } catch (error) {
      if (error.$metadata?.httpStatusCode !== 404 && !["NotFound", "NoSuchKey"].includes(error.name)) throw error;
    }
    console.log("Development object upload/download/delete verified.");
  }
} catch {
  console.error(`Neon smoke failed at ${stage}: verify development configuration, credentials, network and schema. No sensitive details logged.`);
  failed = true;
} finally {
  if (uploaded) {
    try { await deleteTicketEvidence(key); }
    catch { failed = true; console.error("Temporary smoke object cleanup failed; inspect the development smoke/ prefix."); }
  }
  closeObjectStorage();
  await closeDatabase().catch(() => { failed = true; });
}
if (failed) process.exitCode = 1;
