# Project-Based Ticket Management System

**Entity–Relationship Diagram & Database Schema** · NIC-PTM-ERD v0.5 · 31 December 2026 · Draft for engineering review

**Inputs:** [SRS](SRS.md), [HLD](HLD.md), [LLD](LLD.md) · **Change:** Migration 0001 adds membership revisions, reversible links and later availability.

[Model](#1-model-at-a-glance) · [Relationships](#2-relationships-and-data-dictionary) · [Integrity](#3-integrity-and-ownership) · [Operations](#4-indexes-security-and-retention) · [Verification](#5-verification-and-handoff)

## 1. Model at a glance

Each NIC project owns its records. The model separates the submitted ticket, shared incident, team delivery and individual requester outcome because these represent different facts.

**Illustrative example:** Nine reports from eight people are linked to one incident and one fix. Assume each person has one eligible blocked task and all observation windows are complete.

| Question | Record or relationship | Count |
| --- | --- | --- |
| How many reports arrived? | `ticket` | 9 |
| How many people are affected? | Distinct requesters on current `ticket_link` records | 8 |
| What did the team deliver? | Delivered top-level `work_item` | 1 |
| How many people have verified recovery? | Eligible `recovery_case` records with success at the boundary | 6 of 8, if six confirm success |

This is why the database cannot use a single ticket status to represent every outcome.

**Schema authority:** [schema.sql](schema.sql) contains the PostgreSQL 18 installation through [migration 0001](../database/migrations/0001_workflow_contracts.sql) for columns, types, constraints, indexes, triggers and views. The diagrams and dictionary explain the model without repeating SQL. See the [SRS](SRS.md) for behavior and [LLD](LLD.md) for execution.

### Reading the model

Each ERD view focuses on one business area. The same table may appear in multiple views; it is still a single table in the database. The dictionary covers all 37 tables and the view. The executable SQL specifies the complete foreign keys and constraints.

| Notation | Meaning |
| --- | --- |
| Primary key (PK) | Identifies a row uniquely. |
| Foreign key (FK) | References an existing row in another table. |
| `P + id` | Composite key: both `project_id` and `id` identify the row. |
| `||`, `o|`, `o{` | Exactly one, zero or one, zero or many, respectively. |
| Solid / dashed line | Identifying / non-identifying relationship. |

Use internal integer IDs and the ticket's stable `public_ref` for authorized requester lookups. Include the project in scoped foreign keys so related records cannot point to a different project. Store instants as `timestamptz` with the applicable named time zone.

## 2. Relationships and data dictionary

### 2.1 People and projects

```mermaid
erDiagram
    account ||..o| division : leads
    division ||..o{ project : oversees
    account |o..o{ project : manages
    account ||--o{ project_member : joins
    project ||--o{ project_member : includes
    project |o..o{ command_receipt : scopes
    account ||..o{ command_receipt : requests
    project ||--o{ policy_version : adopts
```

| Table | Primary key | Meaning and design choice |
| --- | --- | --- |
| `account` | `id` | Approved identity by issuer and subject. No password or sign-in token. |
| `division` | `id` | The single permitted row has ID 1 and names the Head of Division (HoD). |
| `project` | `id` | Unique code, named zone, status, current project manager (PM) and write revision. |
| `project_member` | `P + account_id` | Active project membership or removal. PM addition grants access immediately; each transition increments the revision. |
| `policy_version` | `P + version` | Effective calendar, zone and reviewed settings. Earlier versions remain readable. |
| `command_receipt` | `id` | Replay result for an actor, scope, operation and attempt. Division actions have a null project. |

Requesters need no staff membership. Project ownership and membership are separate; historical authorship remains unchanged. The current verified database schema still requires a new membership to start in `invited` state; the direct-access decision requires a new reviewed migration before implementation. Keep migration 0001 and the verified standalone schema baseline immutable until that migration is prepared.

The system-level Admin role is separate from project membership and HoD/project ownership. Admin can set up HoD, PM and team-member accounts but receives no ticket or project-data access from that role. The current baseline has no persisted system-role assignment for Admin; PB-03 must add a reviewed, audited mapping for that role before enabling the Admin workflow. A trusted system owner manually provisions the first Admin; do not infer Admin from a browser claim or allow an account to assign this role to itself.

### 2.2 Tickets, incidents and cases

```mermaid
erDiagram
    account ||..o{ ticket : submits
    ticket ||..o{ ticket_link : retains
    incident |o..o{ ticket_link : groups
    incident |o..o{ recovery_case : explains
    account ||..o{ recovery_case : experiences
    recovery_case |o..o{ ticket_link : connects
```

| Table | Primary key | Meaning and design choice |
| --- | --- | --- |
| `ticket` | `P + id` | One private submission. Retains original receipt, requester, origin, category, current state and next step. |
| `incident` | `P + id` | Shared impact, priority decision, owner, cause and applicable cut-off. |
| `ticket_link` | `P + id` | One period of association with an incident, a recovery case or both. At most one open link per ticket. |
| `recovery_case` | `P + id` | One person's blocked task. Within an incident the requester and task identify one case. |

**Direct answers.** A PM can offer a remedy without an incident. The generated `incident_key` maps an absent incident to zero for the composite foreign key. Actual incident IDs must be positive. This prevents a missing incident from bypassing the comparison between a link and its case.

Link corrections close the old association and retain offers against the original link. Only open links count toward current incident impact.

### 2.3 Clocks and escalation

```mermaid
erDiagram
    ticket ||--o{ service_target : tracks
    policy_version ||..o{ service_target : governs
    business_deadline |o..o{ incident : constrains
    incident ||..o{ escalation : raises
```

| Table | Primary key | Meaning and design choice |
| --- | --- | --- |
| `service_target` | `P + ticket_id + kind` | Separate response and resolution due times. Missing policy yields no configured target. |
| `business_deadline` | `P + id` | Approved external deadline with source and zone. A replacement points to the earlier record. |
| `escalation` | `P + id` | Incident decision request, next owner, response and timing. |

Targets reference tickets and policy versions; deadlines constrain incidents, and escalations reference incidents and accountable owners. Target changes preserve history.

### 2.4 Backlog, work and sprints

```mermaid
erDiagram
    ticket ||--o{ ticket_work : requests
    work_item ||--o{ ticket_work : addresses
    work_item ||..o{ blocker : encounters
    work_item ||--o{ work_relation : references
    work_item ||--o{ sprint_scope : enters
    sprint ||--o{ sprint_scope : contains
    sprint_scope ||..o{ scope_change : records
```

| Table | Primary key | Meaning and design choice |
| --- | --- | --- |
| `work_item` | `P + id` | One item or subtask, with optional parent and incident. First start and final outcome are protected. |
| `ticket_work` | `P + ticket_id + work_id` | Many reports can share a fix. An internal task needs no report. |
| `work_relation` | `P + work_id + other_id + kind` | Directed dependency or follow-up. Both ends reference work in the same project. |
| `blocker` | `P + id` | One work-item interval with cause, owner and next action. Intervals can overlap. |
| `sprint` | `P + id` | Goal, capacity, dates, close result and owned improvement. |
| `sprint_scope` | `P + sprint_id + work_id` | Original or added classification, frozen initial estimate and current membership or close result. |
| `scope_change` | `P + id` | Ordered changes to sprint scope: admissions, removals, estimates, urgency and outcomes. |

Removed items retain scope rows. A partial unique index prevents simultaneous active memberships for an item. The one-active-sprint project limit remains configurable application policy. See [LLD planning](LLD.md#5-planning-and-delivery) for WIP and dependency enforcement.

### 2.5 Conversations and evidence

```mermaid
erDiagram
    ticket |o..o{ post : receives
    work_item |o..o{ post : records
    post |o..o{ evidence : attaches
    ticket |o..o{ evidence : attaches
    work_item |o..o{ evidence : attaches
    ticket |o..o{ subscription : attracts
    work_item |o..o{ subscription : attracts
```

A post or subscription relates to one ticket or one work item. An evidence object can be pending before attachment, or attached to one ticket, work item or post.

| Table | Primary key | Meaning and design choice |
| --- | --- | --- |
| `post` | `P + id` | An immutable private reply or staff note, attached to exactly one ticket or work item. |
| `subscription` | `P + id` | A watcher of one ticket or work item. Watching grants no new rights. |
| `evidence` | `P + object_key` | Private object version, uploader, audience, validation state and optional ticket/post/work attachment target. |

A pending upload may exist before attachment. A deferred recording reference lets the ticket and validated audio bind in one transaction. File bytes remain in private storage.

### 2.6 Release and recovery

```mermaid
erDiagram
    work_item ||--o| work_release : produces
    work_release ||--o{ release_audience : targets
    release_audience |o..o{ remedy_offer : enables
    post ||..o| remedy_offer : communicates
    ticket_link ||..o{ remedy_offer : identifies
    remedy_offer |o..o{ recovery_event : precedes
    recovery_case ||..o{ recovery_event : retains
```

| Table or view | Key | Meaning and design choice |
| --- | --- | --- |
| `work_release` | `P + work_id` | One accepted result with approver, evidence and audience basis. Delivery time belongs to the delivered work item. |
| `release_audience` | `P + work_id + requester_id` | Original participant or later confirmed recipient. Only original rows can await access. |
| `remedy_offer` | `P + id` | One private offer per case and remedy version. A direct answer can omit `work_id`. |
| `recovery_event` | `P + id` | Dated success, failure, accepted reopening or unverified closure. Prior events remain intact. |
| `first_offer` | One row per `P + case_id` | Read-only view of the earliest published instructions, with the offer ID as the tie-breaker. |

A null `late_evidence_ref` identifies the original audience. A later confirmation needs proof, delivered work, an eligible linked case and an availability time from delivery through the present. Both kinds of row can support a private offer. A deferred delivery constraint checks only the original audience. Application logic validates its completeness, including non-enumerated releases. The `first_offer` view supplies the proposed observation-clock origin; historical results use recovery events rather than mutable ticket state.

### 2.7 Learning and approved guidance

```mermaid
erDiagram
    work_item ||..o{ remedy_note : documents
    remedy_note ||..o{ repeat_review : informs
    incident ||--o| repeat_review : prompts
    incident |o..o{ publication : announces
    remedy_note |o..o{ publication : informs
    publication ||--o{ publication_follower : attracts
```

| Table | Primary key | Meaning and design choice |
| --- | --- | --- |
| `remedy_note` | `P + id` | Searchable internal remedy for delivered work: symptom, module, version and cause. |
| `repeat_review` | `P + incident_id` | Incident review referencing a prior remedy, owner, prevention decision and next review. |
| `publication` | `P + id` | Reviewed text sourced from one incident or one remedy note. Withdrawal preserves history. |
| `publication_follower` | `P + publication_id + account_id` | A link between one publication and one account; no report generated. |

### 2.8 History, queues and reports

```mermaid
erDiagram
    project |o..o{ audit_event : scopes
    audit_event ||..o{ obligation : creates
    audit_event ||..o{ outbox_job : schedules
    audit_event ||--o{ notice : explains
    project ||--o{ retention_hold : retains
    project ||--o{ policy_version : approves
    policy_version ||..o{ report_revision : governs
```

| Table | Primary key | Meaning and design choice |
| --- | --- | --- |
| `audit_event` | `id` | Restricted append-only change record with actor or process, time, subject and reason. Division actions can omit the project. |
| `obligation` | `P + id` | Outstanding decision, follow-up or handover linked to an audit event; independent of notices. |
| `outbox_job` | `P + id` | Pending task referencing an event, with retry time, lease and claim ID; unique per event, kind and target. |
| `notice` | `P + event_id + recipient_id + purpose` | Recipient-specific alert. The key prevents a retry from showing it twice. |
| `report_revision` | `P + series_key + revision` | Published aggregate with source reference, observation boundary and policy version. Correction requires a reason. |
| `retention_hold` | `P + id` | Protected record or object reference, authority and active interval. |

## 3. Integrity and ownership

`work_relation`, `subscription` and `publication_follower` use a nullable `removed_at`. Active rows have a null timestamp. Existing unique keys support reactivation. Append the history to `audit_event` in the same transaction. Pending decision references use events, posts and obligations as described in [LLD §3.4](LLD.md#34-pending-decisions-and-reversible-links).

| Invariant | Database enforcement | Application responsibility |
| --- | --- | --- |
| Scope and access | Composite foreign keys include the project. New tickets require an active project and active PM. | Check the session, project, role, relationship and audience on every protected action. |
| Safe retries | Unique attempt per actor, operation and scope, including a null division scope. | Check matching input and current access before replay. Save the outcome in the write transaction. |
| Private cases | A link must match its case, requester and incident. A reply must match its offer and requester. | Verify the signed-in actor, task identity, grouping decision and remedy eligibility. |
| Sprint accounting | Protect admission, first start, closed scope and final work stages. | Lock competing changes, apply WIP policy and count only eligible top-level deliveries. |
| Partial delivery | Check availability, invitation uniqueness and the recorded audience at delivery. | Approve release evidence, define audience, manage further offers and reconcile missed communication. |
| History | Protected rows reject ordinary rewrites. Each later report revision needs a reason. | Record business changes and obligations atomically. Apply approved retention, holds and correction procedures. |

Use typed columns for references, states and times; validate versioned policy, audit and report JSON shapes in the application. Generic audit and hold references also require application validation.

## 4. Indexes, security and retention

- **High-use queries.** Start with `ticket_mine` for requester history, `ticket_triage` for PM queues, `link_impact` for incident counts and `work_wip` for unfinished work. `scope_history` and `case_history` support ordered reconstruction. Verify query plans with the SRS reference workload before adding indexes.
- **Worker access.** `jobs_ready` and `jobs_expired` separate scheduled work from expired leases. Recheck claim ownership and recipient permissions before recording an effect. The queue stores references, never raw evidence.
- **Database access.** The schema migration creates no logins. The separate [runtime grant script](../database/grants.sql) applies restricted grants to existing web and worker identities. Restrict the schema owner to deployment. The domain account maps to application-managed auth identities; Better Auth identity/session tables are a separate future migration, not part of this baseline. The proposal relies on the server authorization layer. It includes no row-level security policies or browser database access.
- **Retention.** Archive through project state. Foreign keys have no cascading deletion. A controlled maintenance procedure must reconcile active holds, immutable history, recording references and private objects before any approved purge. No retention duration is assumed.

## 5. Verification and handoff

### Reproduce the database checks

Keep the [original migration](../database/migrations/0000_ptm_baseline.sql) immutable. Apply pending migrations in journal order and align [Drizzle mappings](../src/lib/db/schema.ts). See [README database maintenance](../README.md#database-maintenance) for development checks. For independent verification, run from the repository root using a new, empty, disposable PostgreSQL 18 database with app/worker stopped. Schema installation commits; checks roll back fixture rows, but identity sequences may advance.

```sh
: "${TEST_DATABASE_URL:?Set a disposable test database URL first}"
psql -X -v ON_ERROR_STOP=1 --dbname="$TEST_DATABASE_URL" --file=docs/schema.sql
psql -X -v ON_ERROR_STOP=1 --dbname="$TEST_DATABASE_URL" --file=database/tests/schema-checks.sql
```

**Validation record.** The original 0000 fixture previously passed on Neon development (PostgreSQL 18.7). The updated journal and standalone installation each passed the expanded rollback fixture on isolated PGlite (PostgreSQL 17.5). The fixture exercises all 37 tables and checks 41 expected rejections, membership revisions, relationship reactivation and late access after delivery. A separate upgrade test retained existing fixture data across ten inspected tables and views and verified the new writes under the web role. Neon validation of 0001 remains pending.

**Remaining checks.** Validate repository-level permission and concurrency scenarios, restore procedures and query performance on the target deployment. The [SRS verification scenarios](SRS.md#6-verification) remain the system acceptance baseline. The schema checks cover the storage layer only.

Optional structures may remain empty. Policy approval remains in the PRD and SRS.

### Engineering references

The design uses [ISO/IEC 9075-2:2023 SQL/Foundation](https://www.iso.org/standard/76584.html) terminology and [Mermaid entity–relationship notation](https://mermaid.js.org/syntax/entityRelationshipDiagram.html). The executable SQL targets PostgreSQL and uses its [constraints](https://www.postgresql.org/docs/18/ddl-constraints.html), [partial indexes](https://www.postgresql.org/docs/18/indexes-partial.html), [time types](https://www.postgresql.org/docs/18/datatype-datetime.html) and [privileges](https://www.postgresql.org/docs/18/ddl-priv.html). No formal standards certification is claimed.
