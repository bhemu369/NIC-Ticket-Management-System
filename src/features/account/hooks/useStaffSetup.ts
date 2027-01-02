import { useEffect, useRef, useState, type FormEvent } from "react";
import { submitCommand } from "@/lib/api/commands";
import { useWorkspaceDispatch, useWorkspaceSelector } from "@/store/hooks";
import { commandStatusChanged } from "@/store/workspaceSlice";

const messages: Record<number, string> = {
	404: "Choose an available project.",
	409: "Account already exists or the request conflicts.",
	422: "Check the name, email, role and project ID.",
	429: "Too many requests. Wait before trying again.",
};

type StaffDraft = {
	email: string;
	displayName: string;
	targetRole: string;
	projectId: string | null;
};

export function useStaffSetup() {
	const dispatch = useWorkspaceDispatch();
	const status = useWorkspaceSelector((state) => state.workspace.commandStatus);
	const [role, setRole] = useState("hod");
	const [message, setMessage] = useState("");
	const pending = useRef<{ attempt: string; body: StaffDraft } | null>(null);
	const active = useRef<AbortController | null>(null);

	useEffect(() => () => {
		active.current?.abort();
		pending.current = null;
	}, []);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (active.current || status === "accessLost") return;
		const form = event.currentTarget;
		if (!pending.current) {
			const fields = new FormData(form);
			pending.current = {
				attempt: crypto.randomUUID(),
				body: {
					email: String(fields.get("email")),
					displayName: String(fields.get("name")),
					targetRole: role,
					projectId: role === "hod" ? null : String(fields.get("project")).trim(),
				},
			};
		}
		const { attempt, body } = pending.current;
		const controller = new AbortController();
		active.current = controller;
		dispatch(commandStatusChanged("submitting"));
		setMessage("");
		const outcome = await submitCommand(
			"/admin/accounts",
			{ attempt, operationId: "provisionStaffAccount", projectId: body.projectId },
			body,
			controller.signal,
			() => dispatch(commandStatusChanged("checking"))
		);
		if (controller.signal.aborted) return;
		active.current = null;
		if (outcome.kind === "uncertain") {
			dispatch(commandStatusChanged("uncertain"));
			setMessage("Setup is unconfirmed. Retry with the same details.");
			return;
		}
		pending.current = null;
		if (outcome.kind === "accessLost") {
			form.reset();
			setRole("hod");
			dispatch(commandStatusChanged("accessLost"));
			setMessage("Access has changed. Sign in again to check your account.");
			return;
		}
		dispatch(commandStatusChanged("idle"));
		if (outcome.kind === "confirmed") {
			form.reset();
			setRole("hod");
			setMessage("Account created. Staff can use Forgot password to request a new setup link.");
		} else if (outcome.kind === "rejected") {
			setMessage(messages[outcome.status] ?? "Check the account details and try again.");
		}
	}

	return { role, setRole, status, message, submit };
}
