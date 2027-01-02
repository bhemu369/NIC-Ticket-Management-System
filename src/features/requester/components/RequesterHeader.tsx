"use client";

import { ThemeToggle } from "@/components/shared/ThemeToggle";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { REQUESTER_PROFILE } from "../mocks/mockData";

const NAV_ITEMS = [
	{ href: "/requester", label: "Home" },
	{ href: "/requester/reports", label: "My reports" },
	{ href: "/requester/known-issues", label: "Known issues" },
	{ href: "/requester/new", label: "Report a problem" },
];

export function RequesterHeader({ name }: { name: string }) {
	const pathname = usePathname();

	return (
		<header className="h-topbar bg-light-surface-container-lowest border-b border-light-outline-variant sticky top-0 z-20 px-4 sm:px-8 flex items-center justify-between gap-4">
			<div className="flex items-center gap-6">
				<Link href="/requester" className="flex items-center gap-2 shrink-0">
					<div className="w-8 h-8 rounded-sm bg-midnight-navy flex items-center justify-center">
						<svg
							className="w-[18px] h-[18px] text-bright-mint"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.75"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<rect x="3" y="4" width="18" height="7" rx="1.5" />
							<rect x="3" y="13" width="18" height="7" rx="1.5" />
							<circle cx="7" cy="7.5" r="0.75" fill="currentColor" stroke="none" />
							<circle cx="7" cy="16.5" r="0.75" fill="currentColor" stroke="none" />
							<line x1="11" y1="7.5" x2="17" y2="7.5" />
							<line x1="11" y1="16.5" x2="17" y2="16.5" />
						</svg>
					</div>
					<span className="font-title text-title-md text-light-on-surface">NICdesk</span>
				</Link>

				<nav className="hidden md:flex items-center gap-1" aria-label="Requester navigation">
					{NAV_ITEMS.map((item) => {
						const isActive =
							item.href === "/requester"
								? pathname === "/requester"
								: item.href === "/requester/new"
									? pathname === "/requester/new" || pathname === "/requester/receipt"
									: pathname.startsWith(item.href);

						return (
							<Link
								key={item.href}
								href={item.href}
								className={`px-3 py-1 rounded-sm font-label text-label-md transition-colors duration-[120ms] ease-out ${
									isActive
										? "bg-light-primary-container text-light-on-primary-container"
										: "text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low"
								}`}
							>
								{item.label}
							</Link>
						);
					})}
				</nav>
			</div>

			<div className="flex items-center gap-1 sm:gap-3">
				<ThemeToggle />
				<div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
					<span className="font-mono text-mono-sm text-light-primary">{REQUESTER_PROFILE.projectCode}</span>
					<span className="font-label text-label-md text-light-on-surface">
						{REQUESTER_PROFILE.projectName}
					</span>
					<span className="text-light-outline-variant" aria-hidden="true">
						|
					</span>
					<span className="font-label text-label-sm text-light-on-surface-variant">Requester</span>
				</div>

				<div
					className="hidden sm:flex w-8 h-8 rounded-full bg-light-secondary text-light-on-secondary items-center justify-center font-label text-label-sm shrink-0"
					title={name}
					aria-label={name}
				>
					{name.slice(0, 2).toUpperCase()}
				</div>
				<Link href="/account">Account</Link>
			</div>
		</header>
	);
}
