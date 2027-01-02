import type { ReactNode } from "react";
import { BrandPanel } from "@/components/auth";

export default function AuthLayout({ children }: { children: ReactNode }) {
	return (
		<div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
			<BrandPanel />
			{children}
		</div>
	);
}
