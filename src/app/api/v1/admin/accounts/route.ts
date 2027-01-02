import { getDatabase } from "@/lib/db";
import { getAuthRuntime } from "@/lib/auth/runtime";
import { createPasswordLinkMailer } from "@/lib/email/resend";
import { provisionStaffAccount } from "@/server/workflows";

export async function POST(request: Request) {
	const authRuntime = getAuthRuntime();
	const passwordMailer = createPasswordLinkMailer(process.env);
	return provisionStaffAccount(request, {
		db: getDatabase(),
		identity: authRuntime.identity,
		origin: authRuntime.origin,
		passwordMailConfigured: passwordMailer.configured,
		sendPasswordLink: passwordMailer.send,
	});
}
