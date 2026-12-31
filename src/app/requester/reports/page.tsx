import type { Metadata } from "next";
import { MyReportsView } from "@/components/requester";

export const metadata: Metadata = {
	title: "My Reports — NICdesk Operations Workspace",
	description: "Search and track every private ticket you have submitted.",
};

export default function MyReportsPage() {
	return <MyReportsView />;
}
