import type { StatusTone } from "@/components/ui";
import type { TicketStatusKey } from "./types";

export const STATUS_TONE: Record<TicketStatusKey, StatusTone> = {
	verify: "warning",
	waiting: "info",
	remedy: "neutral",
	verified: "success",
	reopened: "error",
};
