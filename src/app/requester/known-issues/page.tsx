import type { Metadata } from "next";
import { KnownIssuesView } from "@/components/requester";

export const metadata: Metadata = {
	title: "Known Issues — NICdesk Operations Workspace",
	description: "Publicly reviewed guidance and known issues.",
};

export default function KnownIssuesPage() {
	return <KnownIssuesView />;
}
