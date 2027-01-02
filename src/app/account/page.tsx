import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { identity } from "@/lib/auth/service";
import { AccountPanel } from "@/components/auth/AccountPanel";

async function Account() {
	const actor = await identity(await headers()).catch(() => undefined);
	if (actor === undefined)
		return (
			<p>
				Authentication unavailable. <a href="/login">Try again</a>
			</p>
		);
	if (!actor) redirect("/login");
	return (
		<AccountPanel
			name={actor.displayName}
			admin={actor.admin}
			participant={actor.participant}
			staffAssigned={actor.staff}
			staffProvisioned={actor.staffProvisioned}
		/>
	);
}

export default function AccountPage() {
	return (
		<Suspense fallback={<p>Checking your account…</p>}>
			<Account />
		</Suspense>
	);
}
