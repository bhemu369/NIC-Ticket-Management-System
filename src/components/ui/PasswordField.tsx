"use client";

import { useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

export interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
	label: string;
	labelAction?: ReactNode;
	error?: string;
}

export function PasswordField({ label, labelAction, error, id, className = "", ...props }: PasswordFieldProps) {
	const [isVisible, setIsVisible] = useState(false);
	const errorId = error && id ? `${id}-error` : undefined;

	return (
		<div className="flex flex-col gap-1">
			<div className="flex items-center justify-between gap-2">
				<label htmlFor={id} className="font-label text-label-md text-light-on-surface">
					{label}
				</label>
				{labelAction}
			</div>
			<div className="relative flex items-center">
				<input
					id={id}
					type={isVisible ? "text" : "password"}
					aria-invalid={error ? true : undefined}
					aria-describedby={errorId}
					className={`w-full px-3 py-2 pr-10 rounded-sm border bg-light-surface-container-lowest text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-1 transition-colors duration-[120ms] ease-out ${
						error
							? "border-light-error focus:border-light-error focus:ring-light-error"
							: "border-light-outline-variant focus:border-light-primary focus:ring-light-primary"
					} ${className}`}
					{...props}
				/>
				<button
					type="button"
					onClick={() => setIsVisible((visible) => !visible)}
					aria-label={isVisible ? "Hide password" : "Show password"}
					className="absolute right-2 p-1 text-light-on-surface-variant hover:text-light-on-surface rounded-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-[120ms] ease-out"
				>
					{isVisible ? (
						<svg
							className="w-[18px] h-[18px]"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.75"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-5 0-9.27-3.11-11-8a11.08 11.08 0 0 1 4.22-5.44" />
							<path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.11 11 8a11.05 11.05 0 0 1-2.16 3.19" />
							<path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
							<line x1="1" y1="1" x2="23" y2="23" />
						</svg>
					) : (
						<svg
							className="w-[18px] h-[18px]"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.75"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
							<circle cx="12" cy="12" r="3" />
						</svg>
					)}
				</button>
			</div>
			{error && (
				<span id={errorId} role="alert" className="font-body text-body-sm text-light-error">
					{error}
				</span>
			)}
		</div>
	);
}
