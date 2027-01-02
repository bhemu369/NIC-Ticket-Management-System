import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthRuntime } from "@/lib/auth/runtime";
import { WorkspaceProvider } from "@/store/WorkspaceProvider";
import { AccountPanel } from "@/features/account";

async function Account() {
	const actor = await getAuthRuntime().identity(await headers()).catch(() => undefined);
	if (actor === undefined)
		return (
			<p>
				Authentication unavailable. <a href="/login">Try again</a>
			</p>
		);
	if (!actor) redirect("/login");
	return (
		<WorkspaceProvider key={actor.id}>
			<AccountPanel
				name={actor.displayName}
				admin={actor.admin}
				participant={actor.participant}
				staffAssigned={actor.staff}
				staffProvisioned={actor.staffProvisioned}
			/>
		</WorkspaceProvider>
	);
}

export default function AccountPage() {
	return (
		<Suspense fallback={<p>Checking your account…</p>}>
			<Account />
		</Suspense>
	);
}
