"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { cn } from "@/lib/utils";

const links = [
	["Interactive demo", "#example"],
	["How it works", "#how"],
	["For teams", "#team"],
	["FAQ", "#faq"],
];

export function Brand({ href = "#top" }: { href?: string }) {
	return (
		<a href={href} className="inline-flex items-center gap-2 text-[23px] max-[360px]:gap-1 max-[360px]:text-xl font-bold tracking-[-0.055em]">
			<svg aria-hidden viewBox="0 0 36 36" className="size-9 dark:brightness-[1.9] max-[360px]:size-7">
				<path fill="#00776d" d="M2 10 35 2 24 34 14 21 30 7 10 18Z" />
				<path fill="#103c49" d="M10 18 30 7 14 21 11 30Z" />
				<path fill="#35b9a6" d="m11 30 3-9 4 5Z" />
			</svg>
			NICdesk
		</a>
	);
}

// Aceternity UI Resizable Navbar, with an inline disclosure on small screens.
export function Navbar() {
	const [compact, setCompact] = useState(false);
	const [open, setOpen] = useState(false);
	const toggle = useRef<HTMLButtonElement>(null);
	const { scrollY } = useScroll();
	const reduced = useReducedMotion();
	useMotionValueEvent(scrollY, "change", (latest) => setCompact(latest > 80));

	return (
		<header className="fixed inset-x-0 top-3 z-50 mx-auto w-[94%] sm:top-4"
			onKeyDown={(event) => {
				if (open && event.key === "Escape") {
					setOpen(false);
					toggle.current?.focus();
				}
			}}
			onBlur={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
			}}>
			<motion.div
				animate={{ maxWidth: compact ? 920 : 1200 }}
				transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 230, damping: 32 }}
				className={cn("relative mx-auto flex max-w-[1200px] items-center justify-between rounded-full p-2 pl-3 sm:pl-5 motion-safe:transition-[background-color,box-shadow]",
					(compact || open) && "bg-white/95 dark:bg-light-surface-container-lowest/95 dark:ring-1 dark:ring-white/10 shadow-[0_4px_28px_#103c4914,0_0_0_1px_#103c490d] backdrop-blur-xl")}>
				<Brand />
				<div className="order-last flex items-center gap-1 sm:gap-2">
					<ThemeToggle />
					<ButtonLink href="/login" className="rounded-full bg-[#102f39] px-5 whitespace-nowrap text-white max-[360px]:px-3 max-[360px]:[&_svg]:hidden hover:bg-deep-teal dark:bg-teal-200 dark:text-teal-950 dark:hover:bg-teal-100">
						Sign in <ArrowUpRight aria-hidden className="size-4" />
					</ButtonLink>
					<Button ref={toggle} variant="ghost" className="size-11 rounded-full p-0 min-[54rem]:hidden"
						aria-controls="main-nav" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}
						onClick={() => setOpen(!open)}>
						{open ? <X /> : <Menu />}
					</Button>
				</div>
				<nav id="main-nav" aria-label="Main" className={cn(
					"absolute inset-x-0 top-full mt-2 flex-col rounded-2xl bg-light-surface-container-lowest p-2 text-sm font-semibold shadow-xl min-[54rem]:static min-[54rem]:mt-0 min-[54rem]:flex min-[54rem]:flex-row min-[54rem]:gap-1 min-[54rem]:bg-transparent min-[54rem]:p-0 min-[54rem]:shadow-none lg:gap-3",
					open ? "flex" : "hidden"
				)}>
					{links.map(([label, href]) => (
						<a key={href} href={href} onClick={() => setOpen(false)}
							className="rounded-full px-4 py-3 transition-colors hover:bg-white/60 hover:text-deep-teal dark:hover:bg-white/10 dark:hover:text-teal-200">{label}</a>
					))}
				</nav>
			</motion.div>
		</header>
	);
}
