"use client";

import { useState } from "react";
import { useAuth } from "./useAuth";
import { Button, InputField, PasswordField } from "@/components/ui";

interface SignInFormProps {
	onForgotPassword: () => void;
	onCreateAccount: () => void;
}

export function SignInForm({ onForgotPassword, onCreateAccount }: SignInFormProps) {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const { busy, error, credentials, google } = useAuth();

	return (
		<form onSubmit={credentials} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
			<div className="flex flex-col gap-1">
				<h3 className="font-title text-title-md text-light-on-surface">Email &amp; password sign-in</h3>
				<p className="font-body text-body-sm text-light-on-surface-variant">
					Sign in with your NICdesk account credentials.
				</p>
			</div>

			<div className="flex flex-col gap-3">
				<InputField
					id="signin-email"
					name="email" required
					type="email"
					autoComplete="email"
					label="Email address"
					placeholder="name@division.gov.in"
					value={email}
					onChange={(event) => setEmail(event.target.value)}
				/>

				<PasswordField
					id="signin-password"
					name="password" required
					autoComplete="current-password"
					label="Password"
					placeholder="Enter your password"
					value={password}
					onChange={(event) => setPassword(event.target.value)}
					labelAction={
						<button
							type="button"
							onClick={onForgotPassword}
							className="text-light-tertiary hover:underline font-label text-label-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-xs"
						>
							Forgot password?
						</button>
					}
				/>
			</div>

			<Button
				type="submit" disabled={busy}
				variant="primary"
				size="lg"
				fullWidth
				leftIcon={
					<svg
						className="w-[18px] h-[18px]"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.75"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
						<polyline points="10 17 15 12 10 7" />
						<line x1="15" y1="12" x2="3" y2="12" />
					</svg>
				}
			>
				Sign in
			</Button>
			<Button variant="secondary" disabled={busy} onClick={google}>Continue with Google</Button>
			{error && <p role="alert">{error}</p>}

			<div className="pt-3 border-t border-light-outline-variant flex items-center justify-center gap-1">
				<span className="font-body text-body-sm text-light-on-surface-variant">New to NICdesk?</span>
				<button
					type="button"
					onClick={onCreateAccount}
					className="text-light-tertiary hover:underline font-label text-label-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-xs"
				>
					Create an account
				</button>
			</div>
		</form>
	);
}
