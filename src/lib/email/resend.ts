import "server-only";
import { createHash } from "node:crypto";
import { Resend } from "resend";

export type PasswordLinkMailer = {
	configured: boolean;
	send(email: string, code: string, origin: string): Promise<void>;
};

export function createPasswordLinkMailer(environment: NodeJS.ProcessEnv): PasswordLinkMailer {
	const apiKey = environment.RESEND_API_KEY?.trim();
	const from = environment.RESEND_FROM?.trim();
	if (!apiKey || !from) return { configured: false, async send() { throw new Error("Mail unavailable"); } };

	const resend = new Resend(apiKey);
	return {
		configured: true,
		async send(email, code, origin) {
			const digest = createHash("sha256").update(code).digest("hex");
			const { data, error } = await resend.emails.send(
				{
					from,
					to: email,
					subject: "Set your NICdesk password",
					text: "Use this link within 30 minutes to set your password.\n" + origin + "/reset-password#" + code,
				},
				{ idempotencyKey: "password-link/" + digest },
			);
			if (error || !data?.id) throw new Error("Mail delivery failed");
		},
	};
}
