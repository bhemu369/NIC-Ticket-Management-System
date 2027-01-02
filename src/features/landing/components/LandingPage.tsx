import { Valley } from "@/components/shared/Valley";
import { ArrowRight, ChevronDown, CirclePlay, ArrowUp } from "lucide-react";
import { Brand, Navbar } from "@/components/aceternity/resizable-navbar";
import { ContainerScroll } from "@/components/aceternity/hero-effects";
import { ButtonLink } from "@/components/ui";
import { ReportDemo } from "./ReportDemo";
import { TeamTour } from "./TeamTour";
import { HowItWorks } from "./HowItWorks";

const questions = [
	["What can I report?", "Tell us about an issue with an NIC service, ask for help or suggest an improvement. Include the service name, what you tried and what happened."],
	["How do I find a ticket I already sent?", "Sign in and open My reports. Search by the ticket number or a few words from the title. Open the ticket to read the latest reply."],
	["Who can see my messages?", "Only you and authorised staff handling your ticket can see your conversation. Other people reporting the same issue can’t read your messages."],
	["What if I lose my connection while submitting?", "Check whether NICdesk received your report. If it was saved, you’ll see the original ticket number. If you need to retry, use the same draft."],
	["What if the fix doesn’t work?", "Open your ticket and choose “Still not working”. Tell the team what happened when you tried again so they can follow up."],
];

function ReportLink() {
	return (
		<ButtonLink href="/login" size="lg" className="group gap-2 rounded-full border border-teal-950/20 bg-linear-to-b from-[#06867a] to-[#006458] px-3 text-sm text-white shadow-[0_3px_6px_#003d3630,inset_0_1px_1px_#ffffff50] hover:brightness-110 dark:from-teal-200 dark:to-teal-300 dark:text-teal-950 sm:px-6 sm:text-base">
			Report an issue <ArrowRight aria-hidden className="size-4 motion-safe:transition-transform group-hover:translate-x-0.5" />
		</ButtonLink>
	);
}

function Hero() {
	return (
		<section className="relative px-3 pt-32 pb-20 text-center sm:pt-36 sm:pb-16">
			<div aria-hidden className="absolute inset-x-0 top-0 -bottom-19 -z-10 overflow-hidden bg-[#ccefff] dark:bg-[#001326] mask-b-from-86% mask-b-to-[99%] sm:mask-b-from-78% sm:-bottom-52">
				<Valley
					className="bg-size-[100%_100%] max-sm:top-auto max-sm:h-76 max-sm:mask-t-from-70%" />
				<div className="absolute inset-0 bg-linear-to-b from-white/60 via-white/5 to-transparent dark:from-transparent dark:via-transparent" />
			</div>
			<h1 className="text-[clamp(2.45rem,11.4vw,5.4rem)] md:text-[min(7.4vw,5.4rem)] leading-[1.045] font-semibold tracking-[-0.058em] text-[#0b2c37] dark:text-white">
				Report an issue.<br />Stay in the loop.
			</h1>
			<p className="mx-auto mt-6 max-w-[32rem] text-balance leading-relaxed font-medium text-[#354e59] dark:text-slate-200 sm:text-lg">
				Get help with NIC services. Track your ticket, chat with the support team and tell them if the fix worked.
			</p>
			<div className="mt-8 flex flex-wrap items-center justify-center gap-3">
				<ReportLink />
				<ButtonLink href="#example" size="lg" variant="ghost" className="rounded-full bg-white px-3 text-sm shadow-[0_2px_6px_#0b334320,0_0_0_1px_#0b334318] hover:bg-teal-50 dark:bg-white/10 dark:ring-1 dark:ring-white/20 dark:hover:bg-white/20 dark:hover:text-teal-100 sm:px-6 sm:text-base">
					<CirclePlay aria-hidden className="size-5" />Try demo
				</ButtonLink>
			</div>
		</section>
	);
}

export function LandingPage() {
	return (
		<div id="top" className="bg-white text-[#102f39] dark:bg-light-surface dark:text-light-on-surface selection:bg-teal-200 selection:text-teal-950">
			<Navbar />
			<main>
				<ContainerScroll titleComponent={<Hero />}><ReportDemo /></ContainerScroll>
				<HowItWorks />
				<TeamTour />
				<section id="faq" className="mx-auto grid w-[89%] max-w-5xl gap-7 py-20 md:grid-cols-[1fr_1.6fr] md:py-32">
					<h2 className="text-4xl font-semibold tracking-[-0.05em] md:text-5xl">Common<br className="hidden md:block" /> questions</h2>
					<div>
						{questions.map(([question, answer]) => (
							<details key={question} name="faq" className="group border-b border-slate-200 dark:border-light-outline-variant">
								<summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left font-semibold hover:text-light-primary focus-visible:outline-2 focus-visible:outline-clear-blue [&::-webkit-details-marker]:hidden">
									{question}
									<ChevronDown aria-hidden className="size-5 shrink-0 text-light-primary motion-safe:transition-transform group-open:rotate-180" />
								</summary>
								<p className="pb-6 leading-relaxed text-light-on-surface-variant">{answer}</p>
							</details>
						))}
					</div>
				</section>
				<section className="relative isolate px-5 pt-16 pb-36 text-center md:py-32">
					<Valley className="-z-10 bg-cover bg-bottom mask-t-from-20%" />
					<h2 className="mb-7 text-balance text-4xl font-semibold tracking-[-0.055em] md:text-6xl">Need help with an NIC service?</h2>
					<ReportLink />
				</section>
			</main>
			<footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8">
				<Brand />
				<a className="flex items-center gap-2 py-3 text-sm font-semibold hover:text-light-primary" href="#top">Back to top <ArrowUp className="size-4" aria-hidden /></a>
			</footer>
		</div>
	);
}
