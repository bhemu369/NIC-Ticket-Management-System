import type { RoleOption, UserRole } from "@/types";

export const USER_ROLES: RoleOption[] = [
	{ value: "requester", label: "Requester / User" },
	{ value: "team_member", label: "Team member" },
	{ value: "project_manager", label: "Project manager (PM)" },
	{ value: "hod", label: "Head of Division (HoD)" },
];

export const ROLE_BASE_PATHS: Record<UserRole, string> = {
	requester: "/requester",
	team_member: "/team-member",
	project_manager: "/pm",
	hod: "/hod",
};
