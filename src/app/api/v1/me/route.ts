import { sql } from "drizzle-orm";
import { db, identity, problem } from "@/lib/auth/service";

export async function GET(request: Request) {
	try {
		const actor = await identity(request.headers);
		if (!actor) return problem(401, "AUTH_REQUIRED");
		if (!actor.admin && !actor.participant && !actor.staff) return problem(403, "FORBIDDEN");
		const { id, displayName, admin } = actor;
		const {
			rows: [scope],
		} = await db().execute(sql`
      SELECT EXISTS (SELECT FROM ptm.division WHERE hod_id=${id}) AS hod,
        COALESCE((SELECT json_agg(json_build_object('projectId',contexts.project_id::text,'role',contexts.role)
          ORDER BY contexts.project_id)
          FROM (
            SELECT p.id AS project_id,
              CASE WHEN p.pm_id=${id} THEN 'project_manager'
                WHEN EXISTS (SELECT FROM ptm.project_member m
                  WHERE m.project_id=p.id AND m.account_id=${id} AND m.state='active') THEN 'team_member'
                ELSE 'requester' END AS role
            FROM ptm.project p
            WHERE p.pm_id=${id}
              OR EXISTS (SELECT FROM ptm.project_member m
                WHERE m.project_id=p.id AND m.account_id=${id} AND m.state='active')
              OR EXISTS (SELECT FROM ptm.participant participant
                WHERE participant.project_id=p.id AND participant.account_id=${id})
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
