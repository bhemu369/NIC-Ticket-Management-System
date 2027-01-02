import type { ActivityUpdate, KnownIssueItem, ReportTypeId, RequesterTicket } from "../types";

export const REQUESTER_PROFILE = {
	name: "Maya Kulkarni",
	initials: "MK",
	projectCode: "CSP-01",
	projectName: "Citizen Services Portal",
};

export const REPORT_TYPES: { id: ReportTypeId; label: string }[] = [
	{ id: "bug", label: "Bug" },
	{ id: "incident", label: "Incident" },
	{ id: "support", label: "Support request" },
	{ id: "complaint", label: "Complaint" },
	{ id: "improvement", label: "Improvement" },
	{ id: "suggestion", label: "Suggestion" },
	{ id: "feature", label: "Feature request" },
];

export const IMPACT_OPTIONS = [
	{ value: "blocked", label: "Blocked — cannot complete before 17:00 cut-off" },
	{ value: "workaround", label: "Workaround available" },
	{ value: "minor", label: "Minor inconvenience" },
];

export const REQUESTER_TICKETS: RequesterTicket[] = [
	{
		id: "TKT-1042",
		title: "Application submission returns a blank page",
		projectCode: "CSP-01",
		projectName: "Citizen Services Portal",
		status: "verify",
		statusLabel: "Awaiting verification",
		submittedAt: "Dec 29, 11:08",
		updatedLabel: "18m ago",
		nextStep: "Retry & confirm",
		affectedTask: "Benefit submission",
		hasRemedyOffer: true,
		remedyOfferedAt: "14:42",
		remedyInstructions:
			"We deployed a fix for the blank submission page and enabled it for your account. Please open the Citizen Services Portal, refresh once, and submit your application again.",
		messages: [
			{
				id: "m1",
				author: "Maya Kulkarni (You)",
				isStaff: false,
				timestamp: "Dec 29 · 11:08",
				body: "After completing step 4 and clicking Submit Application, the browser loads a completely blank white screen with no confirmation number.",
				attachment: "blank-screen-1430.png",
			},
			{
				id: "m2",
				author: "Support team · CSP-01",
				isStaff: true,
				timestamp: "Dec 29 · 14:42",
				body: "We have rolled out a fix to your account. Please retry your application submission and use the buttons above to confirm whether it succeeded.",
			},
		],
		events: [
			{
				id: "e3",
				title: "Remedy offered for retry",
				timestamp: "Dec 29 · 14:42",
				description: "Account fix enabled; awaiting your retry confirmation.",
				tone: "primary",
			},
			{
				id: "e2",
				title: "Triaged by CSP-01 team",
				timestamp: "Dec 29 · 11:24",
				description: "Assigned to delivery team for investigation.",
				tone: "neutral",
			},
			{
				id: "e1",
				title: "Report submitted",
				timestamp: "Dec 29 · 11:08",
				description: "Private ticket TKT-1042 created with attachment.",
				tone: "neutral",
			},
		],
	},
	{
		id: "TKT-1039",
		title: "Address lookup times out on step 2",
		projectCode: "CSP-01",
		projectName: "Citizen Services Portal",
		status: "waiting",
		statusLabel: "Waiting for requester",
		submittedAt: "Dec 27, 15:20",
		updatedLabel: "Yesterday",
		nextStep: "Reply with postcode",
		affectedTask: "Address verification",
		hasRemedyOffer: false,
		messages: [
			{
				id: "m3",
				author: "Maya Kulkarni (You)",
				isStaff: false,
				timestamp: "Dec 27 · 15:20",
				body: "When entering my postcode on step 2, the lookup spinner runs for 30 seconds and then times out.",
			},
			{
				id: "m4",
				author: "Support team · CSP-01",
				isStaff: true,
				timestamp: "Dec 28 · 11:15",
				body: "Could you share which postcode format triggered the timeout and which browser you used?",
			},
		],
		events: [
			{
				id: "e5",
				title: "Clarification requested",
				timestamp: "Dec 28 · 11:15",
				description: "Support asked for the postcode format used.",
				tone: "primary",
			},
			{
				id: "e4",
				title: "Report submitted",
				timestamp: "Dec 27 · 15:20",
				description: "Private ticket TKT-1039 created.",
				tone: "neutral",
			},
		],
	},
	{
		id: "TKT-1031",
		title: "Draft saved banner disappears after refresh",
		projectCode: "CSP-01",
		projectName: "Citizen Services Portal",
		status: "remedy",
		statusLabel: "Awaiting a remedy",
		submittedAt: "Dec 26, 09:42",
		updatedLabel: "Dec 27",
		nextStep: "Fix in progress",
		affectedTask: "Draft persistence",
		hasRemedyOffer: false,
		messages: [
			{
				id: "m5",
				author: "Maya Kulkarni (You)",
				isStaff: false,
				timestamp: "Dec 26 · 09:42",
				body: "After clicking Save draft and refreshing the browser, the saved indicator disappears even though my text is still there.",
			},
		],
		events: [
			{
				id: "e7",
				title: "Accepted for fix",
				timestamp: "Dec 27 · 10:12",
				description: "Linked to delivery queue; no action needed from you yet.",
				tone: "primary",
			},
			{
				id: "e6",
				title: "Report submitted",
				timestamp: "Dec 26 · 09:42",
				description: "Private ticket TKT-1031 created.",
				tone: "neutral",
			},
		],
	},
	{
		id: "TKT-1018",
		title: "PDF receipt missing confirmation timestamp",
		projectCode: "CSP-01",
		projectName: "Citizen Services Portal",
		status: "verified",
		statusLabel: "Verified",
		submittedAt: "Dec 22, 14:05",
		updatedLabel: "Dec 24",
		nextStep: "Confirmed resolved",
		affectedTask: "Download receipt",
		hasRemedyOffer: false,
		messages: [
			{
				id: "m6",
				author: "Maya Kulkarni (You)",
				isStaff: false,
				timestamp: "Dec 22 · 14:05",
				body: "The downloaded PDF receipt did not show the submission date and time.",
			},
			{
				id: "m7",
				author: "Support team · CSP-01",
				isStaff: true,
				timestamp: "Dec 24 · 12:30",
				body: "We restored the IST confirmation timestamp on generated PDFs. Please re-download and confirm.",
			},
		],
		events: [
			{
				id: "e9",
				title: "Recovery verified by requester",
				timestamp: "Dec 24 · 16:04",
				description: "You confirmed the PDF receipt timestamp displays correctly.",
				tone: "primary",
			},
			{
				id: "e8",
				title: "Report submitted",
				timestamp: "Dec 22 · 14:05",
				description: "Private ticket TKT-1018 created.",
				tone: "neutral",
			},
		],
	},
];

