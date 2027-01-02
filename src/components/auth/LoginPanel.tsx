"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { RecoveryForm } from "./RecoveryForm";
import { SignInForm } from "./SignInForm";
import { SignUpForm } from "./SignUpForm";

export type AuthViewState = "default" | "signup" | "recovery" | "unavailable" | "denied";

interface LoginPanelProps {
	initialState?: AuthViewState;
}

export function LoginPanel({ initialState = "default" }: LoginPanelProps) {
	const [authState, setAuthState] = useState<AuthViewState>(initialState);

	return (
		<main className="lg:col-span-6 flex flex-col justify-center items-center p-6 sm:p-8 bg-light-surface">
			<div className="w-full max-w-md flex flex-col gap-6">
				<div className="flex flex-col gap-1">
					<h2 className="font-headline text-headline-lg text-light-on-surface">Sign in to NICdesk</h2>
					<p className="font-body text-body-md text-light-on-surface-variant">
						Enter your registered email address and password to access your reports or project workspace.
					</p>
				</div>

				{authState === "default" && (
					<SignInForm
						onForgotPassword={() => setAuthState("recovery")}
						onCreateAccount={() => setAuthState("signup")}
					/>
				)}

				{authState === "signup" && <SignUpForm onSignIn={() => setAuthState("default")} />}

				{authState === "recovery" && <RecoveryForm onBack={() => setAuthState("default")} />}

				{authState === "unavailable" && (
					<section
						role="alert"
						className="bg-light-warning-container border border-amber-gold rounded-md p-6 flex flex-col gap-3"
					>
						<div className="flex items-start gap-3">
							<svg
								className="w-[22px] h-[22px] text-light-on-warning-container shrink-0 mt-0.5"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.75"
								strokeLinecap="round"
								strokeLinejoin="round"
								aria-hidden="true"
							>
								<path d="M2 2l20 20" />
								<path d="M16.5 16.5H7a4 4 0 0 1-.8-7.92" />
								<path d="M9.5 6.3A5.5 5.5 0 0 1 17 10h.5a3.5 3.5 0 0 1 2.2 6.22" />
							</svg>
							<div className="flex flex-col gap-1">
								<h3 className="font-title text-title-md text-light-on-warning-container">
									Authentication service temporarily unavailable
								</h3>
								<p className="font-body text-body-sm text-light-on-warning-container">
									The sign-in service did not respond in time. Your saved drafts and open tickets
									remain intact. Try signing in again in a few moments.
								</p>
							</div>
						</div>
						<div className="flex items-center gap-2 pt-1">
							<button
								type="button"
								onClick={() => setAuthState("default")}
								className="px-3 py-2 rounded-sm bg-light-secondary text-light-on-secondary hover:bg-light-primary font-label text-label-md cursor-pointer transition-colors duration-[120ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clear-blue focus-visible:ring-offset-2"
							>
								Retry sign-in
							</button>
						</div>
					</section>
				)}

				{authState === "denied" && (
					<section
						role="alert"
						className="bg-light-error-container border border-light-error rounded-md p-6 flex flex-col gap-3"
					>
						<div className="flex items-start gap-3">
							<svg
								className="w-[22px] h-[22px] text-light-on-error-container shrink-0 mt-0.5"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.75"
								strokeLinecap="round"
								strokeLinejoin="round"
								aria-hidden="true"
							>
								<path d="M12 3l7 3v5c0 4.97-3.05 9.25-7 10-3.95-.75-7-5.03-7-10V6l7-3z" />
								<path d="M9.5 9.5l5 5" />
								<path d="M14.5 9.5l-5 5" />
							</svg>
							<div className="flex flex-col gap-1">
								<h3 className="font-title text-title-md text-light-on-error-container">
									Access not granted
								</h3>
								<p className="font-body text-body-sm text-light-on-error-container">
									Your account does not currently have permission to open this workspace. If you
									believe this is an error, contact your division administrator.
								</p>
							</div>
						</div>
						<div className="flex items-center gap-2 pt-1">
							<Button variant="secondary" size="sm" onClick={() => setAuthState("default")}>
								Return to sign in
							</Button>
						</div>
					</section>
				)}

				<p className="font-body text-body-sm text-light-on-surface-variant text-center">
					Need help? Contact your division administrator for account provisioning.
				</p>
			</div>
		</main>
	);
}
