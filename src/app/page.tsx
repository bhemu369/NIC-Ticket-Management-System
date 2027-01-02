import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";

export const metadata: Metadata = {
	title: "NICdesk — Help with NIC services",
	description: "Report an issue with an NIC service, get private updates and let the team know if the fix worked.",
};

export default function HomePage() {
	return <LandingPage />;
}
