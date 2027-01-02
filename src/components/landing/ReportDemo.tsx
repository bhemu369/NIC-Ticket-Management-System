"use client";

import { useState } from "react";
import {
	ArrowRight, RotateCcw, Check, CircleAlert, FileText, ImageIcon, LockKeyhole,
	MapPin, ReceiptText, Headset, Inbox, ChevronDown, CircleDashed, CircleCheck, Clock3, Wrench,
} from "lucide-react";
import { Button } from "@/components/ui";
import { motion, useReducedMotion } from "motion/react";
import { ReportTabs } from "./ReportTabs";
import { cn } from "@/lib/utils";

const reports = [
	{
		title: "The form won’t submit",
		icon: FileText,
		id: "TKT-1042",
		color: "bg-blue-100 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
		service: "Application portal",
		messages: [
			["Reported", "You", "I filled in the form, but the page goes blank when I press Submit."],
			["In progress", "Support team", "We’ve reproduced the problem. Your draft is still saved."],
			["Ready to try", "Support team", "We’ve updated the form. Can you try submitting it again?"],
			["Confirmed", "You", "It worked! I got my confirmation number."],
		],
	},
	{
		title: "Missing receipt",
		icon: ReceiptText,
		id: "TKT-1038",
		color: "bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300",
		service: "Payment portal",
		messages: [
			["Reported", "You", "My payment went through, but I can’t download the receipt."],
			["In progress", "Support team", "We found your payment and are checking why the receipt is missing."],
			["Ready to try", "Support team", "Your receipt is available under Payment history. Can you open it now?"],
			["Confirmed", "You", "Yes, I downloaded the PDF. Thanks!"],
		],
	},
	{
		title: "Address lookup fails",
		icon: MapPin,
		id: "TKT-1031",
		color: "bg-orange-100 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300",
		service: "Registration",
		messages: [
			["Reported", "You", "I entered my PIN code but the district list stays empty."],
			["In progress", "Support team", "We’re checking the district list for your PIN code."],
			["Ready to try", "Support team", "Please refresh the page and enter your PIN code again."],
			["Still blocked", "You", "The list is still empty. Can you check again?"],
		],
	},
];

const states = [
	{ icon: CircleDashed, color: "bg-blue-50 text-blue-700 dark:bg-blue-400/15 dark:text-blue-200" },
	{ icon: Clock3, color: "bg-amber-50 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200" },
	{ icon: Wrench, color: "bg-violet-50 text-violet-700 dark:bg-violet-400/15 dark:text-violet-200" },
	{ icon: CircleCheck, color: "bg-emerald-50 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200" },
];
const times = ["10:15", "10:42", "11:30", "11:48"];

const items = reports.map(({ title, service, color, icon: Icon }) => ({
	title,
	label: (
		<>
			<span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", color)}>
				<Icon aria-hidden className="size-4" />
			</span>
			<span className="min-w-0">
				<small className="mb-1 block text-xs font-medium text-light-on-surface-variant">{service}</small>
				{title}
			</span>
		</>
	),
}));

