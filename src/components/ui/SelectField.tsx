import type { SelectHTMLAttributes } from "react";

export interface SelectOption {
	value: string;
	label: string;
}

export interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
	label: string;
	options: SelectOption[];
	hint?: string;
	error?: string;
}

export function SelectField({ label, options, hint, error, id, className = "", ...props }: SelectFieldProps) {
	const describedBy = error && id ? `${id}-error` : hint && id ? `${id}-hint` : undefined;

	return (
		<div className="flex flex-col gap-1">
			<label htmlFor={id} className="font-label text-label-md text-light-on-surface">
				{label}
			</label>
			<div className="relative flex items-center">
				<select
					id={id}
					aria-invalid={error ? true : undefined}
					aria-describedby={describedBy}
					className={`w-full appearance-none px-3 py-2 pr-9 rounded-sm border bg-light-surface-container-lowest text-body-md text-light-on-surface focus:outline-none focus:ring-1 transition-colors duration-[120ms] ease-out cursor-pointer ${
						error
							? "border-light-error focus:border-light-error focus:ring-light-error"
							: "border-light-outline-variant focus:border-light-primary focus:ring-light-primary"
					} ${className}`}
					{...props}
				>
					{options.map((option) => (
						<option key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
				</select>
				<svg
					className="w-4 h-4 text-light-on-surface-variant absolute right-3 pointer-events-none"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.75"
					strokeLinecap="round"
					strokeLinejoin="round"
					aria-hidden="true"
				>
					<polyline points="6 9 12 15 18 9" />
				</svg>
			</div>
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
