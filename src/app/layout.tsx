import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Spline_Sans_Mono } from "next/font/google";
import "@/styles/globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
	variable: "--font-plus-jakarta-sans",
	subsets: ["latin"],
	weight: ["400", "500", "600", "700"],
	display: "swap",
});

const splineSansMono = Spline_Sans_Mono({
	variable: "--font-spline-sans-mono",
	subsets: ["latin"],
	weight: ["500"],
	display: "swap",
});

export const metadata: Metadata = {
	title: "NICdesk Operations Workspace",
	description: "Digital delivery workbench and feedback operations platform for your NIC division.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			lang="en"
			className={`${plusJakartaSans.variable} ${splineSansMono.variable} h-full antialiased`}
		>
			<body className="min-h-full flex flex-col bg-light-surface text-light-on-surface font-body">
				{children}
			</body>
		</html>
	);
}
