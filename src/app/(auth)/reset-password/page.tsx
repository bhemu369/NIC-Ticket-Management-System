"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button, PasswordField } from "@/components/ui";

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

	const linkClass =
		"text-light-tertiary hover:underline font-label text-label-md rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary";
	return (
		<main className="lg:col-span-6 flex flex-col justify-center items-center p-6 sm:p-8 bg-light-surface">
				<div className="w-full max-w-md flex flex-col gap-6">
					<div className="flex flex-col gap-1">
						<h2 className="font-headline text-headline-lg text-light-on-surface">Set a new password</h2>
						<p className="font-body text-body-md text-light-on-surface-variant">
							Choose a new password for your NICdesk account. Your previous password will stop working
							once saved.
						</p>
					</div>
					{state === "form" && (
						<section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
							<div className="flex items-start gap-3">
								<svg
									className="w-[22px] h-[22px] text-light-primary shrink-0 mt-0.5"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.75"
									strokeLinecap="round"
									strokeLinejoin="round"
									aria-hidden="true"
								>
									<rect x="5" y="10" width="14" height="10" rx="2" />
									<path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" />
								</svg>
								<div className="flex flex-col gap-1">
									<h3 className="font-title text-title-md text-light-on-surface">
										Create your new password
									</h3>
									<p className="font-body text-body-sm text-light-on-surface-variant">
										Enter and confirm your new password below.
									</p>
								</div>
							</div>
							<form onSubmit={handleSubmit} className="flex flex-col gap-3">
								<div>
									<PasswordField
										id="new-password"
										name="password"
										label="New password"
										autoComplete="new-password"
										placeholder="Enter a new password"
										required
										minLength={8}
										maxLength={128}
										value={password}
										aria-describedby="password-hint"
										onChange={(event) => {
											setPassword(event.target.value);
											setMismatch(false);
										}}
									/>
									<p
										id="password-hint"
										className="mt-1 font-body text-body-sm text-light-on-surface-variant"
									>
										Use at least 8 characters.
									</p>
								</div>
								<PasswordField
									id="confirm-password"
									name="confirmation"
									label="Confirm password"
									autoComplete="new-password"
									placeholder="Re-enter your new password"
									required
									minLength={8}
									maxLength={128}
									value={confirmation}
									error={mismatch ? "Passwords do not match." : undefined}
									onChange={(event) => {
										setConfirmation(event.target.value);
										setMismatch(false);
									}}
								/>
								<Button type="submit" size="lg" fullWidth disabled={busy}>
									{busy ? "Saving..." : "Save password"}
								</Button>
								{error && (
									<p role="alert" className="font-body text-body-sm text-light-error">
										{error}
									</p>
								)}
							</form>
							<div className="pt-3 border-t border-light-outline-variant text-center">
								<Link href="/login" className={linkClass}>
									← Return to sign in
								</Link>
							</div>
						</section>
					)}
					{state === "success" && (
						<section
							role="status"
							className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5"
						>
							<div className="flex items-start gap-3">
								<span
									className="w-10 h-10 rounded-full bg-light-mint-container text-light-primary flex items-center justify-center shrink-0"
									aria-hidden="true"
								>
									✓
								</span>
								<div className="flex flex-col gap-1">
									<h3 className="font-title text-title-md text-light-on-surface">Password updated</h3>
									<p className="font-body text-body-sm text-light-on-surface-variant">
										Your NICdesk password has been updated. You can now sign in with your new
										password.
									</p>
								</div>
							</div>
							<Link
								href="/login"
								className="w-full text-center px-4 py-3 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-secondary font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clear-blue"
							>
								Return to sign in
							</Link>
						</section>
					)}
					{state === "expired" && (
						<section
							role="alert"
							className="bg-light-warning-container border border-amber-gold rounded-md p-6 flex flex-col gap-3"
						>
							<h3 className="font-title text-title-md text-light-on-warning-container">
								Password reset link expired or invalid
							</h3>
							<p className="font-body text-body-sm text-light-on-warning-container">
								This link is no longer valid. Request a new password reset link to continue.
							</p>
							<Link href="/login" className={linkClass}>
								Return to sign in and request a new link
							</Link>
						</section>
					)}
				</div>
		</main>
	);
}
