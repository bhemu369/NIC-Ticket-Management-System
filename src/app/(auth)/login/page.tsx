import type { Metadata } from "next";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = {
	title: "Sign in — NICdesk Operations Workspace",
	description: "Enter your registered email address and password to access NICdesk.",
};

export default function LoginPage() {
	return <SignInForm />;
}
