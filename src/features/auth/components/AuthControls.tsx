"use client";

import Link from "next/link";
import { useState, type ComponentProps, type ReactNode } from "react";
import {
	ArrowLeft, ArrowRight, CircleAlert, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, UserRound,
	type LucideIcon,
} from "lucide-react";
import { Input } from "@/components/aceternity/input";
import { Button } from "@/components/ui";

export const linkStyle = "rounded-sm font-semibold text-light-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clear-blue";
export const primaryStyle = "group min-h-12 w-full rounded-full border border-teal-950/20 bg-linear-to-b from-[#068175] to-[#006458] text-white shadow-[0_3px_6px_#003d3630,inset_0_1px_1px_#ffffff50] hover:brightness-110 dark:from-teal-200 dark:to-teal-300 dark:text-teal-950";

export function AuthHeading({ title, children, icon: Icon }: {
	title: string;
	children: ReactNode;
	icon?: LucideIcon;
}) {
	return (
		<div className="text-center">
			{Icon && <Icon aria-hidden className="mx-auto mb-4 size-12 rounded-2xl bg-light-primary-container p-3 text-light-primary" />}
			<h1 className="text-[1.75rem] max-[360px]:text-2xl leading-tight font-semibold tracking-[-0.05em] sm:text-[2rem]">{title}</h1>
			<p className="mt-2 text-sm leading-relaxed text-balance text-light-on-surface-variant">{children}</p>
		</div>
	);
}

type FieldProps = ComponentProps<"input"> & {
	id: string;
	label: string;
	action?: ReactNode;
	error?: string;
	hint?: string;
};

export function Field({ id, label, action, type, hint, error, ...props }: FieldProps) {
	const [visible, setVisible] = useState(false);
	const password = type === "password";
	const Icon = password ? LockKeyhole : type === "email" ? Mail : UserRound;
	return (
		<div className="space-y-2">
			<div className="flex flex-wrap items-center justify-between gap-1 text-sm">
				<label className="font-semibold" htmlFor={id}>{label}</label>
				{action}
			</div>
			<Input
				id={id}
				type={password && visible ? "text" : type}
				className={password ? "pr-12" : undefined}
				aria-invalid={error ? true : undefined}
				aria-describedby={hint || error ? id + "-note" : undefined}
				required
				{...props}
			>
				<Icon aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-light-outline" />
				{password && (
					<Button type="button" variant="ghost" onClick={() => setVisible(!visible)}
						aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
						className="absolute top-1/2 right-1 size-11 -translate-y-1/2 rounded-full p-0 text-light-on-surface-variant dark:hover:text-teal-200">
						{visible ? <EyeOff aria-hidden className="size-[18px]" /> : <Eye aria-hidden className="size-[18px]" />}
					</Button>
				)}
			</Input>
			{error ? <p role="alert" id={id + "-note"} className="text-sm text-light-error">{error}</p> :
				hint && <p id={id + "-note"} className="text-xs text-light-on-surface-variant">{hint}</p>}
		</div>
	);
}

export function AuthSubmit({ busy, error, children }: { busy: boolean; error: string; children: ReactNode }) {
	return (
		<>
			{error && (
				<p role="alert" className="flex items-start gap-2 rounded-lg bg-light-error-container p-3 text-sm text-light-on-error-container">
					<CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />{error}
				</p>
			)}
			<Button type="submit" className={primaryStyle} disabled={busy} aria-busy={busy}>
				{children}
				{busy ? <LoaderCircle aria-hidden className="size-4 motion-safe:animate-spin" /> :
					<ArrowRight aria-hidden className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />}
			</Button>
		</>
	);
}

export function GoogleOption({ busy, onClick }: { busy: boolean; onClick: () => void }) {
	return (
		<>
			<Button type="button" disabled={busy} onClick={onClick} variant="ghost"
				className="min-h-12 w-full rounded-full border border-light-outline-variant shadow-xs dark:hover:text-teal-200">
				<svg aria-hidden viewBox="0 0 24 24" className="size-[18px]">
					<path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.82Z" />
					<path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.1A12 12 0 0 0 12 24Z" />
					<path fill="#FBBC05" d="M5.27 14.27a7.2 7.2 0 0 1 0-4.54v-3.1H1.26a12.04 12.04 0 0 0 0 10.74Z" />
					<path fill="#EA4335" d="M12 4.77c1.76 0 3.34.6 4.58 1.79L20.02 3.12A11.55 11.55 0 0 0 12 0 12 12 0 0 0 1.26 6.63l4.01 3.1C6.22 6.88 8.87 4.77 12 4.77Z" />
				</svg>
				Continue with Google
			</Button>
			<div className="flex items-center gap-3 text-xs text-light-on-surface-variant before:h-px before:flex-1 before:bg-light-outline-variant/70 after:h-px after:flex-1 after:bg-light-outline-variant/70">
				or use email
			</div>
		</>
	);
}

export function BackToLogin() {
	return (
		<Link href="/login" className={`mx-auto flex w-fit items-center gap-2 py-2 text-sm ${linkStyle}`}>
			<ArrowLeft aria-hidden className="size-4" />Back to sign in
		</Link>
	);
}
