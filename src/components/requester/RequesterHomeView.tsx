import Link from "next/link";
import { StatusBadge } from "@/components/ui";
import type { StatusTone } from "@/components/ui";
import { RECENT_UPDATES, REQUESTER_PROFILE, REQUESTER_TICKETS } from "./lib/mock-data";

const STATUS_TONE: Record<string, StatusTone> = {
	verify: "warning",
	waiting: "info",
	remedy: "neutral",
	verified: "success",
	reopened: "error",
};

const DOT_COLOR = {
	mint: "bg-bright-mint",
	blue: "bg-clear-blue",
	teal: "bg-light-primary",
};

export function RequesterHomeView() {
	const recentTickets = REQUESTER_TICKETS.filter((ticket) => ticket.id !== "TKT-1031");
	const openCount = REQUESTER_TICKETS.filter((t) => t.status !== "verified").length;
	const awaitingReplyCount = REQUESTER_TICKETS.filter((t) => t.status === "waiting").length;
	const readyRetryCount = REQUESTER_TICKETS.filter((t) => t.status === "verify").length;

	return (
		<main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-7 flex flex-col gap-7">
			{/* Welcome & Primary Action Hero Band */}
			<section className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-light-outline-variant">
				<div className="flex flex-col gap-1 max-w-2xl">
					<span className="font-label text-label-md text-light-primary">
						Personal service hub · {REQUESTER_PROFILE.name}
					</span>
					<h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance">
						Track your reports and verify fixes
					</h1>
					<p className="font-body text-body-md text-light-on-surface-variant text-pretty">
						Your reports and conversations are private to you. When a fix is ready, retry the task and let
						us know if it worked.
					</p>
				</div>

				<Link
					href="/requester/new"
					className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clear-blue transition-colors duration-[120ms] ease-out shrink-0 w-fit"
				>
					<svg
						className="w-5 h-5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.75"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<circle cx="12" cy="12" r="9" />
						<line x1="12" y1="8" x2="12" y2="16" />
						<line x1="8" y1="12" x2="16" y2="12" />
					</svg>
					<span className="font-label text-label-lg">Report a problem</span>
				</Link>
			</section>

			{/* Needs Your Attention Strip */}
			<section
				aria-label="Needs your attention"
				className="bg-light-warning-container border border-amber-gold rounded-md p-5 flex flex-col md:flex-row md:items-center justify-between gap-3"
			>
				<div className="flex items-start gap-3">
					<svg
						className="w-6 h-6 text-light-on-warning-container shrink-0 mt-0.5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.75"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<path d="M9 11l3 3L22 4" />
						<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
					</svg>
					<div className="flex flex-col gap-1">
						<div className="flex flex-wrap items-center gap-2">
							<span className="font-label text-label-md text-light-on-warning-container">
								Needs your attention
							</span>
							<span className="font-mono text-mono-sm text-light-on-warning-container bg-light-surface-container-lowest/70 px-2 py-1 rounded-xs">
								TKT-1042
							</span>
						</div>
						<p className="font-body text-body-md text-light-on-warning-container">
							A remedy is ready for{" "}
							<strong>“Application submission returns a blank page”</strong>. Retry your submission and
							confirm whether it worked.
						</p>
					</div>
				</div>

				<Link
					href="/requester/reports/TKT-1042"
					className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-sm bg-midnight-navy text-light-inverse-on-surface hover:bg-light-primary font-label text-label-lg shrink-0 transition-colors duration-[120ms] ease-out w-fit"
				>
					<span>Try again &amp; confirm</span>
					<svg
						className="w-[18px] h-[18px]"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.75"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<line x1="5" y1="12" x2="19" y2="12" />
						<polyline points="12 5 19 12 12 19" />
					</svg>
				</Link>
			</section>

			{/* Compact Status Summary Band */}
			<section className="grid grid-cols-1 sm:grid-cols-3 gap-5" aria-label="Report summary">
				<div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex items-center justify-between">
					<div className="flex flex-col gap-1">
						<span className="font-label text-label-md text-light-on-surface-variant">Open reports</span>
						<span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
							{openCount}
						</span>
					</div>
					<svg
						className="w-7 h-7 text-light-tertiary"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.75"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
						<path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
					</svg>
				</div>

				<div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex items-center justify-between">
					<div className="flex flex-col gap-1">
						<span className="font-label text-label-md text-light-on-surface-variant">
							Awaiting your reply
						</span>
						<span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
							{awaitingReplyCount}
						</span>
					</div>
					<svg
						className="w-7 h-7 text-light-warning"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.75"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
					</svg>
				</div>

				<div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex items-center justify-between">
					<div className="flex flex-col gap-1">
						<span className="font-label text-label-md text-light-on-surface-variant">Ready to retry</span>
						<span className="font-headline text-headline-lg text-light-primary tabular-nums">
							{readyRetryCount}
						</span>
					</div>
					<svg
						className="w-7 h-7 text-light-primary"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.75"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<polyline points="23 4 23 10 17 10" />
						<polyline points="1 20 1 14 7 14" />
						<path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
					</svg>
				</div>
			</section>

			{/* Main 12-col Content: Recent Tickets + Activity Timeline */}
			<section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
				<div className="lg:col-span-8 flex flex-col gap-3">
					<div className="flex items-center justify-between">
						<h2 className="font-headline text-headline-md text-light-on-surface">Recent tickets</h2>
						<Link
							href="/requester/reports"
							className="text-light-tertiary hover:underline font-label text-label-md"
						>
							View all reports
						</Link>
					</div>

					<div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto">
						<table className="w-full text-left border-collapse min-w-[600px]">
							<thead className="bg-light-surface-container-low border-b border-light-outline-variant">
								<tr>
									<th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
										Reference
									</th>
									<th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
										Report &amp; project
									</th>
									<th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
										Status
									</th>
									<th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
										Next step
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-light-outline-variant">
								{recentTickets.map((ticket) => (
									<tr
										key={ticket.id}
										className={`transition-colors duration-[120ms] ease-out ${
											ticket.status === "verify"
												? "bg-light-warning-container/35 hover:bg-light-warning-container/55"
												: "hover:bg-light-surface-container-low"
										}`}
									>
										<td className="px-4 py-3 align-top">
											<Link
												href={`/requester/reports/${ticket.id}`}
												className="font-mono text-mono-md text-light-tertiary hover:underline tabular-nums"
											>
												{ticket.id}
											</Link>
										</td>
										<td className="px-4 py-3 align-top">
											<div className="flex flex-col gap-1">
												<span className="font-title text-title-md text-light-on-surface text-balance">
													{ticket.title}
												</span>
												<span className="font-body text-body-sm text-light-on-surface-variant">
													{ticket.projectName} · {ticket.updatedLabel}
												</span>
											</div>
										</td>
										<td className="px-4 py-3 align-top">
											<StatusBadge tone={STATUS_TONE[ticket.status]}>
												{ticket.statusLabel}
											</StatusBadge>
										</td>
										<td className="px-4 py-3 align-top">
											{ticket.status === "verified" ? (
												<span className="font-body text-body-sm text-light-on-surface-variant">
													{ticket.nextStep}
												</span>
											) : (
												<Link
													href={`/requester/reports/${ticket.id}`}
													className="font-label text-label-md text-light-primary hover:underline"
												>
													{ticket.nextStep}
												</Link>
											)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>

				{/* Recent Updates Timeline */}
				<aside className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-5">
					<div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
						<h2 className="font-title text-title-lg text-light-on-surface">Recent updates</h2>
						<span className="font-label text-label-sm text-light-on-surface-variant">Last 7 days</span>
					</div>

					<ol className="flex flex-col gap-5">
						{RECENT_UPDATES.map((update) => (
							<li key={update.id} className="flex items-start gap-3">
								<span
									className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${DOT_COLOR[update.dotTone]}`}
									aria-hidden="true"
								/>
								<div className="flex flex-col gap-1">
									<span className="font-label text-label-md text-light-on-surface">
										{update.title}
									</span>
									<span className="font-body text-body-sm text-light-on-surface-variant">
										{update.description}
									</span>
									<span className="font-mono text-mono-sm text-light-on-surface-variant">
										{update.timestamp}
									</span>
								</div>
							</li>
						))}
					</ol>
				</aside>
			</section>
		</main>
	);
}
