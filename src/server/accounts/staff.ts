import { sql } from "drizzle-orm";
import type { QueryExecutor, Transaction } from "@/lib/db/types";
import { CommandError } from "@/server/commands";

export type StaffEligibilityInput = {
	accountId: string;
	projectId: string | null;
	targetRole: "hod" | "team_member" | "project_manager";
};

export async function authorizeStaffProvisioning(db: QueryExecutor, actorId: string) {
	const { rows } = await db.execute(sql`SELECT account_id FROM ptm.admin_assignment WHERE account_id=${actorId}`);
	if (!rows.length) throw new CommandError(403, "FORBIDDEN");
}

export async function createStaffEligibility(tx: Transaction, input: StaffEligibilityInput) {
	if (input.projectId) {
		const { rows } = await tx.execute(sql`
			SELECT id FROM ptm.project WHERE id=${input.projectId} AND state<>'archived'`);
		if (!rows.length) throw new CommandError(404, "NOT_FOUND");
	}
	await tx.execute(sql`
		INSERT INTO ptm.staff_eligibility (account_id,project_id,target_role)
		VALUES (${input.accountId},${input.projectId},${input.targetRole})`);
	return {
		resultRef: input.accountId,
		subjectKind: "account",
		changes: { targetRole: input.targetRole },
	};
}
