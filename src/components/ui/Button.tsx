import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	size?: ButtonSize;
	fullWidth?: boolean;
	leftIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
	primary:
		"bg-light-primary text-light-on-primary hover:bg-light-secondary focus-visible:ring-clear-blue focus-visible:ring-offset-2",
	secondary:
		"bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low focus-visible:ring-clear-blue focus-visible:ring-offset-2",
	tertiary: "bg-transparent text-light-tertiary hover:bg-light-tertiary-container focus-visible:ring-clear-blue",
	destructive:
		"bg-light-error text-light-on-error hover:bg-light-on-error-container focus-visible:ring-light-error focus-visible:ring-offset-2",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
	sm: "px-3 py-2 text-label-md font-label",
	md: "px-4 py-2 text-label-lg font-label",
	lg: "px-4 py-3 text-label-lg font-label",
};

export function Button({
	variant = "primary",
	size = "md",
	fullWidth = false,
	leftIcon,
	type = "button",
	className = "",
	children,
	...props
}: ButtonProps) {
	return (
		<button
			type={type}
			className={`inline-flex items-center justify-center gap-2 rounded-sm cursor-pointer transition-colors duration-[120ms] ease-out focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:pointer-events-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
			{...props}
		>
			{leftIcon}
			<span>{children}</span>
		</button>
	);
}
