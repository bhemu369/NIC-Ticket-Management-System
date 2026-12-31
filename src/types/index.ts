export type UserRole = "requester" | "team_member" | "project_manager" | "hod";

export interface RoleOption {
	value: UserRole;
	label: string;
}
