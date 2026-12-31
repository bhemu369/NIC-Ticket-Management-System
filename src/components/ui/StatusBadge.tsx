import type { ReactNode } from "react";

export type StatusTone = "warning" | "info" | "neutral" | "success" | "error";

export interface StatusBadgeProps {
	tone?: StatusTone;
	icon?: ReactNode;
	children: ReactNode;
	className?: string;
}

const TONE_CLASSES: Record<StatusTone, string> = {
	warning: "bg-light-warning-container text-light-on-warning-container",
	info: "bg-light-tertiary-container text-light-on-tertiary-container",
	neutral: "bg-light-surface-container text-light-on-surface-variant",
	success: "bg-light-mint-container text-light-on-mint-container",
	error: "bg-light-error-container text-light-on-error-container",
};

export function StatusBadge({ tone = "neutral", icon, children, className = "" }: StatusBadgeProps) {
	return (
		<span
			role="status"
			className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm font-label text-label-sm w-fit ${TONE_CLASSES[tone]} ${className}`}
		>
			{icon}
			<span>{children}</span>
		</span>
	);
}
