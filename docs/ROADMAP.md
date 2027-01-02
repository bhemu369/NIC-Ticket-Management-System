# Project-Based Ticket Management System

**Product Roadmap & Backlog** · NIC-PTM-RB v0.5 · 1 January 2027 · Draft for planning review

**Inputs** — [PRD](PRD.md) · [SRS](SRS.md) · [HLD](HLD.md) · [LLD](LLD.md) · [ERD](ERD.md) · [API Specification](API.md)

**Decision requested** — Review delivery order, pilot readiness and initial priorities. Dates, estimates and delivery owners remain open.

[Roadmap](#2-product-roadmap) · [Progress tracker](#progress-tracker) · [Backlog](#3-product-backlog) · [Agile planning](#4-development-and-refinement) · [Release readiness](#5-pilot-release-and-evaluation) · [Risks](#6-dependencies-and-risks)

## 1. Product goal and starting point

Deliver a reliable pilot for one NIC project in which a requester can report a problem, the project team can prioritize and deliver the work, and the PM and HoD can understand both delivery progress and actual user recovery.

The roadmap describes **when and in what order to build NICdesk**. The backlog describes **the work required to deliver NICdesk**. Neither defines new product requirements, API contracts, database structures or architecture. The [PRD](PRD.md) and [SRS](SRS.md) remain authoritative for scope and verification.

NICdesk's own project backlogs, boards, sprints and Agile metrics are product features to be built. They are distinct from the development team's backlog and sprint plan in this document.

### Current development baseline

| Area | State on 1 January 2027 |
| --- | --- |
| Application foundation | Next.js, React, TypeScript and Tailwind CSS configured. |
| UI components | Prefer Aceternity UI where its components fit; build small shared Tailwind controls for the remaining product UI and use Lucide React for icons. See [UI implementation guidance](LLD.md#ui-components-and-accessibility). |
| Data and evidence | Neon development migrations through 0002 and runtime grants verified. Private bucket round trip verified in PB-01. |
| User experience | Sign-in, recovery and staff setup are implemented. Requester screens use prototype data behind the participant check. |
| Engineering contracts | PRD, SRS, HLD, LLD, ERD, schema and API/OpenAPI drafts are available for review. |
| Application services | Better Auth and the identity endpoints are implemented. Staff setup uses Redux Toolkit, Axios and shared command handling. Ticket workflows and background processing are planned. |
| Production | Production database branch reserved; deployment and approval are pending. |

A configured foundation or a prototype is not a completed product capability. Backlog status must reflect working, verified behavior.

### Scope and priority

- **Must** — Deliver the one-project pilot with approved account provisioning, project access, feedback, work management, Scrumban delivery, recovery, knowledge and reporting.
- **Should** — Consider known issues, published guidance, filtered exports and defect reporting if approved. Voice feedback stays deferred beyond the pilot.
- **Future** — Preserve the SRS compatibility boundaries for the embedded feedback SDK, application success signals and cross-project dependency analysis.

Multi-tenancy, billing, AI-assisted intelligence and Service Desk replacement or integration are outside this roadmap.

## 2. Product roadmap

The roadmap uses outcome-based milestones instead of speculative calendar dates. Each milestone may require multiple development iterations. Dependencies govern the sequence; independent work may run in parallel where capacity permits.

| Milestone | Outcome | Main deliverables | Exit evidence |
| --- | --- | --- | --- |
| M0 · Foundation and access | A secure, usable project context exists. | Development baseline, real authentication, permissions, audit and project/membership administration. | Authorized identities can access only their assigned scope; project transfer and archival behavior are verified. |
| M1 · Ticket intake and triage | A report reaches the right project and receives a clear next step. | Persistent requester portal, receipt, evidence, conversation, basic work, PM triage and reliable action queues. | Demonstrate a mobile report, safe retry, private reply and PM decision with linked work. |
| M2 · Incident management and Agile execution | The team can handle urgent incidents without losing planned work. | Shared incidents, priorities, service clocks, assignments, backlog refinement, sprints, board, WIP, blockers, review and carry-over. | Demonstrate the critical-incident scenario and reconcile the original sprint plan against actual work. |
| M3 · Delivery and user recovery | A delivered remedy is distinguishable from a successfully restored user journey. | Release availability, individual retry offers, follow-up, reopening and internal knowledge. | Demonstrate partial release, success/failure/silence, late responses and a repeat incident. |
| M4 · Reporting and pilot readiness | Stakeholders can trust project oversight and safely authorize live use. | Role-based dashboards, metric reconciliation, end-to-end verification, security, accessibility, operational and deployment readiness. | Mandatory acceptance checks pass; approvals and evidence in §5.1 are recorded. |
| M5 · Pilot and learning | One approved project can validate the product's value. | Onboarding, baseline and comparison observations, issue resolution and stakeholder review. | Document PRD success measures and decide whether to continue, adjust or pause. |
| Later · Improve and extend | Improve validated workflows without expanding scope accidentally. | Approved optional features; future capabilities only following a separate decision. | Validate the need, refine affected requirements and authorize a release. |

### Progress tracker

- **Last updated** — 2 January 2027
- **Current milestone** — M0 · Foundation and access
- **Current focus** — PB-06 projects and membership.

| Sequence | Milestone | Backlog | Status | Completed | Progress |
| --- | --- | --- | --- | --- | --- |
| 1 | M0 · Foundation and access | PB-01–06 | Current | 5/6 | 83.3% |
| 2 | M1 · Ticket intake and triage | PB-07–12 | Upcoming | 0/6 | 0% |
| 3 | M2 · Incident management and Agile execution | PB-13–20 | Upcoming | 0/8 | 0% |
| 4 | M3 · Delivery and user recovery | PB-21–24 | Upcoming | 0/4 | 0% |
| 5 | M4 · Reporting and pilot readiness | PB-25–28 | Upcoming | 0/4 | 0% |
| 6 | M5 · Pilot and learning | PB-29 | Upcoming | 0/1 | 0% |
| Later | Optional improvements | PB-30–34 | Deferred | 0/5 | — |
| Later | Future opportunities | PB-35–37 | Deferred | 0/3 | — |

| Overall progress | Completed | Remaining | Progress |
| --- | --- | --- | --- |
| Development through pilot readiness (M0–M4) | 5/28 | 23 | 17.9% |
| Mandatory roadmap including pilot evaluation (M0–M5) | 5/29 | 24 | 17.2% |

Progress = Done backlog items ÷ total items in the selected scope × 100, rounded to one decimal when needed. This is a count of completed items, not an estimate of work hours or release readiness. Exclude optional and future work from mandatory progress. PB-07 and PB-09 have prototype work only. Completion credit requires acceptance evidence and Definition of Done.

A milestone is Done after its backlog and exit evidence are complete. The sequence advances to the next unfinished milestone; independent work and prototypes in later milestones can coexist with the current milestone.

### Release strategy

M0–M3 provide internal development demonstrations, not independently approved production releases. The first live release is the **one-project pilot** after M4. M5 evaluates its results. Optional items eligible for the pilot require approval and a working fallback. Voice feedback stays outside this release.

## 3. Product backlog

The table is an ordered starter backlog, grouped by delivery milestone. Each item has a stable ID, explicit status, intended user value or engineering deliverable, requirement reference, immediate dependencies and acceptance evidence. The SRS [traceability index](SRS.md#appendix-a-traceability) provides the detailed functional requirements mapped to each PRD ID.

**Priority:** Items PB-01–29 are Must, including the pilot activities and technical enablers needed to deliver mandatory scope. PB-30–34 are Should; PB-35–37 are Future. Within each group, order reflects value and dependencies, not effort estimates.

**Status options**

| Status | Meaning |
| --- | --- |
| Planned | Selected for the roadmap; implementation has not started. |
| In progress | Partial work or implementation exists. |
| In review | A deliverable or decision record is ready for reviewers. Approval is pending. |
| Blocked | Progress cannot continue until an identified dependency or decision is resolved. |
| Done | Acceptance evidence and Definition of Done are satisfied. |
| Deferred | Outside the current delivery plan. |

Existing mandatory prototypes are marked In progress even where subsequent integration depends on M0. Optional prototypes remain Deferred until selected. Estimates and named assignees remain unassigned until refinement. Split large items into smaller stories when needed, keeping the parent ID and traceability. Count the parent as Done only when its full acceptance scope is satisfied.

### M0 · Foundation and access

| ID | Status | Story or deliverable | PRD | Depends on | Acceptance evidence |
| --- | --- | --- | --- | --- | --- |
| PB-01 | Done | **Engineering foundation.** Verify development migration 0001, private evidence access and environment safeguards. Review schema and contract gaps before implementation. | PR-32, PR-33 | — | Development baseline checks pass; document discrepancies and remediation. V-18, V-22 contribute to later readiness. See [PB-01 verification](verification/PB-01-VERIFICATION.md). |
| PB-02 | Done | **Pilot and access decisions.** Resolve participant eligibility, project roles, intake, recovery and file policy. | PR-03, PR-04, PR-06, PR-10, D-01, D-02, D-06 | — | Development decisions confirmed and related contracts aligned. See the [PB-02 decision record](verification/PB-02-DECISION-RECORD.md). |
| PB-03 | Done | **Authentication.** Replace mock sign-in. Migrate Better Auth identities and sessions separately. Map authenticated identities to domain accounts and implement Admin-controlled staff provisioning. | PR-03 | PB-01, PB-02 | V-01, V-24, V-28 passed. Owner confirmed Google OAuth and Resend; Admin panel staff creation succeeded. [Verification record](verification/PB-03-VERIFICATION.md). Authorization boundaries continue in PB-04. |
| PB-04 | Done | **Authorization.** Enforce approved participant, project and role boundaries independently of the UI. | PR-03, PR-04 | PB-03 | Current `/me` access is derived from participant grants and current HoD, PM or active membership records; staff eligibility alone grants no workspace access. V-01, V-18 and V-24 passed for the implemented identity and project contexts. File permissions continue in PB-08. See [PB-04 verification](verification/PB-04-VERIFICATION.md). |
| PB-05 | Done | **Reliable commands and client integration.** Introduce shared safe-write, audit, revision and receipt behavior; use the selected Axios and Redux Toolkit conventions where needed for real client flows. | PR-06, PR-32 | PB-01, PB-04 | V-03, V-19: Repeated and stale commands preserve records. [PB-05 verification](verification/PB-05-VERIFICATION.md) covers the shared behavior and staff setup. Ticket intake and WIP scenarios follow in M1 and M2. |
| PB-06 | Planned | **Projects and membership.** Implement the approved PM appointment, membership and handover rules. | PR-01, PR-02 | PB-04, PB-05 | V-01, V-02. For direct access, verify a new migration, no automatic activation of invitees, revocation, re-addition, transfer and archival. |

### M1 · Ticket intake and triage

| ID | Status | Story or deliverable | PRD | Depends on | Acceptance evidence |
| --- | --- | --- | --- | --- | --- |
| PB-07 | In progress | **Submit feedback (Prototype).** As a requester, I can submit English-language feedback, obtain a real reference and recover a lost acknowledgement. | PR-05, PR-06, PR-33 | PB-05, PB-06 | V-03, V-20: safe retry reuses the receipt; an intentional second report stays separate. |
| PB-08 | Planned | **Evidence.** Introduce the restricted worker for file validation and retention. Allow optional uploads and withdrawal before submission. | PR-04, PR-06, PR-09, PR-33 | PB-02, PB-07 | V-18, V-20, V-25–V-27. Check limits, same-project team access, file discovery through work, holds and expiry. Malware scanning remains deferred. Keep text intake available during worker outages. Verify message attachments with PB-09. |
| PB-09 | In progress | **Tracking and communication (Prototype).** As a requester, I can find my reports and reply privately; as staff, I can collaborate through authorized replies, notes, mentions and watchers. | PR-07, PR-09 | PB-07, PB-08 | V-04, V-06, V-25, V-27. Keep conversations separate and enforce attachment limits and revocation across messages. |
| PB-10 | Planned | **Basic internal work.** As staff, I can create, edit, find and filter work, including independent maintenance tasks. | PR-08 | PB-05, PB-06 | V-10, V-16: authorized work and ownership are preserved; internal work creates no recovery claim. |
| PB-11 | Planned | **PM triage.** As PM, I can clarify, accept with linked work, defer, decline, redirect or explain an answer with a meaningful next step. | PR-12 | PB-09, PB-10 | V-04: disposition and clarification history are retained. Blocked-task remedy availability is completed in M3. |
| PB-12 | Planned | **Outstanding actions and reliable notifications.** As a user, I can find what needs my attention even when a notice fails. Extend the PB-08 worker with notification delivery and retries. | PR-09, PR-10 | PB-05, PB-08, PB-09, PB-11 | V-06, V-21. Verify in-app updates, approved email alerts, permission checks and retry handling. Queues remain authoritative. |

For PB-07–11, persist the required obligations and outbox records as the corresponding transactions are implemented; PB-12 completes their visible queues and asynchronous processing. No notice-only dependency may block the underlying action.

### M2 · Incident management and Agile execution

| ID | Status | Story or deliverable | PRD | Depends on | Acceptance evidence |
| --- | --- | --- | --- | --- | --- |
| PB-13 | Planned | **Shared incidents.** As PM, I can review duplicate suggestions, group related tickets around shared work and correct an incorrect link without merging private conversations. | PR-13, PR-14 | PB-11 | V-07: separate reports, affected people and shared work reconcile after relinking. |
| PB-14 | Planned | **Priority and deadlines.** As PM, I can judge urgency using impact and approved deadlines and monitor service targets. | PR-15, PR-16, PR-17; D-03 | PB-13; approved service policy | V-09: service calendar and strict cut-off calculations match the SRS. |
| PB-15 | Planned | **Assignment and escalation.** As PM, I can review pending reassignment requests, assign ownership and escalate unmet targets or decision needs to HoD. | PR-17 | PB-12, PB-14 | V-09: owner, due time, response and escalation remain visible; scheduled checks are reliable. |
| PB-16 | Planned | **Backlog refinement.** As PM, I can order work; as a team member, I can estimate effort, split tasks and record dependencies. | PR-19 | PB-10; approved D-04 planning policy | V-10: invalid dependencies and ownership are rejected; unestimated effort stays explicit. |
| PB-17 | Planned | **Sprint planning.** As PM, I can record a sprint goal, capacity and original plan. | PR-20 | PB-16 | V-10, V-11: active scope changes require both revisions for re-estimation. Preserve the original plan. |
| PB-18 | Planned | **Board and work execution.** As a team member, I can track the same work through list and Kanban views, flag blockers and submit evidence for PM review. | PR-21, PR-23 | PB-08, PB-16, PB-17 | V-08, V-12, V-19: verify PM review evidence, WIP, blockers and concurrent starts across sessions. |
| PB-19 | Planned | **Urgent interruptions.** As PM, I can expedite a critical incident with an explained exception and record its effect on planned work. | PR-22 | PB-14, PB-17, PB-18 | V-08, V-11: the assignee can retrieve and use the current PM exception once. Preserve scope history. |
| PB-20 | Planned | **Sprint review and carry-over.** As PM and team, we can review goal outcomes, accepted/finished work, carry-over and actionable improvements. | PR-24 | PB-17, PB-18, PB-19 | V-11, V-12: retrieve the goal explanation, improvement and owner. Verify carry-over and delivery credit with PB-21. |

### M3 · Delivery and user recovery

| ID | Status | Story or deliverable | PRD | Depends on | Acceptance evidence |
| --- | --- | --- | --- | --- | --- |
| PB-21 | Planned | **Release availability.** As PM, I can distinguish approved work from a remedy that has reached its intended audience. | PR-25 | PB-18, PB-20 | V-14: track partial and full availability; later access preserves original coverage and delivery credit. Verify retry eligibility with PB-22 and sprint accounting with PB-20. |
| PB-22 | Planned | **Recovery follow-up.** As a requester, I can receive retry instructions, confirm success or report continued failure; as PM, I can see unanswered cases. | PR-26; D-05 | PB-12, PB-13, PB-21; approved verification policy | V-13, V-14: track distinct outcomes and retain the first offer time across retries. |
| PB-23 | Planned | **Reopening and historical outcomes.** As a requester, I can ask to reopen and rate the result; as PM, I can act on late outcomes while preserving earlier measurements and attempts. | PR-07, PR-27 | PB-09, PB-22 | V-04, V-13, V-15: verify pending PM decisions across sessions, independent ratings and stable historical windows. |
| PB-24 | Planned | **Knowledge and recurrence.** As staff, I can find earlier remedies and causes, link repeat incidents and record prevention decisions. | PR-28 | PB-13, PB-21 | V-16: recurrence accounts for linked incidents without counting deferrals or internal maintenance as recovered users. |

### M4 · Reporting and pilot readiness

| ID | Status | Story or deliverable | PRD | Depends on | Acceptance evidence |
| --- | --- | --- | --- | --- | --- |
| PB-25 | Planned | **Project and division reporting.** As PM or HoD, I can review authorized risk, workload, sprint progress and follow-up information. | PR-30 | PB-15, PB-20, PB-22 | V-17: role-scoped totals reconcile and empty, zero, unavailable and unconfigured states are distinct. |
| PB-26 | Planned | **Agile and service measures.** As PM, I can distinguish original scope, added work, actual delivery, demand, impact and verified recovery using the SRS metric definitions. | PR-31 | PB-19, PB-20, PB-21, PB-23, PB-24, PB-25 | V-09, V-11, V-12, V-15, V-16, V-17: reconcile representative data with known results, including missing measurements. |
| PB-27 | Planned | **Audit and corrections.** As an authorized reviewer, I can reconstruct decisions, changes and corrections while respecting retention and privacy constraints. | PR-32 | PB-05, PB-23, PB-26 | V-18: verify end-to-end audit coverage, retained history and controlled diagnostics. |
| PB-28 | Planned | **Release hardening.** As stakeholders, we can approve a reliable, accessible pilot based on security, concurrency, load, restore and deployment evidence. | PR-33; AC-01–AC-10 | PB-01–PB-27 | §5.1: complete the mandatory SRS verification and approved operational readiness review. V-19, V-20, V-21, V-22, V-23. |

### M5 · Pilot evaluation

| ID | Status | Story or deliverable | PRD | Depends on | Acceptance evidence |
| --- | --- | --- | --- | --- | --- |
| PB-29 | Planned | **Pilot and outcomes review.** As HoD and PM, we can assess whether the product improves reporting, deadline protection, sprint transparency, user recovery and learning. | G-01–G-05, K-01–K-05; D-07 | PB-28 | §5.2: record observations against approved measures and decide the next release. |

### Optional improvements — Should

| ID | Status | Story or deliverable | PRD | Depends on | Acceptance evidence |
| --- | --- | --- | --- | --- | --- |
| PB-30 | Deferred | Voice feedback after the pilot. Update the text-only request contract before enabling recording. | PR-11 | PB-08, D-06, D-08 | V-05, V-25. Verify voice stays off in the pilot and test controls and fallback for a later release. |
| PB-31 | Deferred | Requester known-issue discovery and private follow/report (Prototype). | PR-18 | PB-13; D-08 | V-05: authorized, non-disclosing information and optional fallback. |
| PB-32 | Deferred | Publish and withdraw reviewed guidance. | PR-29 | PB-24; D-08 | V-05: publication safeguards and withdrawal. |
| PB-33 | Deferred | Filtered, authorized reports export. | PR-34 | PB-25; D-08 | V-05: preserve filters and authorization. |
| PB-34 | Deferred | Post-release defect measurement. | PR-34 | PB-21, PB-26; D-08 | V-05: compute the agreed attributable defect measure. |

### Future opportunities — Deferred

| ID | Status | Opportunity | PRD | Revisit when |
| --- | --- | --- | --- | --- |
| PB-35 | Deferred | Embedded feedback SDK | PR-35 | Another application requires approved embedded intake. |
| PB-36 | Deferred | Application recovery signals | PR-36 | An approved application can provide reliable success evidence and its use is authorized. |
| PB-37 | Deferred | Shared-dependency analysis | PR-37 | Evidence demonstrates a need for coordinated analysis across projects. |

The future items are not delivery commitments. V-23 verifies that none is required for the pilot; FUT-01–FUT-03 in the SRS define the compatibility constraints to respect now.

## 4. Development and refinement

### 4.1 Working approach

Use a lightweight Scrumban-inspired development process: ordered priorities, short goal-oriented iterations, controlled work in progress and regular inspection. This borrows practices from Scrum and Kanban without introducing new organizational roles or claiming strict conformity to either framework.

| Participant | Planning responsibility (proposed) |
| --- | --- |
| HoD | Sponsor the pilot objectives, resolve scope and resource decisions, authorize rollout. |
| PM | Maintain the ordered product backlog, clarify scope, agree delivery goals and review outcomes with stakeholders. |
| Development team | Refine, estimate, implement, test and review changes; identify capacity, risks and dependencies. |
| Requester representatives | Validate workflows, usability and recovery; provide feedback on demonstrations and the pilot. |

These are planning responsibilities, not new NICdesk permissions or an added organizational hierarchy.

### 4.2 Initial iteration plan

Agree the iteration length and capacity first. The following are candidate goals for the **development team**, not booked sprint commitments.

| Iteration | Candidate goal | Initial backlog selection |
| --- | --- | --- |
| First | Validate the secure development foundation and establish real identity access. | PB-01, PB-02, then ready portions of PB-03 and PB-04. |
| Second | Establish an authorized project context and demonstrate the first persistent requester submission if ready. | Remaining PB-03/04, PB-05, PB-06 and a ready slice of PB-07. |
| Following | Complete the secure feedback-to-triage journey before expanding to incident and Agile workflows. | Remaining M1 items, then M2 in dependency order. |

Break large items into independently verifiable vertical slices. Select only items that fit known capacity and meet readiness criteria. Adjust the next iteration if identity approval, schema reviews or testing uncover additional work. Do not infer a number of sprints or a launch date from the milestone table.

### 4.3 Backlog refinement and completion

**Ready for selection**

- The objective, priority, linked requirements and acceptance evidence are clear.
- Relevant policy, data/access constraints and blocking dependencies are resolved, or the item is explicitly a decision or investigation.
- The necessary API and design references are available, and the team has split and sized the item against actual capacity.

Use a consistent estimation approach agreed by the team. No story points or durations are assigned in this initial backlog. Do not use estimates or velocity to rank individuals.

**Definition of Done (proposed)**

- Implementation satisfies the applicable SRS and agrees with the API and data contracts; required tests pass, including denial, retry and failure cases where relevant.
- UI and behavior use real services for the completed slice; prototypes and stubs are not represented as working features.
- Code is reviewed; `pnpm check` passes. Database changes use new reviewed migrations with matching Drizzle mappings and development verification.
- Security, accessibility and operational evidence appropriate to the change is recorded; documentation and requirement traceability are updated.

For a decision, investigation or review item, Done means its required decision or evidence is recorded and reviewed, rather than that code was shipped. Release approval is a separate gate.

### 4.4 Tracking and review

Keep one active backlog. The Markdown file is the initial planning baseline; once an agreed issue tracker is adopted, use its records for live status and link them to these IDs. Do not maintain competing copies of the same sprint plan.

Move selected items through Planned → In progress → In review → Done. Use Blocked when necessary and record the blocker and next responsible action in the affected item or its linked work record. Return it to In progress when unblocked. Reopen a Done item if its acceptance evidence no longer holds.

Update each affected backlog status when work changes. Recalculate the milestone and overall completion counts in §2, update the current milestone and focus, and record the update date. The backlog rows are the source of truth for the summary. Advance only after the current milestone's exit evidence is met. Once an issue tracker is adopted, synchronize the roadmap summary with it at each review.

At planning, agree a goal, capacity and selected work. During the iteration, inspect WIP, blockers and dependencies. At the review, demonstrate completed slices, compare the original plan with changes and update the backlog. At the retrospective, agree a practical improvement and responsible owner.

Track team-level throughput, cycle time, work item age and WIP, plus planned-versus-completed work and unplanned additions where useful. Start collecting actual development data before setting improvement targets. NICdesk's in-product metric formulas remain in [SRS §4](SRS.md#4-logical-data-and-reporting), not in this roadmap.

## 5. Pilot release and evaluation

### 5.1 Release gate — before live onboarding

| Gate | Required evidence |
| --- | --- |
| Scope and policy | PRD D-01–D-08 and SRS S-01–S-04 reviewed and resolved for the selected scope, including optional features that remain disabled. |
| Functional acceptance | All mandatory PR requirements delivered; PRD AC-01–AC-10 demonstrated. Execute SRS V-01–V-28 as applicable, including mandatory fallbacks when optional features are off. Record results and reviewers. |
| Security and quality | Authorized access, privacy, accessibility, concurrency and approved performance targets verified using controlled data. Review residual file risk from deferred malware scanning. No unresolved issue that makes live use unsafe or blocks a mandatory acceptance outcome. |
| Production and operations | Approve hosting/data location, credential separation, production migration and release controls, backup and restoration exercise, evidence protection, monitoring and worker operation. Reserve the production branch for authorized release only. |
| Pilot readiness | Confirm the project, participant provisioning, responsible support and escalation contacts, onboarding guidance, rollback/incident procedure and stakeholder authorization. |

Do not imply a completed service month before launch. Complete the applicable pre-release restore and service readiness exercises, then assess actual monthly service performance during operation as required by SRS V-22. Record any exception or unresolved risk for stakeholder decision; do not silently waive mandatory requirements.

### 5.2 Measure pilot success

Evaluate the proposed K-01–K-05 targets from [PRD §3](PRD.md#3-goals-and-success-measures) only after stakeholder approval and suitable observations.

| Measure | Evidence |
| --- | --- |
| K-01 · Independent reporting | Observed usability journeys, including different access needs and sample size. |
| K-02 · Critical deadline protection | Approved calendars, cut-offs, owners, responses and escalations. |
| K-03 · Sprint transparency | Original plans, scope-change reasons and goal outcomes. |
| K-04 · Verified recovery | Eligible completed observation windows, explicit success, failure, silence and pending remedies. |
| K-05 · Repeat-incident learning | Related prior remedies and recorded prevention decisions by the required review. |

Use the PRD's comparison of two baseline sprints and two comparable subsequent sprints. Agree the baseline collection method before onboarding; extend observation if the sample is insufficient or comparisons are unreliable. Use the SRS definitions, show counts and missing data, and distinguish delivery, operational quality and product success. Record the decision to continue, adjust or pause with reasons and backlog changes. No target attainment or pilot date is assumed.

## 6. Dependencies and risks

| Dependency or risk | Planning response |
| --- | --- |
| Formal pilot authorization pending | Use the PB-02 development decisions. Confirm NIC authorization and production safeguards at M4 before live onboarding. |
| Service rules, sprint policy or recovery policy unsettled | Refine features using D-03–D-05; do not automate unapproved deadlines, closure or exceptions. |
| Prototype and schema may not cover all contract details | Reconcile against the SRS and API during refinement; introduce reviewed, incremental migrations when needed. |
| Complex retries, duplicate links and concurrent decisions | Design and test early vertical slices using the LLD. Keep privacy, event history and metric correctness in acceptance evidence. |
| Background jobs and production authorization remain pending | Verify durable job execution and operational controls before the pilot; keep development data synthetic. |
| Unknown team capacity or weak pilot evidence | Estimate after refinement; keep later scope flexible and collect enough comparable observations before expansion. |

### Document maintenance

Review milestone progress at each development review and update roadmap priorities when evidence or dependencies change. Proposed scope or policy changes must first update the authoritative PRD/SRS and affected engineering contracts. The roadmap records delivery impact; it does not silently change requirements. Maintain stable backlog IDs even if work is split or reordered.

*Format and practice references* — [Atlassian product roadmap guidance](https://www.atlassian.com/agile/product-management/product-roadmaps) for outcome-oriented roadmaps; [The Scrum Guide](https://scrumguides.org/scrum-guide) for ordered backlog, refinement, goals and Definition of Done; [The Kanban Guide (December 2020)](https://kanbanguides.org/the-kanban-guide/2020.12/) for WIP and flow measures. This project-specific roadmap and backlog adapt these practices; they are not a formal certification or conformity assessment.
