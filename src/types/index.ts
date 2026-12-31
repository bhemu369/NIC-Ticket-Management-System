export type UserRole = "requester" | "team_member" | "project_manager" | "hod";

export interface RoleOption {
	value: UserRole;
	label: string;
}

export type TicketStatusKey = "verify" | "waiting" | "remedy" | "verified" | "reopened";

export type ReportTypeId =
	| "bug"
	| "incident"
	| "support"
	| "complaint"
	| "improvement"
	| "suggestion"
	| "feature";

export interface RequesterMessage {
	id: string;
	author: string;
	isStaff: boolean;
	timestamp: string;
	body: string;
	attachment?: string;
}

export interface RequesterEvent {
	id: string;
	title: string;
	timestamp: string;
	description: string;
	tone: "primary" | "neutral" | "error";
}

export interface RequesterTicket {
	id: string;
	title: string;
	projectCode: string;
	projectName: string;
	status: TicketStatusKey;
	statusLabel: string;
	submittedAt: string;
	updatedLabel: string;
	nextStep: string;
	affectedTask: string;
	hasRemedyOffer: boolean;
	remedyOfferedAt?: string;
	remedyInstructions?: string;
	messages: RequesterMessage[];
	events: RequesterEvent[];
}

export interface ActivityUpdate {
	id: string;
	title: string;
	description: string;
	timestamp: string;
	dotTone: "mint" | "blue" | "teal";
}

export interface KnownIssueItem {
	id: string;
	statusLabel: string;
	statusTone: "error" | "warning";
	module: string;
	updatedLabel: string;
	title: string;
	workaround: string;
	initialFollowing: boolean;
}
