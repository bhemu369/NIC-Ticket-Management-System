# Project-Based Ticket Management System

**Low-Level Design (LLD)** · NIC-PTM-LLD v0.9 · 1 January 2027 · Draft for engineering review

**Inputs** — [SRS](SRS.md) · [HLD](HLD.md) · [ERD](ERD.md). Apply the [PB-02 development decisions](verification/PB-02-DECISION-RECORD.md).

**Why this document exists:** The HLD identifies the components and the SRS specifies expected behavior. The LLD explains how engineers implement the parts where ordinary CRUD is not enough. For example, if a ticket is saved but the internet connection drops before the receipt arrives, how does a retry return that same ticket without creating a duplicate? Section 2 answers that question.

Use this as an implementation reference for the component being developed. Each section identifies the related software requirements, the processing rules and important failure cases. Example names and values illustrate the design, not final HTTP contracts or additional requirements. No mandatory new folders, classes or frameworks are implied. API contracts, physical schema and acceptance requirements remain in their own documents.

[Interfaces](#1-internal-interfaces) · [Transactions](#2-command-execution) · [Intake](#3-access-and-intake) · [Triage](#4-triage-and-service-clocks) · [Planning](#5-planning-and-delivery) · [Recovery](#6-release-and-recovery) · [Jobs](#7-background-processing) · [Reporting](#8-reporting-and-user-views) · [Checks](#9-verification-and-open-decisions)

## 1. Internal interfaces

Keep route handlers and worker entry points thin. Call the owning business module; pass actor, project, clock and policy explicitly where needed. Use plain functions and shared transaction helpers. Introduce boundaries as implementation requires them, not in anticipation of features.

| Representative command | Responsibility |
| --- | --- |
| `authorize(actor, scope, action, resource)` | Current identity and access |
| `submit(attempt, draft)`, `decide(ticket, action)` | Ticket receipt and decision |
| `changeLink(report, incident, decision)` | Incident and case reconciliation |
| `start(item)`, `admit(sprint, item)` | Capacity and sprint membership |
| `confirmAvailability(release, audience)`, `respond(caseRef, outcome)` | Release and recovery |
| `measure(scope, period, asOf, policy)` | Authorized measurement |

Names are illustrative internal functions, not API endpoints or fixed signatures.

### Database access with Drizzle ORM

- Use the shared Node-compatible `@neondatabase/serverless` WebSocket pool and `drizzle-orm/neon-serverless` adapter for interactive transactions. Its configurable default is five connections per process; budget across replicas and close clients when a worker drains. Revisit pooling for request-scoped runtimes.
- Thin Next.js Route Handlers and Server Components compose runtime dependencies by importing `@/lib/db` and `@/lib/storage` (server-only entry points), then pass the resulting `db`/`tx` handle and storage/mail adapters into `src/server/` modules. The planned Node worker and tests inject handles from `client.ts` directly. Keep runtime pool/client wiring out of domain modules. Server modules may import `@/lib/db/schema` and shared database/transaction types, but return explicit domain/DTO values rather than raw Drizzle rows to UI layers.
- Each `src/server/<domain>/` owns writes to its tables and exposes its public operations through `index.ts`. Use relative imports inside a domain and another domain's barrel across domains. A shared command helper passes its active transaction to every operation participating in one atomic command. Multi-domain atomic commands live in the non-empty `src/server/workflows/` layer with one-way dependencies from workflows to domain barrels; PB-03 staff provisioning is the current example, and PB-11 may add further workflows. Add workflow modules only when an actual command needs them.
- Use typed queries and parameterized SQL for locks, queue claims and aggregations. Allowlist dynamic sort columns. Follow the [README migration workflow](../README.md#database-maintenance) and restricted [grants](../database/grants.sql); do not generate or push the physical schema from query-only mappings.
- Migration 0002 installs Better Auth identities and sessions in the dedicated auth schema. Map the authenticated user ID to `ptm.account(issuer, subject_ref)` with issuer `better-auth`. Derive current project permissions from domain records.

### Shared command contract

A *command* is a requested business change, such as submitting a report or starting a work item. An identical retry must not produce a second successful change. A stale decision must not overwrite a newer one.

| Input | Purpose |
| --- | --- |
| `attempt` | A UUID identifying one intentional write. Preserve it if the result is uncertain; generate a new one for a new action. |
| `input` | Validated business input. Compare its fingerprint to the saved receipt on retry. |
| `expectedRevision` | The revision the caller saw before deciding. Required for decisions based on displayed mutable state. A new creation need not have a previous revision. |
| Server-established actor and scope | Current authenticated actor, permitted project or division scope and operation; never trust a caller's claimed privileges. |

The command returns a domain result, not an HTTP status code. The [API specification](API.md) defines external representations.

| Result | Meaning |
| --- | --- |
| Applied / Replayed | Confirmed committed result or original authorized receipt. |
| Invalid / Rejected | Safe field errors or permitted business-rule explanation. |
| Unavailable | Missing or inaccessible private resource, indistinguishable to caller. |
| Conflict | Refresh stale revision or conflicting attempt input. |
| Reconcile / Retry later | Unknown commit: reconcile first. Known temporary rollback: retry within budget. |

## 2. Command execution

### 2.1 Transaction and concurrency model

A transaction makes the related writes succeed or fail together. For example, a ticket must not exist without its triage obligation and receipt if the command fails halfway through.

Use one short PostgreSQL Read Committed transaction per command. Pass the Drizzle transaction handle to every participating query; never write through a separate connection inside that operation. This is particularly important for project transfer, incident regrouping and capacity checks that modify or read several records before deciding.

### 2.2 Execution algorithm

```text
verify session and permitted scope
begin transaction
  acquire locks for affected scope
  reload current state and access
  find receipt by actor, scope, operation and attempt
  if receipt exists:
    verify permission to see the prior result
    reject changed input; otherwise use the original result
  else:
    authorize the action
    compare expected revision and evaluate business rules
    save changes, history, obligations and outbox jobs
    save receipt with input fingerprint and result reference
commit
return confirmed, authorized result
```

- Serialize business writes by project; read mutable state in a fresh statement after taking the lock. Division-wide operations take the division lock first, then project locks in stable ID order. Scheduled writes follow the same order. Consistent lock order avoids competing operations acquiring the same resources in opposite order.
- Scope receipts by actor, scope, operation and attempt; verify matching input and current access before replay. Check replay before revision to handle a lost acknowledgment.
- Roll back the whole operation on failure. Retry known transient rollbacks within a bounded budget using the same attempt and fresh authorization; reconcile uncertain commits first.
- Record actor, time, scope, reference, change and required reason. Append corrections. Check holds before retention actions. Keep remote calls, uploads and long report calculations outside the lock. Exclude private content from diagnostics. Measure lock waits before narrowing lock scope.

### 2.3 Example: retry after an interrupted submission

```mermaid
sequenceDiagram
    participant U as Requester
    participant W as Command handler
    participant D as Database
    U->>W: Submit with attempt A
    W->>D: Commit ticket and receipt A
    D-->>W: Committed
    Note over U,W: Response is lost
    U->>W: Retry with attempt A
    W->>D: Check access and matching receipt A
    D-->>W: Original result reference
    W-->>U: Same ticket receipt
```

| Situation | Handler result |
| --- | --- |
| Same attempt, same input, access still valid | Return the original reference. Do not insert another ticket or notice. |
| Same attempt, changed input | Conflict; require a new intentional attempt if appropriate. |
| Different attempt, same text | A deliberate second report is allowed. |
| Database write failed and rolled back | Retry within a bounded budget; no partial records should exist. |
| Commit is uncertain | Look up the receipt before deciding whether to execute again. |
| Access revoked since original write | Recheck access; do not expose the previous result. |

## 3. Access and intake

[Access and project rules](SRS.md#31-sign-in-and-project-ownership) · [Intake and communication](SRS.md#32-report-submission)

### 3.1 Authorization and project management

- **Authorization.** Resolve the session to an active account, check participant eligibility and apply the current role, project, relationship and audience before filtering or counting. Staff use the personal view for their own reports.
- **Provisioning.** Bootstrap Admin through a trusted operator. Validate the Admin grant and target scope before creating a staff account and recording its scoped eligibility. Initialize credentials through the controlled auth service. Require normal sign-in, with no additional staff verification workflow. Never elevate a self-registered account solely on matching email. Appointment and membership use separate commands.
- **Recovery.** Keep account recovery in the auth service. Enforce [IAM-06](SRS.md#31-sign-in-and-project-ownership) on the server. Consume the link only on successful reset and invalidate earlier sessions and outstanding tokens. Return the same response for unknown accounts.
- **PM transfer and archival.** Lock the project and verify HoD authority and successor eligibility. Transfer ownership, permissions and pending decisions together. Preserve authorship. Pause new intake and work during a vacancy. Recheck queued recipients and require accountable handover before archival. Keep late replies on the original case.
- **Membership.** Under the project lock, check the managing PM, project revision, active status and member eligibility. After the PB-06 migration, add or reactivate directly. Reject duplicates. On removal revoke access and return orphaned work to the PM. Increment membership and project revisions and audit the transition. Never simulate acceptance against migration 0001.
- **Private tickets.** Permit only the managing PM to open a private ticket in the staff workspace. Evaluate file downloads separately under §3.3.

### 3.2 Report submission

1. Select the sole eligible project when possible. Keep safe English text in a requester-scoped draft. Show sensitive-data warnings and upload limits before submission.
2. Check project eligibility, report type and nonblank text. Reject recording references in the pilot.
3. Use §2 to create the ticket with its stable reference and receipt time, PM triage obligation and notice job in the same transaction.
4. Return the committed receipt and next step. Preserve safe drafts after an uncertain result and reconcile using the original attempt. Failure of an optional attachment does not require ticket resubmission.

### 3.3 Evidence and communication

Use the shared server-side S3 adapter with path-style addressing and branch-scoped credentials. Each uploaded version has an immutable server-generated object key; never use a caller-provided filename as the storage key. Metadata and file state belong to PostgreSQL; bytes belong to the private bucket.

| Operation | Processing rule |
| --- | --- |
| Upload | Store the bytes privately. Commit pending metadata, the validation job and receipt together. Reconcile orphaned objects if the database write fails. |
| Validate | Inspect size, format and content on the immutable version. Reject failed or unavailable validation. Malware scanning is deferred. The database state `clean` records successful configured validation and does not imply a malware scan. |
| Replace | Use a new object key. Discard the previous validation result for the replacement. |
| Attach | Under the same project lock as the ticket write, verify uploader, audience and validation. Count files on the ticket and its posts together before accepting additions. Serialize concurrent attempts for the final slot. |
| Retrieve | Apply [IN-08](SRS.md#evidence-access-and-retention) to metadata and bytes. The PM reads ticket evidence. Active members find requester-visible validated file references via current links from their project work to tickets. Do not expose ticket IDs, requester identity or conversation data in this projection. Recheck project membership, audience, parent and validation state on every download. |
| Expire | Recheck the latest closure and holds under the same lock used for reopening and hold changes. Withdraw access before deleting bytes. Retry failed storage cleanup by immutable key, preserve the audit trail and reconcile restored backups. |

Use separate operations for staff notes and requester replies. Display the audience before posting. Expand approved shared updates into separate private posts; check each mention or watcher against current access. Do not convert an existing internal note into a requester message by changing its audience.

### 3.4 Pending decisions and reversible links

Use the originating audit event and an open obligation to identify a pending decision. Scope references to the project, subject and action. Store private request reasons, questions and review summaries in authorized posts. Keep their IDs and the relevant evidence, proposed assignee or approval references in the event. Use the question post ID for clarification and the event ID for other decision references. Return only the fields permitted by [API §4.1](API.md#41-decisions-across-users-and-sessions).

Under the project lock, verify the current revision and pending event. Resolve the obligation and advance the subject revision in the decision transaction. Match review acceptance to the submitted evidence and result. Invalidate superseded requests and unused exceptions after reassignment, loss of P1 eligibility or cancellation. Consume an approved exception once on start.

For dependencies, watchers and publication followers, set `removed_at` when removed. Exclude removed rows from traversal, notifications and current lists. Recheck authorization, eligibility and dependency cycles before clearing the timestamp on the same unique row. Audit every actual change.

## 4. Triage and service clocks

[Ticket lifecycle](SRS.md#33-ticket-lifecycle) · [Incident and priority rules](SRS.md#35-incident-grouping-and-priority)

### 4.1 Ticket decisions

Validate transitions against the SRS table. Save the previous actionable state with each clarification question and restore it when answered, not on unrelated comments. Acceptance creates or links work atomically; deferral creates a dated review obligation. Check the first-offer boundary for exclusions. Send blocked-task remedies through §6.

### 4.2 Incident linking and corrections

Query candidate matches within the same project only using the proposed matching policy in the SRS. Show the evidence supporting each candidate to the PM. A suggested match does not change the ticket.

For a PM-confirmed link or reversal:

1. Acquire the project lock and read the original link and affected cases.
2. Close the earlier link, if one exists, and create the approved association, recording the reason.
3. Reconcile the affected cases by requester and task. Preserve original receipt times and attributable outcomes; do not move another person's recovery evidence.
4. Give separated reports their own next actions. Flag ambiguous historical outcomes for PM review and mark affected published periods for a labelled revision.

**Example:** Two reports from the same requester describe the same blocked task. They can belong to the same recovery case while both tickets remain distinct. A different requester has a different case even when their reports share the incident and work item.

### 4.3 Priority and service deadlines

Return a priority suggestion with the impact, criticality, workaround and deadline facts used. Missing facts trigger review; the PM confirms or overrides the suggestion. Re-evaluate affected issues when inputs change.

**Service deadline calculation:** Use the policy version, project time zone and original receipt time.

1. If no applicable service policy exists, return Not configured.
2. Iterate approved local working intervals at or after receipt, excluding holidays.
3. For the first applicable interval, start at the later of its opening time and the receipt.
4. Consume the target allowance during that interval. Carry any remaining allowance to the next working interval.
5. When the allowance is exhausted, return the calculated due instant.

**Example (V-09):** With a two-hour response allowance and working hours 09:00–17:00, a report received Monday at 16:00 consumes one hour on Monday and the remaining hour on the next working day. If Tuesday is a working day, the due time is Tuesday 10:00; a holiday moves the remainder to the next working day.

Keep previous misses after deadline changes. Compare qualifying protection events strictly before the official cut-off; an event exactly at the cut-off is late. Apply the response and resolution stop conditions in the SRS. Escalation changes decision ownership, not work stage.

## 5. Planning and delivery

[Planning and board rules](SRS.md#36-backlog-sprints-and-board) · [Work lifecycle](SRS.md#37-work-item-lifecycle-and-release)

### 5.1 Dependencies and sprint accounting

- **Dependencies:** Before adding A → B (A needs B), reject self-links and traverse B's prerequisites with a visited set. Reject if A is reachable. Repeat within the write transaction. For example, if A already depends on B and B depends on C, adding C → A would create a cycle and must be rejected.
- **Estimates:** Check active scope under the project lock. Outside active scope allow paired value/unit edits on work. In active scope use the PM sprint command, check both revisions and unit compatibility, update the work estimate, append a scope change and increment both revisions atomically. Keep a missing estimate distinct from zero.
- **Sprint baseline:** Validate goal, dates, capacity, owner, outcome and active membership. Snapshot selected items and estimates at start; additions retain first-admission estimates. Re-entry cannot multiply points. Preserve unknown estimates, original classifications and first start through escalation, carry-over and rework. Close with recorded result and improvement; keep historical scope.

### 5.2 Concurrent work starts

A check in the browser is not enough to enforce a WIP limit. Two team members may both see one free slot and click Start before either refreshes.

Under the project lock, reload the work item and current capacity. Verify Ready stage, assignment, prerequisites and blockers. Count all started unfinished work, not just items displayed in the current board filter or sprint. A routine start succeeds only when capacity remains.

```mermaid
sequenceDiagram
    participant A as Member A
    participant B as Member B
    participant H as Server handler
    participant D as PostgreSQL
    A->>H: Start X
    H->>D: Lock project and check capacity
    B->>H: Start Y
    H->>D: Wait for same project lock
    D-->>H: Last slot available for X
    H->>D: Commit X and release lock
    H-->>A: Start confirmed
    D-->>H: Lock acquired for Y
    H->>D: Recount current WIP
    D-->>H: No routine slot
    H-->>B: Deny start, explain limit
```

At capacity, require an explicit PM-approved confirmed P1 exception with owner, reason and impact. Set first start only once. A denied command does not change revision or stage.

### 5.3 Review and terminal stages

Apply the SRS transition table and open-blocker check to every entry point. Rejection returns the item to In progress with PM feedback, preserving age and history. Delivered and Cancelled are terminal; create linked follow-up work, not a reset.

## 6. Release and recovery

[Release rules](SRS.md#37-work-item-lifecycle-and-release) · [Recovery and learning](SRS.md#38-recovery-and-learning)

### 6.1 Release availability

Validate PM approval, review evidence, applicable release reference, agreed audience and non-future availability. For an explicit audience:

1. Read the intended participants and all prior availability confirmations under the project lock.
2. Reject availability records for participants outside the agreed audience. Reconcile audience changes before counting coverage.
3. Merge new confirmations into those already recorded. Mark delivery complete only once, when the nonempty intended audience is fully covered. Validate completeness of non-enumerated audiences separately.
4. Create follow-ups for newly covered eligible cases, and reconcile all covered but unserved cases, including later links. Enforce invitation uniqueness per case and remedy version.

| Example: eight eligible people, one case each | Availability | Delivery status | Eligible retry invitations |
| --- | --- | --- | --- |
| No availability confirmed | 0 of 8 | Awaiting delivery | 0 |
| First release reaches three | 3 of 8 | Awaiting delivery | Up to 3 |
| Same confirmation retried | 3 of 8 | Awaiting delivery | No duplicate invitation |
| Remaining five receive access | 8 of 8 | Delivered once | Up to 5 additional invitations |

**After delivery.** For a new requester outside the original audience, require a current eligible case whose ticket links to this work. Check PM authority, proof of access, work revision and a confirmation time between delivery and now. Insert a separate audience row with `late_evidence_ref`, audit the confirmation, advance the work revision and queue the private follow-up. Reuse prior confirmations for existing recipients. Count only rows with null `late_evidence_ref` for original coverage. Preserve the delivery timestamp, sprint results and first-offer clock.

Sending or receiving replies later does not increase delivery credit. The actual remedy offer still requires the private communication step below.

### 6.2 Private remedy offers and outcomes

Under the proposed communication boundary, commit publication of approved private retry instructions, offer, case update and retry obligation in one transaction. The first offer is the first published instructions, not an alert. Check eligibility and remedy availability; direct PM answers may qualify. Preserve the first offer and last explicit failure across further offers.

When a requester responds, match the requester, recovery case and applicable offer before accepting the explicit response once.

| Response | Processing |
| --- | --- |
| Success | Record verification for this case and reflect it on its duplicate reports only. |
| Failure | Record the failed retry and reopen the responding ticket for PM attention. |
| No response | Keep the case unverified; approved reminder or closure rules may apply. |
| Accepted reopening request | End current verification until reconfirmed. |

Neither success nor failure changes delivery credit. Preserve prior events for historical measurements.

### 6.3 Repeat-incident review

Keep repeat-review references to delivered remedies for the same confirmed cause, with an owned prevention decision. Publish only a reviewed text copy; withdrawal retains internal history.

## 7. Background processing

[Communication requirements](SRS.md#34-communication) · [HLD failure handling](HLD.md#failure-handling)

The planned worker will process tasks recorded in the database outbox. These jobs persist across restarts and contain references, not private payloads. Action queues read current obligations independently of alerts. PB-08 introduces worker claims and evidence validation. PB-12 adds notice processing.

A lease is a time-limited claim on a job. It allows one worker to process the job without permanently losing it if that process stops unexpectedly.

1. **Claim:** In a short transaction select due jobs using `FOR UPDATE SKIP LOCKED` (queue claims only). Assign a time-limited lease and claim ID.
2. **Prepare:** Check relevance; perform external work such as file inspection outside the business lock.
3. **Apply:** Use §2. Recheck claim ownership, current permissions, audience and exact object version. Suppress stale work. Commit the visible effect and job completion together. Deduplicate notices by event, recipient and purpose.
4. **Recover:** Reclaim expired leases, retry transient failures with bounded backoff and surface exhausted jobs for authorized review. Keep original event identity; never reuse stale authorization.

If a worker stops after claiming a job but before applying it, the lease expires and the job becomes eligible for another claim. If the notice was already committed, the unique event/recipient/purpose combination prevents a second visible notice.

For approved ticket alerts, use a separate email job keyed by event, recipient and purpose. Check mailbox confirmation and current access before sending. Keep the alert generic and require sign-in on the linked page. Use provider deduplication or reconcile uncertain delivery before retrying. A database commit alone cannot confirm an external send.

Scheduled sweeps find missed clock checks, reviews and pending communications after downtime. Derive due times from business events rather than process start. Respect approved reminder and closure policy; automatic closure remains off until approved.

## 8. Reporting and user views

[Metric definitions](SRS.md#4-logical-data-and-reporting)

### 8.1 Reporting calculations

- Read a consistent authorized snapshot by scope, period, policy and as-of time. Use project time zone and stable event order. Preserve population, numerator, source revision and latest included event.
- For recovery, choose one row per eligible case by first-offer period. Reconstruct its outcome through its own observation boundary **inclusively**; separate incomplete and unoffered cases. Count qualifying failure or reopening once per case, even after later success. Later replies affect live state; reasoned corrections create labelled revisions, not overwritten publications.
- For sprint metrics, reconstruct scope from recorded changes using original and first-admission estimates. Count distinct delivered top-level items; retain removals in original commitment. For blocked time, clip intervals to report period and item lifetime, sort by start and merge overlaps per item before summing.
**Why event times matter:** A recovery report published on a seven-day observation boundary must reflect the outcome then, even if the requester replies on day nine. Reconstruct the historical state from events instead of reading only the latest mutable status. The [SRS worked examples](SRS.md#42-service-measures) explain the expected metric results.

### 8.2 Shared views

- Share the authorized board/list query and command path. Show missing data using SRS conventions; recheck export preparation and retrieval permissions. On conflict refresh affected data, retain safe draft and focus an accessible explanation.

### UI components and accessibility

Use Aceternity UI first when its component fits the interaction, and use small shared Tailwind controls for needs it does not cover. Keep the same visual tokens across requester, staff and public screens.

- **Aceternity UI** provides selected visual and interactive components, such as the animated input and landing page examples. Prefer its existing components when they improve clarity; do not add a component or dependency just to use the library. Respect `prefers-reduced-motion` and keep all content and actions available with animation disabled.
- **Shared Tailwind controls** cover common product behavior Aceternity does not provide. Keep one implementation for each control, use native HTML elements where they meet the need, and keep interaction state inside the feature that owns it.
- **Lucide React** (`lucide-react`) provides interface icons. Give icon-only controls an accessible name, hide decorative icons from assistive technology and pair status icons with text.

Check keyboard navigation, visible focus, accessible labels and errors, and layout at 320 CSS pixels and 200% zoom under [SRS NFR-07, NFR-08 and NFR-15](SRS.md#usability-and-accessibility).

### Client state and requests

Redux Toolkit is for client state shared across components, not a second authoritative copy of the database. Axios handles interactive HTTP requests; server-rendered components access authorized services directly.

For example, a project filter may be shared by the board and task list through Redux Toolkit. A field in a single form can remain component-local. If the user changes projects while a previous request is in flight, ignore the old response even if it arrives later.

- Create a [Redux Toolkit](https://redux.js.org/usage/nextjs) store per rendered workspace with a Client Component provider; never share server stores across requests. Share filters and pending UI state. Keep simple form state local; exclude passwords, tokens, evidence bytes and private messages from Redux actions, persistence and logs.
- Use a same-origin [Axios](https://axios-http.com/docs/instance) client with bounded timeout and cancellation signals for superseded reads. Server Components call services directly. Route Handlers verify session, mutation origin and authorization.
- Clear scoped state on sign-out, access loss or scope change; cancel requests and discard late results from the previous context. Never automatically replay a mutation from an interceptor. Reconcile an uncertain write using the same attempt before retrying; display receipts only after confirmation.

## 9. Verification and open decisions

These implementation checks supplement the [SRS acceptance tests](SRS.md#6-verification). They are pending.

| Engineering test | Expected result |
| --- | --- |
| Force outbox insertion failure | No ticket, history, obligation or receipt survives. Retry saves one complete submission. |
| Lose response after commit | Same attempt returns original receipt; another intentional attempt creates a new ticket. |
| Race starts for one WIP slot | At most one routine start commits. |
| Revoke access while notice or download is pending | No protected content is returned; previous rights are not restored. |
| Switch workspaces during an Axios read; render concurrent users | Late results cannot enter the new context; Redux stores remain isolated. |
| Repeat partial release and measure at boundary | No repeated credit/invitations; late outcomes preserve prior measurement. |

Follow the open policies in [PRD §7](PRD.md#7-risks-and-open-decisions), [SRS §7](SRS.md#7-supporting-information) and the architecture decisions in [HLD §8](HLD.md#8-decisions-and-review). Do not implement deferred integrations or unapproved optional features prematurely.

**Format references:** [SWEBOK v4, Software Design](https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf#page=87) and [NASA SWE-058, Detailed Design](https://swehb.nasa.gov/spaces/SWEHBVD/pages/102695443/SWE-058%2B-%2BDetailed%2BDesign). See also [PostgreSQL transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html) and [lock ordering](https://www.postgresql.org/docs/current/explicit-locking.html).
