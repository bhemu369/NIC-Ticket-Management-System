# NIC Project-Based Ticket Management System

**Software Requirements Specification (SRS)**

Version 0.1, 29 December 2026. Draft for stakeholder and engineering review.

| Document control | Value |
| --- | --- |
| Document ID | NIC-PTM-SRS |
| Product baseline | [NIC-PTM-PRD v0.1](NIC_Project_Ticket_Management_PRD_v0.1.md), 29 December 2026, draft |
| Intended use | Specify observable behavior for implementation, verification and acceptance of a single-project pilot |
| Intended readers | Head of Division (HoD), project manager (PM), project team, engineering and verification staff, requester representatives |
| Approval | Pending. No NIC policy, performance commitment or production authorization is inferred. |
| Revision | 0.1 translates PR-01 through PR-37 and preserves the open decisions D-01 through D-08. |

**Key distinction.** The system tracks a private requester ticket, the work needed to address it and the requester's recovery separately. Eight people can report one failure. The team can deliver one fix while two of those people still need help. Every authorized view that reports these figures must distinguish them.

## Contents

1. [Scope and conventions](#1-scope-and-conventions)
2. [Interfaces and permissions](#2-interfaces-and-permissions)
3. [Identity and project lifecycle](#3-identity-and-project-lifecycle)
4. [Ticket intake and communication](#4-ticket-intake-and-communication)
5. [Triage and incident management](#5-triage-and-incident-management)
6. [Agile planning and delivery](#6-agile-planning-and-delivery)
7. [Recovery and project knowledge](#7-recovery-and-project-knowledge)
8. [Reports and measurement rules](#8-reports-and-measurement-rules)
9. [Quality and failure handling](#9-quality-and-failure-handling)
10. [Decisions and dependencies](#10-decisions-and-dependencies)
11. [Verification scenarios](#11-verification-scenarios)
12. [Requirements traceability](#12-requirements-traceability)

## 1. Scope and conventions

### 1.1 System boundary

The system serves one National Informatics Centre (NIC) division. It supports several projects and must work when only one exists. Authorized users access a requester portal or an internal workspace. Each project combines planned sprint work with an expedited path for critical incidents.

The PRD governs who the product serves, priorities and outcome definitions. This SRS defines inputs, decisions, transitions, exceptions, quality criteria and observable results. Architecture, component design, database schemas, interface payloads and the implementation backlog belong to their respective documents.

Excluded functions include multi-tenant administration, billing, AI-assisted ticket intelligence, automatic translation, employee rankings and changing an official service deadline. The pilot does not implement Service Desk migration, the feedback software development kit (SDK), an external recovery feed or cross-project incident correlation.

### 1.2 How to read a requirement

- Read each required behavior as a statement of what the system shall do. The permission matrix, input rules and transition conditions apply wherever referenced. An unlisted action or state change is denied by default.
- **Must** applies to the core pilot. **Should** marks an optional capability under D-08. Its specified behavior applies when enabled. The fallback must work when it is disabled. **Future** identifies a compatibility constraint only.
- **Proposed** identifies a refinement awaiting review. Use it for design discussion and controlled evaluation. It becomes a release criterion only after approval. Product priorities remain those in PRD section 6.
- `PR-xx`, `AC-xx` and `D-xx` are PRD references. Local identifiers such as `IAM-01`, `WRK-03` and `NFR-01` are stable SRS requirements. `V-xx` identifies a verification scenario in section 11. A scenario may check several requirements.
- The drafting references are [ISO/IEC/IEEE 29148:2018](https://www.iso.org/standard/72089.html) for requirements engineering and [WCAG 2.2](https://www.w3.org/TR/WCAG22/) for accessibility review. Formal conformity has not been assessed.

### 1.3 Terms and invariants

| Term | Meaning throughout this specification |
| --- | --- |
| Ticket | One intentional requester submission, with a unique project reference, original receipt time, private conversation and next action. |
| Work item | One unit of internal delivery. It may stand alone or serve several tickets. Subtasks refine the parent's work and earn no additional delivery credit. |
| Incident | A confirmed failure. A master incident coordinates the shared work item and associated tickets. No private conversations are merged. |
| Recovery case | One requester and one blocked task within an incident, or a standalone report of a blocked task. Repeated reports of that failure by the person do not add cases. |
| First remedy offered | First instant when a remedy is both available to that requester and communicated through their ticket. This can precede full delivery. |
| Delivered | The PM has accepted evidence and the agreed audience can use the result. This ends delivery time for that work item. |
| Verified | The requester explicitly confirms the original task succeeded. Delivery, a message receipt, a rating and silence cannot establish this outcome. |
| Service deadline | A recorded business cut-off with a source and time zone. A work due date and a service response or resolution target are separate commitments. |
| WIP | Work in progress. Started top-level items remain in WIP until delivered or cancelled, including blocked, review and release waits. |

## 2. Interfaces and permissions

### 2.1 External interface behavior

| Interface | Input and expected response | Unavailable or restricted condition |
| --- | --- | --- |
| Requester portal | Eligible application, report, evidence, reply or outcome. Return the personal reference, status and next action. | Preserve safe input on failure, indicate whether submission succeeded and offer a retry. |
| Internal workspace | Project context, work decision, filters or evidence. Show permitted records, result and next responsible person. | Reject stale or unauthorized decisions without replacing someone else's change. |
| Approved identity process | Sign-in, recovery and current account eligibility under D-02. | Offer an approved recovery route. Deny new access that cannot be verified. |
| Evidence and optional audio | Show selection, preview where supported, removal and validation results. | Explain rejected files before submission. Preserve the text path if evidence is optional. |
| In-app notifications | A permitted event produces an actionable notice linking to the current record. | Delayed notification leaves the underlying action visible in the relevant queue. |
| Existing NIC Service Desk | Use guidance agreed under D-01 for reports outside project scope. | No implicit forwarding of personal information, synchronization or second required submission. |

### 2.2 Authorization matrix

Permissions below apply to the current role and project. A dash means the role alone has no permission. A requester acting personally always uses the requester view, even if that person also holds a staff role.

| Action | HoD | PM | Team member | Requester |
| --- | --- | --- | --- | --- |
| Create, edit, archive projects and appoint PM | Own division | — | — | — |
| Invite or remove project members | — | Own project | — | — |
| Submit and track personal reports | Via requester view | Via requester view | Via requester view | Own |
| Read requester conversation or evidence | — | Assigned project | Authorized linked work only | Own |
| Create internal work and refine estimates | — | Assigned project | Assigned project | — |
| Update execution, flag blockers and submit for review | — | Manage project work | Assigned items | — |
| Triage, group, prioritize, assign and plan sprints | — | Assigned project | — | — |
| Post a requester-visible reply | — | Assigned project | Authorized linked work only | Own conversation |
| Approve a shared update, accept delivery or decide a reopening request | — | Assigned project | — | — |
| Confirm recovery or report a failed retry | — | — | — | Own case |
| Escalate or respond to a division decision | Respond | Raise and follow up | Raise a blocker to PM | — |
| Review operational data | Division aggregates and escalation summaries | Project detail | Authorized work | Own status only |

**Proposed access refinement, D-06.** A member may view only the requester material explicitly shared for their assigned work. Sharing an item with the team does not expose its linked requesters' personal details. If no sharing rule is approved, the PM handles personal evidence and replies. Membership, mentions and ownership never extend a person's access to another project.

## 3. Identity and project lifecycle

### 3.1 Identity and authorization

| ID | Required behavior | PRD | Check |
| --- | --- | --- | --- |
| IAM-01 | Accept only an eligible identity through the approved sign-in process. Offer account recovery through that process. On sign-out prevent any subsequent protected read or change using the ended session. | PR-03 | V-01 |
| IAM-02 | Apply the section 2 matrix on every protected read and action. Reject a stale session's next protected action after deactivation or loss of permission, even if the user kept the page open. | PR-03, PR-04 | V-01 |
| IAM-03 | Apply current permissions to saved links, search results, result counts, conversations, notifications, files, history, exports and reports. A denied request must not disclose private content or confirm another requester's ticket exists. | PR-04 | V-01 |
| IAM-04 | Re-evaluate available actions on project or workspace change. Never carry a PM's privileges into a member assignment or prefill a personal submission with a staff-only note. | PR-03, PR-04 | V-01 |

### 3.2 Project and membership changes

| ID | Required behavior | PRD | Check |
| --- | --- | --- | --- |
| PRJ-01 | Let the HoD save a project with a distinct code, display name and purpose. Reject blank values and code collisions. Preserve existing ticket references when project details change. | PR-01 | V-02 |
| PRJ-02 | Allow intake and new work only in an active project with exactly one eligible accountable PM. Flag a vacancy to the HoD and hold new work until a replacement is appointed. Preserve current records and outstanding actions. | PR-01, PR-02 | V-02 |
| PRJ-03 | When the HoD replaces a PM, transfer pending reviews, unassigned triage, deadline warnings, escalations and follow-ups together. Remove the old PM's management rights and keep prior authorship unchanged. | PR-02, PR-03 | V-02 |
| PRJ-04 | Let the PM invite eligible members. Reject duplicate active memberships. On removal, revoke access and reassign unfinished responsibilities to a selected eligible owner or return them to PM attention. | PR-02, PR-04 | V-02 |
| PRJ-05 | Before archiving, list all unsettled tickets, items, sprint commitments and follow-ups. Require resolution or a documented handover with a responsible owner and next step for each. Block new intake and ordinary edits after archival. | PR-01 | V-02 |
| PRJ-06 | Keep authorized archived history readable. For a handed-over case show the requester the approved next step and retain its reference. Keep any late outcome tied to the original case without granting access to a receiving project. | PR-01, PR-27 | V-02 |

## 4. Ticket intake and communication

### 4.1 Intake rules

| Input | Acceptance rule | If the rule fails |
| --- | --- | --- |
| Project | Select an active eligible project. Preselect the sole choice. Never infer a different project after the user submits. | If none is available, explain how to obtain help. If eligibility changes before receipt, retain safe text for review. |
| Report type | Bug, complaint, incident, support request, improvement, suggestion or feature request. Allow the PM to correct the type with a reason. | Ask for a valid choice. Never require a team name, assignee or technical error code. |
| Description | Accept nonblank Hindi, English or mixed text describing the issue or request. When IN-06 is enabled, a permitted voice recording may supply the description. Let users describe the affected task and impact in their own words. | Identify the missing description and retain valid fields. An unknown cause or impact must not prevent reporting. |
| Technical context | Module, version, error reference and reproduction steps are optional. Preserve supplied text and record the intake origin. | Missing technical details do not block receipt. |
| Evidence | Optional. Apply the current D-06 permissions, file types, count and size limits. Display applicable limits before selection. | Identify the rejected file and the reason. Allow removal, replacement or explicit submission without it. |

| ID | Required behavior | PRD | Check |
| --- | --- | --- | --- |
| IN-01 | Apply the intake rules above before accepting a submission. Warn against sharing passwords, one-time codes or unrelated sensitive information before evidence is selected. | PR-05, PR-06, PR-33 | V-03 |
| IN-02 | On success issue one stable project-specific reference, receipt time, initial status and visible next step. Put the same report in the PM's triage queue. Preserve original language and characters. | PR-05, PR-06 | V-03 |
| IN-03 | Preserve safe draft content on validation failure or interrupted submission. For an uncertain outcome, let the same requester reconcile or retry that submission and return the original receipt if already accepted. A deliberate new report remains separate even if the text matches. | PR-06 | V-03 |
| IN-04 | Allow a requester to inspect and remove selected evidence before sending. Never report an attachment as received if only the ticket succeeded. Allow permitted evidence to be added later. | PR-06, PR-07 | V-03 |
| IN-05 | Let the requester filter their tickets by reference and status, open the visible history, reply to a question, request reopening and optionally rate the outcome. A rating cannot change the ticket or recovery state. | PR-07 | V-04 |
| IN-06 | **Should.** When audio is allowed, support recording, preview, replacement, deletion and optional accompanying text. A permitted recording can supply the description. If recording is declined, interrupted or disabled, keep text usable. Require no transcription. | PR-11 | V-05 |

### 4.2 Ticket transitions

A successful intake creates a New ticket. This lifecycle tracks the requester conversation independently of development progress. “Open” includes New, Reopened, Waiting for requester, Accepted, Deferred and Awaiting verification. Every transition must retain the reference, actor, time and prior history. Only the explicitly linked case outcome is shared across a person's duplicate reports.

| ID | From | Event and required result | PRD | Check |
| --- | --- | --- | --- | --- |
| TKT-01 | New, Reopened, Accepted or Deferred | PM requests clarification with a visible question. Move to Waiting for requester. Preserve existing work and ownership. | PR-12 | V-04 |
| TKT-02 | Waiting for requester | Requester replies. Return the ticket to the PM's queue with its previous actionable state and the new reply. An ordinary comment on any other open ticket also flags PM attention without forcing a status change. | PR-07, PR-12 | V-04 |
| TKT-03 | New, Reopened or Deferred | PM accepts for work. Require a new or existing project work item, a decision reason and a requester-visible update. Set Accepted. Show progress without disclosing the sprint or team discussion. | PR-12, PR-14 | V-04 |
| TKT-04 | New, Reopened or Accepted | PM defers with a reason and review point. Set Deferred and surface it for review at that point. A deferred feature must not be described as scheduled for release. | PR-12 | V-04 |
| TKT-05 | Open, before an offer | PM declines or redirects with a reason and guidance, or records a confirmed withdrawal. Set Closed with the disposition. Record any recovery exclusion. Never transfer the conversation or close other reports on the incident. | PR-12, PR-27 | V-04 |
| TKT-06 | New, Accepted, Reopened or Deferred | PM communicates an answer or available remedy. Set Awaiting verification for an eligible blocked task. For information or a concluded suggestion, show the reason and close without a recovery claim. | PR-07, PR-12, PR-26 | V-04 |
| TKT-07 | Awaiting verification or previously offered | Apply section 7 to success, failure and approved administrative closure. On a later remedy, move a still-blocked case back to Awaiting verification and preserve its first offer. Only the eligible requester can establish verified success. | PR-26, PR-27 | V-13 |
| TKT-08 | Closed | Accept a reopening request with a reason. On PM approval set Reopened, restore PM attention and retain history. On refusal show the reason and permitted next step. A failed retry follows REC-03 directly. | PR-07, PR-27 | V-13 |

Pending questions must be resolved or explicitly withdrawn by the PM before a disposition is recorded. A closed ticket retains its closing reason. Reopening preserves the old closure and records the new decision separately. A requester-facing explanation is required whenever a PM decision changes what the requester should do.

### 4.3 Audiences and notifications

| ID | Required behavior | PRD | Check |
| --- | --- | --- | --- |
| COM-01 | Display the intended audience before posting. Keep internal notes and their attachments internal. A requester-visible reply belongs only to the relevant conversation. Prevent conversion of a private note into a public reply in place. | PR-04, PR-09 | V-06 |
| COM-02 | Allow authorized staff to mention other authorized participants and watch permitted work. Suppress notices on lost access. Following a work item never grants access to its linked conversations. | PR-09 | V-06 |
| COM-03 | For an incident update, show the PM the proposed audience and content. After approval deliver each update separately to the selected authorized recipients. Exclude other recipients' identities, ticket references and private evidence. | PR-09, PR-14 | V-07 |
| COM-04 | Generate the in-app actions below. Keep the action in its owner’s queue until resolved or reassigned. Reading or dismissing a notification cannot complete a work obligation. | PR-10 | V-06 |
| COM-05 | If a notification is delayed or fails, retain the committed action, show any unresolved communication obligation to the sender and support a retry without duplicate visible notices for the same event and recipient. | PR-10, PR-27 | V-06 |

| Event | Required recipients | Action visible |
| --- | --- | --- |
| New ticket, requester reply, reopening or failed retry | Accountable PM | Triage or reassess |
| Assignment or reassignment | Current assignee, PM and authorized former assignee | Start work or see that responsibility changed |
| Question, requester-facing update or remedy offered | Relevant requester | Reply, read next step or retry |
| Blocker, reassignment request or review submission | PM and responsible member | Unblock, reassign or review |
| Review rejected, accepted or delivery pending | Assignee and PM | Revise or confirm availability |
| Approaching target, missed target, due date or service cut-off | PM and authorized work owner | Review risk and take action |
| Escalation or response | HoD on escalation, PM on response | Decide or follow through |
| Reminder or confirmation | Requester for reminder, PM for outcome | Retry or review remaining impact |

## 5. Triage and incident management

### 5.1 Grouping and impact

| ID | Required behavior | PRD | Check |
| --- | --- | --- | --- |
| INC-01 | At triage record the affected task, available impact information and whether the requester is blocked. Require an explanation for exclusion from recovery measurement. Preserve the original report when the PM corrects a classification. | PR-12, PR-26, PR-31 | V-07 |
| INC-02 | Present potential duplicates only within the same project using visible matching attributes. Show matching evidence for each candidate. Never create links or change priority solely from a match. | PR-13 | V-07 |
| INC-03 | Let the PM reject a suggestion, link reports to a common incident or undo a link with a reason. Reconcile affected persons, recovery cases and pending communication after a correction. Retain each original reference and receipt time. | PR-13, PR-14 | V-07 |
| INC-04 | Count each affected person once per incident. Treat repeated reports from one person about the same blocked task as one recovery case. Preserve separate tickets and one delivery credit per distinct top-level fix. | PR-14, PR-31 | V-07 |
| INC-05 | Allow the PM to separate an unrelated report and give it its own next action. Never copy another person's response or automatically credit a different remedy when splitting cases. Retain original outcome evidence for review. | PR-13, PR-27 | V-07 |
| INC-06 | **Should.** Allow following a PM-published known issue. Distinguish following from reporting impact. Only an explicit affected report creates a private ticket and enters impact review. Let the PM publish or withdraw a known-issue notice without exposing source reports. Keep ordinary reporting available if publication is disabled. | PR-18 | V-05 |

**Proposed matching rule, D-03.** Suggest a candidate if a nonblank error reference matches exactly, or if the module and version match within the configured reporting window. When the window is unset, only the first rule applies. Blank values do not establish a match. The PM can still link confirmed related reports manually. A shared incident has one accountable PM and one primary top-level work item. Adding another requester does not create another assignment.

### 5.2 Priority decision

The following ordered rules are proposed for D-03. Use the first matching row. “Near” means inside the approved warning interval before the applicable service cut-off. “High impact” uses the project's agreed distinct-user threshold. Missing inputs remain unknown.

| Suggested result | Evidence available to the PM |
| --- | --- |
| P1, Critical | Essential task blocked, no viable workaround and serious immediate impact established by a near or missed deadline, high impact or an explicit service outage. |
| P2, High | Substantial impairment, or a blocked essential task without enough evidence for P1. A workable alternative can reduce urgency. |
| P4, Low | Confirmed minor inconvenience with no blocked task or material service impairment, even if many users report it. |
| P3, Medium | Routine disruption after the preceding rules are evaluated. If severity cannot be assessed, display “Needs review” and the missing factors. |

| ID | Required behavior | PRD | Check |
| --- | --- | --- | --- |
| PRI-01 | Display the suggested level and factors, including unknowns. Re-evaluate after a material change in impact, workaround, criticality or deadline. Only the PM can confirm a level. Require a reason when departing from a suggestion or changing a confirmed priority. | PR-15 | V-08 |
| PRI-02 | On P1 confirmation, expose the incident immediately in expedited work and require an owner, reason and effect on current commitments. Preserve delivery stage, review requirements and original sprint scope. | PR-15, PR-22 | V-08 |
| PRI-03 | Accept a PM-recorded cut-off only with project, affected task, source, date, time and zone. Retain earlier values with reasons. On change, flag only relevant open items and keep any previous miss visible. | PR-16 | V-08 |
| PRI-04 | Allow the PM to assign or reassign work to an eligible owner and set or revise a due date with a reason. Allow the assignee to request reassignment. Preserve responsibility until the replacement is confirmed. | PR-17 | V-09 |
| PRI-05 | Present unassigned work, upcoming and missed commitments separately. Use the target rules below. Suppress a target calculation when its policy is absent and display “Not configured”. | PR-16, PR-17 | V-09 |
| PRI-06 | Flag escalation as due when an essential blocked task enters its warning interval, a PM records deadline risk or the team lacks authority. Require the PM to record the impact, decision requested and next owner when escalating. Show the HoD's response and next action to the PM without changing the underlying stage or silently removing ownership. | PR-17 | V-09 |

### 5.3 Time commitments

**Proposed clock rules, D-03.** Each target uses the business hours, holidays, time zone and warning lead time approved for its project. Accumulate only eligible working time for service targets. Calendar deadlines and due dates use their actual recorded instants. Keep elapsed delivery metrics independent of target calendars.

| Commitment | Starts or applies from | Stops or resolves when |
| --- | --- | --- |
| First response | Original ticket receipt | First substantive requester-visible staff response, including a clarification question. An automatic receipt is excluded. |
| Resolution target | Original ticket receipt | First qualifying remedy offer or communicated final non-recovery decision. Show withdrawals separately. |
| Work due date | PM's recorded commitment | Item delivered or explicitly cancelled. Show cancellation separately. |
| Service deadline | Recorded cut-off for the relevant task | Preserve each case's recovery status at cut-off. Flag unresolved risk and later recovery separately. |

Reassignment, grouping, waiting for a reply and sprint changes do not reset a target. Under the proposed policy, no extra pause applies. Completion at the exact service target is on time. The PRD's “before deadline” measure K-02 uses a strict comparison. A late action preserves its miss.

## 6. Agile planning and delivery

### 6.1 Backlog and sprint rules

| ID | Required behavior | PRD | Check |
| --- | --- | --- | --- |
| PLN-01 | Allow project staff to create and edit internal bugs, tasks, incidents, support items and improvements. Keep them out of personal ticket lists. Filter by project, owner, type, priority, status, due date and tag. Apply multiple selected criteria together. | PR-08 | V-10 |
| PLN-02 | Let the PM order backlog items and let members refine intended outcomes, estimates, subtasks and dependencies. Reject self-dependencies and circular blocking dependencies. Show missing estimates and unresolved dependencies before selection. | PR-19 | V-10 |
| PLN-03 | Require an accountable owner and expected outcome for routine sprint selection. Distinguish an unknown estimate from a numeric estimate. Show team capacity, planned demand in matching units and the count of unestimated items. Do not convert points into hours. | PR-19, PR-20 | V-10 |
| PLN-04 | Allow the PM to start a planned sprint with one nonblank goal, a start before its end, project time zone, team capacity and selected work. Reject an item already in an active sprint. Retain the original selection and point estimates at start. | PR-20 | V-10 |
| PLN-05 | Record the actor, time, reason and affected items for an addition, removal or estimate change after start. Preserve original and first-admission estimates for reporting. Removing and re-adding an item must not multiply its points. | PR-20, PR-24 | V-11 |
| PLN-06 | Admit a newly expedited item to the active sprint as added work. When an existing planned item becomes critical, flag the interruption without counting it as a new admission. Between sprints, include expedited work in project flow without assigning fictional sprint points. | PR-22 | V-08 |
| PLN-07 | At sprint close require a goal outcome with explanation and a retrospective action with an owner. Preserve the original, added, removed, delivered, cancelled and unfinished sets. Keep the action visible at the next review. | PR-24 | V-11 |
| PLN-08 | Return unfinished items for replanning without losing their execution stage, start time, blockers or age. Exclude undelivered work from the closed sprint's credit. Later activity cannot rewrite a closed sprint. | PR-24 | V-11 |

**Proposed sprint convention, D-04.** Use at most one active sprint per project for the pilot. Planned dates may be adjusted before start. The actual start and close events bound the sprint. An overdue sprint awaiting review remains visibly active until closed. Removing an unstarted routine item returns it to the backlog. Removing started work preserves its stage, age and WIP status until delivered or cancelled. The suggested 14-day duration is configurable. Capacity warnings inform planning and never relax WIP controls.

### 6.2 Work item transitions

The PM manages planning, assignment, approval and release confirmation. The assignee performs the work. Cycle time starts at the first move to In progress. Assignment, blocking and escalation are independent of stage.

```mermaid
flowchart TD
    A[Backlog] -->|Select or expedite| B[Ready]
    B -->|Start| C[In progress]
    C -->|Submit evidence| D[In review]
    D -->|Rework| C
    D -->|Release required| E[Awaiting delivery]
    D -->|Internal result accepted| F[Delivered]
    E -->|Full audience served| F
```

This diagram shows the normal path. WRK-07 covers cancellation from any unfinished stage.

| ID | From | Trigger and result | PRD | Check |
| --- | --- | --- | --- | --- |
| WRK-01 | Backlog | PM admits work to an active sprint or expedites it. Place unstarted items in Ready. Preserve the current stage for work carried over. | PR-19, PR-22 | V-10 |
| WRK-02 | Ready | Assigned member starts work. Require an active owner, no unresolved blocking dependency and available WIP capacity or an authorized exception. Set In progress and record first start once. | PR-21, PR-22 | V-12 |
| WRK-03 | In progress | Assignee submits the proposed resolution and supporting evidence. With no open blockers, move to In review and queue the PM's decision. Otherwise identify what is missing. | PR-23 | V-12 |
| WRK-04 | In review | PM rejects with a reason. Return to In progress and inform the owner. Retain earlier evidence and elapsed time. | PR-23 | V-12 |
| WRK-05 | In review | PM accepts the agreed outcome with evidence. If release is pending, move to Awaiting delivery. For a usable internal result requiring no release, record acceptance and delivery together. | PR-23, PR-25 | V-12 |
| WRK-06 | Awaiting delivery | PM records availability for part or all of the agreed audience. Keep the item in this stage during partial availability. Move to Delivered once the complete intended audience has access and the required evidence is present. | PR-14, PR-25 | V-14 |
| WRK-07 | Any unfinished stage | PM cancels with a reason and records a next step for each affected open report. Remove from WIP and remaining demand. Award no delivery credit. Preserve membership in original scope and cancellation history. | PR-24, PR-30 | V-11 |
| WRK-08 | Delivered or Cancelled | Reject attempts to move the item back to an earlier stage. Allow a linked new item if further work is necessary. Preserve the prior result and delivery history. | PR-24, PR-27 | V-13 |

### 6.3 Board, constraints and blockers

| ID | Required behavior | PRD | Check |
| --- | --- | --- | --- |
| BRD-01 | Show the same authorized items and resulting stage in list and board views under equivalent filters. Apply identical movement rules to dragging and keyboard actions. Explain a denied move and retain the prior stage. | PR-21, PR-33 | V-12 |
| BRD-02 | Enforce the approved WIP limit across all qualifying work, including hidden and blocked items. At capacity, reject routine starts. Allow the PM to approve a named P1 exception with a reason and visible excess count. A reduced limit cannot evict existing work. Resume routine starts only when WIP falls below the limit. | PR-21, PR-22 | V-08 |
| BRD-03 | Let the assignee report a blocker with a cause, next action and responsible person. Record opening and clearing times separately per blocker. Show who needs to act. Keep started work in WIP and retain first start while blocked. | PR-21, PR-23 | V-12 |
| BRD-04 | Block forward movement while a blocking condition remains. On clearing the last blocker allow progress from the same stage. Rejection, reassignment and cancellation remain available to authorized actors. | PR-23 | V-12 |

### 6.4 Release evidence

| ID | Required behavior | PRD | Check |
| --- | --- | --- | --- |
| REL-01 | Before marking work Delivered, record the agreed result, evidence, approver, acceptance time, availability time, audience and release reference where applicable. Reject confirmation if the result is unavailable or the recorded availability time is in the future. | PR-25 | V-14 |
| REL-02 | Keep the agreed audience and record each partial release. Allow retry instructions only for users who have access. Retrying a release confirmation cannot create another delivery or a duplicate invitation for the same offer. | PR-14, PR-25 | V-14 |
| REL-03 | Separate requester instructions from internal release evidence. Show eligible cases without a communicated remedy in PM follow-up even if the work item is Delivered. A requester reply never changes delivery credit. | PR-25, PR-26 | V-14 |

## 7. Recovery and project knowledge

### 7.1 Individual recovery

Ticket disposition and recovery are separate. A person can still need help after delivery. A support answer that lets the person retry a blocked task follows the same rules as a software fix.

| ID | Event | Required result | PRD | Check |
| --- | --- | --- | --- | --- |
| REC-01 | Eligible case identified | Mark Awaiting first remedy. Keep it visible by incident and deadline until the remedy is available and its instructions are posted to that requester. | PR-26, PR-31 | V-14 |
| REC-02 | First qualifying offer | Invite the requester to confirm success or report continued failure. Set Awaiting reply. Preserve the first offer time through reminders, later releases, reassignment and repeated offers. | PR-26, PR-27 | V-13 |
| REC-03 | Requester reports failure | Set Still blocked, reopen the relevant ticket for PM review and retain the failed attempt. Do not reopen another person's report or revoke the original work item's delivery. Permit a linked follow-up item. | PR-26, PR-27 | V-13 |
| REC-04 | Requester explicitly reports success | Record the confirmation time and set Verified. Close the relevant ticket with a verified disposition. Reflect the same case outcome on duplicate reports for that task without duplicating the recovery count. | PR-26, PR-27 | V-13 |
| REC-05 | No response | Keep the outcome unverified. Apply only approved reminders and administrative closure under D-05. Record the reason for any such closure. Never infer a response from time, a rating or a notification being read. | PR-26, PR-27 | V-13 |
| REC-06 | Later reply or accepted reopening | Retain earlier attempts and link late evidence to its original case. After an accepted reopening for the same blocked task, end the current verified status pending new confirmation. Show current and fixed-window outcomes independently. | PR-07, PR-27, PR-31 | V-15 |
| REC-07 | Corrected grouping or eligibility | Require PM reason, preserve the original evidence and recompute current totals from the corrected associations. Identify a correction affecting an already published observation separately from subsequent user replies. | PR-13, PR-27, PR-32 | V-07 |

A further offer after a failure may put the ticket back in Awaiting verification. Retain the last reported failure for measurement until a new explicit outcome is received. An administratively closed, unanswered case remains visible as closed without verification. Silence alone never removes a case from the denominator.

### 7.2 Knowledge and recurring issues

| ID | Required behavior | PRD | Check |
| --- | --- | --- | --- |
| KNW-01 | Let the project team search internal knowledge by symptom, module, version or remedy. Show cause as unknown, suspected or confirmed. Keep source evidence subject to its original audience. | PR-28 | V-16 |
| KNW-02 | Let the PM link a new incident to a previously delivered remedy for the same confirmed cause. Record the review, prevention decision, responsible person and next review. Additional complaints about the ongoing incident do not constitute recurrence. | PR-28, PR-30 | V-16 |
| KNW-03 | **Should.** Permit only the PM to publish reviewed requester-safe guidance. Require explicit selection of public content without source attachments or conversations. Withdrawal removes requester discovery and access while preserving authorized internal history. Retain direct replies as the fallback. | PR-29 | V-05 |

## 8. Reports and measurement rules

### 8.1 Views and counting conventions

| ID | Required behavior | PRD | Check |
| --- | --- | --- | --- |
| RPT-01 | Present division-level risks and escalations to the HoD, project queues and workload to the PM, assigned work and blockers to members and only personal progress to requesters. Keep a one-project division usable. Never rank individuals by story points. | PR-30 | V-17 |
| RPT-02 | Show project scope, period, time zone, as-of time, unit, count basis and missing data. Expose only authorized supporting records. For zero denominators show N/A with counts. Distinguish no history, incomplete data and a measured zero. | PR-30, PR-31 | V-17 |
| RPT-03 | Count demand by distinct ticket receipts, delivery by distinct delivered top-level items and impact by distinct affected people per incident. Label sums across incidents as cases when a person can appear more than once. | PR-14, PR-30, PR-31 | V-07 |
| RPT-04 | **Should.** Export filtered, permitted rows as CSV or a spreadsheet with period and count basis. Recheck authorization at retrieval. Exclude private text and attachments from shared totals. Keep all core dashboard measures available without export. | PR-34 | V-05 |

**Proposed reporting conventions, D-07.** Include the start of a reporting period and exclude the start of the next period. Use actual elapsed durations for flow. Use the project's local calendar for the observation boundary. Calculate on full values and round only the displayed rate to one decimal place. For an even count, a median averages the middle two values.

### 8.2 Service and recovery measures

| ID | Measure and required calculation | PRD | Check |
| --- | --- | --- | --- |
| MET-01 | **Eligible cohort.** Select eligible cases by first offer in the reporting period. At the as-of instant, include in the mature cohort only those that have completed the agreed window. Show immature cases and those awaiting a first remedy separately. | PR-26, PR-31 | V-15 |
| MET-02 | **Verified recovery, K-04.** Divide mature cases whose latest outcome at the window boundary is confirmed success by all mature eligible cases. Include unanswered and failed cases in the denominator. A later response updates live status only. | PR-26, PR-30, PR-31 | V-15 |
| MET-03 | **Reopen rate.** Divide mature cases with at least one failed retry or accepted reopening within the window by the same mature cohort. Count a case once even after multiple failures. A recovered case may also count as reopened. | PR-27, PR-31 | V-15 |
| MET-04 | **Verification time and outstanding impact.** Show median time from first offer to first success among cases with a confirmed success, with sample count. Show separate counts awaiting a first remedy, awaiting reply, still blocked and administratively closed without verification. Preserve failed retries as a separate event count. | PR-26, PR-30 | V-15 |
| MET-05 | **Deadline risk and K-02.** Count active threatened incidents and affected people per incident. For confirmed P1 incidents first reported before the relevant cut-off, divide those with an owner and a substantive response or escalation before it by all such incidents. Show late arrivals and missed cut-offs separately. | PR-16, PR-17, PR-30 | V-09 |
| MET-06 | **Grouping and recurrence.** Divide tickets received in the period linked to confirmed shared incidents by all tickets received in that period. Divide confirmed incidents first opened in the period linked to a prior remedy for the same cause by all confirmed incidents first opened in that period. | PR-13, PR-28, PR-31 | V-16 |
| MET-07 | **Prevention review, K-05.** Of confirmed repeat incidents due for review, show the fraction with a recorded prior-remedy review and prevention decision by the next sprint review. List reviews not yet due separately. | PR-28, PR-30 | V-16 |

Under the proposed seven-calendar-day window an offer at 10 AM on 1 March matures at 10 AM on 8 March in the project time zone. A reply at the boundary counts. A reply one minute later affects only the live status. This observation boundary does not close the ticket.

### 8.3 Flow and sprint measures

| ID | Measure and required calculation | PRD | Check |
| --- | --- | --- | --- |
| MET-08 | **WIP and age.** Count distinct started, unfinished items at the selected instant. Show each item's elapsed time since first start, including blocked and review time. Exclude cancelled and delivered items. | PR-21, PR-30 | V-12 |
| MET-09 | **Throughput and cycle time.** Count distinct items delivered within the period, including expedited work. Report median elapsed time from first start to full delivery for those items. Exclude cancellations and subtask credit. | PR-22, PR-23, PR-30 | V-12 |
| MET-10 | **Lead times.** For delivered work, show creation to full delivery. Separately show each qualifying ticket's receipt to its first applicable remedy offer. Preserve earlier receipts when linking reports. | PR-14, PR-25, PR-30 | V-14 |
| MET-11 | **Blocked time.** For each item, include only the portion of blocker intervals within the selected period and before termination. Count overlap once per item. Label summed item-hours separately from calendar duration. | PR-23, PR-30 | V-12 |
| MET-12 | **Velocity.** Sum the estimates of items delivered during the sprint and in scope at delivery. Split original and added points. Use original estimates for planned work and first-admission estimates for added work. Show unestimated counts alongside point totals. | PR-20, PR-24, PR-30 | V-11 |
| MET-13 | **Predictability and K-03.** Divide original points delivered by sprint close by all original points, retaining removed items in the denominator. Separately divide sprints with an original plan, explained changes and recorded goal outcome by all completed sprints in the period. | PR-20, PR-24, PR-31 | V-11 |
| MET-14 | **Added scope and unplanned share.** Divide distinct points first added after sprint start by original points. Divide delivered added points by all delivered sprint points. Show removals and unestimated items separately. | PR-20, PR-22, PR-30 | V-11 |
| MET-15 | **Burnup and burndown.** Show total scope and cumulative delivered points over time, plus remaining in-scope points. Mark additions, removals and cancellations at their occurrence. A reduction in scope cannot increase completed work. | PR-20, PR-24, PR-30 | V-11 |
| MET-16 | **Should. Defect escape rate.** Use confirmed defects attributed to a release in the approved observation window. Divide those first found after release by all confirmed defects attributed to that release, including pre-release findings. Flag incomplete attribution or observation. | PR-34 | V-05 |

K-01 is a facilitated usability exercise, measured as independent completions divided by all participants asked to try. Capture the evidence during verification. No automatic inference of assistance or mandatory user tracking is required. Thresholds for K-01 through K-05 remain product decisions under D-07.

## 9. Quality and failure handling

### 9.1 Observable quality requirements

| ID | Required behavior | PRD | Check |
| --- | --- | --- | --- |
| NFR-01 | **Access isolation.** For each restricted action in section 2, deny access outside the authorized role, scope and audience. No denied attempt may change business state or return protected data through a secondary view. | PR-03, PR-04 | V-01 |
| NFR-02 | **Data minimization.** Collect only approved identity and task information. Exclude credentials, session secrets, raw attachments and private conversation text from routine diagnostics, shared summaries and requester notifications. | PR-04, PR-33 | V-18 |
| NFR-03 | **History.** For membership, assignment, priority, deadlines, grouping, sprint scope, escalation, release, outcome, reopening and closure, retain actor or system origin, time, project, reference, change and required reason. Restrict history to the authorized audience. | PR-32 | V-18 |
| NFR-04 | **Correction and retention.** Preserve previous decisions when corrected. Provide no ordinary edit or delete action for history. Apply only approved record, file and audio retention rules, including holds. Archiving a project alone must not erase its history. | PR-01, PR-32 | V-18 |
| NFR-05 | **Concurrent changes.** For conflicting submissions against the same prior state, accept only a valid resulting change. Reject stale decisions with a refresh prompt. Never silently overwrite an accepted decision or exceed the routine WIP limit. | PR-20, PR-21, PR-32 | V-19 |
| NFR-06 | **Consistent receipt.** In normal operation, show a confirmed change and its history on the next authorized read. Record exceptional restoration gaps under NFR-14. If the system cannot establish whether the change succeeded, show a pending or uncertain outcome and provide safe reconciliation before repeating the action. | PR-06, PR-25, PR-32 | V-19 |
| NFR-07 | **Accessible operation.** Allow completion of reporting, reading, retry, board movement, review and escalation by keyboard. Expose control names, status, errors, logical focus order and a visible focus indicator. Provide text alternatives to color, audio and drag-only actions. | PR-21, PR-33 | V-20 |
| NFR-08 | **Language and layout.** Preserve Hindi, English and mixed text in intake, replies and history. Give each validation error an identifiable field and correction. Permit completion on mobile and desktop with readable labels and a list alternative to the board. | PR-06, PR-33 | V-20 |
| NFR-09 | **Safe degradation.** A failure of optional recording, publication, export or notifications must leave core intake, authorized records and action queues usable. Indicate unavailable functions without displaying a false empty result. | PR-06, PR-10, PR-31 | V-06 |
| NFR-10 | **Policy enforcement.** Withhold content that cannot be authorized or validated. Allow eligible users to continue without optional evidence. Do not expose staff-only explanations, sensitive input or technical diagnostics in error messages. | PR-04, PR-06, PR-33 | V-18 |

### 9.2 Proposed quantitative acceptance profile

The PRD supplies no measured workload, uptime policy or recovery objectives. The figures below are **proposed engineering evaluation criteria** under S-03. They are independent of the product scorecard and require validation before becoming commitments.

**Reference workload.** Use one populated test project with 10,000 tickets and 2,000 work items. After five minutes of warm-up, run 50 concurrent signed-in sessions for 30 minutes. Mix 60% list and detail views, 20% searches, 15% text writes and 5% dashboard views. Collect at least 100 samples per category. Record client, network and environment conditions. Time each interaction from user action until a usable result or an explicit error. Report errors separately. Exclude external sign-in and file transfer time.

| ID | Proposed criterion | PRD | Check |
| --- | --- | --- | --- |
| NFR-11 | Under the reference workload, the 95th percentile shall be at most 2 seconds for list and detail views, 3 seconds for searches and text writes, and 5 seconds for dashboard views. Unexpected failures shall remain below 1% of valid attempts. | PR-05, PR-08, PR-30 | V-21 |
| NFR-12 | At least 95% of 100 eligible in-app event notifications shall appear to authorized recipients within 60 seconds in the same workload. Verify that missed alerts do not remove outstanding actions. | PR-10 | V-21 |
| NFR-13 | During an agreed monthly service window, at least 99.5% of eligible service minutes shall support authorized ticket submission and retrieval. Count a failed minute if either representative check fails. Disclose any pre-agreed excluded maintenance separately. | PR-05, PR-07 | V-22 |
| NFR-14 | In an authorized recovery exercise, restore core intake and authorized access within four hours of the declared interruption with at most 15 minutes of lost changes. Reconcile restored ticket references, access restrictions, history, sprint baselines and recovery outcomes. | PR-03, PR-06, PR-24, PR-32 | V-22 |
| NFR-15 | For the agreed essential journeys, meet the applicable WCAG 2.2 Level A and AA criteria, including keyboard access, focus, error identification and alternatives to dragging. Verify the requester journey at 320 CSS pixels wide and at 200% zoom. Record unresolved findings by journey. | PR-33 | V-20 |

### 9.3 Common failure responses

| Condition | Observable response | Governing requirement |
| --- | --- | --- |
| Access changed while a screen was open | Stop protected actions, withhold sensitive content on the next request and offer navigation to authorized work. | IAM-02 |
| Invalid field, file or stage change | Explain what the authorized user can correct. Keep valid input and the last committed state. | IN-03, IN-04, BRD-01 |
| Connection lost after submission | Present the uncertain state and recover the existing reference on retry if submission succeeded. | IN-03, NFR-06 |
| Competing PM decisions or final WIP slot | Apply the valid winning action once. Show the latest permitted state to the other actor before a retry. | NFR-05 |
| Notification or optional service unavailable | Preserve the underlying decision and give the responsible person an actionable retry path. | COM-05, NFR-09 |
| Missing metric denominator, target or reporting data | Distinguish N/A, Not configured and Unavailable. Do not replace any of them with zero. | PRI-05, RPT-02, NFR-09 |

## 10. Decisions and dependencies

### 10.1 Policy decisions inherited from the PRD

The following entries retain their PRD identifiers. They are inputs to implementation and acceptance. Unsupported policy values must remain visible as unresolved. An example in this document does not approve a policy.

| ID | Required decision and responsible participants | Handling before confirmation |
| --- | --- | --- |
| D-01 | HoD and PM select the pilot project and authoritative intake route. | Use a controlled project for review. Provide no automatic handoff or duplicate submission to the existing Service Desk. |
| D-02 | HoD and identity owner define requester eligibility, sign-in and recovery. | Assume authenticated participants in the evaluation. No anonymous intake or automatic staff privileges. |
| D-03 | PM, HoD and service owner define impact bands, matching window, deadlines, calendar, targets, escalation and cover. | Use labeled scenarios for priority and timing. Expose missing policies. Do not apply unapproved timers. |
| D-04 | PM and team decide sprint convention, capacity, estimates, WIP and expedite rules. | Evaluate one active 14-day sprint with a stated test limit. Keep duration and limit adjustable. |
| D-05 | PM and requester representatives agree on eligibility, reminders, administrative closure and reopening. | Keep unanswered cases unverified. No automatic closure until approved. Retain access to a follow-up request. |
| D-06 | Designated NIC reviewers decide evidence access, permitted content, retention, accessibility and channel restrictions. | Restrict optional sharing and recording until approved. Exercise file handling only with permitted test material. |
| D-07 | HoD and PM decide targets, reporting zone, baseline and observation period. | Label the seven-day results as illustrative. Keep closure and observation windows independent. |
| D-08 | HoD and PM select optional capabilities. | Evaluate each separately. All fallback paths must remain usable with optional functions disabled. |

### 10.2 SRS refinements for review

| ID | Proposed interpretation | Decision needed |
| --- | --- | --- |
| S-01 | PM controls requester evidence shared with assigned members. A PM vacancy holds new work. A handover preserves late follow-up without exposing another project. | HoD and PM to confirm exceptional coverage, continuity and access rules under D-02, D-03 and D-06. |
| S-02 | One active sprint per project, case and work states as specified, transparent matching and priority rules, no extra service clock pauses, local-calendar observation period. | PM and team to validate boundary examples under D-03 through D-07. |
| S-03 | Quantitative workload, response, availability, recovery and accessibility profile in section 9.2. | Engineering, operations and designated reviewers to validate with actual load, service hours and applicable NIC requirements. |
| S-04 | Demand and flow filters follow the selected project period. A late user response leaves the fixed-window outcome intact. A genuine data correction requires an explained revision. | PM and HoD to agree how corrected reports are authorized, labeled and compared. |

### 10.3 Future compatibility only

| ID | Constraint to preserve now | PRD | Check |
| --- | --- | --- | --- |
| FUT-01 | Retain project and intake origin for each accepted report. A report without embedded application context must complete the same journey. No feedback SDK implementation is required. | PR-35 | V-23 |
| FUT-02 | Identify the source of each recovery confirmation. In this pilot only explicit requester confirmation qualifies. Never treat an application visit or message receipt as success. No external signal ingestion is required. | PR-36 | V-23 |
| FUT-03 | Keep project ownership and access boundaries intact when aggregating authorized division information. Do not require dependency correlation, a second live project or shared requester matching. | PR-37 | V-23 |

## 11. Verification scenarios

These are acceptance conditions for the future implementation. No software test result is asserted. Use separate test identities for the four roles and controlled example data. A second isolated test project can establish permission boundaries without a second application integration.

### 11.1 Functional verification

| Check | Setup and action | Pass condition | PRD scenario |
| --- | --- | --- | --- |
| V-01 | Sign in, recover access and switch from PM in project A to member in B. Attempt restricted actions, another person's saved link, attachment and search. Sign out, then repeat with an account deactivated during use. | Only currently permitted records and actions are available. No restricted details or counts leak. Ended sessions cannot continue. | AC-01 |
| V-02 | Try a duplicate code, activate without a PM, replace the PM mid-incident, remove an assignee and attempt archival before and after handover. | Invalid activation and premature archival fail. Responsibilities survive removal. The successor sees pending decisions. Authorized history and handed-over follow-up remain traceable. | AC-01 |
| V-03 | Submit mixed Hindi-English feedback from a phone, reject one file and drop the connection after receipt. Retry, then intentionally submit an identical second report. | The retry recovers the same reference and original text. The intentional second submission has its own reference. No rejected file appears as attached. | AC-02 |
| V-04 | Request clarification, reply, accept and defer representative reports. Answer a question, redirect an unrelated request and close a confirmed withdrawal. Filter by reference and submit a rating. | Each path shows the right reason and next action. No private transfer occurs. A blocked-task answer requests verification. A rating alone cannot verify it. | AC-02, AC-08 |
| V-05 | Exercise voice, known issues, public guidance and exports separately with each feature enabled and disabled. Attribute eight pre-release and two post-release defects to one release. | The fallbacks stay usable. Following does not create a ticket. Explicit impact does. Withdrawal removes guidance. Exports respect permissions. With complete attribution the defect escape rate is 20%. | Optional scope |
| V-06 | Send private and requester-visible messages, mention an ineligible colleague, change a watcher's access, simulate delayed notices and retry delivery. | Only permitted messages appear. The action queue survives notice failure. Repeating the same event cannot duplicate the visible notice. Exercise each recipient category in section 4.3. | AC-02 |
| V-07 | Eight people submit nine reports about one failure. A ninth person reports a different cause. Link the unrelated report in error, undo it and send an approved shared update. | Ten tickets remain. Nine are linked to one shared incident affecting eight people. The unrelated case has its own next action. No private content crosses conversations. | AC-03 |
| V-08 | At WIP capacity compare a widely reported cosmetic issue with a blocked essential task near a deadline. Confirm the latter as P1, approve an exception, then change the recorded cut-off. Repeat between sprints. | With serious immediate impact and no workaround the submission failure qualifies for P1. The cosmetic issue stays P4. Only the PM confirms priority. The exception is visible. The sprint baseline stays intact. The between-sprint delivery appears in project flow only. Other deadlines and past misses remain unchanged. | AC-04 |
| V-09 | Use a 09:00–17:00 working day and a two-working-hour example target for a 16:00 report. Reassign it. For two P1 incidents received before a cut-off, record one escalation before and one exactly at the cut-off. | The example target falls at 10:00 next working day. Assignment does not reset it. With both incidents owned and no other responses, K-02 is 1 of 2. HoD response preserves PM ownership. | AC-04 |
| V-10 | Filter internal work, try a circular dependency, select an ownerless item, then supply an owner and goal. Start the sprint with an unestimated item and attempt simultaneous sprint membership. | Invalid selections fail. Unknown effort remains explicit. Starting preserves the baseline. One item cannot be active in two sprints. Internal work stays private. | AC-05 |
| V-11 | Plan 60 points, add 12, deliver 48 planned and 6 added, remove none and close with a retrospective action. In a separate run remove and re-add an item, cancel another and carry over blocked work. | The first run yields 54 delivered points, 80% predictability, 20% added scope, 11.1% unplanned delivery and 18 remaining. Explained changes and goal outcome count for K-03. The second run preserves baseline, age and single credit. | AC-05, AC-09 |
| V-12 | Start at 09:00. Block from 10:00 to 12:00 and 11:00 to 13:00. Reject one review, then accept and deliver at 17:00. Compare list and board movement. | At noon WIP includes the item and its age is three hours. Total blocked time is three hours. Cycle time is eight hours. Throughput is one. The review rejection preserves first start. | AC-05 |
| V-13 | Offer guidance to three blocked requesters. Record a success, a failed retry and silence. Apply an approved administrative closure, request reopening and submit another remedy. | One verified outcome, one independently reopened report and one unverified outcome remain distinguishable. No offer resets the original clock. A related new work item leaves earlier delivery intact. | AC-06, AC-07 |
| V-14 | A PM accepts a change covering eight people. Make it available to three and post their instructions. Later reach the other five. Repeat delivery confirmation. | The first three can retry while the item awaits full delivery. Five remain visible. Full delivery earns one credit. Ticket and work lead times use their distinct start and finish events. | AC-06 |
| V-15 | Eight eligible cases mature with six successes, one failed retry and one silence. Add a ninth immature case. Let the silent requester confirm on day nine. | K-04 remains 6 of 8 (75%) and reopening 1 of 8 (12.5%). Live successes become seven. The ninth case stays outside the mature denominator. In a separate run, count success at the boundary and exclude success one minute later from that window. For first successes after 1, 2, 4 and 9 hours the median is 3 hours. | AC-07 |
| V-16 | Defer a feature, confirm one of four incidents as recurring, review its prior remedy by the next sprint review and complete a separate maintenance task. Link nine of ten reports to shared incidents. | Recurrence is 25%, the due prevention review is 1 of 1 and grouping share is 90%. The feature and maintenance task create no recovery cases. | AC-08 |
| V-17 | Compare the same project, period and permissions across dashboards. Repeat with no history, zero eligibility and a missing target. | Data reconciles within authorized scope. Empty, N/A and unconfigured states remain distinct. No employee ranking or private evidence appears in the HoD view. | AC-09 |

### 11.2 Quality and compatibility verification

| Check | Method and evidence | Pass condition |
| --- | --- | --- |
| V-18 | Inspect protected evidence handling, a representative history of each NFR-03 event, a correction, an approved retention action and a hold. Review outputs as different roles. | Required history remains attributable. Sensitive content stays out of unauthorized views. A hold prevents removal. No ordinary user can rewrite history. |
| V-19 | Submit conflicting PM decisions, attempt two simultaneous starts for one remaining WIP slot and repeat a write after a lost acknowledgement. | One valid outcome per conflict, no silent overwrite, no routine capacity breach and no duplicate success. Confirmed changes reconcile with their history. |
| V-20 | Complete requester and staff journeys using keyboard and assistive technology. Check mobile width, zoom, mixed text, errors and alternatives to dragging and audio. Observe independent requester completion separately for K-01. | Required actions remain operable and understandable. Record results against the approved accessibility target. Report K-01 with the participant count. |
| V-21 | Measure each transaction category and notification delay under the agreed section 9.2 workload. Retain counts, failure rate and percentile results. | Each approved performance threshold is met. An average cannot substitute for a required percentile. |
| V-22 | Inspect one agreed service month and run a controlled restore exercise. Record lost service minutes, exclusions, interruption time, restored point and reconciled records. | Approved availability and recovery objectives are met with verified access and consistent restored records. |
| V-23 | Run the complete flow with one project, portal intake and no SDK, external success event or cross-project connection. | Origin and confirmation source are visible. Each required journey succeeds without any future integration. |

### 11.3 Acceptance record

For each check, record the SRS version, relevant decision values, environment, evidence, actual result, reviewer and outcome. Use Pass, Fail, Blocked or Not applicable. A missing approval is a dependency, never a passing result. Record why an optional capability was omitted and still test its fallback. Record future compatibility separately from any future implementation.

## 12. Requirements traceability

The index maps 112 SRS entries to the 37 PRD requirements. They include 15 quality requirements and three future compatibility constraints. Each SRS entry links to a verification scenario in section 11. This reverse index lets a reviewer start with the PRD. Where one PRD requirement has several consequences, review all listed behaviors. Check the relevant permission, input and clock rules with them.

| PRD | Subject | Priority | SRS requirements | Verification |
| --- | --- | --- | --- | --- |
| PR-01 | Project lifecycle | Must | PRJ-01, PRJ-02, PRJ-05, PRJ-06, NFR-04 | V-02, V-18 |
| PR-02 | Membership and PM succession | Must | PRJ-02, PRJ-03, PRJ-04 | V-02 |
| PR-03 | Identity and access | Must | IAM-01, IAM-02, IAM-04, PRJ-03, NFR-01, NFR-14 | V-01, V-02, V-22 |
| PR-04 | Private workspaces | Must | IAM-02, IAM-03, IAM-04, PRJ-04, COM-01, NFR-01, NFR-02, NFR-10 | V-01, V-02, V-06, V-18 |
| PR-05 | Report submission | Must | IN-01, IN-02, NFR-11, NFR-13 | V-03, V-21, V-22 |
| PR-06 | Evidence and retry | Must | IN-01, IN-02, IN-03, IN-04, NFR-06, NFR-08, NFR-09, NFR-10, NFR-14 | V-03, V-06, V-18, V-19, V-20, V-22 |
| PR-07 | Personal ticket history | Must | IN-04, IN-05, TKT-02, TKT-06, TKT-08, REC-06, NFR-13 | V-03, V-04, V-13, V-15, V-22 |
| PR-08 | Internal work | Must | PLN-01, NFR-11 | V-10, V-21 |
| PR-09 | Audience controls | Must | COM-01, COM-02, COM-03 | V-06, V-07 |
| PR-10 | In-app notices | Must | COM-04, COM-05, NFR-09, NFR-12 | V-06, V-21 |
| PR-11 | Voice intake | Should | IN-06 | V-05 |
| PR-12 | Triage and dispositions | Must | TKT-01, TKT-02, TKT-03, TKT-04, TKT-05, TKT-06, INC-01 | V-04, V-07 |
| PR-13 | Duplicate suggestions | Must | INC-02, INC-03, INC-05, REC-07, MET-06 | V-07, V-16 |
| PR-14 | Shared incident | Must | TKT-03, COM-03, INC-03, INC-04, WRK-06, REL-02, RPT-03, MET-10 | V-04, V-07, V-14 |
| PR-15 | Priority | Must | PRI-01, PRI-02 | V-08 |
| PR-16 | Service cut-offs | Must | PRI-03, PRI-05, MET-05 | V-08, V-09 |
| PR-17 | Ownership and escalation | Must | PRI-04, PRI-05, PRI-06, MET-05 | V-09 |
| PR-18 | Known issues | Should | INC-06 | V-05 |
| PR-19 | Backlog refinement | Must | PLN-02, PLN-03, WRK-01 | V-10 |
| PR-20 | Sprint baseline | Must | PLN-03, PLN-04, PLN-05, MET-12, MET-13, MET-14, MET-15, NFR-05 | V-10, V-11, V-19 |
| PR-21 | Board and WIP | Must | WRK-02, BRD-01, BRD-02, BRD-03, MET-08, NFR-05, NFR-07 | V-08, V-12, V-19, V-20 |
| PR-22 | Expedited work | Must | PRI-02, PLN-06, WRK-01, WRK-02, BRD-02, MET-09, MET-14 | V-08, V-10, V-11, V-12 |
| PR-23 | Review and blockers | Must | WRK-03, WRK-04, WRK-05, BRD-03, BRD-04, MET-09, MET-11 | V-12 |
| PR-24 | Sprint closure | Must | PLN-05, PLN-07, PLN-08, WRK-07, WRK-08, MET-12, MET-13, MET-15, NFR-14 | V-11, V-13, V-22 |
| PR-25 | Delivery evidence | Must | WRK-05, WRK-06, REL-01, REL-02, REL-03, MET-10, NFR-06 | V-12, V-14, V-19 |
| PR-26 | Recovery confirmation | Must | TKT-06, TKT-07, INC-01, REL-03, REC-01, REC-02, REC-03, REC-04, REC-05, MET-01, MET-02, MET-04 | V-04, V-07, V-13, V-14, V-15 |
| PR-27 | Outcome history | Must | PRJ-06, TKT-05, TKT-07, TKT-08, COM-05, INC-05, WRK-08, REC-02, REC-03, REC-04, REC-05, REC-06, REC-07, MET-03 | V-02, V-04, V-06, V-07, V-13, V-15 |
| PR-28 | Project knowledge | Must | KNW-01, KNW-02, MET-06, MET-07 | V-16 |
| PR-29 | Published guidance | Should | KNW-03 | V-05 |
| PR-30 | Role dashboards | Must | WRK-07, KNW-02, RPT-01, RPT-02, RPT-03, MET-02, MET-04, MET-05, MET-07, MET-08, MET-09, MET-10, MET-11, MET-12, MET-14, MET-15, NFR-11 | V-07, V-09, V-11, V-12, V-14, V-15, V-16, V-17, V-21 |
| PR-31 | Metric interpretation | Must | INC-01, INC-04, REC-01, REC-06, RPT-02, RPT-03, MET-01, MET-02, MET-03, MET-06, MET-13, NFR-09 | V-06, V-07, V-11, V-14, V-15, V-16, V-17 |
| PR-32 | Audit history | Must | REC-07, NFR-03, NFR-04, NFR-05, NFR-06, NFR-14 | V-07, V-18, V-19, V-22 |
| PR-33 | Accessible journeys | Must | IN-01, BRD-01, NFR-02, NFR-07, NFR-08, NFR-10, NFR-15 | V-03, V-12, V-18, V-20 |
| PR-34 | Exports and defect reporting | Should | RPT-04, MET-16 | V-05 |
| PR-35 | SDK readiness | Future | FUT-01 | V-23 |
| PR-36 | Confirmation source | Future | FUT-02 | V-23 |
| PR-37 | Project boundaries | Future | FUT-03 | V-23 |

**Baseline control.** Keep references stable when revising this SRS. Record a product decision in the PRD first if a proposed change affects scope, decision rights or the meaning of an outcome. Revise the affected SRS requirements, verification scenarios and traceability entries together. Downstream designs and specifications should reference the applicable SRS version and identifiers.
