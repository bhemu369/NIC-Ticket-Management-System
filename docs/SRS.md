# Project-Based Ticket Management System

**Software Requirements Specification (SRS)** · NIC-PTM-SRS v0.7 · 1 January 2027 · Draft for engineering and stakeholder review

**Input** — [PRD](PRD.md). This specification defines behavior, permissions, calculations and verification. The [PB-02 decision record](verification/PB-02-DECISION-RECORD.md) defines the agreed development policy for D-01, D-02, D-06 and S-01. Production approval remains at M4.

[Context](#1-scope-and-context) · [Interfaces](#2-interfaces-and-permissions) · [Functions](#3-functional-requirements) · [Data](#4-logical-data-and-reporting) · [Quality](#5-quality-requirements) · [Verification](#6-verification) · [References](#7-supporting-information)

## 1. Scope and context

One NIC division manages one or more projects. The pilot supports one project without an SDK or ticket exchange with another system. Requesters need no knowledge of the team structure. Staff use an internal workspace.

### Core domain terms

| Term | Meaning |
| --- | --- |
| Ticket | One intentional report and its private conversation. A second intentional report receives a separate ticket. |
| Incident | A shared issue that can group multiple related tickets even before the cause is confirmed. |
| Work item | A unit of team work, such as implementing a fix or carrying out maintenance. Several tickets can share one work item. |
| Recovery case | One person's blocked task. Repeated reports of the same task within an incident do not create extra recovery cases. |
| Remedy offer | An available solution communicated privately to an affected requester with instructions to retry. |
| Obligation | An outstanding action or decision with a responsible owner, independent of notification delivery. |
| Work in progress (WIP) | All work items that have started and are not finished, including blocked items and items awaiting review or delivery. |

These concepts are separate so ticket volume, affected people, delivered work and verified user outcomes can be measured independently.

**Conventions:** Numbered requirements are mandatory (“the system shall”) unless marked Should or Future. Optional requirements apply only when enabled; fallbacks always apply. Proposed policies require approval under §7. IDs are stable for traceability. Diagrams and worked examples clarify the requirements but do not add new rules.

## 2. Interfaces and permissions

### 2.1 Operating environment

Support mobile and desktop browsers for the portal and staff workspace. The pilot requires approved participant access, an agreed project calendar and authorized records. Technology choices belong in the [HLD](HLD.md).

| Interface | Expected behavior on failure |
| --- | --- |
| Intake and personal tracking | Preserve valid input, explain what is missing and allow a safe retry. |
| Project workspace | Reject stale or unauthorized decisions without overwriting current work. |
| Authentication | Support approved sign-in and recovery methods. Deny access when identity or participant eligibility cannot be established. |
| Files | Show the audience and accepted limits before selection. Explain rejections and keep text intake usable. |
| Email | Keep account recovery separate from ticket alerts. Opening a ticket link requires current access. |
| Notifications | Keep each action in its owner's queue when an alert is missed or delayed. |

### 2.2 Role boundaries

“Requester” and “User” identify the same role. A person can hold different roles in different projects. Evaluate each action against the current project and role. Deny actions outside the granted scope.

| Role | Permitted scope | Key restriction |
| --- | --- | --- |
| Requester | Own reports, requester-visible files, replies, follow-up and ratings | No access to other reports, internal notes or staff work through this role. |
| Team member | Project backlog, estimates, assigned work, blockers, authorized collaboration and validated attachments from project tickets | No private conversations, priority confirmation or release approval. |
| Project manager (PM) | Membership, triage, private replies, priorities, assignment, sprints and approval | Only managed projects. Cannot change official deadlines. |
| Head of Division (HoD) | Division projects, PM appointments, aggregate reports and escalation decisions | No private conversation or ticket attachment access through this role. |
| Admin | Provision staff accounts within the approved scope | No project workspace, tickets, evidence, self-promotion or creation of another Admin. |

Staff use the requester view for personal reports. On the staff side only the managing PM handles private reports and replies. File access is checked separately under IN-08.

## 3. Functional requirements

Use the relevant feature section when implementing or testing a workflow. Each requirement ID is stable; the [traceability index](#appendix-a-traceability) links product requirements to software requirements and acceptance checks.

### 3.1 Sign-in and project ownership

#### Identity and permissions

- **IAM-01** Support Google sign-in and email/password. Allow requester registration without a NIC domain or mandatory email verification at signup. Registration alone grants no pilot access. Require individual approval and an authenticated session for pilot use. Sign-out ends that session.
- **IAM-02** Check current authorization on every protected action, including the next request after removal or deactivation.
- **IAM-03** Apply access rules to search, counts, saved links, files, notifications, exports and history. Denied access must not reveal whether a private ticket exists.
- **IAM-04** Recalculate privileges on workspace or project change. Keep staff material out of personal submissions.
- **IAM-05** A trusted system owner provisions the first Admin manually. Only Admin can create HoD accounts for the division and PM or team accounts for a selected project. Admin-controlled provisioning requires no separate staff identity or email verification. Staff sign in with their provisioned credentials. Public registration and email matching cannot grant staff privileges. Account creation alone cannot appoint a PM, add a team member or replace the active HoD. Audit the actor, target and scope.
- **IAM-06** Send password reset links to the registered mailbox using a response that conceals account existence. Each link is single-use and expires after 30 minutes. Limit resends to one per minute and five per hour per account. A successful reset revokes all existing sessions and outstanding reset links. Google and mailbox recovery stay with the respective provider.

#### Project ownership and membership

- **PRJ-01** Allow the HoD to create and edit projects with a unique nonblank code, name and purpose. Preserve issued references.
- **PRJ-02** Accept new reports and work only in active projects with exactly one eligible PM. On vacancy, alert the HoD to appoint a replacement. Interim oversight grants no private PM access.
- **PRJ-03** Transfer outstanding decisions, reviews, risks and follow-ups to a replacement PM. Remove former management rights without changing authorship.
- **PRJ-04** The managing PM can add an eligible team member with immediate effect. Reject duplicate active membership. Removal revokes access and returns orphaned work to the PM. Re-adding a removed member creates a new revision.
- **PRJ-05** Block archival until all open work, tickets and follow-ups are resolved or handed over with an owner and next step. Stop intake and ordinary edits after archival.
- **PRJ-06** Keep authorized history and the handover route accessible. Associate late responses with the original case without granting access to another project.

### 3.2 Report submission

#### Intake and submission

- **IN-01** Require an eligible project, a valid report type and a nonblank text description. Preselect a sole eligible project. Warn against sharing passwords, one-time codes and unrelated personal data.
- **IN-02** Issue a stable project reference, receipt time, New status and next step. Add the same report to PM triage. Preserve English text.
- **IN-03** Retain safe draft input after interruption. A retry of the same submission returns the existing receipt if accepted. A deliberate second report receives a new reference.
- **IN-04** Allow preview and removal before sending. Accept JPG, PNG, PDF, DOCX and XLSX up to 5 MB per file. Enforce a maximum of three files across the ticket and its messages, including later additions. Validate type, content and size before admitting files. Malware scanning is deferred for the current development scope. Report failures individually and allow later attachment without resubmission.

#### Tracking and optional voice input

- **IN-05** Let requesters find their reports by reference or status, view the conversation, reply, request reopening and rate the outcome. A rating does not change recovery.
- **IN-06** *Should, after the pilot.* Reject audio during the pilot. If approved later, allow recording, preview, replacement and deletion before submission. Keep text available when recording fails or permission is declined.

#### Evidence access and retention

- **IN-07** Delete ticket files six months after closure unless an approved hold applies. Suspend deletion on reopening and recheck the closure date and holds before deletion. Preserve the audit history.
- **IN-08** The managing PM can read ticket files. Active team members can read validated requester-visible ticket attachments in their project and find relevant files through linked work. Requesters may read only requester-visible files on their own tickets. HoD, Admin and unrelated projects have no staff ticket-file access. File access grants no access to private ticket details, conversations, unattached uploads or internal notes. Show the effective audience before submission.

Accepted types are bug, complaint, incident, support request, improvement, suggestion and feature request. The requester can describe impact in ordinary language. Technical details, assignee and cause are optional. If no project is eligible, provide guidance without routing elsewhere.

### 3.3 Ticket lifecycle

Every accepted change retains the ticket reference, actor, time and previous history. A PM decision includes a reason and a requester-visible next step. Resolve or withdraw outstanding clarification questions before a final disposition.

| ID | Event | Required result |
| --- | --- | --- |
| TKT-01 | PM asks a question on a new, reopened, accepted or deferred report | Set Waiting for requester. Retain ownership and linked work. |
| TKT-02 | Requester replies | Restore the previous actionable state after clarification and flag PM attention. Other comments keep their current state. |
| TKT-03 | PM accepts a new, reopened or deferred report | Create or link work. Set Accepted and show progress without internal details. |
| TKT-04 | PM defers a new, reopened or accepted report | Set Deferred with a review point. Surface it when review is due. |
| TKT-05 | PM declines, redirects or confirms withdrawal before the first offer | Close only this report with guidance and an exclusion reason. Never forward the conversation automatically. |
| TKT-06 | PM supplies an answer or remedy | For a blocked task, set Awaiting verification. Close a concluded suggestion or information request with an explanation. |
| TKT-07 | A retry outcome arrives or another remedy becomes available | Apply section 3.8. A further offer preserves the first offer time. |
| TKT-08 | Requester asks to reopen a closed report | PM approval sets Reopened. Refusal preserves closure and explains the next step. A failed retry reopens directly. |

### 3.4 Communication

- **COM-01** Show the audience before posting. Keep internal notes and files private. Prevent in-place conversion to requester replies.
- **COM-02** Limit mentions and watchers to authorized participants. Stop notices on unsubscribe or loss of access. Recheck permissions before restoring a subscription.
- **COM-03** Let the PM approve the content and audience of shared updates. Send separate private messages without revealing other recipients or reports.
- **COM-04** Keep outstanding actions visible until resolved or reassigned. Reading a notice cannot complete the action.
- **COM-05** Keep decisions and outstanding actions available across sessions even if delivery fails. Show failed deliveries to authorized staff and retry without duplicate visible notices.
- **COM-06** Show requester-visible ticket updates and replies in NICdesk. Under D-06d, also send an alert and secure link to a confirmed mailbox. Suppress email until mailbox ownership is established. Exclude private content and attachments. Recheck access when the recipient opens the link.

| Recipient | Notification events |
| --- | --- |
| PM | New reports, responses, blockers, review submissions, failed retries, approaching or missed targets, HoD responses |
| Assignee / work owner | Work changes, reviews, approaching or missed targets |
| HoD | Escalations |
| Requester | Questions, requester-visible updates, reminders and retry invitations |

### 3.5 Incident grouping and priority

#### Group related reports

- **INC-01** At triage record the affected task, impact and recovery eligibility. Record reasons for exclusions or reclassification.
- **INC-02** Suggest same-project matches with visible evidence. A suggestion alone cannot link reports or alter priority.
- **INC-03** Let the PM reject, confirm or undo a link with a reason. Reconcile affected users and follow-ups without losing original receipt times.
- **INC-04** Count a person once per incident and a top-level fix once per delivery. Keep all intentional reports.
- **INC-05** Give a separated report its own next action. Never copy another user's outcome across cases.
- **INC-06** *Should.* Allow the PM to publish and withdraw known issues. Following and unfollowing a notice create no ticket. Explicitly reporting impact creates a private reference. Retain ordinary intake.

**Proposed matching rule:** Suggest an exact nonblank error reference, or matching module and version within the configured time window. Without a window, use only the error reference. The PM may link manually.

#### Prioritize and escalate work

| Level | Proposed decision criteria |
| --- | --- |
| P1 Critical | Essential task blocked, no viable workaround and serious immediate impact from a threatened deadline, affected population or outage. |
| P2 High | Substantial impairment or an essential task blocked without sufficient evidence for P1. |
| P3 Medium | Routine disruption. Mark incomplete assessments as needing review. |
| P4 Low | Minor inconvenience without material impairment, even if frequently reported. |

- **PRI-01** Explain the suggestion using impact, criticality, workaround and deadline proximity. Reassess changed inputs. Only the PM confirms or overrides priority with a reason for changes.
- **PRI-02** Expedite confirmed P1 work immediately with an owner, reason and effect on commitments. Preserve review and planning history.
- **PRI-03** Record the service deadline's project, task, source, time and zone. Preserve changes and earlier misses. Reassess only affected issues.
- **PRI-04** Let the PM assign or reassign work, set response and resolution targets, and record reasons for due-date changes. Members may request reassignment. Keep the existing owner responsible until a requested reassignment is confirmed.
- **PRI-05** Alert the PM and work owner to approaching and missed targets. Separate unassigned work from overdue work. Show missing target policies as Not configured.
- **PRI-06** Flag threatened cut-offs and authority gaps for PM escalation. Record impact, decision needed, next owner and HoD response without changing the delivery stage.

#### Service clocks

**Proposed clock policy:** Start both clocks at original receipt using agreed business hours and holidays. Stop response on a substantive reply; stop resolution on a remedy offer or communicated final decision. Show withdrawals separately. Grouping, reassignment and waiting never restart clocks. Team due dates and cut-offs use recorded instants; the system cannot change official deadlines.

### 3.6 Backlog, sprints and board

#### Plan and maintain the backlog

- **PLN-01** Allow staff to manage internal tasks, bugs, incidents, support and improvements. Combine project, owner, type, priority, status, due date and tag filters. Exclude internal work from requester lists.
- **PLN-02** Support PM ordering, team estimates, expected outcomes, subtasks and dependencies. Reject circular or self-blocking dependencies. Removed links no longer block work. Revalidate restored links.
- **PLN-03** Require an owner and outcome for routine selection. Compare capacity in compatible units. Show unknown estimates separately.

#### Start, change and close a sprint

- **PLN-04** Start a sprint with a goal, valid dates, zone, capacity and selection. Freeze original estimates and selection. An item cannot belong to two active sprints.
- **PLN-05** Retain actor, time and reason for scope or estimate changes. Re-admission cannot multiply points. Pair each estimate with its unit. During an active sprint the PM records estimate changes through sprint scope without changing the original estimate.
- **PLN-06** Classify new urgent work in a sprint as added. Flag an existing planned item's escalation without adding points. Between sprints count project flow only.
- **PLN-07** Close with a recorded goal result, explanation and assigned retrospective action. Retain original, added, removed, completed, cancelled and unfinished items.
- **PLN-08** Return unfinished items for planning without resetting stage, blockers or age. Preserve closed sprint results.

#### Board, work limits and blockers

- **BRD-01** Keep board and list consistent under equivalent filters. Apply the same rules to dragging and keyboard actions. Explain a denied move.
- **BRD-02** Count all started unfinished items toward the work-in-progress (WIP) limit, including hidden and blocked items. At capacity allow only a recorded PM-approved P1 exception. Never evict work after a limit reduction.
- **BRD-03** Let the assignee raise and clear blockers. Record each blocker's cause, owner, next action and opening and clearing times.
- **BRD-04** Prevent forward movement until all blockers clear. Resume from the existing stage. Allow authorized rejection, cancellation or reassignment.

**Proposed sprint policy:** One active sprint per project, configurable 14-day duration. An overdue sprint remains active until closed. Removed unstarted routine items return to backlog; started items stay in WIP.

### 3.7 Work item lifecycle and release

#### Work lifecycle

```mermaid
flowchart TD
    A[Backlog] --> B[Ready]
    B --> C[In progress]
    C --> D[In review]
    D -->|Rejected| C
    D -->|Accepted| E[Awaiting delivery]
    E -->|Full availability| F[Delivered]
    D -->|Accepted usable internal result| F
```

Blocking is independent of the stage. Authorized cancellation can terminate unfinished work; those rules appear in the transition table below. The diagram is a reading aid, not a second set of transition rules.

| ID | Starting stage | Required transition |
| --- | --- | --- |
| WRK-01 | Backlog | Move newly admitted or expedited work to Ready. Keep the stage of work already started. |
| WRK-02 | Ready | Start assigned work only with an eligible owner, clear dependencies and available WIP capacity or an approved exception. Record first start once. |
| WRK-03 | In progress | Move to In review on submission of an evidenced result with no outstanding blocker. |
| WRK-04 | In review | On rejection return to In progress with the PM's reason. Retain history and original start. |
| WRK-05 | In review | On acceptance move to Awaiting delivery. A usable internal result requiring no release may go directly to Delivered. |
| WRK-06 | Awaiting delivery | Keep partial releases here until the agreed audience has access. Then mark Delivered. |
| WRK-07 | Any unfinished stage | Permit PM cancellation with a reason and next steps for linked reports. Remove from WIP and remaining demand without delivery credit. |
| WRK-08 | Delivered or Cancelled | Preserve the final stage. Create linked follow-up work when further action is needed. |

#### Release confirmation

- **REL-01** Require the result, evidence, approver, acceptance and availability times, audience and applicable release reference. Reject confirmation of future availability.
- **REL-02** Track partial releases against the agreed audience. Invite only eligible users to retry. Repeated confirmations create no duplicate delivery or invitation. The PM may separately confirm access for a later eligible requester linked to delivered work. Preserve the original audience, delivery time and credit.
- **REL-03** Keep internal release evidence separate from user instructions. Show cases awaiting communication even after delivery. Replies never change delivery credit.

### 3.8 Recovery and learning

#### Verify requester outcomes

- **REC-01** Show eligible blocked tasks as Awaiting first remedy until a remedy is both available and communicated to that person.
- **REC-02** At the first offer, invite a retry and set Awaiting reply. Preserve the original offer time across reassignment, reminders and further offers.
- **REC-03** On failure, set Still blocked and reopen that ticket for PM review. Preserve all other requesters' results and the original delivery.
- **REC-04** On explicit success, record the time and close as Verified. Reflect that outcome on duplicate reports of the same case without multiplying recoveries.
- **REC-05** Keep silence unverified even after administrative closure. Apply only approved reminders and closure rules. Record the reason for closure.
- **REC-06** Keep late responses on the original case. An accepted reopening ends current verification until reconfirmed. Retain the result at the earlier measurement boundary.
- **REC-07** Require a reason to correct grouping or eligibility. Recalculate current totals, preserve evidence and identify revisions to previously published figures.

A new offer can prompt another retry. Preserve the last reported failure for measurement until another explicit outcome arrives. An administrative closure cannot erase an eligible case from the recovery calculation.

#### Learn from prior remedies

- **KNW-01** Support internal search by symptom, module, version or remedy. Identify a cause as unknown, suspected or confirmed. Respect original evidence permissions.
- **KNW-02** Let the PM link a repeat incident to a delivered remedy for the same confirmed cause. Record review, prevention decision, owner and next review.
- **KNW-03** *Should.* Permit PM publication of reviewed guidance without private source material. Withdrawal ends requester access and retains internal history. Direct replies remain available.

## 4. Logical data and reporting

### 4.1 Counting and access

Each project owns its records. Shared work does not replace private tickets, reset receipt times or multiply delivery credit.

- **RPT-01** Show risks and decisions to the HoD; project queues and workload to the PM; authorized work to members; personal progress to requesters. Never rank people by story points.
- **RPT-02** Display scope, period, time zone, as-of time, units and missing data. Show counts with rates and allow reconciliation with authorized records. Use N/A for a zero denominator. Distinguish zero, no history and unavailable data.
- **RPT-03** Count demand as distinct reports, impact as people per incident and delivery as completed top-level items. Across incidents label summed cases separately from unique people.
- **RPT-04** *Should.* Export only permitted, filtered records to CSV or spreadsheet. Recheck access at retrieval. Exclude private conversations and evidence from shared summaries. Keep core measures visible without export.

### 4.2 Service measures

Use the approved project time zone. For even populations the median is the mean of the middle two values. Proposed D-07 convention: inclusive period start, exclusive next start. Round only after calculation; show the population for every rate.

| ID | Measure | Required calculation |
| --- | --- | --- |
| MET-01 | Recovery population | Select eligible cases by first offer in the period. Include completed windows, even for unanswered cases. Show open windows separately. |
| MET-02 | Verified recovery, K-04 | Cases confirmed successful at the observation boundary divided by all eligible cases with completed windows, including failures and silence. Later responses change live status only. |
| MET-03 | Reopening | Same population as K-04. Count cases with at least one failed retry or accepted reopening within the window once, even if later successful. Divide by the whole population. |
| MET-04 | Verification time | Median elapsed time from first offer to first success for confirmed cases. Show count and remaining cases by first remedy pending, awaiting reply, still blocked and closed unverified. |
| MET-05 | Deadline protection, K-02 | Of P1 incidents reported before the cut-off, share with an owner and response or escalation strictly before it. Show active risk, affected people, late arrivals, missed cut-offs and recovery before deadline separately. |
| MET-06 | Grouping and recurrence | Linked shared reports divided by reports received in the period. Separately, repeat incidents divided by confirmed incidents first opened in that period. More reports on the same open issue are not recurrences. |
| MET-07 | Prevention, K-05 | Repeat incidents reviewed with a prevention decision by the next sprint review divided by those due. Show pending reviews separately. |

The proposed observation window ends seven local calendar days after the first offer, at the same local time. Include a reply exactly at the boundary. Exclude information-only requests, suggestions, internal work and withdrawn reports with recorded reasons. A case still awaiting a first remedy remains visible outside the measured population.

**Worked example (V-15):** At the observation boundary, eight eligible cases have completed their windows. Six are verified, one reported failure and one gave no reply. Verified recovery is 6 ÷ 8 = 75%; reopening is 1 ÷ 8 = 12.5%. If the silent requester succeeds on day nine, live recovery improves; the previously measured seven-day result remains 75%.

### 4.3 Sprint and flow measures

| ID | Measure | Required calculation |
| --- | --- | --- |
| MET-08 | WIP and age | Count started items still unfinished at the selected instant. Age runs from first start, including review, release waits and blocks. |
| MET-09 | Throughput and cycle time | Count distinct items delivered in the period including urgent work. Report median time from first start to delivery. Exclude cancellations and subtask credit. |
| MET-10 | Lead time | Measure creation to delivery for work items and report receipt to first applicable offer for requester tickets. Show each separately. |
| MET-11 | Blocked time | Sum blocked intervals within the period before termination. Count overlap once per item. Label summed item-hours. |
| MET-12 | Velocity | Sum points for items delivered within the sprint while in scope. Use sprint-start estimates for planned work and first-admission estimates for additions. Split the two totals. Show missing estimates separately. |
| MET-13 | Predictability and K-03 | Original points delivered by close divided by original points, retaining removed work in the denominator. K-03 separately counts fully explained closed sprints divided by all completed sprints. |
| MET-14 | Interruptions | Added scope equals newly admitted points divided by original points. Unplanned share equals delivered added points divided by all delivered sprint points. Show removals separately. |
| MET-15 | Burnup and burndown | Show total, delivered and remaining in-scope points over time. Mark changes and cancellations explicitly. Scope reduction cannot earn delivery credit. |
| MET-16 | Defect escape, Should | For an agreed release and observation window, divide confirmed defects first discovered after release by all confirmed attributable defects. Mark incomplete observations. |

#### Worked example: sprint results (V-11)

The original sprint contains 60 estimated points. The PM adds 12 points during the sprint. By close, the team delivers 48 original points and six added points. Assume no cancellations or removals in this example.

| Measure | Calculation | Result |
| --- | --- | --- |
| Velocity | 48 + 6 | 54 points |
| Predictability | 48 ÷ 60 × 100 | 80% |
| Added scope | 12 ÷ 60 × 100 | 20% |
| Unplanned delivery share | 6 ÷ 54 × 100 | 11.1% |
| Remaining scope | 60 + 12 − 54 | 18 points |

The team delivered 54 points, but completed only 80% of the original plan. These metrics answer different questions and should be read together. The requirement table above remains authoritative.

K-01 is assessed through a usability exercise. Divide independent completions by everyone asked to attempt the journey. No automatic tracking of assistance is required.

## 5. Quality requirements

### 5.1 Required safeguards

#### Privacy and auditability

- **NFR-01** Deny unauthorized operations across every view without revealing protected information or changing business state.
- **NFR-02** Collect approved identity and task details only. Keep secrets, private conversations and raw files out of diagnostics, shared totals and alert text.
- **NFR-03** Keep an authorized history of access changes, assignments, priority, dates, grouping, scope, escalation, release, recovery, reopening and closure. Record actor, time, project, reference, change and required reason. Restrict access to the appropriate project audience.
- **NFR-04** Preserve correction history. Disallow ordinary history edits and deletion. Honor approved retention rules and holds. Archival alone never deletes records.

#### Consistency and error recovery

- **NFR-05** Reject conflicting stale decisions with a refresh prompt. Concurrent starts cannot exceed routine WIP capacity.
- **NFR-06** After confirmation, a fresh authorized read shows the change and history. For an uncertain result provide reconciliation before retry.

#### Usability and accessibility

- **NFR-07** Support keyboard operation, logical focus order, visible focus, accessible labels and errors. Provide alternatives to dragging, color and audio.
- **NFR-08** Preserve English text on mobile and desktop. Identify invalid fields and corrections. Offer a list alternative to the board.

#### Resilience and evidence safety

- **NFR-09** Preserve core intake, records and action queues if optional features or alerts fail. Distinguish unavailable results from empty lists.
- **NFR-10** Withhold evidence that cannot be authorized or validated. Permit submission without optional evidence. Never expose technical diagnostics to requesters.

### 5.2 Proposed engineering targets

Proposed engineering targets (S-03 approval pending), separate from PRD business measures.

| ID | Attribute | Proposed acceptance condition |
| --- | --- | --- |
| NFR-11 | Response | At the 95th percentile, list and detail views take at most 2 seconds, searches and text writes 3 seconds, dashboards 5 seconds. Unexpected failures remain below 1% of valid attempts. |
| NFR-12 | Alerts | At least 95 of 100 eligible notices appear to authorized recipients within 60 seconds. |
| NFR-13 | Availability | At least 99.5% of eligible service minutes support both submission and retrieval each month. Disclose approved maintenance exclusions. |
| NFR-14 | Recovery | Restore essential access and intake within four hours with at most 15 minutes of lost changes. Reconcile restored permissions, receipts, history, sprint plans and outcomes. |
| NFR-15 | Accessibility | Evaluate essential journeys against applicable [WCAG 2.2](https://www.w3.org/TR/WCAG22/) A and AA criteria, including a 320 CSS pixel viewport and 200% zoom. |

**Reference workload**

| Test parameter | Proposed value |
| --- | --- |
| Data | One project with 10,000 tickets and 2,000 work items |
| Concurrent sessions | 50 |
| Duration | Five-minute warm-up, followed by 30 minutes of measurement |
| Request mix | 60% views, 20% searches, 15% text writes, 5% dashboards |
| Sample size | At least 100 samples per category |

Measure the time from the user action to a usable result, excluding file transfer and external sign-in time. Record test conditions and errors separately.

## 6. Verification

Use controlled data and test identities. Record version, environment, policy, evidence, actual result and reviewer; mark Pass, Fail, Blocked or Not applicable with reasons. Test optional fallbacks. Execution is pending.

### 6.1 Acceptance checks

| Check | Exercise and required evidence | PRD |
| --- | --- | --- |
| V-01 | Switch from PM to member in another test project. Deny restricted reads, stale sessions and saved links after deactivation. | AC-01 |
| V-02 | Verify a PM's membership change grants access immediately. Reject duplicate active membership. After removal, deny access and stale saved links; allow a later PM re-add with a new revision. Reject a duplicate project code and premature archival. Replace a PM during an incident and verify transfer, access removal and preserved history. | AC-01 |
| V-03 | Interrupt an English-language mobile submission after receipt. Retry once, then deliberately resubmit. Expect two distinct tickets in total. | AC-02 |
| V-04 | Ask for clarification, defer a suggestion, redirect a request and withdraw another. Each shows a reason and next step. A rating leaves recovery unchanged. | AC-02, AC-08 |
| V-05 | Check fallbacks with optional features off. For approved features, verify preview, notice withdrawal and filtered export. Two post-release defects out of ten attributable defects yield 20%. | D-08 |
| V-06 | Delay a notice, revoke access and retry. The action remains visible to its owner. Check that only confirmed addresses receive the alert and sign-in link, with no ticket content, attachments or duplicate notices. | AC-02, AC-03 |
| V-07 | Link nine reports from eight people. Undo an incorrect tenth link. Expect ten private reports, eight people on the shared incident and one separate case. | AC-03 |
| V-08 | At WIP capacity compare a cosmetic issue with a critical outage. Approve the P1 exception without rewriting the sprint plan. Repeat between sprints. | AC-04 |
| V-09 | A two-hour target starting at 16:00 on a 09:00–17:00 calendar ends at 10:00 next working day. For two owned P1s, one escalation before and one exactly at the cut-off yield K-02 of 50% absent other responses. | AC-04 |
| V-10 | Reject circular dependencies, missing routine owners and duplicate active sprint membership. Keep missing effort explicit. Remove and restore dependencies. Reject unpaired estimates and conflicting sprint edits. | AC-05 |
| V-11 | Plan 60 points, add 12 and deliver 48 planned plus 6 added. Expect velocity 54, predictability 80%, added scope 20%, unplanned share 11.1% and 18 remaining. Verify carry-over, removal and cancellation separately. Retrieve the explanation, improvement and owner after closure. | AC-05, AC-09 |
| V-12 | Start at 09:00 and deliver at 17:00 after rework. Overlapping 10:00–12:00 and 11:00–13:00 blocks yield 3 blocked hours, 8 cycle hours and one delivery. | AC-05 |
| V-13 | Record success, failure and silence on three cases. Only the failed retry reopens directly. A further offer retains the first clock. | AC-06, AC-07 |
| V-14 | Release to three of eight people. Only those three receive retry instructions. After full release the team earns one delivery credit. Verify a later ninth requester can receive a remedy without changing the original eight or earning another credit. | AC-06 |
| V-15 | At seven days six of eight succeed, one fails and one is silent. Recovery is 75% and reopening is 12.5%. A day-nine success changes only live status. Exclude incomplete windows. | AC-07 |
| V-16 | Review a prior remedy for one repeat among four incidents. Expect 25% recurrence. Deferrals and internal maintenance produce no recovery claims. | AC-08 |
| V-17 | Compare permitted dashboard totals and verify distinct empty, zero, unavailable and unconfigured states. | AC-09 |

### 6.2 Quality and compatibility checks

- **V-18** Inspect authorized records, corrections, retention holds and diagnostics for privacy and accountability.
- **V-19** Compete for the last available WIP slot. Only one routine start succeeds. Repeat conflicting updates and lost acknowledgements.
- **V-20** Demonstrate core journeys by keyboard, mobile and assistive technology. Measure independent K-01 completion separately.
- **V-21** Measure each approved response percentile, failure rate and notification threshold using the reference workload.
- **V-22** Inspect a service month and exercise restoration. Reconcile access, content, lost changes and elapsed time.
- **V-23** Complete the pilot journey with one project and no SDK, automated recovery feed or cross-project connection.

### 6.3 Pilot access and evidence checks

| Check | Exercise and required evidence | PRD |
| --- | --- | --- |
| V-24 | Register a requester with Google or a non-NIC email and password without mandatory verification. Deny unapproved participants and staff self-registration or email-only role claims. Provision staff through Admin without a separate verification step, then sign in. Test all three staff scopes, self-promotion denial, separate PM appointment and cross-project denial. | AC-01, AC-10 |
| V-25 | Test all five allowed formats at the size limit. Reject oversize, disguised or unsupported files and audio. Race two attachments for the last attachment slot across a report and its messages. Only three files may attach. Text submission still works. | AC-02 |
| V-26 | Check retention before and at six months after closure. Verify a hold or reopening prevents deletion. Recheck after release or reclosure and verify unavailable bytes and preserved history after cleanup. | AC-02, AC-03 |
| V-27 | Test requester, managing PM and current same-project team member attachment access, including discovery from linked work. Deny HoD, Admin, other requesters and other projects. Deny private conversation access to team members and revoke stale links after removal. | AC-01, AC-03 |
| V-28 | Compare recovery responses for known and unknown accounts. Test one use before expiry and rejection at 30 minutes. Check both resend limits and recovery after the window. Reject prior sessions and outstanding links after reset. | AC-10 |

## 7. Supporting information

### 7.1 Constraints and decisions

The [PRD](PRD.md#7-risks-and-open-decisions) owns D-01–D-08. Approve the following software interpretations before the pilot.

- **S-01** Apply the agreed development rules for PM vacancy coverage, direct membership grants, private conversations, same-project team attachment access and archive handover in [PB-02](verification/PB-02-DECISION-RECORD.md). Confirm production policy at M4.
- **S-02** Confirm severity, matching, calendars, WIP, sprint duration, closure and follow-up rules under D-03 to D-07. No automatic closure while policy is undecided.
- **S-03** Validate the proposed quality targets with engineering and operations. Keep unapproved optional channels off under D-06 and D-08.
- **S-04** Agree how to label corrected data under D-07. A later user reply alone cannot rewrite past measurements.

### 7.2 Future compatibility only

- **FUT-01** Retain project and intake origin. A portal report needs no SDK or embedded context.
- **FUT-02** Retain the source of confirmation. Only an explicit requester response can establish pilot recovery.
- **FUT-03** Keep project ownership and permissions when presenting division totals. Cross-project identity matching and dependency correlation are deferred.

*Standards reference* — [ISO/IEC/IEEE 29148:2018](https://www.iso.org/standard/72089.html), particularly clause 9.6. This project-specific specification has not undergone a formal conformity assessment.

## Appendix A. Traceability

This index maps each PRD requirement to its SRS entries and verification checks. The future entries verify independence from deferred features.

| PRD | SRS entries | Checks |
| --- | --- | --- |
| PR-01 | PRJ-01, PRJ-02, PRJ-05, PRJ-06, NFR-04 | V-02, V-18 |
| PR-02 | PRJ-02, PRJ-03, PRJ-04 | V-02 |
| PR-03 | IAM-01, IAM-02, IAM-04, IAM-05, IAM-06, NFR-01, NFR-14, PRJ-03 | V-01, V-02, V-22, V-24, V-28 |
| PR-04 | COM-01, IAM-02, IAM-03, IAM-04, IAM-05, IN-08, NFR-01, NFR-02, NFR-10, PRJ-04 | V-01, V-02, V-06, V-18, V-24, V-27 |
| PR-05 | IN-01, IN-02, NFR-11, NFR-13 | V-03, V-21, V-22 |
| PR-06 | IN-01, IN-02, IN-03, IN-04, IN-07, NFR-04, NFR-06, NFR-08, NFR-09, NFR-10, NFR-14 | V-03, V-06, V-18, V-19, V-20, V-22, V-25, V-26 |
| PR-07 | IN-04, IN-05, TKT-02, TKT-06, TKT-08, REC-06, NFR-13 | V-03, V-04, V-13, V-15, V-22 |
| PR-08 | PLN-01, NFR-11 | V-10, V-21 |
| PR-09 | COM-01, COM-02, COM-03, IN-04, IN-08 | V-06, V-07, V-25, V-27 |
| PR-10 | COM-04, COM-05, COM-06, NFR-09, NFR-12 | V-06, V-21 |
| PR-11 | IN-06 | V-05, V-25 |
| PR-12 | TKT-01, TKT-02, TKT-03, TKT-04, TKT-05, TKT-06, INC-01 | V-04, V-07 |
| PR-13 | INC-02, INC-03, INC-05, REC-07, MET-06 | V-07, V-16 |
| PR-14 | TKT-03, COM-03, INC-03, INC-04, WRK-06, REL-02, RPT-03, MET-10 | V-04, V-07, V-14 |
| PR-15 | PRI-01, PRI-02 | V-08 |
| PR-16 | PRI-03, PRI-05, MET-05 | V-08, V-09 |
| PR-17 | PRI-04, PRI-05, PRI-06, MET-05 | V-09 |
| PR-18 | INC-06 | V-05 |
| PR-19 | PLN-02, PLN-03, WRK-01 | V-10 |
| PR-20 | PLN-03, PLN-04, PLN-05, MET-12, MET-13, MET-14, MET-15, NFR-05 | V-10, V-11, V-19 |
| PR-21 | WRK-02, BRD-01, BRD-02, BRD-03, MET-08, NFR-05, NFR-07 | V-08, V-12, V-19, V-20 |
| PR-22 | PRI-02, PLN-06, WRK-01, WRK-02, BRD-02, MET-09, MET-14 | V-08, V-10, V-11, V-12 |
| PR-23 | WRK-03, WRK-04, WRK-05, BRD-03, BRD-04, MET-09, MET-11 | V-12 |
| PR-24 | PLN-05, PLN-07, PLN-08, WRK-07, WRK-08, MET-12, MET-13, MET-15, NFR-14 | V-11, V-13, V-22 |
| PR-25 | WRK-05, WRK-06, REL-01, REL-02, REL-03, MET-10, NFR-06 | V-12, V-14, V-19 |
| PR-26 | TKT-06, TKT-07, INC-01, REL-03, REC-01, REC-02, REC-03, REC-04, REC-05, MET-01, MET-02, MET-04 | V-04, V-07, V-13, V-14, V-15 |
| PR-27 | PRJ-06, TKT-05, TKT-07, TKT-08, COM-05, INC-05, WRK-08, REC-02, REC-03, REC-04, REC-05, REC-06, REC-07, MET-03 | V-02, V-04, V-06, V-07, V-13, V-15 |
| PR-28 | KNW-01, KNW-02, MET-06, MET-07 | V-16 |
| PR-29 | KNW-03 | V-05 |
| PR-30 | WRK-07, KNW-02, RPT-01, RPT-02, RPT-03, MET-02, MET-04, MET-05, MET-07, MET-08, MET-09, MET-10, MET-11, MET-12, MET-14, MET-15, NFR-11 | V-07, V-09, V-11, V-12, V-14, V-15, V-16, V-17, V-21 |
| PR-31 | INC-01, INC-04, REC-01, REC-06, RPT-02, RPT-03, MET-01, MET-02, MET-03, MET-06, MET-13, NFR-09 | V-06, V-07, V-11, V-14, V-15, V-16, V-17 |
| PR-32 | REC-07, NFR-03, NFR-04, NFR-05, NFR-06, NFR-14 | V-07, V-18, V-19, V-22 |
| PR-33 | IN-01, BRD-01, NFR-02, NFR-07, NFR-08, NFR-10, NFR-15 | V-03, V-12, V-18, V-20 |
| PR-34 | RPT-04, MET-16 | V-05 |
| PR-35 | FUT-01 | V-23 |
| PR-36 | FUT-02 | V-23 |
| PR-37 | FUT-03 | V-23 |
