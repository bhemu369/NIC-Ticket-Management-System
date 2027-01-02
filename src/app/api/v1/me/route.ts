import { sql } from "drizzle-orm";
import { getDatabase } from "@/lib/db";
import { getAuthRuntime } from "@/lib/auth/runtime";
import { problem } from "@/server/auth";

export async function GET(request: Request) {
	try {
		const authRuntime = getAuthRuntime();
		const actor = await authRuntime.identity(request.headers);
		if (!actor) return problem(401, "AUTH_REQUIRED");
		if (!actor.admin && !actor.participant && !actor.staff) return problem(403, "FORBIDDEN");
		const { id, displayName, admin } = actor;
		const {
			rows: [scope],
		} = await getDatabase().execute(sql`
      SELECT EXISTS (SELECT FROM ptm.division WHERE hod_id=${id}) AS hod,
        COALESCE((SELECT json_agg(json_build_object('projectId',contexts.project_id::text,'role',contexts.role)
          ORDER BY contexts.project_id, contexts.role)
          FROM (
            SELECT id AS project_id, 'project_manager' AS role
            FROM ptm.project WHERE pm_id=${id}
            UNION ALL
            SELECT project_id, 'team_member' FROM ptm.project_member
            WHERE account_id=${id} AND state='active'
            UNION ALL
            SELECT project_id, 'requester' FROM ptm.participant WHERE account_id=${id}
          ) contexts), '[]') AS projects`);
		return Response.json(
			{
				account: { id, displayName },
				adminRole: admin,
				divisionRole: !admin && scope.hod ? "hod" : null,
				projects: admin ? [] : scope.projects,
			},
			{ headers: { "Cache-Control": "private, no-store" } }
		);
	} catch {
		return problem(503, "UNAVAILABLE");
	}
}
