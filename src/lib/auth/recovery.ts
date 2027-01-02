import { randomBytes, createHash } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { sql } from "drizzle-orm";
import { Resend } from "resend";
import { z } from "zod";
import { db, origin } from "./service.ts";

const digest = (token: string) => createHash("sha256").update(token).digest("hex");
const token = () => randomBytes(32).toString("base64url");

export function mailer() {
	const { RESEND_API_KEY, RESEND_FROM } = process.env;
	if (!RESEND_API_KEY?.trim() || !RESEND_FROM?.trim()) throw new Error("Mail unavailable");
	const resend = new Resend(RESEND_API_KEY);
	return async (email: string, code: string) => {
		const link = origin() + "/reset-password#" + code;
		const { data, error } = await resend.emails.send(
			{
				from: RESEND_FROM,
				to: email,
				subject: "Set your NICdesk password",
				text: "Use this link within 30 minutes to set your password.\n" + link,
			},
			{ idempotencyKey: "password-link/" + digest(code) }
		);
		if (error || !data?.id) throw new Error("Mail delivery failed");
	};
}

export async function issueLink(email: string) {
	const code = token();
	const issued = await db().transaction(async (tx) => {
		const {
			rows: [user],
		} = await tx.execute(sql`
      SELECT u.id FROM auth."user" u JOIN auth.account c ON c."userId"=u.id
      WHERE u.email=${email.toLowerCase()} AND c."providerId"='credential' FOR UPDATE OF u`);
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

export async function resetPassword(code: string, password: string) {
	const hash = await hashPassword(password);
	return db().transaction(async (tx) => {
		const {
			rows: [user],
		} = await tx.execute(sql`
      SELECT u.id FROM auth."user" u JOIN auth.reset_request r ON r.user_id=u.id
      WHERE r.digest=${digest(code)} FOR UPDATE OF u`);
		if (!user) return false;
		const { rows } = await tx.execute(sql`
      UPDATE auth.reset_request SET consumed=true WHERE digest=${digest(code)}
        AND NOT consumed AND issued_at > clock_timestamp()-interval '30 minutes' RETURNING user_id`);
		if (!rows.length) return false;
		await tx.execute(sql`UPDATE auth.account SET password=${hash}, "updatedAt"=now()
      WHERE "userId"=${user.id} AND "providerId"='credential'`);
		await tx.execute(sql`UPDATE auth.reset_request SET consumed=true WHERE user_id=${user.id} AND NOT consumed`);
		await tx.execute(sql`DELETE FROM auth.session WHERE "userId"=${user.id}`);
		return true;
	});
}

export async function recover(request: Request, path: string) {
	const body = await request.json().catch(() => null);
	if (path === "request-password-reset") {
		const email = z.email().safeParse(body?.email);
		if (!email.success) return new Response(null, { status: 400 });
		const send = mailer();
		const code = await issueLink(email.data);
		if (code) await send(email.data, code).catch(() => console.error("Recovery delivery failed"));
		return Response.json({ status: true });
	}
	const input = z
		.strictObject({
			token: z.string().regex(/^[\w-]{43}$/),
			newPassword: z.string().min(8).max(128),
		})
		.safeParse(body);
	if (!input.success || !(await resetPassword(input.data.token, input.data.newPassword))) {
		return new Response(null, { status: 400 });
	}
	return Response.json({ status: true });
}
