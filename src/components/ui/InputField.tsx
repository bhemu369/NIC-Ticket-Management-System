import type { InputHTMLAttributes } from "react";

export interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
	label: string;
	hint?: string;
	error?: string;
}

export function InputField({ label, hint, error, id, className = "", ...props }: InputFieldProps) {
	const describedBy = error && id ? `${id}-error` : hint && id ? `${id}-hint` : undefined;

	return (
		<div className="flex flex-col gap-1">
			<label htmlFor={id} className="font-label text-label-md text-light-on-surface">
				{label}
			</label>
			<input
				id={id}
				aria-invalid={error ? true : undefined}
				aria-describedby={describedBy}
				className={`w-full px-3 py-2 rounded-sm border bg-light-surface-container-lowest text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-1 transition-colors duration-[120ms] ease-out ${
					error
						? "border-light-error focus:border-light-error focus:ring-light-error"
						: "border-light-outline-variant focus:border-light-primary focus:ring-light-primary"
				} ${className}`}
				{...props}
			/>
			{error ? (
				<span id={describedBy} role="alert" className="font-body text-body-sm text-light-error">
					{error}
				</span>
			) : hint ? (
				<span id={describedBy} className="font-body text-body-sm text-light-on-surface-variant">
					{hint}
				</span>
			) : null}
		</div>
	);
}
