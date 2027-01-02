import Link from "next/link";
import { StatusBadge } from "@/components/ui";
import { REQUESTER_PROFILE } from "../mocks/mockData";

export function SubmissionReceiptView() {
	return (
		<main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-8 py-8 flex flex-col gap-6">
			{/* Step Progress Header */}
			<div className="flex flex-wrap items-center gap-2" aria-label="Form steps">
				<div className="flex items-center gap-1 px-3 py-1 rounded-sm bg-light-primary-container text-light-on-primary-container">
					<span className="font-label text-label-md">✓ Describe</span>
				</div>
				<span className="text-light-on-surface-variant" aria-hidden="true">
					›
				</span>
				<div className="flex items-center gap-1 px-3 py-1 rounded-sm bg-light-primary-container text-light-on-primary-container">
					<span className="font-label text-label-md">✓ Review</span>
				</div>
				<span className="text-light-on-surface-variant" aria-hidden="true">
					›
				</span>
				<div className="flex items-center gap-1 px-3 py-1 rounded-sm bg-light-primary text-light-on-primary">
					<span className="font-mono text-mono-sm">3</span>
					<span className="font-label text-label-md">Sent</span>
				</div>
			</div>

			{/* Primary Receipt Card */}
			<section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
				<div className="bg-midnight-navy text-light-inverse-on-surface p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
					<div className="flex flex-col gap-1">
						<span className="font-label text-label-md text-bright-mint">✓ Report received</span>
						<h1 className="font-mono text-display-lg-mobile sm:text-display-lg text-light-inverse-on-surface tracking-tight">
							TKT-1042
						</h1>
						<p className="font-body text-body-md text-light-secondary-container">
							Application submission returns a blank page
						</p>
					</div>

					<Link
						href="/requester/reports/TKT-1042"
						className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-deep-teal text-light-on-primary hover:bg-light-primary font-label text-label-lg shrink-0 border border-bright-mint/40 transition-colors duration-[120ms] ease-out w-fit"
					>
						<span>Open private ticket</span>
						<span aria-hidden="true">→</span>
					</Link>
				</div>

				<div className="p-7 flex flex-col gap-5">
					<dl className="grid grid-cols-1 sm:grid-cols-2 gap-5">
						<div className="flex flex-col gap-1 p-3 rounded-sm bg-light-surface-container-low">
							<dt className="font-label text-label-sm text-light-on-surface-variant">Receipt time</dt>
							<dd className="font-mono text-mono-md text-light-on-surface">Dec 29, 2026 · 11:08:14 IST</dd>
						</div>
						<div className="flex flex-col gap-1 p-3 rounded-sm bg-light-surface-container-low">
							<dt className="font-label text-label-sm text-light-on-surface-variant">Status at receipt</dt>
							<dd className="flex flex-col gap-1">
								<StatusBadge tone="info">New · Queued at receipt</StatusBadge>
								<span className="font-body text-body-sm text-light-on-surface-variant">
									Receipt-time snapshot only. Open your private ticket for live status.
								</span>
							</dd>
						</div>
						<div className="flex flex-col gap-1 p-3 rounded-sm bg-light-surface-container-low">
							<dt className="font-label text-label-sm text-light-on-surface-variant">Project</dt>
							<dd className="font-body text-body-md text-light-on-surface">
								{REQUESTER_PROFILE.projectName} (
								<span className="font-mono text-mono-sm">{REQUESTER_PROFILE.projectCode}</span>)
							</dd>
						</div>
						<div className="flex flex-col gap-1 p-3 rounded-sm bg-light-surface-container-low">
							<dt className="font-label text-label-sm text-light-on-surface-variant">
								Expected next step
							</dt>
							<dd className="font-body text-body-md text-light-on-surface">
								A project manager will review your report and reply privately.
							</dd>
						</div>
					</dl>

					<div className="p-3 rounded-sm bg-light-primary-container/50 border border-light-primary/30 flex flex-col gap-1">
						<span className="font-label text-label-md text-light-on-surface">Safe retry protection</span>
						<p className="font-body text-body-sm text-light-on-surface-variant">
							If your connection drops while submitting, retrying recovers this same receipt (
							<span className="font-mono text-mono-sm">TKT-1042</span>) without creating duplicate
							tickets.
						</p>
					</div>

					<div className="pt-3 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
						<Link
							href="/requester"
							className="text-light-tertiary hover:underline font-label text-label-md"
						>
							Return to requester home
						</Link>
						<Link
							href="/requester/new"
							className="px-4 py-2 rounded-sm border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md"
						>
							Submit another report
						</Link>
					</div>
				</div>
			</section>
		</main>
	);
}
