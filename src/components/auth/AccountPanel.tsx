"use client";

import { useState, useRef } from "react";
import { Button, InputField } from "@/components/ui";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "./hooks/useAuth";

function StaffSetup() {
	const [role, setRole] = useState("hod");
	const [message, setMessage] = useState("");
	const [busy, setBusy] = useState(false);
	const pending = useRef<{ body: string; key: string } | null>(null);
	return (
		<form
			className="flex flex-col gap-4"
			onSubmit={async (event) => {
				event.preventDefault();
				const form = event.currentTarget;
				const fields = new FormData(form);
				const body = JSON.stringify({
					email: fields.get("email"),
					displayName: fields.get("name"),
					targetRole: role,
					projectId: role === "hod" ? null : fields.get("project"),
				});
				if (pending.current?.body !== body) pending.current = { body, key: crypto.randomUUID() };
				setBusy(true);
				try {
					const response = await fetch("/api/v1/admin/accounts", {
						method: "POST",
						headers: { "Content-Type": "application/json", "Idempotency-Key": pending.current.key },
						body,
					});
					if (response.ok) {
						setMessage("Account created. Staff can use Forgot password to request a new setup link.");
						pending.current = null;
						form.reset();
						setRole("hod");
					} else {
						setMessage(
							response.status === 409
								? "Account already exists or the request conflicts."
								: response.status === 404
									? "Choose an available project."
									: response.status === 503
										? "Setup could not be confirmed. Retry with the same details."
										: "Check the account details and your access."
						);
					}
				} catch {
					setMessage("Setup could not be confirmed. Retry with the same details.");
				} finally {
					setBusy(false);
				}
			}}
		>
			<h2 className="font-title text-title-lg">Create a staff account</h2>
			<InputField id="name" name="name" label="Full name" required />
			<InputField id="email" name="email" type="email" label="Email" required />
			<label>
				Eligible role
				<select
					className="block w-full border p-2"
					value={role}
					onChange={(event) => setRole(event.target.value)}
				>
					<option value="hod">Head of Division</option>
					<option value="project_manager">Project manager</option>
					<option value="team_member">Team member</option>
				</select>
			</label>
			{role !== "hod" && <InputField id="project" name="project" label="Project ID" required />}
			<Button type="submit" disabled={busy}>
				Create account
			</Button>
			<p role="status">{message}</p>
		</form>
	);
}

export function AccountPanel({
	name,
	admin,
	participant,
	staffAssigned,
	staffProvisioned,
}: {
	name: string;
	admin: boolean;
	participant: boolean;
	staffAssigned: boolean;
	staffProvisioned: boolean;
}) {
	const { submit, busy, error } = useAuth();
	return (
		<main className="mx-auto w-full max-w-md flex flex-col gap-5 p-6">
			<div className="flex items-center justify-between gap-3">
				<h1 className="font-headline text-headline-lg">{name}</h1>
				<ThemeToggle />
			</div>
			{admin ? (
				<StaffSetup />
			) : (
				<>
					{staffAssigned && <p>Your staff assignment is active.</p>}
					{staffProvisioned && !staffAssigned && <p>Your staff account is ready. Contact your division for your assignment.</p>}
					{participant && <a href="/requester">Open requester workspace</a>}
					{!participant && !staffProvisioned && !staffAssigned && (
						<p>Pilot access requires individual approval. Contact your division administrator.</p>
					)}
				</>
			)}
			<Button disabled={busy} onClick={() => submit("sign-out", {})}>
				Sign out
			</Button>
			{error && <p role="alert">{error}</p>}
		</main>
	);
}
