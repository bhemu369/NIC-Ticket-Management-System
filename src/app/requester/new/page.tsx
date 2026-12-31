import type { Metadata } from "next";
import { NewReportForm } from "@/components/requester";

export const metadata: Metadata = {
	title: "Report a problem — NICdesk Operations Workspace",
	description: "Submit a private problem or service request.",
};

export default function NewReportPage() {
	return <NewReportForm />;
}
