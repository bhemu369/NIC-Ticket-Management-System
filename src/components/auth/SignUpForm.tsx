"use client";

import { useState } from "react";
import { Button, InputField, PasswordField, SelectField } from "@/components/ui";
import type { SelectOption } from "@/components/ui";

const USER_ROLES: SelectOption[] = [
	{ value: "requester", label: "Requester / User" },
	{ value: "team_member", label: "Team member" },
	{ value: "project_manager", label: "Project manager (PM)" },
	{ value: "hod", label: "Head of Division (HoD)" },
];

interface SignUpFormProps {
	onSignIn: () => void;
}

export function SignUpForm({ onSignIn }: SignUpFormProps) {
	const [fullName, setFullName] = useState("");
	const [email, setEmail] = useState("");
	const [role, setRole] = useState("requester");
	const [password, setPassword] = useState("");

	return (
		<section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
			<div className="flex flex-col gap-1">
				<h3 className="font-title text-title-md text-light-on-surface">Create an account</h3>
				<p className="font-body text-body-sm text-light-on-surface-variant">
					Register with your email and password to submit and track private reports.
				</p>
			</div>

			<div className="flex flex-col gap-3">
				<InputField
					id="signup-name"
					type="text"
					autoComplete="name"
					label="Full name"
					placeholder="Maya Kulkarni"
					value={fullName}
					onChange={(event) => setFullName(event.target.value)}
				/>

				<InputField
					id="signup-email"
					type="email"
					autoComplete="email"
					label="Email address"
					placeholder="name@division.gov.in"
					value={email}
					onChange={(event) => setEmail(event.target.value)}
				/>

				<PasswordField
					id="signup-password"
					autoComplete="new-password"
					label="Password"
					placeholder="Create a strong password"
					value={password}
					onChange={(event) => setPassword(event.target.value)}
				/>

				<SelectField
					id="signup-role"
					label="Role"
					options={USER_ROLES}
					value={role}
					onChange={(event) => setRole(event.target.value)}
				/>
			</div>

			<Button
				variant="primary"
				size="lg"
				fullWidth
				leftIcon={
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
						<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
						<circle cx="9" cy="7" r="4" />
						<line x1="19" y1="8" x2="19" y2="14" />
						<line x1="22" y1="11" x2="16" y2="11" />
					</svg>
				}
			>
				Create account
			</Button>

			<div className="pt-3 border-t border-light-outline-variant flex items-center justify-center gap-1">
				<span className="font-body text-body-sm text-light-on-surface-variant">Already have an account?</span>
				<button
					type="button"
					onClick={onSignIn}
					className="text-light-tertiary hover:underline font-label text-label-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-xs"
				>
					Sign in
				</button>
			</div>
		</section>
	);
}
