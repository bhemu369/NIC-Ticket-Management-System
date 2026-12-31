import type { Metadata } from "next";
import { RequesterHomeView } from "@/components/requester";

export const metadata: Metadata = {
	title: "Requester Home — NICdesk Operations Workspace",
	description: "Track your private reports and verify fixes.",
};

export default function RequesterHomePage() {
	return <RequesterHomeView />;
}
