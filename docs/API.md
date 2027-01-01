# Project-Based Ticket Management System

**API Specification** · NIC-PTM-API v0.2 · 31 December 2026 · Draft for engineering review

**Inputs:** [PRD](PRD.md), [SRS](SRS.md), [HLD](HLD.md), [LLD](LLD.md), [ERD](ERD.md)

**Machine-readable contract:** [openapi.json](openapi.json) (OpenAPI 3.1.1)

[Conventions](#2-api-conventions) · [Security](#3-authentication-and-authorization) · [Commands](#4-write-operations-and-reconciliation) · [Errors](#5-error-contract) · [Endpoint catalog](#6-endpoint-catalog) · [Examples](#7-request-and-response-examples) · [Review](#8-review-and-verification)

## 1. Purpose and scope

This specification defines the planned HTTP interface used by the NICdesk requester and staff workspaces. It is design-first: the current application contains prototype screens and database adapters, but the business endpoints and authentication are not implemented yet.

The OpenAPI document is the authoritative definition of operation IDs, methods, paths, parameters, request bodies and response schemas. This Markdown document explains common interface rules and provides a navigable catalog. Keep the two synchronized; do not copy business transition rules or metric formulas here. The SRS governs behavior, HLD governs architecture, LLD governs processing algorithms, and ERD/SQL govern storage.

**Agreed baseline:** One NIC division, project-level ownership, five roles (Admin, HoD, project manager, team member, requester), no multi-tenancy. Requesters can create an account using Google sign-in or email/password without a NIC email/domain restriction. Admin sets up HoD accounts at division scope and PM/team-member accounts for a project. PMs may add team members to managed projects; HoD appointment of a PM remains separate. Admin cannot access project records. Next.js, TypeScript, selected Better Auth, Redux Toolkit and Axios, Drizzle ORM with Neon PostgreSQL, private evidence storage, and a planned background worker. Development and production are the only persistent environments.

The contract covers mandatory pilot capabilities, including Agile planning and recovery. Optional voice, known issues, guidance, exports and defect measures remain gated by PRD decisions. It excludes billing, AI intelligence, public SDK endpoints, automatic recovery feeds and integrations with the existing NIC Service Desk.

## 2. API conventions

| Item | Contract |
| --- | --- |
| Base path | `/api/v1` relative to the application origin. Local development: `http://localhost:3000/api/v1`; production HTTPS origin is not assigned yet. |
| Representation | JSON (`application/json`), except multipart evidence upload, file/CSV download, and RFC 9457 problem responses. |
| Naming | Resource paths use kebab-case and plural collections; JSON fields use camelCase. IDs are opaque strings, including values mapped from database bigint IDs. |
| Time | RFC 3339 timestamps with an offset. Return instants in UTC; display using project time zone when relevant. |
| State | Stable machine-readable enum values, distinct from UI labels. Ticket state, work stage and recovery state are independent. |
| Writes | POST for creation and explicit business commands; PATCH for permitted field changes. No generic lifecycle/status update or destructive record deletion. |
| Versioning | Add compatible optional fields within v1. Breaking changes require a reviewed new version; never silently reinterpret existing enum values or fields. |
| Caching | Protected responses must not be shared-cacheable. Use `Cache-Control: private, no-store` for protected results and errors. |

### 2.1 Lists and filters

Collection responses use one format:

```json
{
  "items": [],
  "nextCursor": null
}
```

Use `limit` (proposed default 20, maximum 100) and the opaque `cursor` for the next page. Every cursor is tied to the authorized scope, filter set and stable ordering. Reject mismatched or malformed cursors rather than broadening the query. Authorize before filtering, counting, sorting and paging. An empty authorized list is not an unavailable result. The API does not return a count of hidden records.

Work item list and board use the same endpoint and filters; grouping into columns is a presentation concern. The server calculates complete project WIP independently of UI filters. See the SRS for metric calculations and the LLD for concurrency.

### 2.2 Data representation

- Public requester lookups use the ticket's stable reference. Database row IDs, raw object keys, credential material and internal audit JSON are not requester-facing representations.
- On staff paths use opaque scoped IDs; authorization is required even if an identifier is known. Read projections contain only permitted fields.
- Required fields, nullability, action variants and allowed values are defined in OpenAPI schemas. Missing optional configuration is not zero. Reject unknown write fields, including attempts to set actor, server timestamps, derived state or computed figures.
- A requester's report description may compose the prototype's summary and details. Persist the affected task during PM triage; optional report detail may be provided in description. Do not assume prototype-only fields or status labels are schema columns.

## 3. Authentication and authorization

### 3.1 Session boundary

Better Auth is selected for application-managed sessions. Mount its configured handlers at `/api/auth/*` separately from this versioned business API. Its sign-in, sign-out and recovery contracts are owned by the selected library and enabled identity configuration. Google sign-in and email/password account creation are selected for requesters; email verification is not required for email/password accounts. Those users can request a one-time reset link at their registered email; it expires after 30 minutes and can be resent once per minute, up to five times per hour. Google users recover through Google. Users who lose access to their email account recover it through that email provider; NICdesk has no manual email-account recovery. Revoke existing sessions after reset and use safe responses that do not reveal whether an account exists.

Requesters can create accounts with Google sign-in or email/password and have no NIC email/domain restriction. The Admin provisions HoD accounts at division scope and PM/team-member accounts for a project. The PM can add an existing eligible account to a managed project, granting access immediately without a separate membership acceptance. PM account setup does not itself appoint that PM to a project; the HoD performs that appointment. A trusted system owner manually provisions the first Admin. Admin account provisioning does not grant access to tickets, project data or private evidence.

The browser uses the same-origin session cookie; do not put session tokens into Redux Toolkit, local storage, or Axios logs. Apply secure cookie settings in HTTPS production, verify request origin/CSRF protections for state-changing requests, and deny unknown sessions. Keep CORS restricted to the same origin for the pilot. The OpenAPI cookie name represents the standard Better Auth cookie configuration; confirm actual configured secure prefix/name at integration.

### 3.2 Role and scope

| Context | Accessible interface |
| --- | --- |
| Admin | Create/setup HoD, PM and team-member accounts with the intended scope. No ticket, project or private evidence access through the Admin role. |
| Requester (personal) | `/me/projects`, `/me/tickets`, personal evidence, publications, actions/notices. Staff may use this personal context independently of staff privileges. |
| Head of Division | Project creation and management, manager appointment/transfer, aggregate reports, escalation responses and attached files in division projects. No private conversation access. |
| Project manager | Managed project triage, membership, priorities, assignments, planning, review, delivery, recovery and authorized reporting. |
| Team member | Authorized shared project work, estimates, blockers, dependencies, submission for review, relevant history and attached files in their project. No private conversation access, priority confirmation or release approval. |

Every OpenAPI operation lists candidate roles in `x-roles` and SRS requirements in `x-srs`. Cross-cutting access, privacy and command requirements apply via `x-common-srs`. These are maximum intended contexts, **not** authorization grants. Determine identity, current project membership, owner/assignee relationship, record status and permitted audience on every protected request. The requester context on `/me/tickets` applies to every signed-in eligible account that has requester access, including staff; the Admin role does not automatically grant ticket access.

Only the managing PM can use staff ticket detail and conversation endpoints. The requester can access their own evidence; the HoD, PM and project team members can access attached evidence within their authorized project, without gaining private conversation access. Saved links, downloads, reports and receipt lookups recheck current access. Missing/inaccessible private references produce the same safe 404 response.

## 4. Write operations and reconciliation

The interface maps to the LLD command contract. Use an `Idempotency-Key` header containing a UUID for every business mutation (including multipart evidence upload). This is the project's attempt identifier, not a credential; it is scoped on the server to authenticated actor, project or division, operation ID and attempt.

| Contract element | Rule |
| --- | --- |
| New intent | Generate a new UUID, even when submitting an intentionally identical report. |
| Retry | Reuse the same UUID, operation, target and validated input. Changed input under the same attempt yields 409. |
| Revision check | Commands based on displayed mutable state send the resource's `expectedRevision` string in the request body. The server checks current access and compares the revision; stale decisions yield 409. |
| Confirmation | Return a successful command receipt only after the required transactional writes commit. Creation endpoints return 201 and an authorized relative `Location`; commands return 200. An authorized replay returns 200 with the same reference/time and `replayed: true`. |
| Uncertain result | If the response is lost, query `GET /command-receipts/{attempt}?operationId=...&projectId=...` using the same context. Omit projectId for division-scoped creation. A protected 404 is not evidence of a safe new attempt if authorization or commit status is uncertain. Reconcile or retry the identical attempt after server recovery, not a new UUID. |

The server records the stable original receipt and returns a permitted `resourcePath` when one exists. Fetch that resource for current state; a command receipt is not a second mutable copy of the resource. For non-resource actions (for example, a WIP exception approval), `resultRef` identifies the decision. The operation ID used for reconciliation is the exact OpenAPI `operationId`.

Axios can send these headers and preserve pending input after interrupted requests. Do not automatically replay business mutations from interceptors. Redux Toolkit may coordinate shared UI state, but only the confirmed API response establishes committed results.

### 4.1 Decisions across users and sessions

A receipt belongs to the original actor. Other participants obtain pending references from their own authorized reads. Refresh the detail after a change. A missing or superseded reference cannot authorize an action.

| Read | Next action |
| --- | --- |
| Staff ticket detail | Use `reopenRequestRef` and `reopenReason` to review a request. Use `clarificationRef` to withdraw the open question. These fields are null when resolved. |
| Work detail | The PM reviews `pendingReview.resultSummary` and `pendingReview.evidenceRef` before accepting the same result or rejecting it. Use `pendingReassignment.requestRef` to confirm an assignee change. |
| Work detail at capacity | The assignee reads the current `exceptionRef` after PM approval and sends it with `start`. |
| Closed sprint | Read `goalResult`, `explanation`, `improvement` and `improvementOwnerId`. These fields are null before close. |

Use the current ticket or work revision with its decision. Omit pending work fields when absent or unauthorized. An evidence reference always requires a fresh download authorization.

### 4.2 Estimates

Supply `estimate` and `estimateUnit` together. Omit both at creation for unknown effort. For edits, omit both to leave them unchanged or send both as null to clear them. Outside active sprint scope, edit through the work item. In active scope, only the PM can use the sprint `reestimate` action with `expectedRevision` for the sprint and `expectedWorkRevision` for the item. Ordinary estimate edits then return 409.

## 5. Error contract

Use HTTP status codes according to [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html). Business API errors use [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html) `application/problem+json`: `type`, `title`, `status`, `code`, `requestId`, optional safe `detail`, field `errors` with JSON Pointers, and optional `reconcileRequired`.

| HTTP | Example code | Client action |
| --- | --- | --- |
| 400 | `INVALID_REQUEST` | Correct malformed JSON, absent attempt UUID or invalid filter/cursor. |
| 401 | `AUTH_REQUIRED` | Re-authenticate using approved Better Auth flow. |
| 403 | `FORBIDDEN` | Access denied to a known/allowed context or operation; do not infer private record existence. |
| 404 | `NOT_FOUND` | Missing or inaccessible private reference. Same safe message for both. |
| 409 | `REVISION_CONFLICT`, `IDEMPOTENCY_CONFLICT`, `INVALID_TRANSITION`, `WIP_LIMIT`, `DEPENDENCY_CYCLE`, `FEATURE_DISABLED` | Refresh, reconcile or explain permitted business-rule rejection. Never silently override. |
| 413 / 415 | `FILE_TOO_LARGE` / `UNSUPPORTED_MEDIA` | Respect approved upload policy; retain text intake. |
| 422 | `VALIDATION_FAILED` | Show field-level safe errors. |
| 429 | `RATE_LIMITED` | Back off; respect `Retry-After` when provided. Limits require operational review. |
| 500 / 503 | `UNAVAILABLE`, `RECONCILE_REQUIRED` | Show safe error. If commit is uncertain, reconcile before retry. |

Do not return SQL errors, stack traces, raw object storage errors, personal metadata of other requesters or secrets. Authentication-library errors outside the business API follow its contract. Error codes are proposed stable identifiers for this API version, not new business policies.

## 6. Endpoint catalog

Paths below are relative to `/api/v1`. The complete per-operation details, field schemas, roles, examples, errors and SRS references are in [openapi.json](openapi.json). A listed endpoint is a planned interface, not an already implemented route. The catalog is organized by responsibility; each item represents an interface capability, not a separate service, module folder or deployment.

### Identity and projects

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/me` | Read current account and authorized workspace contexts |
| POST | `/admin/accounts` | Admin sets up a HoD, PM or team-member account |
| GET | `/me/projects` | List eligible requester contexts |
| GET | `/projects` | List authorized projects |
| POST | `/projects` | Create project |
| GET | `/projects/{projectId}` | Read project |
| PATCH | `/projects/{projectId}` | Edit project while preserving issued references |
| POST | `/projects/{projectId}/manager-transfers` | Appoint or replace PM |
| POST | `/projects/{projectId}/archival` | Archive after authorized handover checks |
| GET | `/projects/{projectId}/members` | Read authorized project membership |
| GET | `/projects/{projectId}/eligible-accounts` | Find eligible accounts to appoint or add |
| POST | `/projects/{projectId}/membership-changes` | Add an eligible account or remove a project member; adding grants access immediately |
| GET | `/projects/{projectId}/policy` | Read effective approved project policy |
| POST | `/projects/{projectId}/policies` | Record a version of approved project settings |
| GET | `/command-receipts/{attempt}` | Reconcile a command under current access |

### Requester portal

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/me/tickets` | List personal tickets |
| POST | `/me/tickets` | Submit private report |
| GET | `/me/tickets/{ticketRef}` | Read personal ticket by reference |
| GET | `/me/tickets/{ticketRef}/messages` | Read requester-visible conversation |
| POST | `/me/tickets/{ticketRef}/messages` | Reply to personal report or clarification |
| POST | `/me/tickets/{ticketRef}/attachments` | Attach optional evidence to existing report |
| POST | `/me/tickets/{ticketRef}/reopen-requests` | Request PM decision on closed ticket |
| PATCH | `/me/tickets/{ticketRef}/rating` | Record rating independently of recovery |
| POST | `/me/tickets/{ticketRef}/offers/{offerId}/outcomes` | Record explicit retry success or failure |
| GET | `/me/tickets/{ticketRef}/history` | Read permitted personal progress history |

### Evidence and files

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/me/projects/{projectId}/evidence` | Upload one private evidence object |
| GET | `/me/projects/{projectId}/evidence/{evidenceId}` | Read scoped evidence validation status |
| GET | `/me/projects/{projectId}/evidence/{evidenceId}/content` | Retrieve authorized validated evidence |
| POST | `/me/projects/{projectId}/evidence/{evidenceId}/withdrawal` | Withdraw unattached upload before sending |
| POST | `/projects/{projectId}/evidence` | Upload one private evidence object |
| GET | `/projects/{projectId}/evidence/{evidenceId}` | Read scoped evidence validation status |
| GET | `/projects/{projectId}/evidence/{evidenceId}/content` | Retrieve authorized validated evidence |
| POST | `/projects/{projectId}/evidence/{evidenceId}/withdrawal` | Withdraw unattached upload before sending |

### Ticket handling and communication

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/projects/{projectId}/tickets` | Read authorized PM triage queue |
| GET | `/projects/{projectId}/tickets/{ticketRef}` | Read managed ticket and permitted internal details |
| GET | `/projects/{projectId}/tickets/{ticketRef}/messages` | Read authorized ticket conversation |
| POST | `/projects/{projectId}/tickets/{ticketRef}/messages` | Send requester reply or internal note separately |
| POST | `/projects/{projectId}/tickets/{ticketRef}/decisions` | Clarify, accept, defer, conclude or review reopening |
| POST | `/projects/{projectId}/tickets/{ticketRef}/triage` | Record affected task and recovery eligibility |
| GET | `/projects/{projectId}/tickets/{ticketRef}/matches` | Return same-project candidate evidence |
| POST | `/projects/{projectId}/tickets/{ticketRef}/incident-links` | Confirm, reject or undo incident link |
| POST | `/projects/{projectId}/tickets/{ticketRef}/service-targets` | Set or revise response or resolution target |

### Incidents, deadlines and escalations

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/projects/{projectId}/incidents` | List authorized incidents |
| POST | `/projects/{projectId}/incidents` | Create an incident for grouping |
| GET | `/projects/{projectId}/incidents/{incidentId}` | Read authorized incident and impact counts |
| PATCH | `/projects/{projectId}/incidents/{incidentId}` | Update incident facts, owner, deadline or cause |
| GET | `/projects/{projectId}/incidents/{incidentId}/priority-suggestion` | Show priority suggestion and reasons |
| POST | `/projects/{projectId}/incidents/{incidentId}/priority-decisions` | Confirm or override suggested priority |
| POST | `/projects/{projectId}/incidents/{incidentId}/private-updates` | Approve shared update to specific linked tickets |
| GET | `/projects/{projectId}/deadlines` | List approved external cut-offs |
| POST | `/projects/{projectId}/deadlines` | Record approved external deadline or replacement |
| GET | `/projects/{projectId}/escalations` | Read project escalation queue |
| POST | `/projects/{projectId}/incidents/{incidentId}/escalations` | Escalate required decision to HoD |
| POST | `/projects/{projectId}/escalations/{escalationId}/response` | Record HoD decision |

### Work items and board

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/projects/{projectId}/work-items` | Read backlog/list/board from identical authorized work query |
| POST | `/projects/{projectId}/work-items` | Create internal work or subtask |
| GET | `/projects/{projectId}/work-items/{workItemId}` | Read permitted work item |
| PATCH | `/projects/{projectId}/work-items/{workItemId}` | Edit authorized work details or estimate |
| POST | `/projects/{projectId}/work-items/{workItemId}/assignments` | Assign or reassign work and team due date |
| POST | `/projects/{projectId}/work-items/{workItemId}/reassignment-requests` | Request reassignment; current owner remains |
| POST | `/projects/{projectId}/work-items/{workItemId}/backlog-order` | Set relative order using adjacent work references |
| GET | `/projects/{projectId}/work-items/{workItemId}/relations` | Read dependencies and follow-up links |
| POST | `/projects/{projectId}/work-items/{workItemId}/relations` | Add or remove authorized dependency or follow-up |
| GET | `/projects/{projectId}/work-items/{workItemId}/blockers` | Read blocker intervals |
| POST | `/projects/{projectId}/work-items/{workItemId}/blockers` | Assignee records blocker |
| POST | `/projects/{projectId}/work-items/{workItemId}/blockers/{blockerId}/clearance` | Authorized assignee clears blocker |
| GET | `/projects/{projectId}/work-items/{workItemId}/messages` | Read internal work discussion |
| POST | `/projects/{projectId}/work-items/{workItemId}/messages` | Post internal note on work item |
| POST | `/projects/{projectId}/work-items/{workItemId}/transitions` | Start, expedite, review, prioritize, approve exception or cancel |
| GET | `/projects/{projectId}/work-items/{workItemId}/release` | Read accepted result and availability progress |
| POST | `/projects/{projectId}/work-items/{workItemId}/release-confirmations` | Confirm actual release coverage; complete only once |
| POST | `/projects/{projectId}/work-items/{workItemId}/late-availability` | Confirm access for a later requester |

### Sprint planning

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/projects/{projectId}/sprints` | List draft, active and closed sprints |
| POST | `/projects/{projectId}/sprints` | Create sprint draft |
| GET | `/projects/{projectId}/sprints/{sprintId}` | Read sprint goal, dates, capacity and state |
| PATCH | `/projects/{projectId}/sprints/{sprintId}` | Edit draft sprint only |
| GET | `/projects/{projectId}/sprints/{sprintId}/scope` | Read preserved original and added sprint scope |
| POST | `/projects/{projectId}/sprints/{sprintId}/scope-changes` | Admit, remove, readmit or reestimate scope |
| POST | `/projects/{projectId}/sprints/{sprintId}/transitions` | Start with frozen selection or close with retrospective |

### Recovery and learning

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/projects/{projectId}/recovery-cases` | Read individual recovery work queue |
| GET | `/projects/{projectId}/recovery-cases/{caseId}` | Read permitted case outcome and first offer |
| POST | `/projects/{projectId}/recovery-cases/{caseId}/offers` | Publish private instructions for available remedy |
| POST | `/projects/{projectId}/recovery-cases/{caseId}/corrections` | Correct eligibility with reason and preserve history |
| POST | `/projects/{projectId}/recovery-cases/{caseId}/administrative-closure` | Apply approved unverified closure |
| GET | `/projects/{projectId}/remedy-notes` | Search internal remedies |
| POST | `/projects/{projectId}/remedy-notes` | Record authorized delivered remedy |
| POST | `/projects/{projectId}/incidents/{incidentId}/repeat-review` | Link same confirmed cause and record prevention review |
| GET | `/projects/{projectId}/publications` | Read reviewed project publications *(Optional)* |
| POST | `/projects/{projectId}/publications` | Publish approved guidance or known issue *(Optional)* |
| POST | `/projects/{projectId}/publications/{publicationId}/withdrawal` | Withdraw publication without deleting internal history *(Optional)* |
| GET | `/me/projects/{projectId}/publications` | Read approved non-private known issues/guidance *(Optional)* |
| POST | `/me/projects/{projectId}/publications/{publicationId}/following` | Follow/unfollow without creating a report *(Optional)* |

### Obligations and notices

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/projects/{projectId}/subscriptions` | Add/remove authorized watcher |
| GET | `/me/obligations` | Read current outstanding personal actions |
| GET | `/projects/{projectId}/obligations` | Read managed outstanding actions |
| GET | `/me/notices` | Read authorized in-app notices |
| POST | `/me/notices/{noticeId}/read` | Mark one notice read; never resolve the action |

### Reporting and history

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/projects/{projectId}/reports` | Read authorized project measures |
| GET | `/division/reports` | Read division aggregate, no cross-project personal matching |
| GET | `/projects/{projectId}/reports/export` | Download authorized filtered CSV export *(Optional)* |
| GET | `/division/reports/export` | Download aggregate CSV export *(Optional)* |
| GET | `/projects/{projectId}/history` | Read only permitted business audit projection |

## 7. Request and response examples

The following examples use illustrative identifiers and data, not production records or credentials.

### 7.1 Submit private feedback

```http
POST /api/v1/me/tickets
Content-Type: application/json
Idempotency-Key: f67cc499-1b54-4cff-8e6e-b98f62ab2e7b
```

```json
{
  "projectId": "12",
  "category": "bug",
  "description": "The submission form shows a blank page.",
  "impact": "Unable to submit application"
}
```

```http
HTTP/1.1 201 Created
Location: /api/v1/me/tickets/NIC-00042
Content-Type: application/json
Cache-Control: private, no-store
```

```json
{
  "attempt": "f67cc499-1b54-4cff-8e6e-b98f62ab2e7b",
  "operationId": "submitMyTicket",
  "projectId": "12",
  "resultRef": "NIC-00042",
  "resourcePath": "/api/v1/me/tickets/NIC-00042",
  "committedAt": "2026-12-31T10:30:00Z",
  "replayed": false
}
```

The requester reads the ticket resource to see the server-established receipt, state and next step. If the response is lost, reconcile the same attempt; a valid replay returns the same reference rather than another ticket.

### 7.2 PM accepts an existing report

```http
POST /api/v1/projects/12/tickets/NIC-00042/decisions
Content-Type: application/json
Idempotency-Key: db72c6b1-efb2-4da1-aec7-323ff7747395
```

```json
{
  "action": "accept",
  "expectedRevision": "1",
  "workItemId": "81",
  "reason": "Existing work addresses the same issue.",
  "nextStep": "The project team is investigating the problem."
}
```

The command returns a receipt for the permitted decision. Do not expose linked internal work or its identifier in the requester's personal ticket response. To create new work instead, the accept action takes a `newWork` draft **instead of** `workItemId`.

### 7.3 Start work when capacity is already full

```http
POST /api/v1/projects/12/work-items/81/transitions
Content-Type: application/json
Idempotency-Key: 03fe3ca5-70ea-432c-891a-5c7f9447acc7
```

```json
{
  "action": "start",
  "expectedRevision": "4"
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json
```

```json
{
  "type": "about:blank",
  "title": "Conflict",
  "status": 409,
  "code": "WIP_LIMIT",
  "detail": "The project has reached its work-in-progress limit.",
  "requestId": "req-example-01"
}
```

A permitted PM can record an exception with the `approve_wip_exception` action for a confirmed P1 item. An allowed start supplies the current approval reference; the server rechecks the rules under the project transaction. The client cannot make a denied move succeed by setting a stage or bypassing the board.

### 7.4 Release and individual recovery

A PM records actual availability using the work item's `release-confirmations` endpoint. A partial confirmation does not imply full delivery. The PM publishes approved requester-specific instructions through a recovery case's `offers` endpoint; an eligible requester uses the ticket/offer `outcomes` endpoint to confirm success or failure.

```http
POST /api/v1/me/tickets/NIC-00042/offers/offer-1/outcomes
Content-Type: application/json
Idempotency-Key: 56cf0582-0a92-4e69-86b3-420d5da72f08
```

```json
{
  "outcome": "failure",
  "comment": "Still unable to submit."
}
```

If a ninth person reports the same issue after delivery to eight people, the PM links that ticket to the delivered work and confirms access through `late-availability` with the work revision, requester ID, actual availability time and evidence reference. The PM can then issue the private offer. The release still shows eight of eight. The PM sees the extra confirmation separately in `lateAvailability`.

A failed retry reopens the relevant ticket, not the delivered work item or other requesters' cases. The first offer time remains unchanged. The server returns the command receipt; the requester refreshes the authorized ticket view. No outcome is inferred from a notice, rating, or closure.

### 7.5 Agile and recovery reports

Example query:

```http
GET /api/v1/projects/12/reports?periodStart=2026-12-01T00:00:00Z&periodEnd=2026-12-15T00:00:00Z&sprintId=5&mode=live
```

The report representation includes scope, period, as-of time, time zone, policy versions and fields for each metric's value, numerator, denominator, units, status, breakdown and time series. Historical results use published mode and authorized series/revision identifiers. An incomplete window, missing policy and unavailable result are distinct from a measured zero. The SRS §4 specifies formulas, population and time boundaries; no separate API formula exists.

### 7.6 Evidence handling

An authorized uploader submits one file to the appropriate personal or staff `evidence` endpoint as multipart form data (`file`, `kind`, `audience`). The server returns an opaque evidence reference in the receipt. The client reads validation state and attaches eligible evidence references to a ticket or message. Reconcile the same upload attempt and content fingerprint after interruption. Only validated, authorized evidence is downloadable through the content endpoint. Pending/rejected evidence remains inaccessible; failed optional uploads do not block valid text submission. Allowed file formats are JPG, PNG, PDF, DOCX and XLSX, up to 5 MB each. A ticket can have no more than three attached files total, including files attached later in its conversation. Delete attached files six months after ticket closure unless an approved legal or records hold applies. Voice/audio upload is disabled for the pilot.

## 8. Review and verification

### 8.1 Open policies and implementation dependencies

| Item | Contract consequence |
| --- | --- |
| D-02 / S-01 | Google sign-in and email/password are selected for requester account creation, without email verification or NIC email/domain restriction. The reset link expires after 30 minutes with the approved resend limit. A trusted system owner manually provisions the first Admin; formal reviewer approval remains pending. |
| D-03, D-04 / S-02 | Calendars, service target policies, priority criteria, WIP limits, sprint policy and allowed policy editors remain subject to review. No unsupported hardcoded limits. |
| D-05 / S-02 | Rating options, closure/reminder rules and follow-up remain undecided. Administrative closure must remain disabled until approved. |
| D-06, D-08 | File access/retention rules apply as approved; voice recording is disabled for the pilot. Ticket updates also trigger email notifications, with private content kept in NICdesk behind a secure link. Other optional capabilities stay disabled unless approved. |
| D-07 / S-04 | Report observation and correction presentation follow approved versioned policy. |
| Existing database baseline | Verified migration 0001 currently models pending project invitations and acceptance. The approved direct-access rule needs a new reviewed migration to grant active membership immediately and remove the obsolete acceptance transition. Keep the verified migration immutable. PB-03 owns the separate auth migration. |

The proposed v1 paths, JSON naming, decimal-string revisions, cursor pagination and command header are interface design decisions proposed here for review. They do not introduce a new product feature. If an operation cannot be supported by approved policies or schema, review the design before enabling it. Do not simply fabricate data or expose raw rows.

### 8.2 Contract verification

Use the OpenAPI description to generate or import contract tests when implementation begins. The SRS verification matrix remains the acceptance authority. Minimum API-level checks:

- Verify request/response schemas, status codes and content types for the affected operations.
- Test allowed roles, cross-project denial, requester/staff view isolation, saved links and revoked access.
- Reconcile an interrupted ticket submission; reject same attempt with different input.
- Race two work starts for the final slot; verify stale revision rejection and correct role-scoped P1 exception.
- Add a member and verify immediate access; remove the member and verify revocation; re-add and verify a new membership revision.
- Test PM and assignee decisions from fresh sessions using only their authorized reads.
- Verify partial availability, duplicate confirmation and later access without extra credit.
- Reject estimates without units and stale active-sprint edits. Read back the closed retrospective.
- Reject unauthorized/pending evidence downloads, and verify harmless failure of optional upload.
- Confirm report scope, policy/revision, rate population and no private data in summaries.
- Keep optional features disabled until approved; verify core operations continue independently.

No API server, auth handler, mock responses, generated client or additional service is created by this specification. Runtime contract tests are pending implementation.

**Standards and engineering references:** [OpenAPI 3.1.1](https://spec.openapis.org/oas/v3.1.1.html), [HTTP Semantics — RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), [Problem Details — RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html), [RFC 3339 date/time](https://www.rfc-editor.org/rfc/rfc3339.html), [Better Auth Next.js integration](https://better-auth.com/docs/integrations/next). The specification uses these conventions; full interoperability and runtime conformance require implementation and contract tests.