export function ReportDemo() {
	const [selected, setSelected] = useState(0);
	const [stage, setStage] = useState(1);
	const reduced = useReducedMotion();
	const report = reports[selected];
	const status = report.messages[stage][0];
	const finished = stage === report.messages.length - 1;
	const state = status === "Still blocked" ? { icon: CircleAlert, color: "bg-red-50 text-red-800 dark:bg-red-400/15 dark:text-red-200" } : states[stage];
	function selectTicket(index: number) {
		setSelected(index);
		setStage(0);
	}

	return (
		<section aria-label="Interactive ticket demo" className="grid [overflow-anchor:none] overflow-hidden rounded-[19px] bg-light-surface-container-lowest text-sm shadow-sm ring-1 ring-slate-900/5 md:grid-cols-[minmax(220px,26%)_1fr] min-[60rem]:grid-cols-[26%_1fr_21%]">
			<div className="bg-[#f6f9fb] dark:bg-[#091c2d] p-3 md:row-span-2 md:border-r md:border-light-outline-variant/60 md:py-5">
				<div className="hidden items-center gap-2 px-3 pb-5 md:flex">
					<Inbox aria-hidden className="size-5 text-light-primary" />
					<h2 className="font-bold tracking-tight">My tickets</h2>
					<span className="ml-auto rounded-md bg-light-surface-container px-2 py-1 text-xs font-semibold text-light-on-surface-variant">Demo</span>
				</div>
				<ReportTabs items={items} selected={selected} onSelect={selectTicket} />
				<div className="flex items-center gap-2 px-1 font-semibold md:hidden">
					<Inbox aria-hidden className="size-5 shrink-0 text-light-primary" />Demo
					<div className="relative ml-auto min-w-0">
						<select aria-label="Choose a sample ticket" className="min-h-11 w-full appearance-none truncate rounded-lg bg-light-surface-container-lowest pr-8 pl-3 shadow-sm ring-1 ring-light-outline-variant"
							value={selected} onChange={(event) => selectTicket(Number(event.target.value))}>
							{reports.map(({ service }, index) => <option key={service} value={index}>{service}</option>)}
						</select>
						<ChevronDown aria-hidden className="pointer-events-none absolute top-3.5 right-2 size-4" />
					</div>
				</div>
			</div>
			<div className="flex flex-col px-5 py-5 sm:px-7 md:min-h-96">
				<div className="flex items-center justify-between gap-2">
					<span className="flex items-center gap-2 font-mono text-xs text-light-on-surface-variant">
						<LockKeyhole aria-label="Private" className="size-3.5" />{report.id}
					</span>
					<span className={cn("flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", state.color)}>
						<state.icon className="size-3.5" aria-hidden />{status}
					</span>
				</div>
				<h2 className="mt-3 border-b border-light-outline-variant/60 pb-4 text-lg font-bold tracking-tight sm:text-xl">{report.title}</h2>
				<div aria-live="polite" key={selected} className="flex-1">
					{report.messages.slice(0, stage + 1).map(([name, sender, message], index) => (
						<motion.article key={name} initial={reduced ? false : { opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}
							className="mt-5 flex items-start gap-3">
							{sender === "You" ? (
								<span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fee3c8] text-xs font-bold text-amber-950">AS</span>
							) : (
								<span className="grid size-8 shrink-0 place-items-center rounded-full bg-deep-teal text-white"><Headset aria-hidden className="size-4" /></span>
							)}
							<div>
								<strong>{sender}</strong>
								<small className="ml-2 text-xs text-slate-500 dark:text-slate-400">{times[index]}</small>
								<p className="mt-1 leading-relaxed text-light-on-surface-variant">{message}</p>
								{index === 0 && selected === 0 && (
									<details className="group">
										<summary className="flex min-h-11 w-fit cursor-pointer items-center gap-2 text-xs font-semibold text-light-primary">
											<ImageIcon aria-hidden className="size-4" />Screenshot.png
											<ChevronDown aria-hidden className="size-3 group-open:rotate-180" />
										</summary>
										<div className="rounded-lg bg-light-surface-container-low p-3 text-xs">
											Application portal
											<p className="mt-2 flex gap-2 text-light-error">
												<CircleAlert aria-hidden className="size-4 shrink-0" />Unable to submit your form. Please try again.
											</p>
										</div>
									</details>
								)}
							</div>
						</motion.article>
					))}
				</div>
				<Button type="button" variant="ghost" className="mt-5 self-start rounded-full bg-light-mint-container px-4 text-light-mint hover:bg-teal-100 dark:hover:bg-teal-900"
					onClick={() => setStage(finished ? 0 : stage + 1)}>
					{finished ? "Start again" : "See what happens next"}
					{finished ? <RotateCcw aria-hidden className="size-4" /> : <ArrowRight aria-hidden className="size-4" />}
				</Button>
			</div>
			<div className="border-t border-light-outline-variant/60 p-5 sm:p-6 min-[60rem]:border-t-0 min-[60rem]:border-l">
				<h2 className="mb-3 font-bold">Ticket progress</h2>
				<div role="group" aria-label="Show ticket stage" className="grid grid-cols-1">
					{report.messages.map(([label], index) => (
						<div key={label} className="relative">
							{index < report.messages.length - 1 && (
								<span aria-hidden className={cn("pointer-events-none absolute top-1/2 left-2.5 z-0 h-full w-px", index < stage ? "bg-teal-500" : "bg-light-outline-variant")} />
							)}
							<button type="button" aria-pressed={stage === index}
								className={cn("relative z-10 grid min-h-12 w-full cursor-pointer grid-cols-[1.25rem_minmax(0,1fr)] items-center gap-2 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-light-primary focus-visible:outline-2 focus-visible:outline-clear-blue aria-pressed:text-light-primary lg:text-sm min-[60rem]:min-h-16",
									index < stage && "text-light-on-surface")}
								onClick={() => setStage(index)}>
								<span aria-hidden className={cn("relative grid size-5 place-items-center rounded-full border bg-light-surface-container-lowest", index < stage ? "border-light-primary bg-deep-teal text-white" : "border-light-outline-variant")}>
									{index < stage && <Check className="size-3.5" />}
									{stage === index && <motion.span initial={reduced ? false : { scale: 0.6 }} animate={{ scale: 1 }} className="absolute inset-0 rounded-full border-[5px] border-light-primary ring-4 ring-teal-50 dark:ring-teal-950" />}
								</span>
								<span>{label}</span>
							</button>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
