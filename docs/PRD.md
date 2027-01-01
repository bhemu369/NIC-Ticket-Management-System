# Project-Based Ticket Management System

**Product Requirements Document (PRD)**

NIC-PTM-PRD v0.5 · 31 December 2026 · Draft for stakeholder review

**Decision requested:** Approve the one-project pilot scope and success measures. Proposed sponsor: Head of Division (HoD); brief maintained by the project manager (PM). Hunar Punjab and its proposed HoD/sponsor and PM are recorded in the [PB-02 decision record](verification/PB-02-DECISION-RECORD.md); formal approval and launch date remain open. This revision clarifies membership and delivery outcomes.

[Problem](#1-problem-and-opportunity) · [Users](#2-users) · [Goals](#3-goals-and-success-measures) · [Scope](#4-pilot-scope) · [Journey](#5-user-journey) · [Features](#6-product-requirements) · [Decisions](#7-risks-and-open-decisions) · [Acceptance](#8-pilot-acceptance)

## 1. Problem and opportunity

A user blocked by an application issue needs a clear next step. The project team needs to understand affected users, decide whether to interrupt planned work and learn who still needs help after release.

**Product promise:** One private ticket per report, one shared fix for related reports, Agile delivery tracking and individual recovery confirmation.

### Product differentiators

| Problem | Product approach | Benefit |
| --- | --- | --- |
| Multiple users report the same issue | Keep private tickets but group related reports around one incident and its shared work. | Less duplicate investigation; each reporter retains a separate conversation. |
| Urgent support work interrupts a sprint | Track changes to the original sprint plan and their reasons. | The PM can explain delivery delays instead of hiding scope changes. |
| A release is complete but users may still be blocked | Ask affected users to retry and record their individual outcomes. | The PM sees which users still need help. |
| The same failure returns | Connect a new repeat incident to previous remedies and prevention decisions. | The team can learn from past fixes. |

**Example:** Eight applicants report the same failed submission. The team delivers one fix; six applicants confirm success, one still fails and one does not respond. The team gets credit for one delivery, but two applicants still need follow-up.

These benefits are hypotheses to validate during the pilot. No measured baseline exists yet.

## 2. Users

The product follows the agreed project-level structure of the National Informatics Centre (NIC): one Head of Division (HoD) oversees one or more projects, each active project has one project manager (PM), and the PM coordinates that project's team.

The requester is outside this management hierarchy: they interact with the project through their own feedback and tickets. A staff member can also use the requester view for a personal report. Responsibilities may differ by project.

| User | What they need to accomplish |
| --- | --- |
| Requester/User | Report a problem without knowing the team structure, follow a private conversation and say whether the solution worked. |
| Admin | Set up HoD, PM and team-member accounts with the right division/project scope. A trusted system owner manually sets up the first Admin account; Admins cannot create other Admin accounts. |
| Project team member | Understand the next task, investigate the issue, flag a blocker and submit evidence. Developers, testers and support staff share this role. |
| Project manager | Decide urgency, assign work, manage sprints, approve delivery and follow up with affected people. |
| Head of Division | Appoint PMs, spot project risks and act on decisions beyond the team's authority. |

## 3. Goals and success measures

**Primary measure.** A recovery is verified when the requester confirms that the previously blocked task succeeded. A closed ticket or message receipt alone cannot establish that outcome.

The indicators and targets below are proposed for stakeholder approval.

| Goal | Indicator | Proposed target |
| --- | --- | --- |
| G-01. Make reporting easy | K-01. Participants submit, track and answer a retry request without help. | At least 80% of 10 or more participants |
| G-02. Protect deadlines | K-02. Critical incidents reported before a cut-off have an owner and a response or escalation before it. | 100% |
| G-03. Explain sprint results | K-03. Completed sprints retain their plan, reasons for changes and goal outcome. | 100% |
| G-04. Restore task completion | K-04. Eligible cases have confirmed success at the end of the proposed seven-day period after the first remedy offer. | At least 80% |
| G-05. Learn from repeat failures | K-05. Repeat incidents receive a review of the earlier fix and a prevention decision by the next sprint review. | At least 90% |

### Pilot evaluation

The PM and HoD should compare two baseline sprints with the next two comparable sprints. Evaluate K-01 separately across access needs. Review counts, failed retries, unanswered invitations and users still waiting for a remedy alongside K-04. Extend observation if a few cases dominate the result.

These are product success measures; the exact calculation rules are in [SRS §4](SRS.md#4-logical-data-and-reporting).

## 4. Pilot scope

**Must:** One-project pilot with requester portal, internal workspace, five roles (requester/user, team member, PM, HoD and Admin), ticket handling, incident response, Agile planning, recovery, knowledge and reporting. A requester can create an account using Google sign-in or email/password; no NIC email/domain restriction applies. Admin sets up HoD, PM and team-member accounts with division/project scope. A PM can add team members to their own project. The HoD remains responsible for officially appointing a PM to a project. No external application integration required.

**Should:** Voice feedback, known issues, published guidance, filtered exports and defect reporting. Core text intake and dashboards work without them.

**Future:** Embedded feedback SDK, approved application success signals and shared-dependency analysis; design for extension only.

**Out of scope.** Multi-tenancy, billing, the full NIC administrative hierarchy, AI-assisted ticket intelligence, automatic translation, employee rankings, enterprise asset management and changing official deadlines. Replacing, migrating or integrating the [NIC Service Desk](https://servicedesk.nic.in/) requires a separate decision.

## 5. User journey

```mermaid
flowchart TD
    A[Requester sends feedback] --> B{PM reviews}
    B -->|More detail needed| C[Ask the requester]
    C --> B
    B -->|Answer or decision| D[Explain the outcome]
    B -->|Project work| E[Link or create work]
    F[Internal task] --> E
    E --> G[Plan or expedite]
    G --> H[Team works and PM reviews]
    H --> I[Confirm availability]
    I --> J[Notify affected requesters]
```

### How different requests finish

| Request | Expected outcome |
| --- | --- |
| A user cannot complete a task | Ask each person to retry as soon as the remedy reaches them. Failure returns that person's ticket to the PM; silence stays unverified. The team receives one delivery credit when the full intended audience has access. |
| A user suggests an improvement | Communicate acceptance, deferral or refusal with a reason. A backlog entry promises no release date. |
| A user needs information | Provide a clear answer and explain the conclusion. |
| The team creates internal maintenance work | Plan and deliver the work without requiring a customer report or recovery confirmation. |

## 6. Product requirements

Each capability is **Must** unless marked **Should** or **Future**. Detailed software requirements and acceptance mapping: [SRS](SRS.md#appendix-a-traceability).

### Projects and access

- **PR-01** The HoD can create, edit and archive projects without losing outstanding work.
- **PR-02** A PM can add a team member to their project and grant access immediately. Changes in management and team membership preserve ownership and history.
- **PR-03** A requester can create an account using Google sign-in or email/password without a NIC email/domain restriction. Email/password signup does not require email verification. An Admin can set up HoD, PM and team-member accounts with division/project scope. A PM can add team members to their own project. The HoD appoints the PM to a project. Users can sign in, recover access and sign out with project-specific privileges.
- **PR-04** Requesters see only their own reports and files. HoD, PM and team members can see attached files in projects they are authorized for; only the managing PM can see private ticket details and conversations.

### Reporting and collaboration

- **PR-05** Requesters can report bugs, complaints, incidents, support needs and suggestions, including features and improvements.
- **PR-06** English-language reports support optional evidence and safe retries.
- **PR-07** Requesters can track a reference, reply, request reopening and rate the outcome.
- **PR-08** Staff can create, edit, find and filter internal work.
- **PR-09** Staff can distinguish private notes from replies and collaborate using files, mentions and watchers.
- **PR-10** Each person can find outstanding actions even after missing an in-app notice.
- **PR-11** *Should.* Requesters can review and control voice feedback before submission.

### Triage and critical incidents

- **PR-12** The PM can clarify, answer, accept, defer, redirect or decline a report and explain the next step.
- **PR-13** The PM can review duplicate suggestions and undo incorrect links.
- **PR-14** One incident can coordinate a shared fix and private updates to affected people.
- **PR-15** The PM can judge priority using impact, criticality, workarounds and time remaining.
- **PR-16** The PM can track approved business deadlines and see which incidents threaten them.
- **PR-17** The PM can assign work, monitor service targets and escalate decisions to the HoD.
- **PR-18** *Should.* Requesters can follow a known issue or privately report that it affects them.

### Agile delivery

The proposed approach is **Scrumban**: plan a sprint goal and a manageable amount of work, then use a Kanban board to track the actual work in progress. Urgent confirmed incidents can interrupt the plan without erasing what the team originally committed to.

The sprint review should help the PM answer: What did we deliver? What was added after planning? What is blocked or carried forward, and why? Sprint length and work-in-progress (WIP) limits remain configurable.

- **PR-19** The team can refine an ordered backlog, estimate work, split tasks and identify dependencies.
- **PR-20** Each sprint has a goal, capacity and an original plan for comparison.
- **PR-21** List and Kanban views show the same work and limit how much the team starts.
- **PR-22** The PM can expedite critical work and explain its effect on planned commitments.
- **PR-23** Members can flag blockers and submit evidence. The PM can accept or return the work.
- **PR-24** Reviews preserve delivered work, carry-over and an improvement with an assigned owner for the next sprint.

### Recovery and learning

- **PR-25** The team can distinguish an accepted change from a remedy users can access. Helping someone identified after delivery preserves the original delivery credit.
- **PR-26** Each affected person can confirm success or continued failure. Unanswered cases stay visible.
- **PR-27** Reopening and later responses preserve previous attempts and delivery history.
- **PR-28** Teams can find previous remedies, confirmed causes and prevention decisions.
- **PR-29** *Should.* The PM can publish and withdraw reviewed guidance without exposing private reports.

### Reporting and safeguards

- **PR-30** Each role sees the delivery, risk and follow-up information needed for its decisions.
- **PR-31** Reports distinguish demand, impact and delivery. Readers can interpret missing data.
- **PR-32** Authorized reviewers can reconstruct important decisions and corrections.
- **PR-33** Essential journeys work on mobile and desktop, with keyboards and assistive technology. Intake limits sensitive information.
- **PR-34** *Should.* Authorized users can export filtered results and review defects found after release.

### Future capabilities

- **PR-35** *Future.* An embedded feedback software development kit (SDK) can use the same project and privacy rules.
- **PR-36** *Future.* Approved application feedback can confirm successful task completion.
- **PR-37** *Future.* The HoD can investigate shared failures while projects retain ownership.

## 7. Risks and open decisions

Review duplicate intake, incorrect grouping, hidden unmet demand and recurring interruptions during sprint reviews. If private information reaches an unintended audience, pause expansion and use the approved incident process.

| Decision | Agreement needed | Proposed participants |
| --- | --- | --- |
| D-01 | Pilot project, intake route and relationship with the existing desk | HoD and PM |
| D-02 | Requester Google sign-in, Admin provisioning of staff accounts, sign-in methods and account recovery | HoD and identity owner |
| D-03 | Severity, service targets, calendar, deadlines and escalation cover | PM, HoD and service owner |
| D-04 | Sprint length, capacity, estimates, work limits and exceptions | PM and team |
| D-05 | Verification eligibility, reminders, closure and reopening | PM and requesters |
| D-06 | Evidence access, retention, recording, accessibility and approved channels | Designated reviewers |
| D-07 | Targets, sample, time zone and observation window | HoD and PM |
| D-08 | Optional features needed in the pilot | HoD and PM |

## 8. Pilot acceptance

Demonstrate these outcomes with the five roles before live use.

- **AC-01** A PM can add an eligible team member and grant access immediately. Removal revokes access, and a PM change preserves responsibility and removes obsolete access.
- **AC-02** A mobile user can submit English-language feedback after an interruption.
- **AC-03** Several reports can share a fix while conversations stay private.
- **AC-04** A critical incident can interrupt work without erasing the sprint plan.
- **AC-05** Delayed work retains its age and earns credit once.
- **AC-06** A partial release lets eligible users retry while others remain visible.
- **AC-07** A late response updates live progress without rewriting an earlier measurement.
- **AC-08** The PM can distinguish a suggestion, a repeat incident and an internal task.
- **AC-09** The PM and HoD can reconcile sprint results using accessible views.
- **AC-10** A requester can create an account with Google sign-in or email/password without a NIC email/domain restriction, and email/password signup does not require email verification. A trusted system owner sets up the first Admin. An Admin can set up HoD, PM and team-member accounts with the intended scope; PMs can add team members only to projects they manage. HoD appointment of a PM remains a separate action. Admin cannot create another Admin or access project tickets through the Admin role.

Resolve pilot decisions and required reviews before onboarding. After the observation period, decide whether to continue, adjust or pause, with reasons.

*Format references* — [Atlassian product requirements template](https://www.atlassian.com/software/confluence/templates/product-requirements) and [Aha! Agile PRD guidance](https://www.aha.io/roadmapping/guide/requirements-management/what-is-a-good-product-requirements-document-template).
