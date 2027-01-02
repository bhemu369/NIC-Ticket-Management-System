"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui";

export function ThemeToggle() {
	const { resolvedTheme, setTheme } = useTheme();

	return (
		<Button
			type="button"
			variant="ghost"
			className="relative size-11 shrink-0 rounded-full border border-slate-900/10 bg-white/55 p-0 shadow-xs backdrop-blur-sm hover:bg-white dark:border-white/15 dark:bg-white/10 dark:hover:bg-white/20 dark:hover:text-white"
			onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
		>
			<Moon aria-hidden className="size-[18px] motion-safe:transition-transform dark:scale-0 dark:rotate-90" />
			<Sun aria-hidden className="absolute size-5 scale-0 -rotate-90 motion-safe:transition-transform dark:scale-100 dark:rotate-0" />
			<span className="sr-only dark:hidden">Switch to dark mode</span>
			<span className="sr-only hidden dark:block">Switch to light mode</span>
		</Button>
	);
}
