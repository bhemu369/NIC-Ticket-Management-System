# Project-Based Ticket Management System

**High-Level Design (HLD)** · NIC-PTM-HLD v0.7 · 31 December 2026 · Draft for engineering review

**Inputs:** [PRD](PRD.md), [SRS](SRS.md) · **Change:** Clarified access, release coverage and worker responsibilities.

[Architecture](#1-architecture-overview) · [Deployment](#3-containers-and-deployment) · [Modules](#4-module-ownership) · [Protection](#6-access-and-data-protection) · [Operations](#7-reliability-and-operations) · [Decisions](#8-decisions-and-review)

## 1. Architecture overview

### Selected architecture

Use a **modular monolith**: a single Next.js application organized into logical business modules rather than separately deployed services. For each environment, the application uses one PostgreSQL database and a private evidence store. A planned background worker will share the same business logic and release cycle.

The design serves one NIC division, starting with one project. Each module owns its business records. When a single business decision changes several records, save them together in one database transaction. Reporting reads business records and cannot change operational state.

Why this architecture?

- One application is easier to develop, deploy and maintain for the pilot.
- Separate logical modules keep project management, tickets, sprints and recovery responsibilities cohesive without the network and data-consistency cost of microservices.
- A database transaction can safely update related records together.
- The planned worker can support retryable, non-interactive tasks without delaying user requests. No separate message broker or search cluster is needed initially.

### Current implementation versus target design

| Area | Current state |
| --- | --- |
| Next.js UI | Prototype screens with mock data |
| Database | 37-table baseline deployed on Neon development. Migration 0001 and updated query mappings are included in the repository. |
| Evidence storage | Private development bucket and server-side storage adapter configured |
| Authentication, live ticket and staff workflows | Planned |
| Redux Toolkit and Axios integration | Planned |
| Background worker | Planned |
| Production | Reserved; domain migrations not deployed |

Diagrams in this document describe the **target** architecture, not a claim that every component already runs.

This document defines component boundaries and technology decisions. The [LLD](LLD.md) specifies implementation rules; the [ERD](ERD.md) describes storage. The SRS defines behavior and acceptance.

## 2. System context

The requester portal and staff workspace share the application. The five roles and their project-specific permissions are defined in [SRS §2.2](SRS.md#22-role-boundaries). Admin sets up accounts and their division/project scope but cannot access project records. PM appointment remains a HoD decision. There is no tenant layer.

NICdesk has no relationship or integration with the separate NIC Service Desk. Hunar Punjab pilot tickets are created and handled in NICdesk. Official cut-offs come from approved sources outside this system.

Retain intake origin and confirmation source so a future embedded feedback SDK can reuse the intake module. Automated recovery signals and cross-project correlation remain deferred.

## 3. Containers and deployment

### Runtime components

The diagram shows how requests and stored data connect. The reverse proxy represents the proposed production HTTPS entry point. In local development the browser uses the Next.js development server.

```mermaid
flowchart TD
    B["Browser: requester and staff"] -->|HTTPS| G["Reverse proxy"]
    G --> W["Next.js web application"]
    W -->|Drizzle ORM| D[("Neon PostgreSQL")]
    W -->|Authorized files| F[("Private evidence bucket")]
    J["Background worker"] -->|Jobs and updates| D
    J -->|File validation| F
```

| Layer | Technology / responsibility |
| --- | --- |
| UI | Next.js App Router, React, TypeScript and Tailwind CSS; Redux Toolkit for shared client state (planned). |
| Requests | Axios for interactive same-origin business requests (planned); Server Components invoke authorized services directly. |
| Application | Next.js server and Route Handlers enforce authorization and call business modules. Better Auth with PostgreSQL-backed sessions is selected (planned). |
| Database | PostgreSQL 18 on Neon; Drizzle ORM for typed queries and transactions. Reviewed SQL owns physical schema changes. |
| Evidence | One private `ticket-evidence` bucket per environment; server-side S3-compatible adapter. |
| Worker | Planned supervised Node.js process for durable jobs, notices, validation and scheduled checks. No public listener. |

**Request path:** The browser sends an interactive request to Next.js. The server checks identity and permissions, invokes the responsible module, then reads or writes through Drizzle and returns an authorized result. Server-rendered views and Route Handlers use the same business rules. See [LLD client state and requests](LLD.md#client-state-and-requests).

### Environments

| Branch | Purpose |
| --- | --- |
| `development` | Local application, synthetic data and migration validation. |
| `production` | Reserved for approved live deployment; currently empty. |

Maintain exactly these two persistent Neon branches, with independent endpoints, runtime credentials and evidence buckets. Never refresh development from live personal data or evidence. Use disposable local databases for isolated tests. Promote reviewed migrations rather than replacing branches. See the [README](../README.md#environment-configuration) for local connection configuration.

**Production readiness:** Neon development was reviewed in Singapore on PostgreSQL 18.7. At review, the Free plan provided a six-hour restore window and no protected branches. Provider and data location approval, branch protection or equivalent release controls, separate production credentials, capacity and tested database/file recovery are required before live NIC data. Development verification does not establish production readiness.

## 4. Module ownership

These are logical code boundaries, not six separate deployed services or mandatory directories. A module groups related business rules and owns changes to its records. For example, assigning work belongs to planning; recording whether a requester successfully retried belongs to recovery.

The browser is responsible for input and presentation, not final permissions or lifecycle decisions. A module can call another module through its operations without duplicating the other's rules. For a grouped incident, the incident module owns the link, while the recovery module owns the person's outcome; the coordinating server operation changes them together.

| Module | Owns | Requirements |
| --- | --- | --- |
| Access and projects | Sessions, authorization, membership, project lifecycle, PM transfer | [SRS §3.1](SRS.md#31-sign-in-and-project-ownership) |
| Tickets and conversations | Receipts, dispositions, private replies, staff notes, evidence permissions | [§3.2–3.4](SRS.md#32-report-submission) |
| Incidents and priority | Links, impact, eligibility, deadline risk, service clocks, escalation | [§3.5](SRS.md#35-incident-grouping-and-priority) |
| Planning and delivery | Backlog, sprint scope, WIP, review, release coverage, delivery credit | [§3.6–3.7](SRS.md#36-backlog-sprints-and-board) |
| Recovery and knowledge | Individual recovery cases, offers, outcomes, repeat remedies and guidance | [§3.8](SRS.md#38-recovery-and-learning) |
| Reporting | Authorized summaries, historical measurements, revisions and exports | [§4](SRS.md#4-logical-data-and-reporting) |

Keep rules with their owning module. A command spanning modules uses one transaction. Share only genuinely reusable code; follow the [repository conventions](../README.md#development-conventions) rather than adding speculative layers.

## 5. Critical flows

### Example: submitting feedback and sending a notice

The submission itself must be synchronous: the requester needs to know whether the ticket was recorded. A notice to the PM can run in the background. The following sequence shows both paths.

```mermaid
sequenceDiagram
    participant B as Browser
    participant W as Web application
    participant D as PostgreSQL
    participant J as Planned worker
    B->>W: Submit report
    W->>D: Save ticket, outstanding action and pending job
    D-->>W: Transaction committed
    W-->>B: Return confirmed receipt
    J->>D: Claim and process notice job
    J->>D: Record notice and job completion
```

An **obligation** is the PM's actual outstanding action, visible in the project queue. A **notice** is the in-app alert that draws attention to it. Ticket updates also send email notifications with a secure link; keep private report text and evidence in NICdesk. The **outbox** is a database-backed list of pending tasks saved in the same transaction as the business change. If the worker is unavailable, the PM's action still exists and the task can be retried later.

### Other architectural guarantees

| Architectural concern | Design guarantee |
| --- | --- |
| Interrupted writes | Commit business change, history, obligation, pending job and receipt atomically. Reconcile uncertain results using the original attempt. |
| Grouped reports | Keep private ticket conversations independent of shared incidents and work. Reconcile cases when links change. |
| Competing work starts | Serialize changes within a project so concurrent starts respect its WIP limit and sprint history. |
| Staged release | Track the original delivery audience separately from later access confirmations and individual recovery outcomes. |
| Historical metrics | Build authorized summaries from dated records and policy versions. Maintain prior published results and labelled corrections. |
| Missed alerts | Keep obligations queryable directly. Deliver notices asynchronously through a database outbox; an alert cannot complete an obligation. |

The [LLD](LLD.md) defines the execution order and algorithms. The SRS owns transitions, deadlines and metric formulas.

## 6. Access and data protection

Authentication establishes who the user is. Authorization establishes what that person may do or see in the current project. The application must enforce both; hiding a button in the UI alone is not authorization.

- Establish identity with application-managed Better Auth. Check current project membership, role, resource relationship and audience on each protected operation. Restrict reads before filtering or aggregation. Do not expose private record existence or use shared caches for protected responses.
- Use dedicated database identities: pooled TLS runtime access for the web and planned worker; direct owner access only for migrations. No browser database or bucket access with service credentials.
- The PM's project-member add action grants access immediately; there is no acceptance step. Only the PM handles private ticket details and requester conversations on the staff side. The HoD, PM and project team members can access attached files within their authorized project, but this does not grant conversation access. Keep requester conversations separate from staff notes. Optional exports and guidance require access checks and approved audience.
- Quarantine files until validated. Store generated immutable object keys and metadata in PostgreSQL; file bytes remain private. Restrict each download to authorized, validated objects. Keep text intake available if evidence fails.
- Use encrypted transport and storage, secret management, protected history and approved retention/holds. Exclude secrets and private content from logs and alerts.

## 7. Reliability and operations

### Failure handling

| Failure | Required response |
| --- | --- |
| Identity unavailable | Deny protected operations; use approved recovery route. |
| Uncertain database commit | Withhold confirmation; preserve safe input and reconcile receipt. |
| Worker outage | Keep committed action queues visible; reclaim pending jobs and check overdue obligations after restart. |
| Storage/validation error | Withhold affected object; maintain text intake and reconcile records. |
| Reporting delay | Show last valid as-of time or unavailable status; keep operational reads current. |

### Performance and monitoring

| Concern | Design response |
| --- | --- |
| Large ticket lists | Filter by permitted project and resource before pagination; use relevant database indexes. |
| Database connections | Bound the connection pool for each server/worker process and the worker's concurrent tasks. |
| Concurrent changes | Keep business transactions short; monitor time waiting for project locks. |
| Slow background jobs | Monitor queue age, failure rates and report lag. Scale the worker only as observed demand requires. |
| Reporting load | Keep operational reads current; isolate reporting only if measured contention warrants it. |

Monitor request latency, errors and connections. Confirmed reads use the authoritative writable database. Targets and test conditions remain in the SRS.

### Deployment and recovery

Deploy compatible web/worker versions and drain incompatible jobs. Keep a rollback path preserving committed records. Maintain protected database backups with transaction-log recovery. Neon Object Storage [does not enforce S3 versioning](https://neon.com/docs/storage/s3-compatibility); use immutable keys and independently tested evidence backup/restore. Restore in isolation, reconcile permissions and revoked access, records, receipts, files, sprint history and recovery outcomes before resuming communications.

The [SRS quality targets](SRS.md#5-quality-requirements) and [verification scenarios](SRS.md#6-verification) govern evaluation; approval and full implementation testing remain pending.

## 8. Decisions and review

| Decision | Rationale / trade-off |
| --- | --- |
| Modular monolith with separate planned worker | Low deployment overhead and transactional consistency. Review module coupling and queue performance as demand grows. |
| Drizzle with reviewed PostgreSQL SQL | Typed queries plus explicit locks, constraints and reporting SQL. Keep mappings aligned with migrations; see [LLD data access](LLD.md#database-access-with-drizzle-orm). |
| Redux Toolkit and Axios | Share only necessary workspace state; standardize interactive requests. See [LLD client state](LLD.md#client-state-and-requests). |
| Application-managed Better Auth | Keep auth portable across approved PostgreSQL hosts; Neon Managed Better Auth stays disabled. Provisioning and recovery policy remain open. |
| Private per-branch evidence bucket | Separate bytes from transactional metadata. Validate file policy and reconcile backup consistency. |
| Database outbox and historical summaries | Reliable notices and explainable metrics without additional infrastructure. Profile report load and worker lag. |

Open policy decisions remain in [PRD §7](PRD.md#7-risks-and-open-decisions) and [SRS §7.1](SRS.md#71-constraints-and-decisions). Do not enable unapproved optional features or automatic closure. Validate hosting, security, backup and quality targets before pilot approval.

**Format references:** [ISO/IEC/IEEE 42010:2022](https://www.iso.org/standard/74393.html), [C4 architecture views](https://c4model.com/diagrams) and [arc42](https://docs.arc42.org/section-4/). This is a project-specific architecture description, not a formal conformity assessment.
