import type { ReactNode } from "react";
import { BrandPanel } from "@/components/auth/BrandPanel";

export default function AuthLayout({ children }: { children: ReactNode }) {
	return (
		<div className="relative isolate flex min-h-svh flex-1 flex-col text-[#102f39] dark:text-light-on-surface">
			<BrandPanel />
			<main className="flex flex-1 flex-col items-center justify-center px-3 pt-2 pb-5 after:max-h-16 after:flex-1 sm:px-6">
				<div className="w-full max-w-[460px] shrink-0 rounded-[30px] border border-white/80 bg-white/45 p-1.5 shadow-[0_24px_70px_-20px_#0c3a4d55] backdrop-blur-md sm:p-2 dark:border-white/20 dark:bg-white/10 dark:shadow-black/40">
					<div className="rounded-[22px] bg-light-surface-container-lowest px-5 py-7 shadow-sm ring-1 ring-slate-900/5 sm:px-9 sm:py-8 [@media(max-height:800px)]:py-6">
						{children}
					</div>
				</div>
			</main>
		</div>
	);
}
