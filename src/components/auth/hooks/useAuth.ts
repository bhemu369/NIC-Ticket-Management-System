"use client";

import { useState, type FormEvent } from "react";

export function useAuth() {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");

	async function submit(path: string, body: object) {
		if (busy) return false;
		setBusy(true);
		setError("");
		try {
			const response = await fetch("/api/auth/" + path, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(body),
			});
			if (!response.ok) {
				setError(
					response.status >= 500
						? "Service unavailable. Try again later."
						: path === "request-password-reset"
							? "Couldn’t request a link. Check your email address and try again."
							: path === "sign-up/email"
								? "Check your details or sign in with your existing account."
								: "Unable to sign in. Check your credentials or try again."
				);
				return false;
			}
			if (path === "sign-in/social") {
				const { url } = await response.json();
				window.location.assign(url);
			} else if (path !== "request-password-reset") {
				window.location.replace(path === "sign-out" || path === "reset-password" ? "/login" : "/account");
			}
			return true;
		} catch {
			setError("Service unavailable. Try again later.");
			return false;
		} finally {
			setBusy(false);
		}
	}

	function credentials(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const fields = new FormData(event.currentTarget);
		const name = fields.get("name");
		void submit(name ? "sign-up/email" : "sign-in/email", {
			...(name ? { name } : {}),
			email: fields.get("email"),
			password: fields.get("password"),
		});
	}

	const google = () =>
		submit("sign-in/social", {
			provider: "google",
			callbackURL: "/account",
			errorCallbackURL: "/login?error=google",
		});
	return { busy, error, submit, credentials, google };
}
