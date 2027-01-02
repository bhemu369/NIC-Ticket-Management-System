import { Suspense, type ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthRuntime } from "@/lib/auth/runtime";
import { RequesterHeader } from "@/features/requester";

export default function RequesterLayout({ children }: { children: ReactNode }) {
	return <Suspense fallback={<p>Checking access…</p>}><RequesterAccess>{children}</RequesterAccess></Suspense>;
}

async function RequesterAccess({ children }: { children: ReactNode }) {
	const actor = await getAuthRuntime().identity(await headers()).catch(() => null);
	if (!actor) redirect("/login");
	if (!actor.participant || actor.admin) redirect("/account");
	return (
		<div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
			<RequesterHeader name={actor.displayName} />
			{children}
		</div>
	);
}
