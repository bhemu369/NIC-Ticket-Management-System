# NIC Project-Based Ticket Management System

**Product Requirements Document (PRD)**

Version 0.1, 29 December 2026. Draft for stakeholder review.

| Document control | Detail |
| --- | --- |
| Document ID | NIC-PTM-PRD |
| Intended setting | One National Informatics Centre (NIC) division, starting with one software project |
| Review audience | Head of Division (HoD), project manager (PM), project team and representative requesters |
| Proposed decision owner | Sponsoring HoD, with the pilot PM responsible for maintaining the product requirements |
| Approval status | No NIC approval recorded. The sponsoring division, pilot project and named reviewers remain open. |
| Revision history | 0.1 is the initial product definition for review. |

**Decision requested.** Review the proposed single-project pilot and agree on two separate outcomes. Delivery means the team made a remedy available. Recovery means the requester confirmed the blocked task succeeded. Resolve the operating decisions in [section 9](#9-pilot-decisions-and-risks) before admitting live users.

## Contents

1. [Product opportunity](#1-product-opportunity)
2. [Goals and pilot success](#2-goals-and-pilot-success)
3. [Users and decision rights](#3-users-and-decision-rights)
4. [Scope and priorities](#4-scope-and-priorities)
5. [User journeys and workflow](#5-user-journeys-and-workflow)
6. [Product requirements](#6-product-requirements)
7. [Measurement and interpretation](#7-measurement-and-interpretation)
8. [Acceptance scenarios](#8-acceptance-scenarios)
9. [Pilot decisions and risks](#9-pilot-decisions-and-risks)
10. [Document ownership and change control](#10-document-ownership-and-change-control)

## 1. Product opportunity

A requester who reports a failed application submission needs to know when to retry. The project manager needs to know how many people are affected, which planned work might slip and whether a service deadline is at risk. The HoD needs to know who still needs help after the team delivers a fix.

**Product promise.** Give each requester a private, trackable ticket. Let the project team handle related reports together, plan the work alongside sprint commitments and follow up with each person after delivery.

### Why this product

The [NIC Service Desk](https://servicedesk.nic.in/) already receives technical complaints for onboarded services and routes them to the responsible division. This proposal focuses on the decisions a software project team makes between receiving feedback and confirming the user's outcome. The pilot must establish how its intake relates to the existing desk. It assumes no access to internal Service Desk records or integrations.

The following are hypotheses to validate with the pilot team. No baseline incident volumes, productivity figures or NIC-wide process failures have been established.

| Hypothesis | Evidence to collect during discovery or pilot |
| --- | --- |
| Several reports of the same failure can lead to duplicate assignments. | Review a sample of related reports with the PM. Compare requester count with distinct fixes and check incorrect groupings. |
| Urgent support work can obscure why a sprint missed its goal. | Compare the original sprint plan with additions, removals, blockers and the sprint review narrative. |
| A delivered fix may leave some users unable to finish a task. | Follow a set of affected requesters through retry, failed retry and non-response. Ask what prevented completion. |

**Illustrative case.** Eight applicants report that the final submission step fails two hours before a deadline. The PM groups the reports under one incident, expedites one fix and asks all eight to retry after release. Six succeed, one still fails and one has not replied. The team delivered one fix. Six of eight requesters confirmed recovery. The PM still has two outcomes to follow up.

## 2. Goals and pilot success

### 2.1 Goals

| ID | Desired outcome | Decision enabled |
| --- | --- | --- |
| G-01 | Requesters can report a problem and find the next action without knowing the project hierarchy. | Can users complete the reporting and follow-up journey independently? |
| G-02 | The PM can identify high-impact failures before a service deadline. | Which work needs immediate attention or HoD intervention? |
| G-03 | The team can deliver planned work while making interruptions visible. | Should the team adjust its next sprint commitment or work-in-progress limit? |
| G-04 | The PM can distinguish delivery from verified recovery for every eligible requester. | Who still needs help, and should the team investigate the fix again? |
| G-05 | The division can learn from repeat failures while protecting individual reports. | Which recurring issue or dependency merits prevention work? |

### 2.2 Proposed pilot scorecard

The thresholds below are **proposed for review**. No pilot results or service commitments are available yet. For K-02 through K-05, the PM should compare the first two completed sprints with the next two comparable sprints and review the results with the HoD. Use a separate usability exercise for K-01. If volumes are low, report counts and extend observation before drawing conclusions.

| ID | Indicator and population | Proposed success signal | Review owner |
| --- | --- | --- | --- |
| K-01 | Participants who can submit a report, find its status and answer a retry request without assistance, divided by all participants asked to try | At least 80% in a group of at least 10 representative participants. Review results by language and access needs. | PM |
| K-02 | Confirmed critical incidents with a named owner and a recorded response or escalation before the relevant future deadline, divided by all such incidents reported before that deadline | 100%. Review each miss and separately report incidents first received after the deadline. | PM and HoD |
| K-03 | Completed sprints with an original plan, explained mid-sprint changes and a recorded goal outcome, divided by completed sprints | 100%. Review changes alongside cycle time and support demand. | PM |
| K-04 | Verified recovery within seven calendar days of the first remedy offered to each eligible case, as defined in section 7.2 | At least 80%. Always show failed retries and non-responses alongside the rate. | PM and HoD |
| K-05 | Confirmed repeat incidents reviewed for a previous remedy and a prevention decision, divided by confirmed repeat incidents | At least 90% by the next sprint review | PM |

K-04 is the primary outcome indicator. A low rate can reflect unresolved failures, hard-to-use verification steps or low participation. Review the three separately. Any confirmed exposure of another requester's private information requires immediate review and pauses expansion.

## 3. Users and decision rights

**Internal structure.** The HoD oversees projects in the division. Each active project has one accountable PM and a project team. A PM may manage several projects. A requester interacts with the project through feedback and their own tickets. The four roles describe this product's operating model and do not establish an official NIC reporting policy.

| Role | Core user need | Decisions and limits |
| --- | --- | --- |
| Head of Division | “Show me which projects need intervention and why.” | Creates and archives projects, appoints PMs, reviews division-level outcomes and acts on escalations. Routine triage and approvals stay with the PM. |
| Project Manager | “Help me balance service risk with the sprint goal.” | Manages project membership, triages, groups, assigns and prioritizes work, manages sprints, approves delivery and owns requester follow-up. Authority is limited to assigned projects. |
| Project Team Member | “Tell me what to work on, why it matters and who can unblock me.” | Raises internal issues, estimates work, updates assigned items, reports blockers, collaborates and submits evidence for review. Developers, testers and support staff share this role. |
| Requester/User | “Let me report what went wrong and tell the team if the fix worked.” | Submits feedback, sees own tickets, replies, supplies evidence, confirms or disputes outcomes and gives optional feedback. Has no access to internal planning or other requesters' records. |

A person may manage one project and contribute to another. Permissions follow the project in which the person is acting. An internal user who submits personal feedback uses the same requester-facing journey. Assignment, escalation or watching a ticket cannot independently grant project access.

## 4. Scope and priorities

This PRD distinguishes the **confirmed product direction** from **proposed pilot priorities**. The confirmed direction includes four roles, project-based ticketing, Agile planning and metrics, no AI-assisted ticket intelligence and deferred SDK implementation. Pilot priorities below are proposed for review.

| Priority | Meaning | Capabilities |
| --- | --- | --- |
| Must | Required to evaluate the pilot | Project ownership and access, portal intake, internal tasks, triage, grouping, deadlines, priority, escalation, collaboration, delivery and recovery, backlog, sprints, board, flow metrics, reports and audit history |
| Should | Accepted product scope with a usable pilot fallback | Voice feedback, richer knowledge publishing, assisted discovery of known issues, advanced quality reporting and file exports. Section 6 specifies fallbacks. |
| Future | Preserve the use case without requiring an active integration | Embeddable feedback software development kit (SDK), approved application recovery signals and cross-project incident correlation |
| Excluded | Outside the product mandate | Multi-tenant SaaS, billing, full NIC administrative hierarchy, additional application roles, enterprise asset management, automated official deadline changes, AI-assisted ticket intelligence and employee rankings |

The pilot works with one project, one requester portal and an internal project workspace. Its division view must still make sense with a single project. The system supports additional projects when available. No project needs a widget, developer integration or synthetic production data to participate.

### Product boundaries

- A project backlog is a feature of this product. The backlog for building the product belongs to a separate planning document.
- A requester describes how the problem affects them. Only the PM confirms operational priority and decides whether work interrupts a sprint.
- The product records approved service deadlines. Only the relevant business authority can change the underlying deadline.
- The pilot uses human review and transparent rules for grouping and prioritization. AI classification, summaries, recommendations and automatic translation are excluded.
- A Service Desk replacement, data migration or live connection requires a separate decision. The pilot must avoid asking a user to submit the same incident in two places.

## 5. User journeys and workflow

### 5.1 What the team tracks

| Term | Product meaning | Example |
| --- | --- | --- |
| Requester ticket | A private report with its own conversation, history and outcome. | Eight people each report a failed submission. |
| Work item | A distinct unit the team plans, assigns and delivers. An internal task can stand alone. | One change restores the submission step. |
| Master incident | A PM-confirmed common failure represented by one work item linked to related reports. | Eight tickets link to one master incident. |
| Delivery | The PM confirms that the accepted fix or answer is available to its intended audience. | The corrected submission page is live. |
| Recovery | An affected requester confirms that the previously blocked task succeeded. | The applicant successfully submits the form. |
| Service deadline | A business cut-off affecting users. A work item's due date is a separate team commitment. | Applications close on Friday even if the fix was due on Thursday. |

### 5.2 From feedback to outcome

**Triage and delivery.** A PM can answer a question, request clarification or connect a report to project work. Internal work enters the same planning process. The expedited path preserves the review step.

```mermaid
flowchart TD
    A[Requester submits feedback] --> B{PM reviews}
    B -->|Needs details| C[Ask requester and await reply]
    C --> B
    B -->|Answer or decision| D[Send explanation or guidance]
    B -->|Work needed| E[Link or create work item]
    F[Internal task] --> E
    E --> G{Priority}
    G -->|Routine| H[Plan from backlog]
    G -->|Critical| I[Expedite and record impact]
    H --> J[Do work and submit for review]
    I --> J
    J --> K{PM accepts?}
    K -->|Revise| J
    K -->|Yes| L[Confirm availability and notify]
```

**Individual follow-up.** Apply this decision separately to each requester who receives guidance or a delivery notice. An internal task without a requester ends at delivery.

```mermaid
flowchart TD
    A{Was a task blocked?} -->|No| B[Communicate decision or close with reason]
    A -->|Yes| C[Invite requester to retry]
    C --> D{Requester outcome}
    D -->|Succeeded| E[Close as verified]
    D -->|Still blocked| F[Reopen for PM review]
    D -->|No response| G[Keep visible as unverified]
    G -->|Later reply| D
```

### 5.3 What each person sees

| Stage | Requester sees | Project team sees |
| --- | --- | --- |
| Intake | Receipt, ticket reference and next step | New report awaiting PM triage |
| Clarification | A specific question and a way to reply | Missing information and who is expected to act |
| Accepted for work | Acknowledgement and a meaningful progress update | Linked work, priority, owner, sprint or expedited path |
| Review | Work in progress until a remedy is available | Review result, blockers, evidence and release status |
| Delivered | Plain-language instructions or a decision with a reason | Delivery record, linked reports and follow-up due |
| Follow-up | Confirm success, report continued failure or request reopening | Verified, failed and unanswered outcomes separately |

### 5.4 Paths that need different handling

- **Internal work.** A member reports a defect or creates a task. The PM orders and assigns it. Delivery completes the work item. Any linked requester follow-up continues independently.
- **Suggestion or feature request.** The PM explains whether the project accepts, defers or declines it. A deferred suggestion retains a reason and a review point. Acceptance into the backlog makes no release promise. Delivery or an explained decision can conclude the request without a recovery question.
- **Support answer.** The PM may send guidance directly. If the requester originally reported a blocked task, the answer triggers a retry request even when no code changed.
- **Failed retry.** Only the affected person's ticket reopens. The PM determines whether the cause is shared, new or unrelated. If additional work is needed after delivery, create a linked follow-up item and preserve the original delivery.
- **No response.** Follow-up remains visible until the approved reminder and closure policy applies. Silence never verifies recovery. A later reply remains traceable to the original ticket. If a closed case fails again, the requester can ask the PM to reopen it or link a new case under the agreed policy.

## 6. Product requirements

Each `PR-xx` identifies a product outcome. The acceptance column describes observable evidence for product review. Detailed system behavior and test cases belong in downstream specifications. **Must** applies unless a requirement is marked **Should** or **Future**. The proposed set contains 30 Must, 4 Should and 3 Future requirements.

### 6.1 Project ownership and access

| ID | Product requirement | Acceptance evidence |
| --- | --- | --- |
| PR-01 | The HoD can create, edit and archive a project with a unique code, purpose, status and accountable PM. | A project accepts work only after a PM is appointed. Before archiving, outstanding tickets, items and follow-ups must be settled or handed over with a recorded owner. Archived history remains available to authorized readers. |
| PR-02 | The HoD can replace a PM. The PM can invite eligible users, remove members and reassign work. | The incoming PM can find pending reviews, deadlines and escalations. Removed members lose project access. Work retains an accountable owner and its history. |
| PR-03 | Users can sign in, recover access through the approved identity process and sign out. Access follows current membership and role. | A PM in one project who is a member in another can only manage the first. A deactivated user cannot continue using project features. |
| PR-04 | Give requesters a private space and staff an authorized project workspace. | Search, links, notifications, attachments and exports respect the same visibility limits. Division oversight alone reveals no private attachment or internal discussion. |

### 6.2 Feedback, internal tickets and communication

| ID | Product requirement | Acceptance evidence |
| --- | --- | --- |
| PR-05 | Requesters can report a bug, complaint, incident, support need, improvement, suggestion or feature request. | A user can describe the task, what happened and the impact without knowing the assignee. The only eligible project is preselected. A successful submission returns one project-specific reference. |
| PR-06 | Support Hindi and English intake, mixed Hindi-English text, optional screenshots and other permitted evidence. | Original text survives submission and review. Users can inspect or remove evidence before sending. A failed submission retains their draft and a retry does not duplicate the report. |
| PR-07 | Give requesters a personal ticket list, public conversation, next action, reopening option and optional rating. | The requester can find a ticket by reference or status, answer a question and see an outcome. A rating is optional and cannot substitute for recovery confirmation. |
| PR-08 | Project staff can create and edit internal bugs, tasks, incidents, support items and improvements, then search and filter work. | A member can find their open work by project, owner, type, priority, status, due date or tag. Internal tasks never appear in requester lists. |
| PR-09 | Staff can use internal notes, requester-visible replies, attachments, mentions and watchers. | The audience is clear before sending. A private note or attachment cannot become public through a notification, mention or linked incident. |
| PR-10 | Keep each participant informed when they need to act. | In-app notifications cover triage, assignment, questions, blockers, reviews, due dates, escalations, delivery, retries and reopening for the relevant audience. The workspace retains the next action even if a notification is missed. |
| PR-11 | **Should.** Enable optional voice feedback with preview, replacement and deletion before submission. | The requester controls the recording and can add a text description. If audio is unavailable or disallowed, text intake remains complete. No automatic transcription is required. |

### 6.3 Triage, shared incidents and deadline risk

| ID | Product requirement | Acceptance evidence |
| --- | --- | --- |
| PR-12 | The PM can request details, answer, accept, defer, redirect or decline a report with a reason. | Every report has a visible next step or explanation. A misdirected requester receives guidance without an unauthorized transfer. A reply returns the ticket to PM attention. |
| PR-13 | Suggest potential duplicates within a project using visible matches such as the module, error reference, version or reporting window. | The PM sees why a match was suggested and can reject, link or undo it. Linking preserves individual conversations and corrects affected-user counts when reversed. |
| PR-14 | Let one incident coordinate a common fix and targeted communication. | One work item can serve multiple reports. An approved update reaches each linked requester privately. If only some users receive a fix, only those users are invited to retry. |
| PR-15 | Suggest priority from user impact, task criticality, workaround availability and deadline proximity. | The PM can see contributing factors, confirm a priority or override it with a reason. A blocked essential task near its deadline can outrank a cosmetic issue with more reports. |
| PR-16 | The PM can maintain service deadlines by project and affected task, with a source and visible time zone. | A deadline change prompts review of relevant open issues, preserves the old value and leaves unrelated work unchanged. A missed cut-off remains visible after it passes. |
| PR-17 | The PM can assign, reassign, set due dates, apply agreed response and resolution targets and escalate to the HoD. Members can flag blockers or request reassignment. | The PM sees unassigned and overdue work, with warnings for approaching or missed targets. An escalation records impact, the decision needed and who will act. An HoD response returns to the PM without removing ownership. |
| PR-18 | **Should.** Let users follow a PM-published known issue and report that they are affected. | Affected users receive a private reference without seeing the source reports. If no notice is available, the ordinary form and PM grouping remain usable. |

**Priority policy for review.** The PM confirms P1 (critical), P2 (high), P3 (medium) or P4 (low). P1 applies when an essential task is blocked, the impact is serious and immediate, and users have no viable workaround. P2 covers substantial impairment, P3 routine disruption and P4 minor inconvenience. A confirmed P1 enters expedited handling immediately. The PM escalates to the HoD when a service deadline is threatened or the project lacks authority to resolve the issue. Escalation is an action alongside the work, so it cannot hide the current delivery stage.

### 6.4 Agile planning and execution

The proposed **Scrumban** approach combines a sprint goal, planning, review and retrospective, informed by the [Scrum Guide](https://scrumguides.org/scrum-guide.html), with continuous flow and explicit work-in-progress limits. This is a hybrid workflow using the four existing roles. The team can start with a configurable 14-day sprint, subject to D-04.

| ID | Product requirement | Acceptance evidence |
| --- | --- | --- |
| PR-19 | The PM orders the project backlog with the team. Members can refine expected outcomes, estimate relative effort in story points, split tasks and record dependencies. | Each item selected for routine work has an understood outcome and owner. Unresolved dependencies and missing estimates are visible. Subtasks do not create extra delivery credit. |
| PR-20 | The PM and team plan a sprint around one goal, dates, capacity and selected work. A work item belongs to at most one active sprint at a time. | Starting the sprint preserves its original selection and estimates. Planned demand can be compared with available team capacity. All later scope changes show a reason. |
| PR-21 | Provide consistent list and Kanban board views with work-in-progress (WIP) limits. | Staff can move authorized work by dragging or using a keyboard-accessible action. A limit prevents routine starts beyond capacity. Blocked work remains visible and counts toward WIP. |
| PR-22 | A PM can expedite a critical item at any time, including between sprints. | The PM records the reason, owner, WIP exception if needed and impact on existing work. During a sprint the addition is visible as unplanned. Outside a sprint it still counts toward project flow. |
| PR-23 | Members can mark a blocker, identify the next action, resume work and submit a resolution for PM review. | Rejection returns the item to active work with an explanation. Review and blocked time remain part of cycle time. The member can see who is expected to act. |
| PR-24 | At sprint close, review delivery against the goal, return unfinished items for replanning and record a retrospective action with an owner. | The closed sprint preserves planned, added, removed, completed and unfinished work. Carry-over retains its age and receives completion credit only when delivered. The next review can revisit the action. |

**What counts as done.** The normal board stages are Ready, In progress, In review, Awaiting delivery and Delivered. A blocker flags the current stage. PM acceptance moves work to Awaiting delivery when release is pending. An item is Delivered only when the agreed outcome is met, evidence is recorded, the PM has accepted it and the remedy is available to its intended audience. For internal work without a software release, PM acceptance of the usable result is delivery. A partially released fix remains in Awaiting delivery until it reaches its agreed audience. Individual retry invitations can start sooner for users who already have access. Waiting for a requester reply does not extend the work item's cycle time.

### 6.5 Delivery, recovery and project knowledge

| ID | Product requirement | Acceptance evidence |
| --- | --- | --- |
| PR-25 | Record what changed, who accepted it, when it became available and the affected audience. Include a release reference when relevant. | A PM can distinguish an approved fix waiting for release from a delivered remedy. A requester receives practical next steps without private release notes. |
| PR-26 | For each blocked task, ask the requester whether they can now complete it. The portal supports explicit success, continued failure and no response. | Success closes the ticket as verified. Failure reopens it for PM attention with prior context. No response stays unverified even if the ticket is later administratively closed. |
| PR-27 | Preserve outcome history across reminders, reopening, further delivery and optional feedback. | A failed retry can trigger an independent follow-up item. A later success updates the person's outcome while the original incident and closed sprint remain traceable. |
| PR-28 | Keep searchable project knowledge about symptoms, cause if known, resolution, affected versions and prevention decisions. | The PM can find a past remedy while reviewing a repeat incident. A team member can distinguish confirmed causes from open questions. Source conversations remain private. |
| PR-29 | **Should.** Allow the PM to publish and withdraw reviewed guidance for requesters. | Guidance contains no private evidence. Withdrawal removes obsolete advice from requester discovery without losing internal history. Direct replies remain the fallback. |

### 6.6 Reporting and product safeguards

| ID | Product requirement | Acceptance evidence |
| --- | --- | --- |
| PR-30 | Provide role-specific views of delivery, impact and recovery, with the measures in section 7. | The HoD sees project risks and decisions. The PM sees triage, workload, review and follow-up queues. Members see assignments and blockers. Requesters see only their own progress. |
| PR-31 | Show project, reporting period, units, count basis and missing data for each measure. | Authorized staff can reconcile totals with the underlying records they may view. Zero eligible cases displays “N/A”. A project with no history shows a clear empty state. |
| PR-32 | Preserve an accountable history of membership, assignment, priority, dates, grouping, scope changes, escalation, delivery, reopening and closure. | Authorized reviewers can identify who made a decision, when it happened, what changed and the stated reason where required. Correcting a decision preserves its earlier history. |
| PR-33 | Make the essential journeys usable on mobile and desktop, by keyboard and with assistive technology. Limit collection of personal details. | Users can submit, track and confirm outcomes without dragging, hearing audio or relying on colour alone. Errors identify the affected input. Intake warns against sharing passwords, one-time codes or unrelated sensitive documents. |
| PR-34 | **Should.** Provide filtered CSV or spreadsheet exports and extended quality reporting. | An export follows the user's access and active filters. Shared totals omit private text and attachments. The same core decisions remain available in the dashboard without a download. |

### 6.7 Future integration boundaries

These requirements describe future product intent. They do not commit the pilot to building integrations or supporting multiple connected applications.

| ID | Future capability | Behavior to preserve in the pilot |
| --- | --- | --- |
| PR-35 | **Future.** An application can embed the feedback SDK and supply permitted context with user awareness. | A ticket has a clear project and origin. A requester can report a problem without technical context. Portal and future embedded reports should follow the same ownership, privacy and recovery rules. |
| PR-36 | **Future.** An approved application can confirm that a specific blocked task succeeded. | Explicit requester confirmation works independently. A message sent, page viewed or ticket closed cannot establish success. Any future signal must distinguish task completion from an attempted retry. |
| PR-37 | **Future.** The HoD can investigate patterns around dependencies shared by several projects. | Each project's incident retains its owner and access boundaries. Project summaries remain useful with one project. No live correlation, shared identity matching or cross-project report visibility is assumed. |

## 7. Measurement and interpretation

### 7.1 Counting rules

- **Demand** counts private requester tickets. **Delivery** counts distinct work items. **Impact** counts distinct affected requesters within one incident. Report all three separately. For a shared incident, individual reports retain their original receipt times even if the PM links them later. An internal task has no affected requester unless a qualifying report is linked.
- Count one report per submission, one person per incident for impact and one delivery per completed top-level work item. Repeated reports from the same person about the same failure add no recovery cases. Grouping errors must be correctable.
- Records for a single blocked task are evaluated as one requester outcome within the incident. For a standalone failure, use its individual case. Across incidents, the same person may contribute more than one outcome. Label the combined total as cases.
- Preserve sprint-start estimates for planned work and use the estimate on admission for added work. Show unestimated items separately. Do not turn missing estimates into zero effort or compare points across teams.
- Show the selected period and project time zone. Distinguish elapsed time from any business-calendar targets agreed under D-03. Display counts with rates, flag incomplete observation windows and use “N/A” when the denominator is zero.

### 7.2 Service outcomes

| Measure | Definition and intended interpretation |
| --- | --- |
| Verified recovery rate, K-04 | Among eligible cases first offered a delivered remedy in the reporting period, use only those with a full seven-day observation window. Divide cases whose latest recovery outcome at day seven was confirmed success by all such cases, including failures and unanswered requests. |
| Recovery eligibility | A requester reported being unable to finish a specific task. The PM records eligibility and the task during triage. The measurement window starts when the remedy is both available and communicated to that requester. A second offer for the same case does not restart the window. Suggestions, internal work, withdrawn reports and information-only requests are excluded with a reason. |
| Outstanding impact | Show cases still awaiting a first remedy, awaiting a reply, reporting continued failure or closed without verification, grouped by incident and deadline. Cases awaiting a first remedy remain visible even though they have not entered K-04. |
| Verification time | Median elapsed time from first remedy offered to first confirmed success for verified cases. Show the verified case count and outstanding impact alongside it. |
| Deadline risk | Count active incidents threatening a recorded cut-off and the affected requesters per incident. Distinguish approaching, missed and recovered before deadline. A later recovery cannot erase a missed deadline. |
| Reopen rate | Share of eligible cases with at least one failed retry or accepted reopening within seven days of the first remedy, using the same mature cohort as K-04. A case may reopen and then recover in that window. |
| Grouping and recurrence | Grouping share is the fraction of reports linked to a confirmed shared incident. Recurrence is the fraction of confirmed incidents first opened in a period that the PM links to a previously delivered remedy for the same cause. New reports about an active incident are not recurrences. |

**Worked example.** In the eight-applicant case, assume the same outcomes at day seven. Verified recovery is 6 ÷ 8 = **75%** and the reopen rate is 1 ÷ 8 = **12.5%**. The other 12.5% did not reply. If the last requester confirms on day nine, the live view shows seven successes. The seven-day result remains 75%.

### 7.3 Flow and sprint measures

The definitions of WIP, throughput, work item age and cycle time follow [The Kanban Guide, May 2025](https://kanbanguides.org/the-kanban-guide/2025.5/). The product uses first entry into In progress as the start and Delivered as the finish. For work items, cancelled work leaves WIP and is reported separately, with no delivery credit.

| Measure | Definition | Question for the team |
| --- | --- | --- |
| WIP and work item age | Count started, unfinished items at a point in time. Age is elapsed time from first start to now for each item. | Which item needs help before we start another? |
| Throughput | Distinct work items delivered per period, including expedited items. | How much work actually reached delivery? |
| Cycle time | Median elapsed time from first start to delivery for items delivered in the period, including review, blocking and release waits. | Where is delivery slowing down? |
| Lead time | For completed work items, time from creation to delivery. Separately show time from requester submission to first remedy for qualifying reports. | Is the delay in intake, delivery or both? |
| Blocked time | Elapsed time spent blocked within the period, counting concurrent blockers on one item once. | Which dependency is consuming time? |
| Velocity | Sum of estimated points for distinct items delivered in the sprint and included in its scope at delivery. Split planned and added points. | What volume can this team reasonably plan? |
| Sprint predictability | Original planned points delivered by sprint end divided by original planned points. Removing work does not reduce the denominator. | How much of the initial plan held? |
| Added scope and unplanned work | Added scope is points admitted after start divided by original points. Unplanned delivery share is delivered points from added items divided by all delivered sprint points. Show removals and unestimated work separately. | How much changed and how much of the delivery came from interruptions? |
| Burndown and burnup | Show remaining in-scope points over time, and cumulative delivered points against total scope. Mark additions and removals explicitly. | Did remaining work fall because of delivery or a change in scope? |
| Defect escape rate, Should | For a release with agreed attribution and observation window, divide confirmed defects first found after release by all confirmed defects tied to that release, including pre-release findings. | Where would better pre-release checks help? |

**Worked sprint.** The team planned 60 points, added 12 and removed none. It delivered 48 planned points and 6 added points. Predictability is **80%**. Added scope is **20%**. Velocity is **54 points**. The unplanned share of delivered points is **11.1%**. The remaining **18 points** comprise 12 planned and 6 added. The number of requester tickets linked to this work has no effect on the calculation.

**Interpretation.** At sprint review, discuss the sprint goal, scope changes and user outcomes together. Use cycle time and throughput to improve team decisions. Story points are local estimates and cannot serve as individual performance scores, hours worked or a project ranking.

## 8. Acceptance scenarios

Use these scenarios in a product walkthrough with the four roles. They define observable results for the proposed pilot. The Software Requirements Specification (SRS) can expand the conditions for later verification.

| ID and requirements | Situation | Product acceptance outcome |
| --- | --- | --- |
| AC-01, PR-01 to PR-04 | The HoD replaces a PM during an active incident. A former member follows a saved link. | The successor sees the deadline, escalation and outstanding reviews. The former member cannot access the project through the link. Prior decisions still identify their original authors. |
| AC-02, PR-05 to PR-10 | A requester submits mixed Hindi-English feedback from a phone, retries after an interruption and receives a question. | One reference survives the retry. The requester can attach evidence, find the question and respond. A team-only note is absent from the conversation and notifications. |
| AC-03, PR-12 to PR-14 | Eight requesters report a shared failure. One sends a second report. A ninth person reports a different cause with a similar symptom. | The PM can group nine reports from eight people under one incident and keep the unrelated case separate. Correcting a mistaken link leaves all private histories intact. |
| AC-04, PR-15 to PR-17, PR-22 | A critical submission failure is confirmed near a cut-off while routine work is at its WIP limit. | The PM sees the risk, assigns an owner, records the exception and escalates. The team sees what changed in the sprint. The system leaves the official cut-off untouched. |
| AC-05, PR-19 to PR-24 | A planned item is blocked, fails review and remains undelivered at sprint close. | The team sees its full age, the blocker and reason for rework. The item earns no points in the first sprint and is available for replanning. The closed plan stays intact. |
| AC-06, PR-14, PR-25 to PR-27 | A fix passes review but has reached only part of the affected group. | Only people with access to the remedy receive retry instructions. Unserved cases remain visible. Failed retries reopen independently. The fully delivered work item earns credit once. |
| AC-07, PR-07, PR-26, PR-27, PR-30, PR-31 | Six of eight users succeed, one reports failure and one remains silent through day seven. | The PM sees 75% recovery, one failure and one unverified case. A later confirmation changes the live outcome without changing the seven-day observation. |
| AC-08, PR-12, PR-19, PR-24, PR-25, PR-28 | A feature suggestion is deferred. A repeat incident also prompts an internal maintenance task. | The requester receives a decision and reason. The separate maintenance task can finish without a requester. Neither creates a false recovery case. The PM finds the previous remedy and records a prevention decision at review. |
| AC-09, PR-20, PR-24, PR-30 to PR-33 | The PM reviews the worked sprint in section 7.3 with a keyboard. The HoD checks the same project and period. | The team can explain 54 delivered points, 80% predictability and 18 remaining points. The HoD sees consistent authorized totals without a member leaderboard or private evidence. |

### Outcome coverage

| Goal | Pilot indicator | Key product requirements | Walkthrough |
| --- | --- | --- | --- |
| G-01, accessible reporting | K-01 | PR-04 to PR-10, PR-33 | AC-01, AC-02, AC-09 |
| G-02, deadline response | K-02 | PR-12 to PR-17, PR-22 | AC-03, AC-04 |
| G-03, predictable delivery | K-03 | PR-19 to PR-24, PR-30 to PR-32 | AC-04, AC-05, AC-09 |
| G-04, individual recovery | K-04 | PR-14, PR-25 to PR-27, PR-30, PR-31 | AC-06, AC-07 |
| G-05, prevention and learning | K-05 | PR-13, PR-24, PR-28, PR-32 | AC-03, AC-08 |

### Pilot readiness

Before live use, the proposed reviewers should confirm the following.

- **HoD and PM** agree on one project, one authoritative intake route, eligible users, service deadlines and escalation coverage.
- **PM and team** demonstrate the Must requirements, including a complete internal task, a shared interruption, a failed retry, a no-response case and sprint carry-over.
- **Representative requesters** complete the reporting and follow-up journeys in the supported languages and identify any blocking accessibility issue.
- **Designated NIC reviewers** confirm the applicable access, privacy, retention, accessibility and operational requirements. No production approval or regulatory certification is implied by this document.
- **PM** reconciles the worked examples with the dashboard and can identify eligible users still awaiting a first remedy. Record outstanding gaps, owners and the decision to proceed or hold.

Review the pilot scorecard after the agreed observation period. The HoD and PM should record whether to continue, adjust or pause, with reasons. Investigate each missed target before expanding the pilot.

## 9. Pilot decisions and risks

### 9.1 Open decisions

The following decisions need confirmation. People consulted on policy do not receive additional application roles.

| ID | Decision and proposed starting point | Who should confirm and when |
| --- | --- | --- |
| D-01 | Select the pilot application and sponsoring division. Establish which reports belong in this project and which stay with the existing Service Desk. | HoD and PM before confirming pilot scope |
| D-02 | Identify eligible requesters and the approved sign-in and account support process. Start with authenticated participants. Anonymous reporting is undecided. | HoD and identity owner before onboarding |
| D-03 | Agree on severity examples, service targets, due-date reminders, business hours, deadline sources, escalation coverage and who acts if the PM is unavailable. | PM, HoD and service owner before live triage |
| D-04 | Choose sprint length, team capacity convention, WIP limits, estimation practice and handling of expedited work. Start with 14 days if suitable. | PM and project team before the first sprint |
| D-05 | Define eligibility for each blocked task, retry language, reminders and any administrative closure or reopening window. Default to leaving unanswered cases visible and unverified. | PM and requester representatives before live follow-up |
| D-06 | Approve permitted attachments, evidence retention, audio handling, accessibility expectations, external communications and reporting visibility. Keep optional channels off until approved. | Designated NIC reviewers before enabling the relevant capability |
| D-07 | Agree on targets, sample adequacy, baseline period, time zone and recovery observation window. The seven-day measurement window is independent of any closure timer. | HoD and PM before baseline collection |
| D-08 | Decide whether voice feedback, public guidance, known-issue discovery, export and defect attribution are needed for this pilot. | PM and HoD during scope review |

### 9.2 Risks and responses

| Risk | Early signal | Proposed response and owner |
| --- | --- | --- |
| Competing intake channels | The same requester must repeat a complaint in two portals. | PM clarifies routing with the existing service owner under D-01. |
| Incorrect grouping | A linked user still fails while others recover. | PM rechecks the common cause, separates cases where needed and corrects the affected count. |
| An apparent improvement hides unmet need | Recovery rises while more users wait for a first remedy. | HoD reviews outstanding impact and exclusions alongside K-04. |
| Urgency displaces routine work | Frequent WIP exceptions coincide with missed sprint goals. | PM and team review P1 decisions and reserve appropriate support capacity during planning. |
| Release or review becomes a bottleneck | Accepted items accumulate while users cannot retry. | PM escalates the release dependency and publishes a truthful status update. |
| Sensitive information crosses audiences | A private report appears in public guidance, a shared update or export. | PM stops the affected sharing path, initiates the approved incident process and reviews access before resuming. |
| Pilot numbers are too small | A single case changes the reported rate substantially. | HoD reviews raw case outcomes, extends observation and avoids cross-project conclusions. |

## 10. Document ownership and change control

This PRD owns the product intent, user outcomes, scope, decision rights, priority and business meaning of success. Each future document has a distinct responsibility. Only the PRD is issued here.

| Document | Owns | Relationship to this PRD |
| --- | --- | --- |
| Product Requirements Document (PRD) | User problems, product goals, priorities, outcome definitions, business decisions and acceptance scenarios | Maintains the product baseline after approval. |
| Software Requirements Specification (SRS) | Precise functional behavior, state transitions, validations, permission rules, measurable quality requirements and exceptions | Maps system requirements to PR identifiers and preserves the agreed business meaning. |
| High-Level Design (HLD) | Architecture, system boundaries, major components, responsibilities and integration strategy | Explains how the approved requirements can be supported and records technical trade-offs. |
| Low-Level Design (LLD) | Detailed component interactions, algorithms, implementation choices and failure handling | Refines the HLD and SRS without changing user-facing policy. |
| Entity-relationship diagram (ERD) and database schema | Data relationships, keys, constraints, storage representation and integrity rules | Represents the agreed distinction between reports, delivery and recovery. |
| Application programming interface (API) specification | Interface operations, authorization contract, request and response formats, errors and versioning | Expresses approved capabilities consistently for clients and future integrations. |
| Product roadmap and backlog | Delivery sequence, releases, epics, stories, dependencies, estimates and implementation priorities | Schedules approved outcomes and links work to PR identifiers. It owns the build plan. |

### Maintaining alignment

1. Keep requirement IDs stable. If a requirement is retired, retain its reference and record the reason. Assign a new ID to a distinct new outcome.
2. Reference the PRD version and relevant requirement IDs in downstream documents. For example, work on PR-26 must preserve individual verification, independent reopening and the treatment of silence.
3. When a proposed implementation changes product scope, user rights or how a metric is counted, the PM records the proposed change, impact and affected references for review. Resolve the product decision with the HoD before changing the baseline.
4. Record approved revisions with date, decision owner, affected IDs and a concise reason. Update dependent documents together. A technical detail may change within its owning document when the agreed product outcome is unchanged.
5. If definitions conflict, flag the discrepancy and consult the owner of the relevant decision. Keep unresolved assumptions visible until the responsible reviewers agree.
