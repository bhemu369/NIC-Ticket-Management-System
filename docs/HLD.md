# Project-Based Ticket Management System

**High-Level Design (HLD)** · NIC-PTM-HLD v0.2 · 30 December 2026 · Draft for engineering review

**Baseline** — [PRD v0.2](PRD.md) and [SRS v0.2](SRS.md) · **Scope** — One National Informatics Centre (NIC) division, starting with one project

[Overview](#1-architecture-overview) · [Context](#2-system-context) · [Deployment](#3-containers-and-deployment) · [Modules](#4-module-ownership) · [Flows](#5-critical-flows) · [Protection](#6-access-and-data-protection) · [Operations](#7-reliability-and-operations) · [Review](#8-decisions-and-review)

## 1. Architecture overview

**Proposed design.** Build a modular monolith around the existing Next.js and TypeScript application. The web application and background worker share business modules. Both use [Drizzle ORM](#accepted-data-access-decision) to access business records, history and pending tasks in PostgreSQL 17. A private file store holds evidence.

**A ticket, a fix and a recovery have different owners.** Eight people may report the same failure. The team delivers one fix. If six people confirm success, the project manager still sees two people needing follow-up. Each conversation stays private.

Related changes commit together. A delayed alert cannot hide an outstanding action. Sharing one database simplifies these guarantees but makes reporting load a risk to intake.

| Reviewer | Question this design answers | View |
| --- | --- | --- |
| Project manager (PM) and Head of Division (HoD) | Who owns a decision, and which outcomes count? | [Modules](#4-module-ownership) and [flows](#5-critical-flows) |
| Engineers and testers | Where do we enforce a rule when requests race or repeat? | [Deployment](#3-containers-and-deployment) and [flows](#5-critical-flows) |
| Security and operations reviewers | What crosses each boundary, and what survives a failure? | [Protection](#6-access-and-data-protection) and [operations](#7-reliability-and-operations) |

**Document boundary.** The PRD defines scope and outcomes. The SRS defines behavior, permissions, calculations and checks. This HLD assigns responsibilities to components. Algorithms belong in the LLD, data relationships and storage definitions in the ERD and schema, request formats in the API specification, and delivery sequencing in the roadmap. Resolve any behavioral discrepancy in the source document first.

## 2. System context

```mermaid
flowchart TD
    R["Requester/User"] -->|Feedback and outcomes| T["Ticket management system"]
    M["Project manager"] -->|Triage and approval| T
    E["Team member"] -->|Work and evidence| T
    H["Head of Division"] -->|Oversight and decisions| T
    T -->|Authentication and sessions| I["Better Auth in the application"]
    T -->|Private replies| R
```

A project is the unit of ownership and access within the division. People can hold different roles across projects. The requester portal and staff workspace share one application. The application runs Better Auth and stores its users and sessions in PostgreSQL. Requester provisioning, sign-in methods and account recovery follow the approved D-02 policy. A staff member filing a personal report uses the requester view.

The pilot needs no connection to another project application. The portal can show approved guidance for the existing NIC Service Desk. It does not forward tickets or exchange records with that desk. The system records business cut-offs from approved sources. Authority over the official date stays outside the system.

**Future compatibility.** A future feedback SDK can call the same intake module. Retain each report's origin and each confirmation's source. Only explicit requester feedback verifies pilot recovery. Cross-project identity matching, dependency correlation and automated success feeds remain deferred. Multi-tenancy and AI-assisted ticket intelligence are outside scope.

## 3. Containers and deployment

Arrows show who initiates a request. The web process and worker share business modules and follow one release cycle.

```mermaid
flowchart TD
    B["Browser"] -->|HTTPS| G["Reverse proxy"]
    G -->|Route requests| W["Next.js web application with Better Auth"]
    W -->|Read and commit business and auth records via Drizzle ORM| D[("PostgreSQL 17")]
    W -->|Upload and retrieve authorized files| F[("Private ticket-evidence bucket")]
    J["Background worker"] -->|Process jobs via Drizzle ORM| D
    J -->|Validate pending files| F
```

- **Entry point.** The reverse proxy handles transport security, request limits and routing. It forwards browser requests only to the web application, which serves both interfaces and checks authorization.
- **Application tier.** Web instances share durable session and business state. A separately supervised worker processes notices, time-based checks, file validation and report updates. It has no public listener. Each job runs with the permissions needed for its purpose.
- **Data tier.** The application and worker reach private storage through restricted connections. PostgreSQL is authoritative for ownership, visibility, release history and commitments; Better Auth users and sessions are stored in the same database. PostgreSQL stores file metadata and ownership references, while one private `ticket-evidence` bucket per environment stores file contents. Files remain inaccessible until the application authorizes retrieval. Backups remain available if the primary environment fails.

**Proposed pilot placement.** Use an approved hosting environment with separate production and test data, credentials and file storage. Provision one private bucket named `ticket-evidence` in each environment; keep quarantine and released evidence in the same bucket under server-generated object keys. Do not share a bucket across production and test. To support the availability target, run multiple web instances behind a health-checked entry point and maintain a database standby. Hosting, failover facilities and capacity remain open for operational review. The pilot needs no separate message broker or search cluster.

## 4. Module ownership

Each module owns changes to its records. An application service coordinates decisions that span modules in a single database transaction. Reporting reads authorized records and cannot change operational state.

| Module | Owns | SRS source |
| --- | --- | --- |
| Access and projects | Session checks, project status, membership, PM transfer and handover | [§3.1](SRS.md#31-sign-in-and-project-ownership) |
| Tickets and conversations | Submission receipts, clarifications, private messages, staff notes, file permissions and dispositions | [§3.2–3.4](SRS.md#32-report-submission) |
| Incidents and priority | Confirmed links, eligibility decisions, deadline risk, service clocks and escalations | [§3.5](SRS.md#35-incident-grouping-and-priority) |
| Planning and delivery | Backlog, sprint baseline, scope changes, work in progress (WIP), review, release audience and delivery credit | [§3.6–3.7](SRS.md#36-backlog-sprints-and-board) |
| Recovery and knowledge | Per-person cases, offers, outcomes, repeat causes, prevention reviews and guidance | [§3.8](SRS.md#38-recovery-and-learning) |
| Reporting | Authorized summaries, measurement boundaries, published revisions and optional exports | [§4](SRS.md#4-logical-data-and-reporting) |

**Shared responsibilities.** Each module records important changes with the actor, time, project, reference and applicable reason. It also records outstanding actions. The worker delivers alerts about those actions. A person's action queue comes from current obligations, so reading or losing an alert cannot complete an action.

**Optional capabilities.** Voice, known issues, published guidance, exports and defect escape reporting stay independently disabled until selected under D-08 and approved where applicable. Text intake, direct replies, internal knowledge and essential dashboards remain usable.

## 5. Critical flows

### 5.1 Submit once across an interrupted connection

The portal preserves safe draft content for the signed-in requester. A retry keeps the same submission identifier. A deliberate second report gets a new one. The server checks current project eligibility for new intake and access rights before returning any receipt.

```mermaid
sequenceDiagram
    participant R as Portal
    participant W as Web application
    participant D as Database
    participant J as Worker
    R->>W: Submit feedback
    W->>D: Save ticket, history, triage action and alert task
    D-->>W: Commit with receipt
    par Receipt delivery
        alt Reply reaches requester
            W-->>R: Show receipt and next step
        else Connection interrupted
            R->>W: Reconcile the same attempt
            W->>D: Look up authorized receipt
            D-->>W: Return original receipt
            W-->>R: Show the same reference
        end
    and Independent notice
        J->>D: Process pending alert after commit
    end
```

If the commit is uncertain, keep the draft and reconcile before retrying. Concurrent copies resolve to one receipt. A failed attachment can be supplied later.

**Consistency rule.** Confirm a change only after its state, history and any new obligations commit together. Read the latest committed state for confirmations, access checks and work queues. Reject a stale decision with a refresh prompt.

### 5.2 Link reports to a shared fix

The incidents module suggests same-project matches and shows the matching evidence. Only the PM can confirm or reverse a link, with a reason. That transaction reconciles cases and next actions. Each ticket keeps its receipt, conversation and service clock.

One recovery case tracks one person's blocked task within an incident. Repeat reports for that case share its outcome. Separating a report restores an independent next action and never transfers someone else's success. The PM approves each shared update and its audience. The application creates separate private messages.

### 5.3 Admit urgent work without changing the sprint baseline

The list and board use the same work records. The planning module checks dependencies, blockers, assignment and project-wide WIP together at the point of change. It serializes competing starts for the last slot. A filter cannot hide a started item from this check.

At capacity, a new start requires a recorded PM-approved P1 exception. The PM records the owner and effect on commitments. Sprint start freezes selection and estimates. Escalating planned work preserves its original points. New admissions count separately. Between sprints, work contributes to project flow only. Rework, blocks and carry-over preserve the first start. Closing a sprint retains the baseline, changes and result.

Under the proposed clock policy, service targets use the project calendar and original receipt. The worker checks approaching and missed targets, including those missed during downtime. It evaluates official cut-offs separately. Escalation creates a decision for the HoD without changing delivery stage. Missing target policies appear as unconfigured.

### 5.4 Release in stages and verify each outcome

```mermaid
flowchart TD
    A["PM confirms availability"] --> B{"Full audience reached?"}
    B -->|No| C["Keep awaiting delivery"]
    B -->|Yes| D["Credit delivery once"]
    A --> E{"Remedy available to this person?"}
    E -->|No| F["Keep waiting for remedy"]
    E -->|Yes| G["Publish private retry instructions"]
    G --> H{"Requester outcome"}
    H -->|Success| I["Verify this case"]
    H -->|Failure| J["Reopen this ticket"]
    H -->|No reply| K["Keep unverified"]
```

The two branches run independently. PM acceptance alone leaves a user-facing fix awaiting delivery. If three of eight people receive access, only those three can receive a remedy offer. Full availability gives one top-level delivery credit. Repeated confirmation cannot duplicate the credit or an invitation.

**Proposed communication boundary.** Record an offer when approved instructions become available to that requester in the private conversation. Commit the message and the case update together. Until the first message is published, the case awaits its first remedy. A secondary alert, a read receipt and a rating carry no recovery credit. Confirm the communication rule under D-05 and D-06.

A PM answer can also start verification without a software release. A concluded suggestion receives a decision. An internal task can finish without creating a recovery case.

### 5.5 Keep live results separate from past measurements

The reporting module uses the first offer time, dated transitions, project time zone and policy version to reconstruct a case at the agreed boundary. Include replies exactly at that boundary even if a job runs late. A further offer preserves the original clock and the last reported failure until another explicit outcome arrives.

**Worked example from V-15.** At the proposed seven-day boundary, six of eight eligible cases have confirmed success. One failed and one is silent. The measured recovery rate is 75%. If the silent requester succeeds on day nine, the live count rises to seven. The earlier result remains 75%.

A correction to grouping or eligibility requires a reason and a labelled revision of affected figures. Preserve the earlier publication. Show the report scope, time zone, as-of time and missing data. Division totals distinguish summed incident cases from unique people.

## 6. Access and data protection

**Authorization.** Better Auth establishes the signed-in user and database-backed session inside the application. The application checks active session, current project, role, resource relationship and audience on each protected operation. It denies unverifiable access without revealing whether a private record exists. Saved links, counts, history, downloads, searches and queued notices use the same checks. Protected responses bypass shared caches.

**Ownership changes.** Each active project needs one eligible PM to accept work. A transfer moves pending decisions and management rights together while preserving authorship. Removal takes effect on the next protected request. A vacancy stops new work and alerts the HoD. Archival requires completed work or an accountable handover. A late reply follows the original case and authorized handover route without granting access to the destination project.

**Private content.** Keep staff notes distinct from requester replies. HoD oversight permits aggregate views and assigned decisions. It grants no automatic access to private evidence. Until a sharing policy is approved, the PM handles requester evidence on the staff side. Optional exports recheck access at retrieval. Published guidance uses reviewed text without private source material.

**Files and history.** Store ticket attachments and permitted recordings in the private `ticket-evidence` bucket. Quarantine uploads there until type, size and content checks pass. Use server-generated object keys; keep original filenames as controlled metadata only. Keep text intake available during validation. Encrypt traffic and stored data. Restrict service credentials and manage secrets separately. Keep business history append-only for ordinary users. Apply approved retention and holds to records, files and backups. Keep private content and secrets out of logs and alerts.

## 7. Reliability and operations

### Failure handling

| Failure | Immediate behavior | Recovery and monitoring |
| --- | --- | --- |
| Identity cannot be verified | Deny protected operations and show the approved recovery route. | Monitor verification failures. Recheck current rights when access resumes. |
| Database write is uncertain | Withhold confirmation. Preserve safe input and reconcile the attempt. | Track failed commits and reconciliation outcomes. Use a single writable primary during failover. |
| Worker or alert delivery stops | Keep committed actions visible. Time-sensitive views use recorded deadlines. | Monitor age of the oldest pending task. Retry safely after checking current access and relevance. Surface persistent failures for review. |
| File validation or storage fails | Withhold the file and identify the failed upload. Keep text intake available. | Reconcile pending files with their records. Retry validation before allowing access. |
| Reporting is delayed | Show the last valid as-of time or an unavailable state. Keep operational queues current. | Track report lag and database load. Rebuild summaries from business history. |

**Durable background work.** A transactional outbox saves pending jobs in the same transaction as the business change. After a crash the worker can retry a job. It checks current access and suppresses duplicate notices for the same event and recipient. A scheduled check finds overdue obligations.

### Capacity, availability and recovery

Start with scoped, paginated reads and indexed project searches. Bound worker concurrency and reporting load so intake retains database capacity. Measure user-visible latency, error rates, active connections and queue age. Add web or worker instances according to the measured bottleneck. Consider a separate reporting store only if measured contention persists. Keep authorization and confirmed reads on authoritative data.

Use health checks, controlled failover and compatible web and worker releases. Drain incompatible jobs before switching versions. Retain a rollback path that preserves committed records and pending work.

Maintain protected database backups with continuous transaction-log archiving and recoverable file versions. Restore in isolation to a consistent point. Check permissions and post-backup revocations before reopening access. Reconcile receipts, files, history, sprint plans, deliveries and recovery cases before resuming queued communications. Withhold uncertain evidence or permissions until verified.

### Verification map

Use the [SRS quality requirements](SRS.md#5-quality-requirements) for thresholds and the [verification scenarios](SRS.md#6-verification) for expected results. NFR-11 through NFR-15 remain proposed under S-03. These checks are pending.

| Concern | Engineering evidence needed | SRS checks |
| --- | --- | --- |
| Privacy and history | Revoke access during a queued update and inspect saved links, evidence, audit history and diagnostics. | V-01, V-02, V-06, V-18 |
| Correctness under contention | Race two starts for one slot and reconcile an interrupted submission. | V-03, V-19 |
| Ticket privacy and grouping | Trace clarification, exclusion, link reversal and repeat incidents to the affected cases. | V-04, V-07, V-16 |
| Planning and time | Reconcile the deadline, WIP exception, sprint baseline and delivery history. | V-08, V-09, V-10, V-11, V-12 |
| Delivery and reporting | Follow a staged release through retry, late reply and role-specific totals. | V-13, V-14, V-15, V-17 |
| Pilot independence | Disable optional features and complete the journey without external project integrations. | V-05, V-23 |
| Accessible journeys | Exercise English-language forms, keyboard actions and the equivalent list view on mobile and desktop. | V-20 |
| Performance and notices | Run the SRS reference workload with 50 concurrent sessions. Measure percentiles, failures and notice delay separately. | V-21 |
| Continuity | Measure the service month and demonstrate restoration against the proposed four-hour recovery time and 15-minute maximum data loss. | V-22 |

## 8. Decisions and review

### Accepted data access decision

**Drizzle ORM** is the selected object-relational mapper for the TypeScript application. It lets the web application and worker share typed queries while retaining direct control over PostgreSQL locks and reporting queries. Both processes follow the same transaction rules.

PostgreSQL enforces constraints and triggers. Engineers must keep the TypeScript mappings aligned with the reviewed SQL schema. The [LLD](LLD.md#database-access-with-drizzle-orm) describes how to verify that alignment. Neon remains a development hosting option. Production hosting requires separate approval.

### Accepted authentication decision

Use the standard **Better Auth** library inside the Next.js application with PostgreSQL-backed users and sessions through the selected Drizzle data layer. The application remains responsible for deriving current project permissions and enforcing authorization on every protected operation. Keep Neon Managed Better Auth disabled so authentication runs in the application and can use any approved PostgreSQL host while production hosting remains under review. Eligible requester provisioning, sign-in methods and account recovery remain subject to D-02.

### Accepted evidence storage decision

Use one private object storage bucket named `ticket-evidence` per environment for all ticket attachments and permitted recordings. PostgreSQL stores file metadata, ownership and validation state; the bucket stores the bytes. Use one bucket because these files share the same private access, validation and retention rules. Keep quarantine and released objects inside that bucket under server-generated keys. Separate production and test buckets to preserve environment isolation.

### Architecture decisions proposed for approval

| Decision | Why it fits this pilot | Main risk and review trigger |
| --- | --- | --- |
| One modular application | Project transfers, grouping and sprint changes share transactional rules. | Modules may become tightly coupled. Review boundaries if releases or workload isolation require independent services. |
| PostgreSQL plus private file storage | A relational transaction protects business decisions. File validation can run independently. | A restored file may disagree with its record. Demonstrate reconciliation in the recovery exercise. |
| Database outbox and separate worker | Intake stays available during alert failures. A committed job survives a process restart. | Long jobs may delay alerts. Separate time-sensitive work from bulk tasks if the alert target is at risk. |
| Historical records plus derived summaries | Teams can explain changes without rewriting published measurements. | Report queries may compete with writes. Profile the reference workload before adding infrastructure. |

### Open decisions

- **Access and handover** depend on D-01, D-02, D-06 and S-01. Confirm the intake route, eligible requester provisioning, sign-in methods and account recovery, vacancy cover and evidence rules. Better Auth is selected; production hosting remains subject to approval.
- **Delivery and recovery** depend on D-03, D-04, D-05 and S-02. Confirm calendars, priority, sprint limits, communication and closure rules. Leave automatic closure off while undecided.
- **Measurement and operations** depend on D-06, D-07, D-08, S-03 and S-04. Confirm optional features, observation windows and revision labels. Engineering and operations must validate hosting, backup coverage and proposed quality targets.

Use the [PRD decision list](PRD.md#7-risks-and-open-decisions) and [SRS decision list](SRS.md#71-constraints-and-decisions) as the records of agreement. The [SRS traceability index](SRS.md#appendix-a-traceability) connects individual requirements and checks.

### Design references

The structure adapts [ISO/IEC/IEEE 42010:2022](https://www.iso.org/standard/74393.html) architecture description concepts, [C4 views](https://c4model.com/diagrams) and [arc42 guidance](https://docs.arc42.org/section-4/). This draft makes no formal conformity claim.

Engineering references include [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting), OWASP guidance on [authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) and [file uploads](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), the [transactional outbox pattern](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) and [PostgreSQL point-in-time recovery](https://www.postgresql.org/docs/current/continuous-archiving.html).
