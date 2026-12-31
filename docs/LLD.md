# Project-Based Ticket Management System

**Low-Level Design (LLD)** · NIC-PTM-LLD v0.2 · 30 December 2026 · Draft for engineering review

**Design baseline** — [PRD v0.2](PRD.md) · [SRS v0.2](SRS.md) · [HLD v0.2](HLD.md)

[Interfaces](#1-internal-interfaces) · [Transactions](#2-command-execution) · [Intake](#3-access-and-intake) · [Triage](#4-triage-and-service-clocks) · [Sprints](#5-planning-and-delivery) · [Recovery](#6-release-and-recovery) · [Workers](#7-background-processing) · [Reports](#8-reporting-and-user-views) · [Checks](#9-verification-and-open-decisions)

**Purpose.** Define the units engineers can implement and test inside the [six HLD modules](HLD.md#4-module-ownership). Start with the shared command handler in §2, then use the section for the feature being built.

**Scope.** The SRS governs transitions, calculations and permissions. This document explains how to enforce them. Physical keys, tables and indexes belong in the ERD and schema. HTTP routes, payloads and status codes belong in the API specification. The [ORM decision](HLD.md#accepted-data-access-decision) is final. Implementation details below remain open for review.

## 1. Internal interfaces

Keep the web and worker entry points thin. Both call the same application handlers. Each write handler loads authorized state, invokes a domain function and applies its decision in one transaction. Domain functions receive time and policy explicitly so tests can reproduce boundary cases.

| Module | Representative internal call | Returns or records |
| --- | --- | --- |
| Access and projects | `authorize(actor, scope, action, resource)` · `transferPM(project, successor)` | Permitted view or denial, reassigned obligations |
| Tickets and conversations | `submit(attempt, draft)` · `decide(ticket, action)` · `post(thread, audience, message)` | Receipt, ticket transition or private message |
| Incidents and priority | `suggestMatches(report, policy)` · `changeLink(report, incident, decision)` · `dueAt(receipt, calendar, allowance)` | Candidate evidence, reconciled links or due instant |
| Planning and delivery | `admit(sprint, item)` · `start(item, capacity)` · `confirmAvailability(release, audience)` | Scope entry, work transition or coverage change |
| Recovery and knowledge | `offer(caseRef, remedy)` · `respond(caseRef, outcome)` · `reviewRepeat(incident, priorFix)` | Private invitation, outcome or prevention action |
| Reporting | `measure(scope, period, asOf, policy)` | Authorized figures, population, cut-off and revision |

These are abbreviated signatures. Every handler also receives server-established actor and scope. A handler coordinates across modules through their public functions. Only the owning module writes its state. Inject a clock, policy reader, repositories, transaction manager and private file adapter at the application boundary. Unit tests substitute a fixed clock and controlled records.

### Database access with Drizzle ORM

The web application and worker share repositories built with `drizzle-orm` for PostgreSQL 17. Keep database clients and table mappings in the server-side data access layer. Return only authorized fields to callers. Domain functions work with business values and stay independent of Drizzle types.

Use typed queries for routine reads and writes. For queries such as worker claims with `FOR UPDATE SKIP LOCKED` or reporting aggregations, use Drizzle's [parameterized SQL template](https://orm.drizzle.team/docs/sql) when needed. Bind input values as parameters and restrict dynamic sort columns to an approved list.

**Proposed migration workflow.** Keep the reviewed PostgreSQL schema as the baseline. Use [Drizzle Kit custom migrations](https://orm.drizzle.team/docs/kit-custom-migrations) for versioned SQL changes, including trigger definitions. Update the TypeScript mappings in the same change. Apply migrations to an isolated PostgreSQL 17 database and run the schema checks and repository tests before release. Verify that composite foreign keys, partial indexes and triggers still enforce the intended rules.

### Shared command contract

```ts
type Command<T> = Readonly<{
  attempt: string
  expectedRevision?: number
  input: T
}>

type Result<T> =
  | { kind: "applied" | "replayed", value: T }
  | { kind: "invalid", fields: readonly string[] }
  | { kind: "rejected", reason: string }
  | { kind: "unavailable" | "conflict" | "reconcile" | "retryLater" }
```

- `attempt` identifies one intentional operation. Keep it through interruption. A deliberate new action receives a new value.
- `expectedRevision` is required for decisions based on a previously displayed state. Create operations can omit it. Additional affected records are checked again under the same transaction.
- `unavailable` conceals missing and inaccessible private resources. `conflict` asks an authorized caller to refresh. `reconcile` means the caller must check a possibly committed result before retrying. `retryLater` indicates a known temporary failure with no commit. Only authorized callers receive field errors or safe rejection reasons such as a work-in-progress (WIP) limit.

## 2. Command execution

Use a PostgreSQL driver that supports [interactive Drizzle transactions](https://orm.drizzle.team/docs/transactions). The command handler wraps each execution in `db.transaction` and passes the callback's `tx` handle to every participating repository. Use `tx` for the lock, access recheck, writes, history, receipt and outbox. A repository that uses a separate connection here could commit part of a failed command.

For the pilot, serialize short business writes within each project. Acquire the project write lock first, then read mutable state in a fresh statement under PostgreSQL Read Committed. All writers, including scheduled decisions, follow the same convention. Guard division-wide operations such as project creation separately. When both scopes are necessary, take the division first and project locks in stable identifier order.

```text
execute(actor, scope, operation, command)
  verify session and establish permitted scope
  begin transaction
    lock the affected scope
    refresh access and check permission to inspect this operation
    find prior result by actor, scope, operation and attempt
    if found, check matching input, end transaction and return permitted receipt
    authorize the new action against current state
    compare expected revision and evaluate the domain rules
    apply changes and append history, obligations and pending jobs
    save the attempt result in the same transaction
  commit
  return the authorized result
```

Record actor, time, project, reference, change and required reason in restricted history. Use a new entry for corrections. Apply holds before any retention action. Exclude private content from operational logs.

Replaying an accepted action returns its original reference after a fresh access check. A changed input under the same attempt is a conflict. Check replay before checking the old revision, otherwise a lost response could make a successful write appear stale.

Reject invalid changes as a unit. Never return success before commit. Roll back on any failed write. Retry a known transient rollback only within a bounded budget using the same attempt and fresh authorization. If commit status is unknown, reconcile first. Keep file transfers, remote calls and full report calculations outside the lock.

**Contention risk.** Unrelated writes in a busy project can queue behind each other. Measure lock wait separately from request latency under V-21. Narrow the lock scope only after proving the same cross-record invariants with concurrency tests.

## 3. Access and intake

### 3.1 Access and ownership

[Source rules](SRS.md#22-role-boundaries) · IAM-01–04, PRJ-01–06

Resolve the current user from the application-managed Better Auth session stored in PostgreSQL through Drizzle. A sign-in failure uses the approved account recovery route. Derive permissions from project membership, selected workspace, relationship to the record and audience. Scope reads before filtering, counting or pagination. Use a separate personal view even when the requester is a staff member. Clear session access on sign-out and discard stale view data on project or workspace changes.

- **Project setup.** Validate code uniqueness, required fields and project manager (PM) eligibility. Permit intake only for an active project with exactly one eligible PM. A vacancy pauses new work and alerts the Head of Division (HoD).
- **PM transfer.** Verify HoD authority, lock the project, verify the successor, replace management rights and move open decisions, reviews, risks and follow-ups together. Preserve original authorship. Re-evaluate queued recipients.
- **Membership and archival.** Reject duplicate membership. Return orphaned assignments to the PM on removal. Before archival, find unresolved tickets, work and follow-ups lacking a valid handover. Reject the change if any remain. Route a late reply through the original case without granting access to another project.

### 3.2 Submission and evidence

[Source rules](SRS.md#32-report-submission) · IN-01–06, COM-01–05

1. The portal selects the sole eligible project when possible. Preserve English text in a safe, requester-scoped draft. Show sensitive-data warnings and upload limits before submission.
2. Validate the type and either nonblank text or a permitted, validated recording. If audio is disabled or fails, preserve the text option. Never accept an empty report because a recording is still pending.
3. Run `submit` through the command handler. Create the stable reference, original receipt time, New ticket, PM triage action and pending notice together. A lost response uses the same attempt.
4. Store optional files in the private `ticket-evidence` bucket under server-generated keys, with quarantine and released objects in the same bucket. Bind each validated result to its uploader, intended audience and exact file version in PostgreSQL. Replacing a file invalidates any pending result for the previous version. Recheck authorization on attachment and retrieval. A rejected optional file can be added later without resubmission.

Use separate operations for internal notes and requester replies. Display the audience before sending. A staff note cannot be republished by switching its audience. Expand PM-approved shared updates into individual private messages. Validate each watcher and mention against current access.

## 4. Triage and service clocks

### 4.1 Ticket decisions and incident links

[Ticket rules](SRS.md#33-ticket-lifecycle) · [Incident rules](SRS.md#35-incident-grouping-and-priority) · TKT-01–08, INC-01–06, PRI-01–06

`decide` looks up the allowed source states for the requested action in SRS §3.3. Reject unlisted transitions. Collect the required reason and requester-visible next step. Resolve or withdraw any outstanding question before a final disposition.

| Operation | Implementation detail |
| --- | --- |
| Ask and reply | Save the previous actionable state against the question. Restore it only when that clarification is answered. A comment alone leaves state unchanged. |
| Accept or defer | Atomically create or link work on acceptance. A deferral records a review point and an obligation that becomes due. |
| Decline, redirect or withdraw | Check the first-offer boundary. Close only that report with its exclusion reason. Do not forward private content. |
| Answer or reopen | A remedy for a blocked task enters the offer flow. Conclude information requests and suggestions with an explanation. A reopening request awaits PM review. An explicit failed retry reopens directly. |

**Matching.** Under the proposed policy, suggest an exact nonblank error reference, or matching module and version inside the configured window. Without a window, use only the error reference. Restrict candidates to the same project and show the matching evidence. The PM decides each link.

**Regrouping.** Before changing a link, capture the affected reports and cases. Rebuild memberships for the old and new incident using requester and affected task. Count distinct people per incident independently of case count. Preserve original receipts and each person's own outcome evidence. If an outcome cannot be attributed safely, retain its history and flag the case for PM review. Give every separated report a next action. Record the reason and mark affected published figures for revision.

### 4.2 Priority and time

Return a priority suggestion with the impact, essential task, workaround and deadline facts used. Missing facts trigger review. Only the PM confirms or overrides priority. Re-evaluate affected work when a deadline changes, preserving earlier misses. A reassignment request leaves the current owner responsible until accepted. Reassignment, waiting and grouping never restart a service clock.

For the proposed service clock, iterate approved working intervals in the project time zone, excluding holidays. Begin each interval at the later of its opening and the original receipt. Consume the remaining allowance across intervals until it fits. Return the calculated instant. With no applicable policy, return *Not configured*.

**Boundary example.** A two-hour allowance starting at 16:00 on a 09:00–17:00 calendar leaves one hour for the next working day. The target is 10:00. A response clock stops on a substantive reply. A resolution clock stops on a remedy offer or communicated final decision. For deadline protection, compare the qualifying response or escalation strictly before the official cut-off. An event exactly at the cut-off misses it. Escalation changes the decision owner without advancing the delivery stage.

## 5. Planning and delivery

[Planning rules](SRS.md#36-backlog-sprints-and-board) · [Work rules](SRS.md#37-work-item-lifecycle-and-release) · PLN-01–08, BRD-01–04, WRK-01–08

### 5.1 Sprint and dependency checks

- For a proposed dependency where A needs B, reject A equal to B. Follow B's prerequisites with a visited set. If A is reachable, reject the cycle. Repeat the check inside the write transaction.
- Validate the sprint goal, dates, capacity units and selection. Require an owner and expected outcome for routine items. Reject membership in a second active sprint. Preserve missing estimates as unknown.
- Freeze the original selection and estimates at sprint start. For later additions, retain the first admission estimate. Re-entry cannot earn a second allocation. Expediting an existing planned item preserves its classification. Between sprints, record project flow only.
- At close, record the goal result, explanation and owned improvement. Preserve scope changes and outcome categories. Returning unfinished work to planning preserves its current stage, blockers and first start.

### 5.2 Competing starts

All UI actions use the same `start` handler. Check the Ready stage, eligible assignee, dependencies and blockers. Then count every started unfinished project item, including those hidden by filters, blocked, in review or awaiting delivery. The capacity decision and the start share the project lock. A routine start requires the current count to be strictly below the approved limit.

```mermaid
sequenceDiagram
    participant A as Member A
    participant B as Member B
    participant P as Planning handler
    participant D as Database
    A->>P: Start item X
    P->>D: Lock project and check capacity
    B->>P: Start item Y
    P->>D: Wait for the same project lock
    D-->>P: One slot available to A
    P->>D: Commit X and release lock
    P-->>A: Start confirmed
    D-->>P: Grant B the lock
    P->>D: Recount current WIP
    D-->>P: Limit reached
    P-->>B: Explain denial and refresh
```

At capacity, require an explicit PM-approved exception for this confirmed P1 item, including owner, reason and impact on commitments. Reducing the limit cannot evict work. Only the first successful start sets the start time. On denial, release the lock without changing the item or its revision.

### 5.3 Review and terminal stages

`advance` checks open blockers before any forward move. Each blocker retains its cause, owner, next action and time interval. Allow authorized rejection, reassignment and cancellation while blocked. Rejection returns evidenced work to In progress with the PM's reason. Acceptance normally enters Awaiting delivery. An immediately usable internal result can finish at acceptance.

Cancellation removes unfinished work from WIP without earning delivery credit. Require a reason and next steps for linked tickets. Never mutate a Delivered or Cancelled stage to restart work. Create linked follow-up work instead.

## 6. Release and recovery

[Release rules](SRS.md#37-work-item-lifecycle-and-release) · [Recovery rules](SRS.md#38-recovery-and-learning) · REL-01–03, REC-01–07, KNW-01–03

### 6.1 Coverage and invitations

`confirmAvailability` validates PM authority, review evidence, agreed audience, release reference where applicable and the actual availability time. Reject future availability. Use the following pure function for a release with an explicit audience. Its inputs contain stable audience identifiers, never contact details.

```ts
function extendCoverage(
  intended: ReadonlySet<string>,
  available: ReadonlySet<string>,
  confirmed: ReadonlySet<string>
) {
  const next = new Set(available)
  for (const id of next) {
    if (!intended.has(id)) throw new RangeError("Reconcile prior audience")
  }
  const added: string[] = []
  for (const id of confirmed) {
    if (!intended.has(id)) throw new RangeError("Outside release audience")
    if (!next.has(id)) added.push(id)
    next.add(id)
  }
  const complete = intended.size > 0 && [...intended].every(id => next.has(id))
  return { next, added, complete }
}
```

Treat a mismatched audience as a conflict and reconcile it before continuing. Persist the updated coverage with the release history. Record delivery once when the full agreed audience has access. Repeated confirmations preserve the original credit and invitation records. Use newly covered participants for immediate follow-up, then reconcile all covered but unserved eligible cases to catch later links or interrupted communication.

### 6.2 Private offers and replies

The proposed offer boundary is publication of approved retry instructions in the requester's private conversation. Check current eligibility, availability for this person and whether this case has already received this remedy version. A direct PM remedy can qualify without a software release.

```mermaid
flowchart TD
    A["Eligible case and available remedy"] --> B{"Private instructions published?"}
    B -->|No| C["Keep communication pending"]
    B -->|Yes| D["Record offer and preserve first offer time"]
    D --> E{"Explicit reply?"}
    E -->|Success| F["Verify the case and close linked duplicates"]
    E -->|Failure| G["Record failure and reopen this ticket"]
    E -->|No| H["Keep recovery unverified"]
    G --> I["Create PM follow-up"]
    I -->|Further remedy| A
```

Commit the private message, offer, case change and retry action together. A notification is secondary. A new offer can invite another retry while retaining the first offer time and the last explicit failure for measurement. A rating, read receipt or administrative closure cannot establish success.

`respond` checks the requester, case and applicable offer. Apply an explicit outcome once, retaining earlier attempts. A failure affects only the responding ticket and its case. A separate requester appeal to reopen a closed report requires a PM decision. Success applies to duplicate reports of the same case. An accepted reopening ends current verification until success is reconfirmed. Requester replies leave delivery credit unchanged.

**Learning.** Search internal remedies through authorized views. A repeat requires the same confirmed cause and a past delivered remedy. Keep the prevention decision, owner and next review. Publishing guidance creates a reviewed copy without private evidence. Withdrawal removes requester access while retaining internal history.

## 7. Background processing

[Failure handling](HLD.md#failure-handling) · COM-02–05, NFR-02–04, NFR-09–10, NFR-12

The business transaction writes a durable outbox entry describing the task. Store references to protected records in the job. Resolve permitted content only during processing. The action queue reads current obligations directly, so a failed alert cannot hide an outstanding decision.

1. **Claim.** Select due jobs in a short transaction. Skip locked jobs only for queue claims. Record a time-limited lease and claim identifier, then release the transaction.
2. **Prepare.** Check that the obligation is still relevant. Do file inspection outside any business lock. Set aside invalid evidence. Recheck the exact version before publishing a result.
3. **Apply.** Enter the normal command path. Verify that the worker still owns the claim. Re-evaluate current audience and access. Suppress stale work. Make each in-app notice unique to its source event, recipient and notice purpose. Save the visible effect and completion together.
4. **Recover.** Reclaim expired leases. Retry transient failures with bounded backoff. Surface exhausted jobs for authorized review. Reprocessing uses the original event identity. Never retry an obsolete authorization decision.

A scheduled sweep finds overdue reviews, missed clock checks and outstanding communication after downtime. Derive due times from the business event, independent of worker start time. Reminders and administrative closure require approved rules. Until then, keep automatic closure off.

## 8. Reporting and user views

[Reporting rules](SRS.md#4-logical-data-and-reporting) · RPT-01–04, MET-01–16

### 8.1 Historical results

`measure` takes a permitted scope, period, observation instant and policy version. Read a consistent snapshot. Filter by project and period before aggregating. Count demand by report, impact by person per incident and delivery by top-level item. Use the project's time zone and stable event order to break ties. Record the source revision and the latest included event so delayed updates can be identified.

- **Recovery.** Select eligible cases by first offer. Keep unoffered cases and incomplete windows visible separately. Under the proposed convention, the window ends at the same local time seven calendar days later. Apply events through that instant inclusively. Count unanswered cases in the completed population. Count a failed retry or approved reopening once per case, even after later success.
- **Corrections.** A later response changes live state. A reasoned grouping or eligibility correction creates a labelled revision for affected periods and preserves the prior publication. Restrict every historical view using current permission.
- **Sprint results.** Reconstruct the scope at each event, retaining the original plan and additions separately. Count distinct delivered top-level work only once. Exclude cancellations and subtask credit. Preserve removals in the original commitment denominator.
- **Flow.** Clip blocker intervals to the report period and the item's lifetime. Merge overlaps per item before summing. Compute cycle time from the original start, including blocked and release waits.

For recovery, take one row per eligible case after restricting the first-offer period. Each row represents the outcome at its own observation boundary. The reopening flag records whether a qualifying event ever occurred inside the window. Keep the population and numerator together.

```ts
type CaseWindow = Readonly<{
  boundary: number
  verifiedAtBoundary: boolean
  reopenedWithinWindow: boolean
}>

function recoveryCounts(cases: readonly CaseWindow[], asOf: number) {
  const complete = cases.filter(c => c.boundary <= asOf)
  return {
    denominator: complete.length,
    verified: complete.filter(c => c.verifiedAtBoundary).length,
    reopened: complete.filter(c => c.reopenedWithinWindow).length,
    pending: cases.length - complete.length
  }
}
```

The blocker helper receives intervals already clipped to the reporting window, in milliseconds. Touching intervals can merge without changing elapsed duration.

```ts
function blockedMs(intervals: ReadonlyArray<readonly [number, number]>) {
  let total = 0
  let coveredUntil = -Infinity
  for (const [start, end] of [...intervals].sort((a, b) => a[0] - b[0])) {
    if (end <= start) continue
    total += Math.max(0, end - Math.max(start, coveredUntil))
    coveredUntil = Math.max(coveredUntil, end)
  }
  return total
}
```

### 8.2 Read models and interactions

Use one authorized query for board and list. Pass only the fields needed for the active view to the browser. Apply the same commands for keyboard controls and dragging. On a conflict, refresh the affected view, retain safe draft input and move focus to an accessible explanation.

Distinguish zero, no history, missing configuration and unavailable data. Attach counts, units, scope, time zone and as-of time to results. Use N/A for a zero denominator. Recheck access when preparing and retrieving an export. Shared summaries omit evidence and private conversations. The HoD sees permitted division totals without cross-project identity matching.

## 9. Verification and open decisions

### Review cases

The [SRS acceptance checks](SRS.md#6-verification) remain authoritative. These are implementation checks to run when the system exists.

| Focus | Expected evidence | SRS |
| --- | --- | --- |
| Access and history | A replaced PM loses management rights on the next request. A pending notice cannot restore it. Audit authorship survives. | V-01, V-02, V-06, V-18 |
| Intake and decisions | Replay one interrupted submission, then submit deliberately again. Expect two references. Clarification restores the prior state. | V-03, V-04 |
| Transaction rollback | Force the outbox insert to fail during submission. Verify that no ticket, history, triage action or receipt survives. Retry the same attempt and expect one complete submission. | V-03 |
| Optional features and independence | Verify enabled and disabled paths. Complete core intake without any project integration. | V-05, V-23 |
| Grouping and learning | Reversing an incorrect link preserves all reports. A duplicate alone cannot establish recurrence. | V-07, V-16 |
| Capacity and clocks | Race two routine starts for one slot. Admit one. Exercise a PM-approved P1 exception separately. Check the strict cut-off. | V-08, V-09, V-19 |
| Planning and flow | Reject cycles. Deliver 48 planned and 6 added points against 60 original points. Expect velocity of 54 points and 80% predictability. Overlapping 10:00–12:00 and 11:00–13:00 blocks total three hours. | V-10, V-11, V-12 |
| Release and recovery | Confirm three of eight twice. Publish one approved remedy to each eligible case. Expect three invitations in total. Full release earns one delivery. Six successes at the boundary remain 75% after a later seventh success. | V-13, V-14, V-15 |
| Views and operation | Compare permitted totals and accessible interactions. Measure lock waits, notice lag and response time. After restoration, reconcile access, receipts and outcomes before resuming jobs. | V-17, V-20, V-21, V-22 |

### Decisions carried forward

Follow the [PRD decisions](PRD.md#7-risks-and-open-decisions), [SRS interpretations](SRS.md#71-constraints-and-decisions) and [HLD review items](HLD.md#8-decisions-and-review). The application runs Better Auth with PostgreSQL-backed sessions; Neon Managed Better Auth stays disabled while production hosting remains under review. Use one private `ticket-evidence` bucket per environment. Eligible requester provisioning and account recovery, evidence policy, calendar and sprint policies, communication timing, observation windows and quality targets remain subject to review.

The pilot keeps voice, known issues, published guidance, exports and defect escape reporting independently optional. Following a known issue creates no ticket until the person explicitly reports impact. Keep intake origin and confirmation source for future extensions. The SDK, automatic recovery feeds and cross-project correlation remain deferred.

**Engineering references.** This project-specific design draws on [SWEBOK v4, Software Design](https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf#page=87) and [NASA SWE-058, Detailed Design](https://swehb.nasa.gov/spaces/SWEHBVD/pages/102695443/SWE-058%2B-%2BDetailed%2BDesign). Implementation guidance includes [PostgreSQL transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html), [lock ordering](https://www.postgresql.org/docs/current/explicit-locking.html), [queue claims](https://www.postgresql.org/docs/current/sql-select.html) and [OWASP authorization checks](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).
