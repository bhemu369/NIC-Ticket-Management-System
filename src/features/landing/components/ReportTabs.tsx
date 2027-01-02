"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

// Adapted from Aceternity UI Tabs. Keep the selected report in sync with its history.
export function ReportTabs({
	items,
	selected,
	onSelect,
}: {
	items: { title: string; label: ReactNode }[];
	selected: number;
	onSelect: (index: number) => void;
}) {
	const reduced = useReducedMotion();
	return (
		<div role="group" aria-label="Example reports" className="hidden gap-2 md:grid">
			{items.map(({ title, label }, index) => (
				<button
					key={title}
					type="button"
					aria-pressed={index === selected}
					onClick={() => onSelect(index)}
					className="relative isolate flex min-h-12 cursor-pointer items-center gap-2 rounded-xl px-2 py-4 text-left text-[13px] lg:gap-3 lg:px-3 lg:text-sm font-semibold hover:text-light-primary focus-visible:outline-2 focus-visible:outline-clear-blue aria-pressed:text-teal-900 dark:aria-pressed:text-teal-200"
				>
					{index === selected && (
						<motion.span
							aria-hidden
							layoutId={reduced ? undefined : "active-report"}
							transition={{ type: "spring", bounce: 0.12, duration: 0.35 }}
							className="absolute inset-0 -z-10 rounded-xl bg-light-surface-container-lowest shadow-sm ring-1 ring-teal-600/25"
						/>
					)}
					{label}
				</button>
			))}
		</div>
	);
}
