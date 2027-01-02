"use client";

import Link from "next/link";
import { AuthHeading, AuthSubmit, Field, GoogleOption, linkStyle } from "./AuthControls";
import { useAuth } from "../hooks/useAuth";

export function SignUpForm() {
	const { busy, error, credentials, google } = useAuth();

	return (
		<form method="post" onSubmit={credentials} className="flex flex-col gap-4 [@media(max-height:800px)]:gap-3">
			<AuthHeading title="Create an account">Sign up to report issues. Pilot access requires individual approval.</AuthHeading>
			<GoogleOption busy={busy} onClick={google} />
			<Field id="signup-name" name="name" type="text" autoComplete="name" pattern={".*\\S.*"}
				label="Full name" placeholder="Your full name" />
			<Field id="signup-email" name="email" type="email" autoComplete="email"
				label="Email address" placeholder="name@example.com" />
			<Field id="signup-password" name="password" type="password" autoComplete="new-password"
				minLength={8} maxLength={128} label="Password" placeholder="New password"
				hint="Use at least 8 characters." />
			<AuthSubmit busy={busy} error={error}>Create account</AuthSubmit>
			<p className="text-center text-sm text-light-on-surface-variant">
				Already have an account? <Link href="/login" className={linkStyle}>Sign in</Link>
			</p>
		</form>
	);
}
