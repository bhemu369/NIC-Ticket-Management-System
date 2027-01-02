"use client";

import { useState } from "react";
import { useAuth } from "./useAuth";
import { Button, InputField } from "@/components/ui";

interface RecoveryFormProps {
	onBack: () => void;
}

export function RecoveryForm({ onBack }: RecoveryFormProps) {
	const [email, setEmail] = useState("");
	const [resetSent, setResetSent] = useState(false);
	const { busy, error, submit } = useAuth();

	return (
		<form onSubmit={async event => {
			event.preventDefault();
			setResetSent(await submit("request-password-reset", { email }));
		}} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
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
					<path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
					<path d="M3 3v5h5" />
					<rect x="9.5" y="11" width="5" height="4" rx="0.8" />
					<path d="M10.5 11V9.5a1.5 1.5 0 0 1 3 0V11" />
				</svg>
				<div className="flex flex-col gap-1">
					<h3 className="font-title text-title-md text-light-on-surface">Reset your password</h3>
					<p className="font-body text-body-sm text-light-on-surface-variant">
						Enter your registered email address. If an active account matches, we will send a single-use
						password reset link.
					</p>
				</div>
			</div>

			<InputField
				id="recovery-email"
				required
				type="email"
				autoComplete="email"
				label="Registered email"
				placeholder="name@division.gov.in"
				value={email}
				onChange={(event) => {
					setEmail(event.target.value);
					if (resetSent) setResetSent(false);
				}}
			/>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<Button variant="secondary" size="md" onClick={onBack}>
					Back to sign in
				</Button>
				<Button variant="primary" size="md" type="submit" disabled={busy}>
					Send reset link
				</Button>
			</div>

			{resetSent && (
				<p
					role="status"
					className="font-body text-body-sm text-light-primary bg-light-mint-container/50 p-2 rounded-xs"
				>
					If an account exists for that email, password reset instructions have been sent.
				</p>
			)}
			{error && <p role="alert">{error}</p>}
			<p>For Google sign-in or a lost mailbox, use your provider’s recovery process.</p>
		</form>
	);
}
