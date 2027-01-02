import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Aceternity UI Bento Grid, with a dedicated illustration area in each step.
export function BentoGrid({ children }: { children: ReactNode }) {
	return <div className="grid gap-4 md:grid-cols-3">{children}</div>;
}

export function BentoGridItem({ title, children, header, className }: {
	title: string;
	children: ReactNode;
	header: ReactNode;
	className: string;
}) {
	return (
		<div className={cn("group/bento flex flex-col overflow-hidden rounded-3xl ring-1 ring-black/5", className)}>
			<div className="flex h-56 items-center justify-center px-4 pt-5 motion-safe:transition-transform motion-safe:duration-300 group-hover/bento:-translate-y-1">
				{header}
			</div>
			<div className="p-6 lg:p-8">
				<h3 className="mb-3 text-xl font-semibold tracking-tight lg:text-2xl">{title}</h3>
				<p className="leading-relaxed text-light-on-surface-variant">{children}</p>
			</div>
		</div>
	);
}
