import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { sql } from "drizzle-orm";
import { getDatabase } from "../db/index.ts";
import * as schema from "./schema.ts";

export const db = () => getDatabase();
export const issuer = "better-auth";

export function origin() {
	const url = new URL(process.env.BETTER_AUTH_URL ?? "");
	if (
		url.protocol !== "https:" &&
		!(
			process.env.NEON_BRANCH === "development" &&
			url.protocol === "http:" &&
			["localhost", "127.0.0.1"].includes(url.hostname)
		)
	) {
		throw new Error("Invalid authentication origin");
	}
	return url.origin;
}

function createAuth() {
	const secret = process.env.BETTER_AUTH_SECRET;
	if (!secret || secret.length < 32) throw new Error("Authentication secret required");
	const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = process.env;
	return betterAuth({
		baseURL: origin(),
		secret,
		database: drizzleAdapter(db(), { provider: "pg", schema, transaction: true }),
		emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128 },
		account: { accountLinking: { enabled: false }, encryptOAuthTokens: true },
		socialProviders: clientId && clientSecret ? { google: { clientId, clientSecret } } : {},
		session: { cookieCache: { enabled: false } },
		advanced: { useSecureCookies: origin().startsWith("https:") },
		logger: { disabled: true },
		databaseHooks: {
			user: {
				create: {
					after: async (user) => {
						await db().execute(sql`
          INSERT INTO ptm.account (issuer,subject_ref,display_name)
          VALUES (${issuer},${user.id},${user.name.trim() || "Requester"})
          ON CONFLICT (issuer,subject_ref) DO NOTHING`);
					},
				},
			},
		},
	});
}

let instance: ReturnType<typeof createAuth> | undefined;
export const auth = () => (instance ??= createAuth());

export async function identity(headers: Headers) {
	const current = await auth().api.getSession({ headers });
	if (!current) return null;
	const { user, session } = current;
	const {
		rows: [actor],
	} = await db().execute<{
		id: string;
		displayName: string;
		admin: boolean;
		participant: boolean;
		staff: boolean;
		staffProvisioned: boolean;
	}>(sql`
    SELECT a.id::text, a.display_name AS "displayName",
      EXISTS (SELECT FROM ptm.admin_assignment WHERE account_id=a.id) AS admin,
      EXISTS (SELECT FROM ptm.participant WHERE account_id=a.id) AS participant,
      EXISTS (SELECT FROM ptm.staff_eligibility WHERE account_id=a.id) AS "staffProvisioned",
      (EXISTS (SELECT FROM ptm.division WHERE hod_id=a.id)
       OR EXISTS (SELECT FROM ptm.project WHERE pm_id=a.id)
       OR EXISTS (SELECT FROM ptm.project_member WHERE account_id=a.id AND state='active')) AS staff
    FROM ptm.account a JOIN auth.session s ON s."userId"=a.subject_ref
    WHERE a.issuer=${issuer} AND a.subject_ref=${user.id} AND a.active
      AND s.id=${session.id} AND s."expiresAt">clock_timestamp()`);
	return actor ? { ...actor, sessionId: session.id } : null;
}

export function problem(status: number, code: string) {
	return Response.json(
		{ type: "about:blank", title: code, status, code, requestId: crypto.randomUUID() },
		{ status, headers: { "Content-Type": "application/problem+json", "Cache-Control": "private, no-store" } }
	);
}
