"use client";

import Link from "next/link";
import { useState } from "react";
import { StatusBadge } from "@/components/ui";
import { KNOWN_ISSUES } from "../mocks/mockData";

export function KnownIssuesView() {
	const [query, setQuery] = useState("");
	const [followingMap, setFollowingMap] = useState<Record<string, boolean>>(() =>
		Object.fromEntries(KNOWN_ISSUES.map((issue) => [issue.id, issue.initialFollowing]))
	);

	const normalized = query.trim().toLowerCase();
	const filteredIssues = KNOWN_ISSUES.filter(
		(issue) =>
			normalized === "" ||
			issue.title.toLowerCase().includes(normalized) ||
			issue.module.toLowerCase().includes(normalized) ||
			issue.workaround.toLowerCase().includes(normalized)
	);

	return (
		<main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-7 flex flex-col gap-6">
			<div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-5 border-b border-light-outline-variant">
				<div className="flex flex-col gap-1">
					<div className="flex flex-wrap items-center gap-2">
						<h1 className="font-headline text-headline-lg text-light-on-surface">
							Known issues &amp; reviewed guidance
						</h1>
						<span className="px-2 py-1 rounded-sm bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">
							Optional module
						</span>
					</div>
					<p className="font-body text-body-md text-light-on-surface-variant">
						Publicly reviewed guidance for Citizen Services Portal. Following an issue sends status updates
						only and does not create a private ticket.
					</p>
				</div>

				<input
					type="search"
					value={query}
					onChange={(event) => setQuery(event.target.value)}
					placeholder="Search guidance or module..."
					aria-label="Search known issues"
					className="w-full md:w-72 px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
				/>
			</div>

			<div className="flex flex-col gap-5">
				{filteredIssues.map((issue) => {
					const isFollowing = followingMap[issue.id] ?? false;
					return (
						<article
							key={issue.id}
							className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-3"
						>
							<div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
								<div className="flex flex-col gap-1">
									<div className="flex flex-wrap items-center gap-2">
										<StatusBadge tone={issue.statusTone}>{issue.statusLabel}</StatusBadge>
										<span className="font-mono text-mono-sm text-light-on-surface-variant">
											{issue.module}
										</span>
										<span className="font-mono text-mono-sm text-light-on-surface-variant">
											{issue.updatedLabel}
										</span>
									</div>
									<h2 className="font-title text-title-lg text-light-on-surface">{issue.title}</h2>
								</div>

								<div className="flex flex-wrap items-center gap-2 shrink-0">
									<button
										type="button"
										onClick={() =>
											setFollowingMap((prev) => ({
												...prev,
												[issue.id]: !isFollowing,
											}))
										}
										className={`px-3 py-2 rounded-sm font-label text-label-md cursor-pointer transition-colors duration-[120ms] ease-out ${
											isFollowing
												? "bg-light-primary-container text-light-on-primary-container"
												: "border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low"
										}`}
									>
										{isFollowing ? "Following" : "Follow updates"}
									</button>
									<Link
										href="/requester/new"
										className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-secondary font-label text-label-md transition-colors duration-[120ms] ease-out"
									>
										Report that this affects me
									</Link>
								</div>
							</div>

							<div className="p-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
								<span className="font-label text-label-sm text-light-on-surface">
									Current workaround
								</span>
								<p className="font-body text-body-sm text-light-on-surface-variant">
									{issue.workaround}
								</p>
							</div>
						</article>
					);
				})}

				{filteredIssues.length === 0 && (
					<div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
						<h2 className="font-title text-title-lg text-light-on-surface">No matching known issues</h2>
						<button
							type="button"
							onClick={() => setQuery("")}
							className="px-3 py-2 rounded-sm border border-light-outline-variant text-light-on-surface font-label text-label-md cursor-pointer"
						>
							Clear search
						</button>
					</div>
				)}
			</div>
		</main>
	);
}
