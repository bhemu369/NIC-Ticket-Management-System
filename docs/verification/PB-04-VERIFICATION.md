# PB-04 · Authorization verification

**In review** · Development · Integration evidence pending

PB-04 enforces current participant, project and role boundaries independently of UI state. The server derives authorization from the active account and session plus current domain assignments. `staff_eligibility` records the role and scope that Admin intended during provisioning; it does not grant workspace access.

## Implemented

- `/api/v1/me` requires an authenticated active account with a participant grant, Admin grant or current staff assignment. A provisioned but unappointed HoD, unassigned PM or not-yet-added team member receives `403 FORBIDDEN`.
- Current HoD status comes from the division assignment. Current PM status comes from project ownership. Current team-member status requires an active project membership. Removal is reflected on the next request.
- Personal requester context is project-scoped through `ptm.participant`. A staff account with participant access receives requester context only for that participant project; staff assignments do not grant requester visibility elsewhere.
- The project context response is assembled from the signed-in account's current assignments and participant grants. Admin-only accounts return no project contexts. Staff provisioning remains Admin-only and accepts no Admin target role; creating a staff account does not appoint a PM or activate membership.

## Acceptance evidence still required

| Check | Result |
| --- | --- |
| V-01 · Current session and authorization after account deactivation or sign-out | Pending PB-04 integration run; PB-03 session checks are recorded separately. |
| V-18 · Authorized records and privacy boundaries | Pending project and participant isolation checks. |
| V-24 · Unapproved participant, staff self-registration, scoped staff roles, Admin self-promotion and cross-project denial | Pending PB-04 integration run. |
| PB-08 · Evidence authorization for PM, active team member, HoD and Admin | Deferred to PB-08 as scoped by the roadmap. |

This record does not claim all protected business operations are implemented. As routes are added, each must use the same current server-side account, role, project, relationship and audience checks before reading, filtering, counting or mutating protected records.
