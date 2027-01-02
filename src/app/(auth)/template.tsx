"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export default function AuthTemplate({ children }: { children: ReactNode }) {
	const reduced = useReducedMotion();
	return (
		<motion.div initial={reduced ? false : { opacity: 0.85, y: 6 }} animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.24, ease: "easeOut" }}>
			{children}
		</motion.div>
	);
}
