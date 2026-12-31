"use client";

import Link from "next/link";
import { useState } from "react";
import { StatusBadge } from "@/components/ui";
import type { StatusTone } from "@/components/ui";
import type { TicketStatusKey } from "@/types";
import { REQUESTER_PROFILE, REQUESTER_TICKETS } from "./lib/mock-data";

type FilterKey = "all" | Exclude<TicketStatusKey, "reopened">;

const STATUS_TONE: Record<TicketStatusKey, StatusTone> = {
	verify: "warning",
	waiting: "info",
	remedy: "neutral",
	verified: "success",
	reopened: "error",
};

const ROW_BG: Record<TicketStatusKey, string> = {
	verify: "bg-light-warning-container/30 hover:bg-light-warning-container/50",
	waiting: "bg-light-tertiary-container/20 hover:bg-light-tertiary-container/35",
	remedy: "hover:bg-light-surface-container-low",
	verified: "bg-light-mint-container/25 hover:bg-light-mint-container/40",
	reopened: "bg-light-error-container/25 hover:bg-light-error-container/40",
};

export function MyReportsView() {
	const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
	const [searchQuery, setSearchQuery] = useState("");

	const normalizedQuery = searchQuery.trim().toLowerCase();
	const filteredTickets = REQUESTER_TICKETS.filter((ticket) => {
		const matchesStatus = activeFilter === "all" || ticket.status === activeFilter;
		const matchesSearch =
			normalizedQuery === "" ||
			ticket.id.toLowerCase().includes(normalizedQuery) ||
			ticket.title.toLowerCase().includes(normalizedQuery) ||
			ticket.statusLabel.toLowerCase().includes(normalizedQuery);
		return matchesStatus && matchesSearch;
	});

	const filters: { id: FilterKey; label: string; className: string }[] = [
		{
			id: "all",
			label: `All (${REQUESTER_TICKETS.length})`,
			className: "bg-light-secondary text-light-on-secondary",
		},
		{
			id: "verify",
			label: `Awaiting verification (${REQUESTER_TICKETS.filter((t) => t.status === "verify").length})`,
			className: "bg-light-warning-container text-light-on-warning-container",
		},
		{
			id: "waiting",
			label: `Waiting for you (${REQUESTER_TICKETS.filter((t) => t.status === "waiting").length})`,
			className: "bg-light-tertiary-container text-light-on-tertiary-container",
		},
		{
			id: "remedy",
			label: `Awaiting remedy (${REQUESTER_TICKETS.filter((t) => t.status === "remedy").length})`,
			className: "bg-light-surface-container-low text-light-on-surface-variant",
		},
		{
			id: "verified",
			label: `Verified (${REQUESTER_TICKETS.filter((t) => t.status === "verified").length})`,
			className: "bg-light-mint-container text-light-on-mint-container",
		},
	];

	return (
		<main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-7 flex flex-col gap-6">
			{/* Header */}
			<div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-5 border-b border-light-outline-variant">
				<div className="flex flex-col gap-1">
					<h1 className="font-headline text-headline-lg text-light-on-surface">My reports</h1>
					<p className="font-body text-body-md text-light-on-surface-variant">
						Search and track every private ticket you have submitted.
					</p>
				</div>
				<Link
					href="/requester/new"
					className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-secondary font-label text-label-lg w-fit transition-colors duration-[120ms] ease-out"
				>
					<span aria-hidden="true">+</span>
					<span>Report a problem</span>
				</Link>
			</div>

			{/* Search & Filter Chips */}
			<section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-wrap items-center justify-between gap-3">
				<div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filter reports by status">
					{filters.map((filter) => {
						const isActive = activeFilter === filter.id;
						return (
							<button
								key={filter.id}
								type="button"
								aria-pressed={isActive}
								onClick={() => setActiveFilter(filter.id)}
								className={`px-3 py-1 rounded-sm font-label text-label-sm cursor-pointer transition-colors duration-[120ms] ease-out ${
									filter.className
								} ${isActive ? "ring-2 ring-light-primary ring-offset-1" : "opacity-85 hover:opacity-100"}`}
							>
								{filter.label}
							</button>
						);
					})}
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<input
						type="search"
						value={searchQuery}
						onChange={(event) => setSearchQuery(event.target.value)}
						placeholder="Search TKT or keyword..."
						aria-label="Search reports"
						className="w-64 px-3 py-1 rounded-sm border border-light-outline-variant bg-light-surface text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
					/>
					<span className="px-2 py-1 rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-sm text-light-on-surface-variant">
						{REQUESTER_PROFILE.projectCode} · {REQUESTER_PROFILE.projectName}
					</span>
				</div>
			</section>

			{/* Report Table or Empty State */}
			{filteredTickets.length > 0 ? (
				<div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto">
					<table className="w-full text-left border-collapse min-w-[760px]">
						<thead className="bg-light-surface-container-low border-b border-light-outline-variant">
							<tr>
								<th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
									Reference
								</th>
								<th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
									Title
								</th>
								<th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
									Project
								</th>
								<th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
									Status
								</th>
								<th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
									Last update
								</th>
								<th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
									Next action
								</th>
								<th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">
									View
								</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-light-outline-variant">
							{filteredTickets.map((ticket) => (
								<tr
									key={ticket.id}
									className={`transition-colors duration-[120ms] ease-out ${ROW_BG[ticket.status]}`}
								>
									<td className="px-4 py-3 font-mono text-mono-md text-light-on-surface tabular-nums">
										{ticket.id}
									</td>
									<td className="px-4 py-3 font-title text-title-md text-light-on-surface text-balance">
										{ticket.title}
									</td>
									<td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant">
										{ticket.projectCode}
									</td>
									<td className="px-4 py-3">
										<StatusBadge tone={STATUS_TONE[ticket.status]}>{ticket.statusLabel}</StatusBadge>
									</td>
									<td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant">
										{ticket.updatedLabel}
									</td>
									<td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant">
										{ticket.nextStep}
									</td>
									<td className="px-4 py-3 text-right">
										<Link
											href={`/requester/reports/${ticket.id}`}
											className={`inline-block px-3 py-1 rounded-sm font-label text-label-sm ${
												ticket.status === "verify"
													? "bg-light-primary text-light-on-primary hover:bg-light-secondary"
													: "border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low"
											}`}
										>
											{ticket.status === "waiting" ? "Reply now" : "View report"}
										</Link>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			) : (
				<div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
					<h2 className="font-title text-title-lg text-light-on-surface">No matching reports</h2>
					<p className="font-body text-body-md text-light-on-surface-variant">
						Try clearing your search or switching status filters.
					</p>
					<button
						type="button"
						onClick={() => {
							setSearchQuery("");
							setActiveFilter("all");
						}}
						className="px-3 py-2 rounded-sm border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md cursor-pointer"
					>
						Reset filters
					</button>
				</div>
			)}
		</main>
	);
}
