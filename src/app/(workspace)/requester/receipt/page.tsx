import type { Metadata } from "next";
import { SubmissionReceiptView } from "@/features/requester";

export const metadata: Metadata = {
	title: "Submission Receipt — NICdesk Operations Workspace",
	description: "Confirmation receipt for your submitted report.",
};

export default function SubmissionReceiptPage() {
	return <SubmissionReceiptView />;
}
