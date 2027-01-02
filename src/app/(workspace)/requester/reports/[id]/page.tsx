import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TicketDetailView } from "@/features/requester";
import { REQUESTER_TICKETS } from "@/features/requester";

export const metadata: Metadata = {
	title: "Ticket Detail — NICdesk Operations Workspace",
	description: "View your private ticket conversation and verify remedies.",
};

export function generateStaticParams() {
	return REQUESTER_TICKETS.map((ticket) => ({ id: ticket.id }));
}

export default async function RequesterTicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const ticket = REQUESTER_TICKETS.find((item) => item.id === id);

	if (!ticket) {
		notFound();
	}

	return <TicketDetailView ticket={ticket} />;
}
