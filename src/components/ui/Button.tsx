import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "destructive" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ComponentProps<"button"> {
	variant?: ButtonVariant;
	size?: ButtonSize;
	fullWidth?: boolean;
	leftIcon?: ReactNode;
}

export interface ButtonLinkProps extends Omit<ComponentProps<typeof Link>, "className"> {
	variant?: ButtonVariant;
	size?: ButtonSize;
	fullWidth?: boolean;
	className?: string;
}

const BASE_CLASSES = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clear-blue disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
	primary: "bg-light-primary text-light-on-primary hover:bg-light-secondary",
	secondary: "border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low",
	tertiary: "bg-transparent text-light-tertiary hover:bg-light-tertiary-container",
	destructive: "bg-light-error text-light-on-error hover:bg-light-on-error-container",
	ghost: "bg-transparent text-current hover:bg-light-surface-container-low hover:text-light-primary",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
	sm: "min-h-10 px-3 py-2 text-label-md font-label",
	md: "min-h-11 px-4 py-2 text-label-lg font-label",
	lg: "min-h-13 px-6 py-3 text-base",
};

function getButtonClassName(variant: ButtonVariant, size: ButtonSize, fullWidth: boolean, className?: string) {
	return cn(BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size], fullWidth && "w-full", className);
}

export function Button({
	variant = "primary",
	size = "md",
	fullWidth = false,
	leftIcon,
	type = "button",
	className,
	children,
	...props
}: ButtonProps) {
	return (
		<button type={type} className={getButtonClassName(variant, size, fullWidth, className)} {...props}>
			{leftIcon}
			{children}
		</button>
	);
}

export function ButtonLink({
	variant = "primary",
	size = "md",
	fullWidth = false,
	className,
	children,
	...props
}: ButtonLinkProps) {
	return (
		<Link className={getButtonClassName(variant, size, fullWidth, className)} {...props}>
			{children}
		</Link>
	);
}
