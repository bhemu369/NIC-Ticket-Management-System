export function BrandPanel() {
	return (
		<aside className="lg:col-span-6 bg-midnight-navy text-light-inverse-on-surface p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
			{/* Abstract connected-service grid visual */}
			<svg
				className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
				viewBox="0 0 720 1024"
				fill="none"
				preserveAspectRatio="xMidYMid slice"
				aria-hidden="true"
			>
				<defs>
					<pattern id="civic-grid" width="48" height="48" patternUnits="userSpaceOnUse">
						<path d="M 48 0 L 0 0 0 48" stroke="#60D9B5" strokeWidth="0.75" />
					</pattern>
				</defs>
				<rect width="720" height="1024" fill="url(#civic-grid)" />
				<circle cx="192" cy="336" r="110" stroke="#60D9B5" strokeWidth="1.5" strokeDasharray="6 6" />
				<circle cx="480" cy="480" r="160" stroke="#3978D8" strokeWidth="1.5" />
				<line x1="192" y1="336" x2="480" y2="480" stroke="#60D9B5" strokeWidth="1.5" />
				<circle cx="192" cy="336" r="8" fill="#60D9B5" />
				<circle cx="480" cy="480" r="8" fill="#60D9B5" />
				<circle cx="336" cy="672" r="6" fill="#3978D8" />
				<line x1="480" y1="480" x2="336" y2="672" stroke="#3978D8" strokeWidth="1.2" />
			</svg>

			{/* Top brand bar */}
			<div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
				<div className="flex items-center gap-3">
					<div className="w-9 h-9 rounded-sm bg-deep-teal flex items-center justify-center border border-bright-mint/40">
						<svg
							className="w-5 h-5 text-bright-mint"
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
					<span className="font-title text-title-lg text-light-inverse-on-surface tracking-tight">
						NICdesk
					</span>
				</div>
				<span className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-light-secondary-container/15 border border-bright-mint/30 text-bright-mint">
					<span className="w-2 h-2 rounded-full bg-bright-mint" aria-hidden="true" />
					<span className="font-label text-label-sm">Pilot service operational</span>
				</span>
			</div>

			{/* Hero messaging */}
			<div className="relative z-10 max-w-lg my-8 lg:my-12">
				<h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-inverse-on-surface text-balance mb-4">
					Feedback, triage, and verified recovery in one workspace.
				</h1>
				<p className="font-body text-body-lg text-light-secondary-container text-pretty mb-6">
					NICdesk helps your NIC division track private citizen and staff reports, coordinate incident
					fixes, and confirm every affected person recovers.
				</p>

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-light-outline/30">
					<div className="flex flex-col gap-1">
						<span className="font-label text-label-md text-bright-mint">Private by default</span>
						<span className="font-body text-body-sm text-light-secondary-container">
							Each requester&apos;s conversation and retry outcome stay isolated.
						</span>
					</div>
					<div className="flex flex-col gap-1">
						<span className="font-label text-label-md text-bright-mint">Verified delivery</span>
						<span className="font-body text-body-sm text-light-secondary-container">
							Fixes stay in progress until affected users confirm recovery.
						</span>
					</div>
				</div>
			</div>

			{/* Footer metadata */}
			<div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-light-secondary-container border-t border-light-outline/30 pt-4">
				<span className="font-body text-body-sm">NIC Division Operations Pilot</span>
				<span className="font-mono text-mono-sm">v2.4 · Single-project mode</span>
			</div>
		</aside>
	);
}
