import { randomBytes, createHash } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { sql } from "drizzle-orm";
import { z } from "zod";
import type { Database } from "@/lib/db/types";

const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const createToken = () => randomBytes(32).toString("base64url");

export type RecoveryDependencies = {
	db: Database;
	origin: string;
	passwordMailConfigured: boolean;
	sendPasswordLink(email: string, code: string, origin: string): Promise<void>;
};

export async function issueLink(db: Database, email: string) {
	const code = createToken();
	const issued = await db.transaction(async (tx) => {
		const {
			rows: [user],
		} = await tx.execute(sql`
			SELECT u.id FROM auth.\"user\" u JOIN auth.account c ON c.\"userId\"=u.id
			WHERE u.email=${email.toLowerCase()} AND c.\"providerId\"='credential' FOR UPDATE OF u`);
		if (!user) return false;
		const { rows } = await tx.execute(sql`
			INSERT INTO auth.reset_request (digest,user_id)
			SELECT ${digest(code)},${user.id} WHERE (
				SELECT count(*) FROM auth.reset_request WHERE user_id=${user.id}
					AND issued_at > clock_timestamp()-interval '1 hour'
			) < 5 AND NOT EXISTS (
				SELECT FROM auth.reset_request WHERE user_id=${user.id}
					AND issued_at > clock_timestamp()-interval '1 minute'
			) RETURNING digest`);
		return rows.length === 1;
	});
	return issued ? code : null;
}

export async function resetPassword(db: Database, code: string, password: string) {
	const hash = await hashPassword(password);
	return db.transaction(async (tx) => {
		const {
			rows: [user],
		} = await tx.execute(sql`
			SELECT u.id FROM auth.\"user\" u JOIN auth.reset_request r ON r.user_id=u.id
			WHERE r.digest=${digest(code)} FOR UPDATE OF u`);
		if (!user) return false;
		const { rows } = await tx.execute(sql`
			UPDATE auth.reset_request SET consumed=true WHERE digest=${digest(code)}
				AND NOT consumed AND issued_at > clock_timestamp()-interval '30 minutes' RETURNING user_id`);
		if (!rows.length) return false;
		await tx.execute(sql`UPDATE auth.account SET password=${hash}, \"updatedAt\"=now()
			WHERE \"userId\"=${user.id} AND \"providerId\"='credential'`);
		await tx.execute(sql`UPDATE auth.reset_request SET consumed=true WHERE user_id=${user.id} AND NOT consumed`);
		await tx.execute(sql`DELETE FROM auth.session WHERE \"userId\"=${user.id}`);
		return true;
	});
}

export async function recover(request: Request, path: string, dependencies: RecoveryDependencies) {
	const body = await request.json().catch(() => null);
	if (path === "request-password-reset") {
		const email = z.email().safeParse(body?.email);
		if (!email.success) return new Response(null, { status: 400 });
		if (!dependencies.passwordMailConfigured) throw new Error("Mail unavailable");
		const code = await issueLink(dependencies.db, email.data);
		if (code) {
			await dependencies.sendPasswordLink(email.data, code, dependencies.origin)
				.catch(() => console.error("Recovery delivery failed"));
		}
		return Response.json({ status: true });
	}
	const input = z
		.strictObject({
			token: z.string().regex(/^[\w-]{43}$/),
			newPassword: z.string().min(8).max(128),
		})
		.safeParse(body);
	if (!input.success || !(await resetPassword(dependencies.db, input.data.token, input.data.newPassword))) {
		return new Response(null, { status: 400 });
	}
	return Response.json({ status: true });
}
