"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

// Aceternity UI Input. Follow the pointer along the rim, with a solid ring for keyboard focus.
export function Input({ className, children, ...props }: ComponentProps<"input"> & { children?: ReactNode }) {
	const [hover, setHover] = useState(false);
	const reduced = useReducedMotion();
	const x = useMotionValue(0);
	const y = useMotionValue(0);
	const backgroundImage = useMotionTemplate`radial-gradient(${hover ? 120 : 0}px circle at ${x}px ${y}px, var(--color-light-primary), transparent 85%)`;

	return (
		<motion.div
			style={reduced ? undefined : { backgroundImage }}
			onMouseMove={(event) => {
				const rect = event.currentTarget.getBoundingClientRect();
				x.set(event.clientX - rect.left);
				y.set(event.clientY - rect.top);
				setHover(true);
			}}
			onMouseLeave={() => setHover(false)}
			className="relative rounded-xl bg-light-outline-variant p-px shadow-xs transition-shadow focus-within:bg-light-primary focus-within:ring-3 focus-within:ring-light-primary/15 has-aria-invalid:bg-light-error"
		>
			<input {...props} className={cn(
				"h-12 w-full rounded-[15px] bg-white pr-4 pl-11 text-base placeholder:text-slate-500 focus:outline-none sm:text-sm dark:bg-[#0a1929] dark:placeholder:text-slate-400",
				className
			)} />
			{children}
		</motion.div>
	);
}
