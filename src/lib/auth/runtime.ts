import "server-only";
import { getDatabase } from "@/lib/db";
import { createAuthService, type AuthService } from "@/server/auth";

let runtime: AuthService | undefined;

/** Next.js adapter that supplies the process database and deployment config to auth. */
export function getAuthRuntime() {
	if (runtime) return runtime;
	runtime = createAuthService(getDatabase(), {
		baseURL: process.env.BETTER_AUTH_URL ?? "",
		secret: process.env.BETTER_AUTH_SECRET ?? "",
		branch: process.env.NEON_BRANCH,
		googleClientId: process.env.GOOGLE_CLIENT_ID,
		googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
	});
	return runtime;
}