export const RECENT_UPDATES: ActivityUpdate[] = [
	{
		id: "u1",
		title: "Remedy ready for TKT-1042",
		description: "Your account is included in the staged fix. Retry submission to verify.",
		timestamp: "Today · 14:42",
		dotTone: "mint",
	},
	{
		id: "u2",
		title: "Question posted on TKT-1039",
		description: "Support asked which postcode format triggered the timeout.",
		timestamp: "Dec 28 · 11:15",
		dotTone: "blue",
	},
	{
		id: "u3",
		title: "Recovery verified on TKT-1018",
		description: "You confirmed the PDF receipt timestamp displays correctly.",
		timestamp: "Dec 24 · 16:04",
		dotTone: "teal",
	},
];

export const KNOWN_ISSUES: KnownIssueItem[] = [
	{
		id: "ki-1",
		statusLabel: "Active outage · Reviewed",
		statusTone: "error",
		module: "Module: Submission Gateway v2.14",
		updatedLabel: "Updated 20m ago",
		title: "Application submission unavailable before the 17:00 cut-off",
		workaround:
			"No public self-service workaround is available. A staged fix is rolling out; use “Report that this affects me” to receive private retry instructions when your account is covered.",
		initialFollowing: false,
	},
	{
		id: "ki-2",
		statusLabel: "Workaround available · Reviewed",
		statusTone: "warning",
		module: "Module: Document Upload v2.12",
		updatedLabel: "Updated Dec 27",
		title: "PDF attachments over 4 MB time out on mobile browsers",
		workaround: "Compress PDFs below 4 MB or upload from a desktop browser until the chunked upload patch is released.",
		initialFollowing: true,
	},
];
