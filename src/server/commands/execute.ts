import { createHash } from "node:crypto";
import { sql } from "drizzle-orm";
import { z } from "zod";
import type { Database, QueryExecutor, Transaction } from "@/lib/db/types";
import { problem, type AuthIdentity } from "@/server/auth";

export type Scope = { actorId: string; projectId: string | null; revision: string | null };
type Change = {
	resultRef: string;
	subjectKind: string;
	changes: Record<string, unknown>;
	reason?: string;
};

export type CommandRuntime = {
	db: Database;
	origin: string;
	identity(headers: Headers): Promise<AuthIdentity | null>;
};

type Command = {
	operationId: string;
	projectId: string | null;
	authorize: (db: QueryExecutor, actorId: string) => Promise<void>;
} & (
	| { write?: never; resourcePath?: (resultRef: string) => string }
	| {
			write: (tx: Transaction, scope: Scope) => Promise<Change>;
			input: object;
			expectedRevision?: string;
			readRevision?: (tx: Transaction, scope: Scope) => Promise<string>;
			resourcePath?: (resultRef: string) => string;
			successStatus?: 200 | 201;
	  }
);

const revision = z.string().regex(/^[1-9]\d*$/);
export const projectId = revision.max(19).refine((id) => id.length < 19 || id <= "9223372036854775807");
const committedAt = sql`to_char(committed_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS committed_at`;

export class CommandError extends Error {
	readonly status: number;
	readonly code: string;

	constructor(status: number, code: string) {
		super(code);
		this.status = status;
		this.code = code;
	}
}

async function lockScope(tx: Transaction, actor: AuthIdentity, project: string | null): Promise<Scope> {
	// A division may not exist yet during first HoD provisioning.
	const { rows: [scope] } = await tx.execute<{ revision: string }>(
		project === null
			? sql`SELECT revision::text FROM ptm.division WHERE id=1 FOR UPDATE`
			: sql`SELECT revision::text FROM ptm.project WHERE id=${project} FOR UPDATE`,
	);
	await tx.execute(sql`SELECT id FROM ptm.account WHERE id=${actor.id} FOR UPDATE`);
	const { rows } = await tx.execute(sql`
		SELECT a.id FROM ptm.account a JOIN auth.session s ON s."userId"=a.subject_ref
		WHERE a.id=${actor.id} AND a.active AND s.id=${actor.sessionId} AND s."expiresAt">clock_timestamp()`);
	if (!rows.length) throw new CommandError(401, "AUTH_REQUIRED");
	return { actorId: actor.id, projectId: project, revision: scope?.revision ?? null };
}

export async function executeCommand(
	dependencies: CommandRuntime,
	request: Request,
	command: Command,
	receiptAttempt?: string,
) {
	for (let retry = 0; ; retry++) {
		try {
			return await runCommand(dependencies, request, command, receiptAttempt);
		} catch (error) {
			if (error instanceof CommandError) return problem(error.status, error.code);
			// Only PostgreSQL's explicit rollback errors are safe to retry automatically.
			const failure = error as { code?: string; cause?: { code?: string } };
			const code = failure?.cause?.code ?? failure?.code;
			if (retry === 0 && (code === "40001" || code === "40P01")) continue;
			return problem(503, command.write ? "RECONCILE_REQUIRED" : "UNAVAILABLE");
		}
	}
}

async function runCommand(
	dependencies: CommandRuntime,
	request: Request,
	command: Command,
	receiptAttempt?: string,
) {
	const { operationId, projectId, write } = command;
	const attempt = write ? request.headers.get("Idempotency-Key") : receiptAttempt;
	if (write && request.headers.get("origin") !== dependencies.origin) return problem(403, "FORBIDDEN");
	if (!z.uuid().safeParse(attempt).success) return problem(400, "INVALID_REQUEST");
	if (write && !revision.optional().safeParse(command.expectedRevision).success) {
		return problem(422, "VALIDATION_FAILED");
	}
	const actor = await dependencies.identity(request.headers);
	if (!actor) return problem(401, "AUTH_REQUIRED");
	await command.authorize(dependencies.db, actor.id);

	// Keep the original serialized staff input compatible with PB-03 receipts.
	const fingerprint = write
		? createHash("sha256")
			.update(JSON.stringify({ ...command.input, expectedRevision: command.expectedRevision }))
			.digest("hex")
		: null;
	const result = await dependencies.db.transaction(async (tx) => {
		const scope = await lockScope(tx, actor, projectId);
		await command.authorize(tx, actor.id);
		const { rows: [saved] } = await tx.execute<{
			input_fingerprint: string;
			result_ref: string;
			committed_at: string;
		}>(sql`
			SELECT input_fingerprint, result_ref, ${committedAt} FROM ptm.command_receipt
			WHERE actor_id=${actor.id} AND operation=${operationId} AND attempt=${attempt}
			  AND project_id IS NOT DISTINCT FROM ${projectId}::bigint`);
		if (saved) {
			if (write && saved.input_fingerprint !== fingerprint) throw new CommandError(409, "IDEMPOTENCY_CONFLICT");
			return { resultRef: saved.result_ref, committedAt: saved.committed_at, replayed: true };
		}
		if (!write) throw new CommandError(404, "NOT_FOUND");
		if (command.expectedRevision !== undefined) {
			const currentRevision = command.readRevision ? await command.readRevision(tx, scope) : scope.revision;
			if (command.expectedRevision !== currentRevision) throw new CommandError(409, "REVISION_CONFLICT");
		}

		const change = await write(tx, scope);
		await tx.execute(sql`
			INSERT INTO ptm.audit_event (project_id,actor_id,subject_kind,subject_ref,action,changes,reason)
			VALUES (${projectId},${actor.id},${change.subjectKind},${change.resultRef},${operationId},
				${JSON.stringify(change.changes)}::jsonb,${change.reason ?? null})`);
		const { rows: [receipt] } = await tx.execute<{ committed_at: string }>(sql`
			INSERT INTO ptm.command_receipt (actor_id,project_id,operation,attempt,input_fingerprint,result_ref)
			VALUES (${actor.id},${projectId},${operationId},${attempt},${fingerprint},${change.resultRef})
			RETURNING ${committedAt}`);
		return { resultRef: change.resultRef, committedAt: receipt.committed_at, replayed: false };
	}, { isolationLevel: "read committed" });

	const headers = new Headers({ "Cache-Control": "private, no-store" });
	const resourcePath = command.resourcePath?.(result.resultRef) ?? null;
	const status = result.replayed || !write ? 200 : command.successStatus ?? 201;
	if (status === 201) {
		const query = new URLSearchParams({ operationId });
		if (projectId) query.set("projectId", projectId);
		headers.set("Location", resourcePath ?? `/api/v1/command-receipts/${attempt}?${query}`);
	}
	return Response.json({ attempt, operationId, projectId, resourcePath, ...result }, { status, headers });
}
