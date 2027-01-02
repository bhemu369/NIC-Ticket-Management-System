"use client";

import { useStaffSetup } from "../hooks/useStaffSetup";
import { useWorkspaceDispatch, useWorkspaceSelector } from "@/store/hooks";
import { commandStatusChanged } from "@/store/workspaceSlice";
import { Button, InputField } from "@/components/ui";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useAuth } from "@/features/auth";

function StaffSetup({ signingOut }: { signingOut: boolean }) {
	const { role, setRole, message, status, submit } = useStaffSetup();
	const locked = signingOut || status !== "idle";
	const canSubmit = !signingOut && (status === "idle" || status === "uncertain");
	return (
		<form className="flex flex-col gap-4" onSubmit={submit}>
			<h2 className="font-title text-title-lg">Create a staff account</h2>
			<InputField id="name" name="name" label="Full name" readOnly={locked} required />
			<InputField id="email" name="email" type="email" label="Email" readOnly={locked} required />
			<label>
				Eligible role
				<select
					className="block w-full border p-2"
					disabled={locked}
					value={role}
					onChange={(event) => setRole(event.target.value)}
				>
					<option value="hod">Head of Division</option>
					<option value="project_manager">Project manager</option>
					<option value="team_member">Team member</option>
				</select>
			</label>
			{role !== "hod" && <InputField id="project" name="project" label="Project ID" readOnly={locked} required />}
			<Button type="submit" disabled={!canSubmit}>
				{status === "uncertain" ? "Retry setup" : "Create account"}
			</Button>
			<p role="status">
				{status === "checking" ? "Checking the account receipt…" : status === "submitting" ? "Creating account…" : message}
			</p>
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
	const dispatch = useWorkspaceDispatch();
	const status = useWorkspaceSelector((state) => state.workspace.commandStatus);
	const saving = status === "submitting" || status === "checking";
	return (
		<main className="mx-auto w-full max-w-md flex flex-col gap-5 p-6">
			<div className="flex items-center justify-between gap-3">
				<h1 className="font-headline text-headline-lg">{name}</h1>
				<ThemeToggle />
			</div>
			{admin ? (
				<StaffSetup signingOut={busy} />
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
			<Button
				disabled={busy || saving}
				onClick={async () => {
					if (await submit("sign-out", {})) dispatch(commandStatusChanged("idle"));
				}}
			>
				Sign out
			</Button>
			{error && <p role="alert">{error}</p>}
		</main>
	);
}
