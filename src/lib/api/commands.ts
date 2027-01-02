import axios from "axios";
import { z } from "zod";
import { apiClient } from "./client.ts";

const receipt = z.strictObject({
	attempt: z.uuid(),
	operationId: z.string().min(1),
	projectId: z.string().nullable(),
	resultRef: z.string().min(1),
	resourcePath: z.string().nullable(),
	committedAt: z.iso.datetime({ offset: true }),
	replayed: z.boolean(),
});

type Command = { attempt: string; operationId: string; projectId: string | null };

async function send(command: Command, signal: AbortSignal, path?: string, body?: object) {
	const { attempt, operationId, projectId } = command;
	try {
		const response = path
			? await apiClient.post(path, body, { signal, headers: { "Idempotency-Key": attempt } })
			: await apiClient.get(`/command-receipts/${attempt}`, { signal, params: { operationId, projectId } });
		if (signal.aborted) return { kind: "cancelled" as const };
		const parsed = receipt.safeParse(response.data);
		if (
			parsed.success &&
			parsed.data.attempt === attempt &&
			parsed.data.operationId === operationId &&
			parsed.data.projectId === projectId &&
			(response.status === 200 || (path && response.status === 201 && !parsed.data.replayed)) &&
			(path || parsed.data.replayed)
		) {
			return { kind: "confirmed" as const, receipt: parsed.data };
		}
	} catch (error) {
		if (signal.aborted) return { kind: "cancelled" as const };
		const status = axios.isAxiosError(error) ? error.response?.status : undefined;
		if (status === 401 || status === 403) return { kind: "accessLost" as const };
		if (path && status && status >= 400 && status < 500 && status !== 408) {
			return { kind: "rejected" as const, status };
		}
	}
	return { kind: "uncertain" as const };
}

export async function submitCommand(
	path: string,
	command: Command,
	body: object,
	signal: AbortSignal,
	onChecking: () => void
) {
	const outcome = await send(command, signal, path, body);
	if (outcome.kind !== "uncertain" || signal.aborted) return outcome;
	onChecking();
	return send(command, signal);
}
