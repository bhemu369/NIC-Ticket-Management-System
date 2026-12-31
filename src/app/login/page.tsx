import type { Metadata } from "next";
import { BrandPanel, LoginPanel } from "@/components/auth";

export const metadata: Metadata = {
	title: "Sign in — NICdesk Operations Workspace",
	description: "Enter your registered email address and password to access NICdesk.",
};

export default function LoginPage() {
	return (
		<div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
			<BrandPanel />
			<LoginPanel />
		</div>
	);
}
