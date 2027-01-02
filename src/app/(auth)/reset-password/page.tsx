"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck, Link2Off, LockKeyhole } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { AuthHeading, AuthSubmit, BackToLogin, Field, primaryStyle } from "@/components/auth/AuthControls";

export default function ResetPassword() {
	const [password, setPassword] = useState("");
	const [confirmation, setConfirmation] = useState("");
	const [mismatch, setMismatch] = useState(false);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [state, setState] = useState<"form" | "success" | "expired">("form");

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (busy) return;
		if (password !== confirmation) {
			setMismatch(true);
			return;
		}
		setMismatch(false);
		setError("");
		setBusy(true);
		try {
			const response = await fetch("/api/auth/reset-password", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ token: window.location.hash.slice(1), newPassword: password }),
			});
			if (response.ok) {
				window.history.replaceState(null, "", window.location.pathname);
				setPassword("");
				setConfirmation("");
				setState("success");
			} else if (response.status === 400) {
				setPassword("");
				setConfirmation("");
				setState("expired");
			} else {
				setError("The service is unavailable. Please try again later.");
			}
		} catch {
			setError("The service is unavailable. Please try again later.");
		} finally {
			setBusy(false);
		}
	}

	if (state === "success") {
		return (
			<section role="status" className="space-y-6">
				<AuthHeading icon={CircleCheck} title="Password updated">
					You can now sign in to NICdesk with your new password.
				</AuthHeading>
				<ButtonLink href="/login" className={primaryStyle}>Return to sign in</ButtonLink>
			</section>
		);
	}

	if (state === "expired") {
		return (
			<section role="alert" className="space-y-5">
				<AuthHeading icon={Link2Off} title="This link is no longer valid">
					Your reset link is invalid or has expired. Request a new link to set your password.
				</AuthHeading>
				<ButtonLink href="/forgot-password" className={primaryStyle}>Request a new link</ButtonLink>
				<BackToLogin />
			</section>
		);
	}

	return (
		<form method="post" onSubmit={handleSubmit} className="flex flex-col gap-5">
			<AuthHeading icon={LockKeyhole} title="Set a new password">
				Choose a password for your NICdesk account. Saving it signs you out on all devices.
			</AuthHeading>
			<Field id="new-password" name="password" type="password" label="New password"
				autoComplete="new-password" placeholder="New password" minLength={8} maxLength={128}
				hint="Use at least 8 characters." value={password}
				onChange={(event) => {
					setPassword(event.target.value);
					setMismatch(false);
				}} />
			<Field id="confirm-password" name="confirmation" type="password" label="Confirm password"
				autoComplete="new-password" placeholder="Repeat password" minLength={8} maxLength={128}
				value={confirmation} error={mismatch ? "Passwords do not match." : undefined}
				onChange={(event) => {
					setConfirmation(event.target.value);
					setMismatch(false);
				}} />
			<AuthSubmit busy={busy} error={error}>Save password</AuthSubmit>
			<BackToLogin />
		</form>
	);
}
