"use client";

import Link from "next/link";
import { AuthHeading, AuthSubmit, Field, GoogleOption, linkStyle } from "./AuthControls";
import { useAuth } from "../hooks/useAuth";

export function SignInForm() {
	const { busy, error, credentials, google } = useAuth();

	return (
		<form method="post" onSubmit={credentials} className="flex flex-col gap-5">
			<AuthHeading title="Welcome back">Sign in to check your tickets or open your workspace.</AuthHeading>
			<GoogleOption busy={busy} onClick={google} />
			<Field
				id="signin-email"
				name="email"
				type="email"
				autoComplete="email"
				label="Email address"
				placeholder="name@example.com"
			/>
			<Field
				id="signin-password"
				name="password"
				type="password"
				autoComplete="current-password"
				label="Password"
				placeholder="Your password"
				action={
					<Link href="/forgot-password" className={`text-[13px] ${linkStyle}`}>
						Forgot password?
					</Link>
				}
			/>
			<AuthSubmit busy={busy} error={error}>
				Sign in
			</AuthSubmit>
			<p className="text-center text-sm text-light-on-surface-variant">
				New to NICdesk?{" "}
				<Link href="/signup" className={linkStyle}>
					Create an account
				</Link>
			</p>
		</form>
	);
}
