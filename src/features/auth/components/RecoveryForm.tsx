"use client";

import { useState } from "react";
import { KeyRound, MailCheck } from "lucide-react";
import { AuthHeading, AuthSubmit, BackToLogin, Field, linkStyle } from "./AuthControls";
import { useAuth } from "../hooks/useAuth";

export function RecoveryForm() {
	const [resetSent, setResetSent] = useState(false);
	const { busy, error, submit } = useAuth();

	return (
		<div className="space-y-5">
			{resetSent ? (
				<div role="status" className="space-y-5 text-center">
					<AuthHeading icon={MailCheck} title="Check your email">
						If an active account matches that email, you’ll receive a single-use link. It expires in 30 minutes.
					</AuthHeading>
					<button type="button" onClick={() => setResetSent(false)} className={`cursor-pointer text-sm ${linkStyle}`}>
						Try another email
					</button>
				</div>
			) : (
				<form method="post" className="flex flex-col gap-5" onSubmit={async (event) => {
					event.preventDefault();
					const email = new FormData(event.currentTarget).get("email");
					setResetSent(await submit("request-password-reset", { email }));
				}}>
					<AuthHeading icon={KeyRound} title="Forgot password?">
						Enter your registered email to request a single-use password reset link.
					</AuthHeading>
					<Field id="recovery-email" name="email" type="email" autoComplete="email"
						label="Email address" placeholder="name@example.com" />
					<AuthSubmit busy={busy} error={error}>Send reset link</AuthSubmit>
					<p className="text-center text-[13px] leading-relaxed text-balance text-light-on-surface-variant">
						If you use Google sign-in or can’t access your inbox, contact your email provider for help.
					</p>
				</form>
			)}
			<BackToLogin />
		</div>
	);
}
