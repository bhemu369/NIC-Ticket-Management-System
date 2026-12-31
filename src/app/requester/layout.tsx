import type { ReactNode } from "react";
import { RequesterHeader } from "@/components/requester";

export default function RequesterLayout({ children }: { children: ReactNode }) {
	return (
		<div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
			<RequesterHeader />
			{children}
		</div>
	);
}
