"use client";

import { useState } from "react";
import { Check, FileImage, LockKeyhole, MessageCircle, Paperclip, RotateCcw, Send, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { BentoGrid, BentoGridItem } from "@/components/aceternity/bento-grid";
import { Button } from "@/components/ui";

function TryFix() {
	const [worked, setWorked] = useState<boolean | null>(null);
	const reduced = useReducedMotion();
	return (
		<div className="w-full max-w-64 rounded-2xl bg-light-surface-container-lowest p-4 text-sm shadow-lg shadow-teal-900/10 ring-1 ring-teal-900/5">
			<div className="flex items-center gap-2 text-xs font-medium text-light-primary"><MessageCircle className="size-4" />Example reply</div>
			<motion.div key={String(worked)} aria-live="polite" initial={reduced ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}>
				<p className="mt-3 min-h-11 font-semibold">
					{worked === null ? "Can you download your receipt now?" : worked ? "You confirmed the fix. Thank you!" : "The team will follow up on your ticket."}
				</p>
				<div className="mt-2 flex flex-wrap gap-2">
					{worked === null ? <>
						<Button onClick={() => setWorked(true)} className="gap-1 bg-deep-teal px-3 text-xs hover:bg-teal-900"><Check className="size-4" />Yes</Button>
						<Button onClick={() => setWorked(false)} variant="ghost" className="gap-1 border border-light-outline-variant px-2 text-xs"><X className="size-4" />Still blocked</Button>
					</> : <Button variant="ghost" onClick={() => setWorked(null)} className="px-1 text-xs"><RotateCcw className="size-4"/>Try again</Button>}
				</div>
			</motion.div>
		</div>
	);
}

export function HowItWorks() {
	return (
		<section id="how" className="mx-auto w-[90%] max-w-6xl py-24 md:py-32">
			<h2 className="mb-12 text-center text-4xl leading-tight font-semibold tracking-[-0.055em] sm:text-5xl lg:text-6xl">How it works</h2>
			<BentoGrid>
				<BentoGridItem title="Show what went wrong" className="bg-[#eff6fd] dark:bg-[#142c44]" header={
					<div aria-hidden className="relative w-full max-w-60 -rotate-3 rounded-2xl bg-light-surface-container-lowest p-4 text-sm shadow-lg shadow-sky-900/10 ring-1 ring-sky-900/5 motion-safe:transition-transform group-hover/bento:rotate-0">
						<p>I paid the fee, but I can’t download my receipt.</p>
						<div className="mt-3 flex w-fit items-center gap-2 rounded-lg bg-blue-50 p-2 text-xs text-blue-800"><FileImage className="size-4" />error.png</div>
						<div className="mt-3 flex items-center justify-between"><Paperclip className="size-4 text-light-outline" /><Send className="size-8 rounded-full bg-deep-teal p-2 text-white" /></div>
					</div>
				}>
					Choose the service and describe what happened. Attach a screenshot if it helps. You’ll get a ticket number.
				</BentoGridItem>
				<BentoGridItem title="Get a private reply" className="bg-[#f4f1ff] dark:bg-[#262544]" header={
					<div aria-hidden className="flex w-full max-w-64 flex-col gap-3 text-sm">
						<div className="flex items-center justify-center gap-1 text-xs text-light-on-surface-variant"><LockKeyhole className="size-3" />Private conversation</div>
						<p className="max-w-[85%] rounded-2xl rounded-bl-sm bg-light-surface-container-lowest p-3 shadow-sm motion-safe:transition-transform group-hover/bento:translate-x-1">Does the payment show in your history?</p>
						<p className="self-end rounded-2xl rounded-br-sm bg-[#5a55a6] p-3 text-white shadow-sm motion-safe:transition-transform group-hover/bento:-translate-x-1">Yes, it’s there.</p>
					</div>
				}>
					Open your ticket to see what the support team found. Answer questions in the same conversation.
				</BentoGridItem>
				<BentoGridItem title="Check the fix" className="bg-[#e5f7f1] dark:bg-[#123537]" header={<TryFix />}>
					Try the task again. Confirm it worked or tell the team you still need help. Try both replies above.
				</BentoGridItem>
			</BentoGrid>
		</section>
	);
}
