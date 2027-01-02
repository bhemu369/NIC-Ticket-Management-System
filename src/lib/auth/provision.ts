import { createHash, randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { db, identity, issuer, origin, problem } from "./service.ts";
import { mailer, issueLink } from "./recovery.ts";

const operation = "provisionStaffAccount";
const projectId = z
	.string()
	.regex(/^[1-9]\d{0,18}$/)
	.refine((id) => BigInt(id) <= BigInt("9223372036854775807"));
const input = z
	.strictObject({
		email: z.email().transform((value) => value.toLowerCase()),
		displayName: z.string().trim().min(1),
		targetRole: z.enum(["hod", "team_member", "project_manager"]),
		projectId: projectId.nullable(),
	})
	.refine((data) => (data.targetRole === "hod") === (data.projectId === null));

export async function provision(request: Request, ref?: string) {
	try {
		if (!ref && request.headers.get("origin") !== origin()) return problem(403, "FORBIDDEN");
		const actor = await identity(request.headers);
		if (!actor) return problem(401, "AUTH_REQUIRED");
		if (!actor.admin) return problem(403, "FORBIDDEN");
		const attempt = ref ?? request.headers.get("Idempotency-Key");
		if (!z.uuid().safeParse(attempt).success) return problem(400, "INVALID_REQUEST");
		const params = new URL(request.url).searchParams;
		const data = ref ? null : input.safeParse(await request.json().catch(() => null));
		if (data && !data.success) return problem(422, "VALIDATION_FAILED");
		const draft = data?.data;
		const project = draft ? draft.projectId : params.get("projectId");
		if (
			ref &&
			(params.get("operationId") !== operation || (project !== null && !projectId.safeParse(project).success))
		) {
			return problem(400, "INVALID_REQUEST");
		}
		const fingerprint = createHash("sha256")
			.update(JSON.stringify(draft ?? null))
			.digest("hex");
		const result = await db().transaction(async (tx) => {
			const {
				rows: [admin],
			} = await tx.execute(sql`
        SELECT a.id FROM ptm.admin_assignment g JOIN ptm.account a ON a.id=g.account_id
        JOIN auth.session s ON s."userId"=a.subject_ref
        WHERE a.id=${actor.id} AND a.active AND s.id=${actor.sessionId}
          AND s."expiresAt">clock_timestamp() FOR UPDATE OF a`);
			if (!admin) return problem(403, "FORBIDDEN");
			const {
				rows: [existing],
			} = await tx.execute(sql`
        SELECT input_fingerprint, result_ref, committed_at FROM ptm.command_receipt
        WHERE actor_id=${actor.id} AND operation=${operation} AND attempt=${attempt}
          AND project_id IS NOT DISTINCT FROM ${project}::bigint`);
			if (existing) {
				if (draft && existing.input_fingerprint !== fingerprint) return problem(409, "IDEMPOTENCY_CONFLICT");
				return { ref: existing.result_ref, time: existing.committed_at, replayed: true };
			}
			if (!draft) return problem(404, "NOT_FOUND");
			const send = mailer();
			if (project) {
				const { rows } = await tx.execute(
					sql`SELECT id FROM ptm.project WHERE id=${project} AND state<>'archived' FOR UPDATE`
				);
				if (!rows.length) return problem(404, "NOT_FOUND");
			}
			const subject = randomUUID();
			const { rows } = await tx.execute(sql`
        INSERT INTO auth."user" (id,email,name) VALUES (${subject},${draft.email},${draft.displayName})
        ON CONFLICT (email) DO NOTHING RETURNING id`);
			if (!rows.length) return problem(409, "IDEMPOTENCY_CONFLICT");
			await tx.execute(sql`INSERT INTO auth.account (id,"accountId","providerId","userId")
        VALUES (${randomUUID()},${subject},'credential',${subject})`);
			const {
				rows: [target],
			} = await tx.execute(sql`INSERT INTO ptm.account (issuer,subject_ref,display_name)
        VALUES (${issuer},${subject},${draft.displayName}) RETURNING id::text`);
			await tx.execute(sql`INSERT INTO ptm.staff_eligibility (account_id,project_id,target_role)
        VALUES (${target.id},${project},${draft.targetRole})`);
			await tx.execute(sql`INSERT INTO ptm.audit_event (project_id,actor_id,subject_kind,subject_ref,action,changes)
        VALUES (${project},${actor.id},'account',${target.id},${operation},jsonb_build_object('targetRole',${draft.targetRole}::text))`);
			const {
				rows: [receipt],
			} = await tx.execute(sql`
        INSERT INTO ptm.command_receipt (actor_id,project_id,operation,attempt,input_fingerprint,result_ref)
        VALUES (${actor.id},${project},${operation},${attempt},${fingerprint},${target.id}) RETURNING committed_at`);
			return { ref: target.id, time: receipt.committed_at, replayed: false, send };
		});
		if (result instanceof Response) return result;
		if (draft && result.send) {
			const code = await issueLink(draft.email);
			if (code) await result.send(draft.email, code);
		}
		const headers = new Headers({ "Cache-Control": "private, no-store" });
		if (!result.replayed)
			headers.set(
				"Location",
				`/api/v1/command-receipts/${attempt}?operationId=${operation}${project ? "&projectId=" + project : ""}`
			);
		return Response.json(
			{
				attempt,
				operationId: operation,
				projectId: project,
				resultRef: result.ref,
				resourcePath: null,
				committedAt: result.time,
				replayed: result.replayed,
			},
			{ status: result.replayed ? 200 : 201, headers }
		);
	} catch {
		return problem(503, "RECONCILE_REQUIRED");
	}
}
