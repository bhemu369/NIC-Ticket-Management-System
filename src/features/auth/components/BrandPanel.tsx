import { Brand } from "@/components/aceternity/resizable-navbar";
import { PaperPlane } from "@/components/aceternity/hero-effects";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Valley } from "@/components/shared/Valley";

export function BrandPanel() {
	return (
		<>
			<div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#d1effe] dark:bg-[#001326]">
				<Valley className="bg-size-[100%_100%] max-md:top-auto max-md:h-[min(62%,28rem)] max-md:mask-t-from-70%" />
				<div className="absolute inset-0 bg-linear-to-b from-white/60 via-white/5 to-transparent dark:from-transparent dark:via-transparent" />
				<PaperPlane className="absolute right-0 top-[17%] hidden w-[19%] max-w-96 md:block" />
			</div>
			<header className="mx-auto flex w-full max-w-[1240px] items-center justify-between px-5 py-4 sm:px-10 sm:py-6 [@media(max-height:800px)]:py-3">
				<Brand href="/" />
				<ThemeToggle />
			</header>
		</>
	);
}
