"use client";

import { useState } from "react";
import { CardStack } from "@/components/aceternity/card-stack";
import { ArrowRight, ClipboardList, Code2, ChartNoAxesCombined } from "lucide-react";
import { Button } from "@/components/ui";

const roles = [
	{
		name: "Project manager",
		icon: ClipboardList,
		title: "Which problem needs attention first?",
		description: "A form stops working just before a deadline. The manager checks who is affected, assigns someone to fix it and tells each person what happens next.",
		rows: [["Problem", "Form submission fails"], ["Deadline", "Today, 5 pm"], ["Assigned to", "Application team"]],
	},
	{
		name: "Team member",
		icon: Code2,
		title: "What’s blocking the fix?",
		description: "A developer picks up the task, flags anything slowing them down and sends the fix for review. The team can follow the work in a list or on a board.",
		rows: [["Task", "Fix the Submit button"], ["Test", "Submit a saved draft"], ["Status", "Ready for review"]],
	},
	{
		name: "Head of division",
		icon: ChartNoAxesCombined,
		title: "Did the fix actually help?",
		description: "The head of division can see how many people got back to work and who still needs help, without reading anyone’s private messages.",
		rows: [["People affected", "8"], ["Confirmed it worked", "5"], ["Still blocked", "1"], ["Awaiting a reply", "2"]],
	},
];

const examples = roles.map(({ name, icon: Icon, rows, title }) => ({
	id: name,
	content: (
		<>
			<div className="mb-6 flex items-center gap-2 text-sm font-semibold text-light-primary">
				<Icon aria-hidden className="size-5" />{name}
				<span className="ml-auto text-xs font-medium text-light-on-surface-variant">Example</span>
			</div>
			<h3 className="mb-5 text-xl font-semibold tracking-tight sm:text-2xl">{title}</h3>
			<dl>
				{rows.map(([label, value]) => (
					<div key={label} className="flex flex-wrap justify-between gap-2 border-t border-light-outline-variant py-3 text-sm">
						<dt className="text-light-on-surface-variant">{label}</dt>
						<dd className="font-semibold">{value}</dd>
					</div>
				))}
			</dl>
		</>
	),
}));

export function TeamTour() {
	const [index, setIndex] = useState(0);
	const next = (index + 1) % roles.length;
	return (
		<section id="team" className="bg-[#0a353d] dark:bg-[#0a2837] py-24 text-white md:py-32">
			<div className="mx-auto grid w-[89%] max-w-[1080px] items-center gap-10 md:grid-cols-[1fr_0.95fr] lg:gap-20">
				<div>
					<h2 className="text-balance text-4xl leading-[1.1] font-semibold tracking-[-0.055em] lg:text-[3.5rem]">Eight tickets.<br />One shared fix.</h2>
					<p className="mt-5 max-w-md leading-relaxed text-teal-50 md:text-lg">
						When eight people report the same problem, the team can investigate it once. Each person gets private updates.
					</p>
					<div className="my-7 flex flex-wrap gap-2" role="group" aria-label="Choose a role">
						{roles.map(({ name }, i) => (
							<Button key={name} variant="ghost" aria-pressed={i === index} onClick={() => setIndex(i)}
								className="rounded-full border border-white/25 px-3 text-xs hover:bg-white/10 hover:text-white aria-pressed:bg-white aria-pressed:text-midnight-navy">
								{name}
							</Button>
						))}
					</div>
					<p aria-live="polite" className="leading-relaxed text-teal-50/85 md:min-h-32">{roles[index].description}</p>
				</div>
				<div className="w-full max-w-lg justify-self-center">
					<CardStack items={examples} active={index} />
					<Button variant="ghost" className="mt-4 px-1 text-teal-100 hover:bg-transparent hover:text-white" onClick={() => setIndex(next)}>
						See the {roles[next].name.toLowerCase()} view <ArrowRight aria-hidden className="size-4" />
					</Button>
				</div>
			</div>
		</section>
	);
}
