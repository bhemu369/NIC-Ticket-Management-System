import { getDatabase } from "@/lib/db";
import { getAuthRuntime } from "@/lib/auth/runtime";
import { createPasswordLinkMailer } from "@/lib/email/resend";
import { recover } from "@/server/auth";

async function handle(request: Request) {
	try {
		const authRuntime = getAuthRuntime();
		const path = new URL(request.url).pathname.slice("/api/auth/".length);
		if (request.method === "GET") {
			if (path !== "callback/google") return new Response(null, { status: 404 });
			return await authRuntime.auth.handler(request);
		}
		if (request.headers.get("origin") !== authRuntime.origin) return new Response(null, { status: 403 });
		if (!request.headers.get("content-type")?.startsWith("application/json")) {
			return new Response(null, { status: 415 });
		}
		if (["reset-password", "request-password-reset"].includes(path)) {
			const passwordMailer = createPasswordLinkMailer(process.env);
			return await recover(request, path, {
				db: getDatabase(),
				origin: authRuntime.origin,
				passwordMailConfigured: passwordMailer.configured,
				sendPasswordLink: passwordMailer.send,
			});
		}
		if (!["sign-in/email", "sign-up/email", "sign-out", "sign-in/social"].includes(path)) {
			return new Response(null, { status: 404 });
		}
		if (path === "sign-in/social") {
			const body = await request
				.clone()
				.json()
				.catch(() => null);
			if (!body) return new Response(null, { status: 400 });
			if (
				body.provider !== "google" ||
				body.idToken ||
				body.requestSignUp ||
				!process.env.GOOGLE_CLIENT_ID ||
				!process.env.GOOGLE_CLIENT_SECRET
			) {
				return new Response(null, { status: 400 });
			}
		} else if (path === "sign-up/email") {
			const body = await request
				.clone()
				.json()
				.catch(() => null);
			if (
				typeof body?.name !== "string" ||
				!body.name.trim() ||
				Object.keys(body).some((key) => !["email", "name", "password"].includes(key))
			) {
				return new Response(null, { status: 400 });
			}
		}
		const result = await authRuntime.auth.handler(request);
		if (!result.ok || path === "sign-out" || path === "sign-in/social") return result;
		// Keep the session token exclusively in the HttpOnly cookie.
		const response = Response.json({ status: true });
		for (const cookie of result.headers.getSetCookie()) response.headers.append("Set-Cookie", cookie);
		return response;
	} catch {
		return new Response(null, { status: 503 });
	}
}

export async function GET(request: Request) {
	const response = await handle(request);
	response.headers.set("Cache-Control", "private, no-store");
	return response;
}

export const POST = GET;
