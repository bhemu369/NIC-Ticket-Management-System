# PB-04 · Authorization verification

**Done** · Development · 2 January 2027

PB-04 enforces current participant, project and role boundaries independently of UI state. The server derives authorization from the active account and session plus current domain assignments. `staff_eligibility` records the role and scope that Admin intended during provisioning; it does not grant workspace access.

## Implemented

- `/api/v1/me` requires an authenticated active account with a participant grant, Admin grant or current staff assignment. A provisioned but unappointed HoD, unassigned PM or not-yet-added team member receives `403 FORBIDDEN`.
- Current HoD status comes from the division assignment. Current PM status comes from project ownership. Current team-member status requires an active project membership. Removal is reflected on the next request.
- Personal requester context is project-scoped through `ptm.participant`. A staff account with participant access receives requester context only for that participant project; staff assignments do not grant requester visibility elsewhere.
- The project context response is assembled from the signed-in account's current assignments and participant grants. Admin-only accounts return no project contexts. Staff provisioning remains Admin-only and accepts no Admin target role; creating a staff account does not appoint a PM or activate membership.

## Acceptance evidence

| Check | Result |
| --- | --- |
| V-01 · Current session and authorization after account deactivation or sign-out | The next request with the same cookie returned 401 after deactivation, sign-out and password reset. |
| V-18 · Authorized records and privacy boundaries | Two projects with separate grants returned the exact expected context lists. A dual-role member retained personal access after membership removal. Staff receipt reads were denied, and a receipt lookup with the wrong scope returned 404. |
| V-24 · Unapproved participant, staff self-registration, scoped staff roles, Admin self-promotion and cross-project denial | Checked public signup, unapproved accounts, all three provisioned staff roles before assignment, Admin-only operations and rejection of an Admin target role. Verified HoD appointment, PM assignment and removal, invitation, active membership and revocation using existing sessions. |
| PB-08 · Evidence authorization for PM, active team member, HoD and Admin | Deferred to PB-08 as scoped by the roadmap. |

The [integration suite](../../database/tests/pb03.test.mjs) uses synthetic accounts and the auth, account context, staff creation and receipt route handlers against PGlite. Repeat the [PB-03 disposable database setup](PB-03-VERIFICATION.md), using `database/tests/*.test.mjs` for the full run. The full run passed 9 tests with zero skips. File permission checks remain scheduled for PB-08.
