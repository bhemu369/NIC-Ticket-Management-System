"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, InputField, SelectField } from "@/components/ui";
import type { ReportTypeId } from "../types";
import { IMPACT_OPTIONS, REPORT_TYPES, REQUESTER_PROFILE } from "../mocks/mockData";

export function NewReportForm() {
	const [step, setStep] = useState<"describe" | "review">("describe");
	const [reportType, setReportType] = useState<ReportTypeId>("bug");
	const [summary, setSummary] = useState("");
	const [details, setDetails] = useState("");
	const [affectedTask, setAffectedTask] = useState("");
	const [impact, setImpact] = useState("blocked");
	const [showSampleFile, setShowSampleFile] = useState(true);
	const [showFileError, setShowFileError] = useState(true);

	const selectedTypeLabel = REPORT_TYPES.find((t) => t.id === reportType)?.label ?? "Bug";
	const selectedImpactLabel = IMPACT_OPTIONS.find((o) => o.value === impact)?.label ?? IMPACT_OPTIONS[0].label;

	return (
		<main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-7 flex flex-col gap-6">
			{/* Step Progress Header */}
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-5 border-b border-light-outline-variant">
				<div className="flex flex-col gap-1">
					<h1 className="font-headline text-headline-lg text-light-on-surface">
						{step === "describe" ? "Report a problem or request" : "Review private report"}
					</h1>
					<p className="font-body text-body-md text-light-on-surface-variant">
						{step === "describe"
							? "Describe what happened in ordinary language. Technical IDs are optional."
							: "Confirm your report details before submitting. Attachments remain private."}
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2" aria-label="Form steps">
					<div
						className={`flex items-center gap-1 px-3 py-1 rounded-sm ${
							step === "describe"
								? "bg-light-primary text-light-on-primary"
								: "bg-light-primary-container text-light-on-primary-container"
						}`}
					>
						<span className="font-mono text-mono-sm">1</span>
						<span className="font-label text-label-md">Describe</span>
					</div>
					<span className="text-light-on-surface-variant" aria-hidden="true">
						›
					</span>
					<div
						className={`flex items-center gap-1 px-3 py-1 rounded-sm ${
							step === "review"
								? "bg-light-primary text-light-on-primary"
								: "bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant"
						}`}
					>
						<span className="font-mono text-mono-sm">2</span>
						<span className="font-label text-label-md">Review</span>
					</div>
					<span className="text-light-on-surface-variant" aria-hidden="true">
						›
					</span>
					<div className="flex items-center gap-1 px-3 py-1 rounded-sm bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant">
						<span className="font-mono text-mono-sm">3</span>
						<span className="font-label text-label-md">Sent</span>
					</div>
				</div>
			</div>

			{/* 12-col Layout: Form Column (8) + Contextual Guidance Panel (4) */}
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
				{step === "describe" ? (
					<form className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 sm:p-7 flex flex-col gap-6">
						<SelectField
							id="project-select"
							label="Project"
							defaultValue="csp-01"
							options={[
								{
									value: "csp-01",
									label: `${REQUESTER_PROFILE.projectCode} · ${REQUESTER_PROFILE.projectName} (Preselected)`,
								},
							]}
							hint="Your pilot workspace is scoped to one active project at a time."
						/>

						{/* 7 Documented Report Types */}
						<fieldset className="flex flex-col gap-2">
							<legend className="font-label text-label-md text-light-on-surface mb-1">
								What kind of report is this?
							</legend>
							<div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
								{REPORT_TYPES.map((type) => {
									const isSelected = reportType === type.id;
									return (
										<label
											key={type.id}
											className={`cursor-pointer border rounded-sm p-3 flex flex-col gap-1 transition-colors duration-[120ms] ease-out ${
												isSelected
													? "border-light-primary bg-light-primary-container/50"
													: "border-light-outline-variant hover:border-light-primary bg-light-surface-container-lowest"
											}`}
										>
											<input
												type="radio"
												name="report-type"
												value={type.id}
												checked={isSelected}
												onChange={() => setReportType(type.id)}
												className="sr-only"
											/>
											<span className="font-label text-label-md text-light-on-surface">
												{type.label}
											</span>
										</label>
									);
								})}
							</div>
						</fieldset>

						{/* Summary & Description */}
						<div className="flex flex-col gap-3">
							<InputField
								id="report-summary"
								type="text"
								label="Short summary"
								placeholder="e.g., Application submission returns a blank page"
								value={summary}
								onChange={(event) => setSummary(event.target.value)}
							/>

							<div className="flex flex-col gap-1">
								<label htmlFor="report-details" className="font-label text-label-md text-light-on-surface">
									What happened?
								</label>
								<textarea
									id="report-details"
									rows={4}
									placeholder="Describe what happened in Hindi, English, or mixed text..."
									value={details}
									onChange={(event) => setDetails(event.target.value)}
									className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
								/>
								<span className="font-body text-body-sm text-light-on-surface-variant">
									Example: “When I click Submit on the permit form, the page goes blank and I cannot
									tell if it saved.”
								</span>
							</div>
						</div>

						{/* Optional Affected Task & Impact */}
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
							<InputField
								id="affected-task"
								type="text"
								label="Affected task (optional)"
								placeholder="Submit citizen benefit application"
								value={affectedTask}
								onChange={(event) => setAffectedTask(event.target.value)}
							/>
							<SelectField
								id="report-impact"
								label="How does this affect you? (optional)"
								options={IMPACT_OPTIONS}
								value={impact}
								onChange={(event) => setImpact(event.target.value)}
							/>
						</div>

						{/* Private Evidence Upload */}
						<div className="flex flex-col gap-2">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<span className="font-label text-label-md text-light-on-surface">
									Private evidence (optional)
								</span>
								<span className="font-body text-body-sm text-light-on-surface-variant">
									PNG, JPG, PDF · Max 10 MB per file (up to 3 files)
								</span>
							</div>

							<div className="border border-dashed border-light-outline rounded-md p-5 bg-light-surface-container-low flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
								<div className="flex flex-col">
									<span className="font-label text-label-md text-light-on-surface">
										Attach screenshots or error PDFs
									</span>
									<span className="font-body text-body-sm text-light-on-surface-variant">
										Only authorized staff assigned to your ticket can view attachments.
									</span>
								</div>
								<Button variant="secondary" size="sm">
									Choose files
								</Button>
							</div>

							{(showSampleFile || showFileError) && (
								<div className="flex flex-col gap-1">
									{showSampleFile && (
										<div className="flex items-center justify-between px-3 py-2 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant">
											<div className="flex flex-wrap items-center gap-2">
												<span className="font-body text-body-sm text-light-on-surface">
													blank-screen-1430.png
												</span>
												<span className="font-mono text-mono-sm text-light-on-surface-variant">
													420 KB
												</span>
											</div>
											<button
												type="button"
												onClick={() => setShowSampleFile(false)}
												className="text-light-error hover:underline font-label text-label-sm cursor-pointer"
											>
												Remove
											</button>
										</div>
									)}
									{showFileError && (
										<div className="flex items-center justify-between px-3 py-2 rounded-sm bg-light-error-container border border-light-error">
											<span className="font-body text-body-sm text-light-on-error-container">
												console-dump.zip — File type not supported. Use PNG, JPG, or PDF.
											</span>
											<button
												type="button"
												onClick={() => setShowFileError(false)}
												className="text-light-on-error-container hover:underline font-label text-label-sm cursor-pointer shrink-0 ml-2"
											>
												Dismiss
											</button>
										</div>
									)}
								</div>
							)}
						</div>

						{/* Form Actions */}
						<div className="pt-5 border-t border-light-outline-variant flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
							<span className="font-body text-body-sm text-light-primary">
								Draft saved locally · Safe to retry if connection drops
							</span>
							<div className="flex flex-wrap items-center gap-2">
								<Link
									href="/requester"
									className="px-4 py-2 rounded-sm border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg"
								>
									Cancel
								</Link>
								<Button variant="primary" size="md" onClick={() => setStep("review")}>
									Review report
								</Button>
							</div>
						</div>
					</form>
				) : (
					<section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 sm:p-7 flex flex-col gap-5">
						<dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div className="p-3 rounded-sm bg-light-surface-container-low">
								<dt className="font-label text-label-sm text-light-on-surface-variant">Project</dt>
								<dd className="font-body text-body-md text-light-on-surface mt-1">
									{REQUESTER_PROFILE.projectName} ({REQUESTER_PROFILE.projectCode})
								</dd>
							</div>
							<div className="p-3 rounded-sm bg-light-surface-container-low">
								<dt className="font-label text-label-sm text-light-on-surface-variant">Report type</dt>
								<dd className="font-body text-body-md text-light-on-surface mt-1">
									{selectedTypeLabel}
								</dd>
							</div>
							<div className="p-3 rounded-sm bg-light-surface-container-low sm:col-span-2">
								<dt className="font-label text-label-sm text-light-on-surface-variant">Summary</dt>
								<dd className="font-title text-title-md text-light-on-surface mt-1">
									{summary || "Application submission returns a blank page"}
								</dd>
							</div>
							<div className="p-3 rounded-sm bg-light-surface-container-low sm:col-span-2">
								<dt className="font-label text-label-sm text-light-on-surface-variant">Description</dt>
								<dd className="font-body text-body-md text-light-on-surface mt-1">
									{details ||
										"After completing step 4 and clicking Submit Application, the browser loads a completely blank white screen with no confirmation number."}
								</dd>
							</div>
							<div className="p-3 rounded-sm bg-light-surface-container-low">
								<dt className="font-label text-label-sm text-light-on-surface-variant">
									Affected task
								</dt>
								<dd className="font-body text-body-md text-light-on-surface mt-1">
									{affectedTask || "Submit citizen benefit application"}
								</dd>
							</div>
							<div className="p-3 rounded-sm bg-light-surface-container-low">
								<dt className="font-label text-label-sm text-light-on-surface-variant">Impact</dt>
								<dd className="font-body text-body-md text-light-on-surface mt-1">
									{selectedImpactLabel}
								</dd>
							</div>
						</dl>

						<div className="pt-5 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
							<Button variant="secondary" size="md" onClick={() => setStep("describe")}>
								Back to edit
							</Button>
							<Link
								href="/requester/receipt"
								className="inline-flex items-center justify-center px-5 py-2 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-secondary font-label text-label-lg transition-colors duration-[120ms] ease-out"
							>
								Submit private report
							</Link>
						</div>
					</section>
				)}

				{/* Contextual Privacy & Guidance Panel (4 cols) */}
				<aside className="lg:col-span-4 flex flex-col gap-5">
					<div className="bg-light-warning-container border border-amber-gold rounded-md p-5 flex flex-col gap-2">
						<h2 className="font-title text-title-md text-light-on-warning-container">
							Protect sensitive data
						</h2>
						<p className="font-body text-body-sm text-light-on-warning-container">
							Never include passwords, one-time verification codes, bank details, or unrelated personal
							data in your description or screenshots.
						</p>
					</div>

					<div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
						<h2 className="font-title text-title-md text-light-on-surface">What happens next?</h2>
						<ul className="flex flex-col gap-2 text-body-sm text-light-on-surface-variant">
							<li className="flex items-start gap-2">
								<span className="font-mono text-mono-sm text-light-primary">01</span>
								<span>You receive a private ticket reference immediately.</span>
							</li>
							<li className="flex items-start gap-2">
								<span className="font-mono text-mono-sm text-light-primary">02</span>
								<span>
									If your connection drops while sending, retrying recovers the same receipt without
									creating duplicates.
								</span>
							</li>
							<li className="flex items-start gap-2">
								<span className="font-mono text-mono-sm text-light-primary">03</span>
								<span>We notify you privately when a remedy is ready to retry.</span>
							</li>
						</ul>
					</div>
				</aside>
			</div>
		</main>
	);
}
