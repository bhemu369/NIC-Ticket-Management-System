import { randomUUID } from "node:crypto";
import { betterAuth } from "better-auth";
import type { BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { sql } from "drizzle-orm";
import type { Database, Transaction } from "@/lib/db/types";
import * as schema from "./schema.ts";

export const issuer = "better-auth";

export async function createCredentialIdentity(tx: Transaction, email: string, displayName: string) {
	const subjectId = randomUUID();
	const { rows } = await tx.execute(sql`
		INSERT INTO auth."user" (id,email,name) VALUES (${subjectId},${email},${displayName})
		ON CONFLICT (email) DO NOTHING RETURNING id`);
	if (!rows.length) return null;
	await tx.execute(sql`INSERT INTO auth.account (id,"accountId","providerId","userId")
		VALUES (${randomUUID()},${subjectId},'credential',${subjectId})`);
	const { rows: [account] } = await tx.execute<{ id: string }>(sql`
		INSERT INTO ptm.account (issuer,subject_ref,display_name)
		VALUES (${issuer},${subjectId},${displayName}) RETURNING id::text`);
	return { accountId: account.id, subjectId };
}

export type AuthConfiguration = {
	baseURL: string;
	secret: string;
	branch: string | undefined;
	googleClientId?: string;
	googleClientSecret?: string;
};

export type AuthIdentity = {
	id: string;
	displayName: string;
	admin: boolean;
	participant: boolean;
	staff: boolean;
	staffProvisioned: boolean;
	sessionId: string;
};

export type AuthService = {
	auth: ReturnType<typeof betterAuth>;
	origin: string;
	identity(headers: Headers): Promise<AuthIdentity | null>;
};

export function authOrigin(configuration: Pick<AuthConfiguration, "baseURL" | "branch">) {
	const url = new URL(configuration.baseURL);
	if (
		url.protocol !== "https:" &&
		!(configuration.branch === "development" && url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))
	) {
		throw new Error("Invalid authentication origin");
	}
	return url.origin;
}

export function createAuthService(db: Database, configuration: AuthConfiguration): AuthService {
	if (!configuration.secret || configuration.secret.length < 32) throw new Error("Authentication secret required");
	const origin = authOrigin(configuration);
	const options: BetterAuthOptions = {
		baseURL: origin,
		secret: configuration.secret,
		database: drizzleAdapter(db, { provider: "pg", schema, transaction: true }),
		emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128 },
		account: { accountLinking: { enabled: false }, encryptOAuthTokens: true },
		socialProviders:
			configuration.googleClientId && configuration.googleClientSecret
				? { google: { clientId: configuration.googleClientId, clientSecret: configuration.googleClientSecret } }
				: {},
		session: { cookieCache: { enabled: false } },
		advanced: { useSecureCookies: origin.startsWith("https:") },
		logger: { disabled: true },
		databaseHooks: {
			user: {
				create: {
					after: async (user) => {
						await db.execute(sql`
							INSERT INTO ptm.account (issuer,subject_ref,display_name)
							VALUES (${issuer},${user.id},${user.name.trim() || "Requester"})
							ON CONFLICT (issuer,subject_ref) DO NOTHING`);
					},
				},
			},
		},
	};
	const auth = betterAuth(options);

	async function identity(headers: Headers): Promise<AuthIdentity | null> {
		const current = await auth.api.getSession({ headers });
		if (!current) return null;
		const { user, session } = current;
		const {
			rows: [actor],
		} = await db.execute<{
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

	return { auth, origin, identity };
}

export function problem(status: number, code: string) {
	return Response.json(
		{ type: "about:blank", title: code, status, code, requestId: crypto.randomUUID() },
		{ status, headers: { "Content-Type": "application/problem+json", "Cache-Control": "private, no-store" } },
	);
}
