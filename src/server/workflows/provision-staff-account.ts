import { z } from "zod";
import type { Transaction } from "@/lib/db/types";
import { authorizeStaffProvisioning, createStaffEligibility } from "@/server/accounts";
import { createCredentialIdentity, issueLink, problem } from "@/server/auth";
import { CommandError, executeCommand, projectId, type CommandRuntime } from "@/server/commands";

export type StaffProvisionInput = {
	email: string;
	displayName: string;
	targetRole: "hod" | "team_member" | "project_manager";
	projectId: string | null;
};

export type ProvisionDependencies = CommandRuntime & {
	passwordMailConfigured: boolean;
	sendPasswordLink(email: string, code: string, origin: string): Promise<void>;
};

const operationId = "provisionStaffAccount";
const input = z
	.strictObject({
		email: z.email().transform((value) => value.toLowerCase()),
		displayName: z.string().trim().min(1),
		targetRole: z.enum(["hod", "team_member", "project_manager"]),
		projectId: projectId.nullable(),
	})
	.refine((data) => (data.targetRole === "hod") === (data.projectId === null));

async function createProvisionedAccount(
	tx: Transaction,
	draft: StaffProvisionInput,
	dependencies: Pick<ProvisionDependencies, "passwordMailConfigured">,
) {
	// Mail must be configured before any part of a new account is written.
	if (!dependencies.passwordMailConfigured) throw new CommandError(503, "UNAVAILABLE");
	const identity = await createCredentialIdentity(tx, draft.email, draft.displayName);
	if (!identity) throw new CommandError(409, "IDEMPOTENCY_CONFLICT");
	return createStaffEligibility(tx, {
		accountId: identity.accountId,
		projectId: draft.projectId,
		targetRole: draft.targetRole,
	});
}

export async function provisionStaffAccount(
	request: Request,
	dependencies: ProvisionDependencies,
	receiptAttempt?: string,
) {
	try {
		if (receiptAttempt !== undefined) {
			const params = new URL(request.url).searchParams;
			const project = params.get("projectId");
			if (params.get("operationId") !== operationId || !projectId.nullable().safeParse(project).success) {
				return problem(400, "INVALID_REQUEST");
			}
			return await executeCommand(
				dependencies,
				request,
				{ operationId, projectId: project, authorize: authorizeStaffProvisioning },
				receiptAttempt,
			);
		}
		if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
			return problem(415, "UNSUPPORTED_MEDIA");
		}
		const body = await request.json().catch(() => undefined);
		if (body === undefined) return problem(400, "INVALID_REQUEST");
		const parsed = input.safeParse(body);
		if (!parsed.success) return problem(422, "VALIDATION_FAILED");
		const draft = parsed.data;
		const response = await executeCommand(dependencies, request, {
			operationId,
			projectId: draft.projectId,
			authorize: authorizeStaffProvisioning,
			input: draft,
			write: (tx) => createProvisionedAccount(tx, draft, dependencies),
		});
		if (response.status === 201) {
			// Delivery is outside the transaction. A replay never sends another link.
			const code = await issueLink(dependencies.db, draft.email);
			if (code) await dependencies.sendPasswordLink(draft.email, code, dependencies.origin);
		}
		return response;
	} catch {
		return problem(503, "RECONCILE_REQUIRED");
	}
}
