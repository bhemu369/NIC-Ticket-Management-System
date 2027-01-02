"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

// Aceternity UI Card Stack. The selected role drives the stack instead of an autoplay timer.
export function CardStack({ items, active }: {
	items: { id: string; content: ReactNode }[];
	active: number;
}) {
	const reduced = useReducedMotion();
	return (
		<div className="relative isolate grid pt-10">
			{items.map(({ id, content }, index) => {
				const depth = (index - active + items.length) % items.length;
				return (
					<motion.div key={id} aria-hidden={depth !== 0}
						className="col-start-1 row-start-1 origin-top rounded-2xl bg-light-surface-container-lowest p-5 text-light-on-surface dark:ring-white/20 shadow-xl ring-1 ring-slate-800/10 sm:p-8"
						style={{ zIndex: items.length - depth }}
						initial={false}
						animate={{ y: -depth * 16, scale: 1 - depth * 0.08, opacity: 1 - depth * 0.28 }}
						transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 25 }}>
						{content}
					</motion.div>
				);
			})}
		</div>
	);
}
