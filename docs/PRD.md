# Project-Based Ticket Management System

**Product Requirements Document (PRD)**

NIC-PTM-PRD v0.2, 29 December 2026. Draft for review.

**Decision requested.** Agree on the scope and success measures for a one-project pilot. The proposed sponsor is the Head of Division (HoD). The project manager (PM) maintains this brief. The application, named owners and launch date remain open.

[Problem](#1-problem-and-opportunity) · [Users](#2-users) · [Goals](#3-goals-and-success-measures) · [Scope](#4-pilot-scope) · [Journey](#5-user-journey) · [Features](#6-product-requirements) · [Decisions](#7-risks-and-open-decisions) · [Acceptance](#8-pilot-acceptance)

## 1. Problem and opportunity

A user who cannot submit a form needs to know when to try again. The project team needs to know how many people are affected and whether to interrupt planned work. After release, the PM needs to know who still needs help.

**Product promise.** Give each person a private ticket. Let the team group reports around a common fix, balance it against sprint commitments and verify the outcome with each affected person.

Imagine eight applicants blocked two hours before a deadline. The team releases one fix. Six applicants succeed, one still fails and one has yet to reply. The PM sees one delivery, six confirmed recoveries and two people needing follow-up.

The pilot will test three assumptions using actual reports and sprint reviews.

- Several reports about one failure can lead to duplicate assignments.
- Interruptions can obscure why a sprint missed its goal.
- Users can remain blocked after a fix goes live.

The project has no measured baseline yet.

## 2. Users

The National Informatics Centre (NIC) is the intended setting. One division oversees projects. Each active project has one PM and a team. “Requester” and “User” describe the same role. A person's responsibilities can differ by project.

| User | What they need to accomplish |
| --- | --- |
| Requester/User | Report a problem without knowing the team structure, follow a private conversation and say whether the solution worked. |
| Project team member | Understand the next task, investigate the issue, flag a blocker and submit evidence. Developers, testers and support staff share this role. |
| Project manager | Decide urgency, assign work, manage sprints, approve delivery and follow up with affected people. |
| Head of Division | Appoint PMs, spot project risks and act on decisions beyond the team's authority. |

## 3. Goals and success measures

**Primary measure.** A recovery is verified when the requester confirms that the previously blocked task succeeded. A closed ticket or message receipt alone cannot establish that outcome.

Each goal has a proposed pilot indicator. The targets require stakeholder review.

| Goal | Indicator | Proposed target |
| --- | --- | --- |
| G-01. Make reporting easy | K-01. Participants submit, track and answer a retry request without help. | At least 80% of 10 or more participants |
| G-02. Protect deadlines | K-02. Critical incidents reported before a cut-off have an owner and a response or escalation before it. | 100% |
| G-03. Explain sprint results | K-03. Completed sprints retain their plan, reasons for changes and goal outcome. | 100% |
| G-04. Restore task completion | K-04. Eligible cases have confirmed success at the end of the proposed seven-day period after the first remedy offer. | At least 80% |
| G-05. Learn from repeat failures | K-05. Repeat incidents receive a review of the earlier fix and a prevention decision by the next sprint review. | At least 90% |

The PM and HoD should compare two baseline sprints with the next two comparable sprints. Evaluate K-01 separately across access needs. Review counts, failed retries, unanswered invitations and users still waiting for a remedy alongside K-04. Extend observation if a few cases dominate the result.

## 4. Pilot scope

**Must.** One project can receive feedback through a portal and deliver work through an internal workspace. It needs no integration with another application. The core covers the four roles, ticket handling, incident response, Agile planning, recovery, knowledge and reporting.

**Should.** Voice feedback, known issues, published guidance, filtered exports and defect reporting are optional for the pilot. The text and dashboard journeys work independently.

**Future.** Preserve a path to embedded feedback, approved application success signals and shared-dependency analysis. All three are deferred.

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

**Blocked task.** Ask each person to retry as soon as the remedy reaches them. Failure returns that person's ticket to the PM. Silence stays unverified. The team gets one delivery credit when the full intended audience has access.

**Suggestion.** Communicate acceptance, deferral or refusal with a reason. A backlog entry promises no release date. An internal task with no affected requester ends at delivery.

## 6. Product requirements

Each capability is **Must** unless marked **Should** or **Future**. The original identifiers link to the [Software Requirements Specification](SRS.md).

### Projects and access

- **PR-01** The HoD can create, edit and archive projects without losing outstanding work.
- **PR-02** Changes in management and team membership preserve ownership and history.
- **PR-03** Users can sign in, recover access and sign out with project-specific privileges.
- **PR-04** Requesters see only their own reports. Staff see authorized information.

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

The proposed Scrumban approach combines a sprint goal with continuous handling of urgent work. Sprint length and work-in-progress (WIP) limits remain configurable.

- **PR-19** The team can refine an ordered backlog, estimate work, split tasks and identify dependencies.
- **PR-20** Each sprint has a goal, capacity and an original plan for comparison.
- **PR-21** List and Kanban views show the same work and limit how much the team starts.
- **PR-22** The PM can expedite critical work and explain its effect on planned commitments.
- **PR-23** Members can flag blockers and submit evidence. The PM can accept or return the work.
- **PR-24** Reviews preserve delivered work, carry-over and an improvement with an assigned owner for the next sprint.

### Recovery and learning

- **PR-25** The team can distinguish an accepted change from a remedy users can access.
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
| D-02 | Eligible requester provisioning, sign-in methods and account recovery; the application uses Better Auth with PostgreSQL-backed sessions | HoD and identity owner |
| D-03 | Severity, service targets, calendar, deadlines and escalation cover | PM, HoD and service owner |
| D-04 | Sprint length, capacity, estimates, work limits and exceptions | PM and team |
| D-05 | Verification eligibility, reminders, closure and reopening | PM and requesters |
| D-06 | Evidence access, retention, recording, accessibility and approved channels | Designated reviewers |
| D-07 | Targets, sample, time zone and observation window | HoD and PM |
| D-08 | Optional features needed in the pilot | HoD and PM |

## 8. Pilot acceptance

Demonstrate these outcomes with the four roles before live use.

- **AC-01** A PM change preserves responsibility and removes obsolete access.
- **AC-02** A mobile user can submit English-language feedback after an interruption.
- **AC-03** Several reports can share a fix while conversations stay private.
- **AC-04** A critical incident can interrupt work without erasing the sprint plan.
- **AC-05** Delayed work retains its age and earns credit once.
- **AC-06** A partial release lets eligible users retry while others remain visible.
- **AC-07** A late response updates live progress without rewriting an earlier measurement.
- **AC-08** The PM can distinguish a suggestion, a repeat incident and an internal task.
- **AC-09** The PM and HoD can reconcile sprint results using accessible views.

Resolve applicable decisions and complete the required reviews before onboarding. After the observation period, record whether to continue, adjust or pause and why.

*Format references* — [Atlassian product requirements template](https://www.atlassian.com/software/confluence/templates/product-requirements) and [Aha! Agile PRD guidance](https://www.aha.io/roadmapping/guide/requirements-management/what-is-a-good-product-requirements-document-template).
