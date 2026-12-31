"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, StatusBadge } from "@/components/ui";
import type { StatusTone } from "@/components/ui";
import type { RequesterEvent, RequesterMessage, RequesterTicket, TicketStatusKey } from "@/types";

interface TicketDetailViewProps {
	ticket: RequesterTicket;
}

const STATUS_TONE: Record<TicketStatusKey, StatusTone> = {
	verify: "warning",
	waiting: "info",
	remedy: "neutral",
	verified: "success",
	reopened: "error",
};

export function TicketDetailView({ ticket }: TicketDetailViewProps) {
	const [status, setStatus] = useState<TicketStatusKey>(ticket.status);
	const [statusLabel, setStatusLabel] = useState(ticket.statusLabel);
	const [replyDraft, setReplyDraft] = useState("");
	const [messages, setMessages] = useState<RequesterMessage[]>(ticket.messages);
	const [events, setEvents] = useState<RequesterEvent[]>(ticket.events);
	const [rating, setRating] = useState<"helpful" | "clarity" | null>(null);

	function handleOutcome(outcome: "worked" | "failed") {
		if (outcome === "worked") {
			setStatus("verified");
			setStatusLabel("Verified");
			setEvents((prev) => [
				{
					id: `evt-${Date.now()}`,
					title: "Recovery verified by requester",
					timestamp: "Just now",
					description: "You confirmed the fix resolved the issue on retry.",
					tone: "primary",
				},
				...prev,
			]);
		} else {
			setStatus("reopened");
			setStatusLabel("Reopened · Retry failed");
			setEvents((prev) => [
				{
					id: `evt-${Date.now()}`,
					title: "Retry failed — ticket reopened",
					timestamp: "Just now",
					description: "You reported the remedy did not work; assigned to PM for follow-up.",
					tone: "error",
				},
				...prev,
			]);
		}
	}

	function handleSendReply() {
		const trimmed = replyDraft.trim();
		if (!trimmed) return;
		setMessages((prev) => [
			...prev,
			{
				id: `msg-${Date.now()}`,
				author: "Maya Kulkarni (You)",
				isStaff: false,
				timestamp: "Just now",
				body: trimmed,
			},
		]);
		setReplyDraft("");
	}

	const currentStatusSummary =
		status === "verified"
			? "Verified by you — you confirmed the fix resolved your issue."
			: status === "reopened"
				? "Reopened — you reported the remedy did not work on retry."
				: status === "verify"
					? `Awaiting your verification — a fix was deployed to your account at ${ticket.remedyOfferedAt ?? "14:42"}.`
					: status === "waiting"
						? "Waiting for your reply to a clarification question."
						: "Accepted by the project team — a fix is in progress.";

	const nextActionSummary =
		status === "verified"
			? "No further action needed — recovery verified."
			: status === "reopened"
				? "Project manager will review your failed retry and follow up privately."
				: status === "verify"
					? "Retry the task, then select It worked or Still not working below."
					: ticket.nextStep;

	return (
		<main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-7 flex flex-col gap-6">
			{/* Breadcrumb & Ticket Header */}
			<div className="flex flex-col gap-3 pb-5 border-b border-light-outline-variant">
				<Link
					href="/requester/reports"
					className="inline-flex items-center gap-1 text-light-primary hover:underline font-label text-label-md w-fit"
				>
					<span aria-hidden="true">←</span>
					<span>Back to your reports</span>
				</Link>

				<div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
					<div className="flex flex-col gap-1">
						<div className="flex flex-wrap items-center gap-2">
							<span className="font-mono text-mono-md text-light-on-surface bg-light-surface-container px-2 py-1 rounded-xs">
								{ticket.id}
							</span>
							<span className="font-body text-body-sm text-light-on-surface-variant">
								{ticket.projectName} · Private ticket
							</span>
						</div>
						<h1 className="font-headline text-headline-lg text-light-on-surface">{ticket.title}</h1>
					</div>

					<StatusBadge tone={STATUS_TONE[status]} className="px-3 py-2 text-label-md">
						{statusLabel}
					</StatusBadge>
				</div>

				{/* Current Status & Next Action Summary */}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
					<div className="px-3 py-2 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
						<span className="font-label text-label-sm text-light-on-surface-variant">Current status</span>
						<span className="font-body text-body-sm text-light-on-surface">{currentStatusSummary}</span>
					</div>
					<div className="px-3 py-2 rounded-sm bg-light-primary-container/50 border border-light-primary/30 flex flex-col gap-1">
						<span className="font-label text-label-sm text-light-primary">Next action</span>
						<span className="font-body text-body-sm text-light-on-surface">{nextActionSummary}</span>
					</div>
				</div>
			</div>

			{/* Two-Column Layout */}
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
				<div className="lg:col-span-8 flex flex-col gap-6">
					{/* Remedy Verification Card */}
					{ticket.hasRemedyOffer && status === "verify" && (
						<section className="bg-light-surface-container-lowest border-2 border-light-primary rounded-md overflow-hidden">
							<header className="p-5 pb-3 flex flex-wrap items-center justify-between gap-3">
								<h2 className="font-title text-title-lg text-light-on-surface">
									Remedy instructions ready to retry
								</h2>
								<span className="font-mono text-mono-sm text-light-primary">
									Offered {ticket.remedyOfferedAt}
								</span>
							</header>
							<div className="px-5 pb-5">
								<p className="font-body text-body-md text-light-on-surface-variant">
									{ticket.remedyInstructions}
								</p>
							</div>
							<footer className="px-5 py-3 bg-light-surface-container-low border-t border-light-outline-variant flex flex-wrap items-center justify-end gap-2">
								<button
									type="button"
									onClick={() => handleOutcome("failed")}
									className="px-3 py-2 rounded-sm border border-light-error text-light-error hover:bg-light-error-container font-label text-label-lg cursor-pointer transition-colors duration-[120ms] ease-out"
								>
									Still not working
								</button>
								<Button variant="primary" size="md" onClick={() => handleOutcome("worked")}>
									It worked
								</Button>
							</footer>
						</section>
					)}

					{/* Private Conversation Timeline */}
					<section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
						<div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-3">
							<h2 className="font-title text-title-lg text-light-on-surface">Private conversation</h2>
							<span className="font-label text-label-sm text-light-on-surface-variant">
								Visible only to you and assigned staff
							</span>
						</div>

						<div className="flex flex-col gap-4">
							{messages.map((message) => (
								<article
									key={message.id}
									className={`flex flex-col gap-1 p-3 rounded-sm border border-light-outline-variant ${
										message.isStaff
											? "bg-light-surface-container-lowest"
											: "bg-light-surface-container-low"
									}`}
								>
									<div className="flex items-center justify-between gap-2">
										<span
											className={`font-label text-label-md ${
												message.isStaff ? "text-light-primary" : "text-light-on-surface"
											}`}
										>
											{message.author}
										</span>
										<span className="font-mono text-mono-sm text-light-on-surface-variant">
											{message.timestamp}
										</span>
									</div>
									<p className="font-body text-body-md text-light-on-surface">{message.body}</p>
									{message.attachment && (
										<span className="font-mono text-mono-sm text-light-tertiary">
											Attachment: {message.attachment}
										</span>
									)}
								</article>
							))}
						</div>

						{/* Reply Composer */}
						<div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2">
							<label htmlFor="requester-reply" className="font-label text-label-md text-light-on-surface">
								Add a private reply
							</label>
							<textarea
								id="requester-reply"
								rows={3}
								value={replyDraft}
								onChange={(event) => setReplyDraft(event.target.value)}
								placeholder="Share what happened when you retried..."
								className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
							/>
							<div className="flex items-center justify-between gap-2">
								<span className="font-body text-body-sm text-light-on-surface-variant">
									Private to your ticket
								</span>
								<button
									type="button"
									onClick={handleSendReply}
									className="px-4 py-2 rounded-sm bg-light-secondary text-light-on-secondary hover:bg-light-primary font-label text-label-md cursor-pointer transition-colors duration-[120ms] ease-out"
								>
									Send reply
								</button>
							</div>
						</div>
					</section>
				</div>

				{/* Right Sidebar */}
				<aside className="lg:col-span-4 flex flex-col gap-5">
					<div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
						<h2 className="font-title text-title-md text-light-on-surface">Ticket details</h2>
						<dl className="flex flex-col gap-2 text-body-sm">
							<div className="flex justify-between py-1 border-b border-light-outline-variant">
								<dt className="text-light-on-surface-variant">Reference</dt>
								<dd className="font-mono text-mono-sm text-light-on-surface">{ticket.id}</dd>
							</div>
							<div className="flex justify-between py-1 border-b border-light-outline-variant">
								<dt className="text-light-on-surface-variant">Submitted</dt>
								<dd className="font-mono text-mono-sm text-light-on-surface">{ticket.submittedAt}</dd>
							</div>
							<div className="flex justify-between py-1 border-b border-light-outline-variant">
								<dt className="text-light-on-surface-variant">Affected task</dt>
								<dd className="text-light-on-surface text-right">{ticket.affectedTask}</dd>
							</div>
							<div className="flex justify-between py-1">
								<dt className="text-light-on-surface-variant">Status</dt>
								<dd className="font-label text-label-sm text-light-primary">{statusLabel}</dd>
							</div>
						</dl>
					</div>

					{/* Event History */}
					<div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
						<div className="flex items-center justify-between gap-2">
							<h2 className="font-title text-title-md text-light-on-surface">Event history</h2>
							<span className="font-label text-label-sm text-light-on-surface-variant">
								{events.length} events
							</span>
						</div>
						<ol className="flex flex-col gap-3 border-l-2 border-light-outline-variant pl-3 ml-1">
							{events.map((event) => (
								<li key={event.id} className="relative flex flex-col gap-1">
									<span
										className={`w-2.5 h-2.5 rounded-full absolute -left-[18px] top-1 ring-4 ring-light-surface-container-lowest ${
											event.tone === "error"
												? "bg-light-error"
												: event.tone === "primary"
													? "bg-light-primary"
													: "bg-light-outline-variant"
										}`}
										aria-hidden="true"
									/>
									<span
										className={`font-label text-label-md ${
											event.tone === "error" ? "text-light-error" : "text-light-on-surface"
										}`}
									>
										{event.title}
									</span>
									<span className="font-mono text-mono-sm text-light-on-surface-variant">
										{event.timestamp}
									</span>
									<span className="font-body text-body-sm text-light-on-surface-variant">
										{event.description}
									</span>
								</li>
							))}
						</ol>
					</div>

					{/* Optional Support Rating */}
					<div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-5 flex flex-col gap-2">
						<h3 className="font-title text-title-md text-light-on-surface">Optional support rating</h3>
						<p className="font-body text-body-sm text-light-on-surface-variant">
							Rating communication does not mark your issue fixed. Only your confirmation verifies
							recovery.
						</p>
						<div className="flex items-center gap-2 pt-1">
							<button
								type="button"
								onClick={() => setRating("helpful")}
								className={`px-3 py-1 rounded-sm border font-label text-label-sm cursor-pointer transition-colors duration-[120ms] ease-out ${
									rating === "helpful"
										? "bg-light-primary-container border-light-primary text-light-on-primary-container"
										: "bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:border-light-primary"
								}`}
							>
								Helpful
							</button>
							<button
								type="button"
								onClick={() => setRating("clarity")}
								className={`px-3 py-1 rounded-sm border font-label text-label-sm cursor-pointer transition-colors duration-[120ms] ease-out ${
									rating === "clarity"
										? "bg-light-warning-container border-amber-gold text-light-on-warning-container"
										: "bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:border-light-primary"
								}`}
							>
								Needs clarity
							</button>
						</div>
					</div>
				</aside>
			</div>
		</main>
	);
}
