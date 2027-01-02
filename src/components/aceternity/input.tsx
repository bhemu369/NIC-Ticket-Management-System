"use client";

import type { ComponentProps, ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue } from "motion/react";
import { cn } from "@/lib/utils";

// Aceternity UI Input. Follow the pointer along the rim, with a solid ring for keyboard focus.
export function Input({ className, children, ...props }: ComponentProps<"input"> & { children?: ReactNode }) {
	const x = useMotionValue(0);
	const y = useMotionValue(0);
	const backgroundImage = useMotionTemplate`radial-gradient(120px circle at ${x}px ${y}px, var(--color-light-primary), transparent 85%)`;

	return (
		<div
			onMouseMove={(event) => {
				const rect = event.currentTarget.getBoundingClientRect();
				x.set(event.clientX - rect.left);
				y.set(event.clientY - rect.top);
			}}
			className="group/input relative rounded-xl border border-light-outline-variant bg-white shadow-xs transition-shadow focus-within:border-light-primary focus-within:ring-3 focus-within:ring-light-primary/15 has-aria-invalid:border-light-error has-aria-invalid:focus-within:ring-light-error/15 dark:bg-[#0a1929]"
		>
			<motion.span
				aria-hidden="true"
				style={{ backgroundImage }}
				className="pointer-events-none absolute -inset-px rounded-[inherit] p-px [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] opacity-0 motion-safe:group-hover/input:opacity-100 group-focus-within/input:hidden group-has-aria-invalid/input:hidden"
			/>
			<input {...props} className={cn(
				"block h-12 w-full rounded-[15px] bg-transparent pr-4 pl-11 text-base placeholder:text-slate-500 focus:outline-none sm:text-sm dark:placeholder:text-slate-400",
				className
			)} />
			{children}
		</div>
	);
}
