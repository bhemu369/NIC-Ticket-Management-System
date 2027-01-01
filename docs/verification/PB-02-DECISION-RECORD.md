# PB-02 · Pilot and access decisions

**Done — development decisions** · 1 January 2027 · Production authorization pending

The development baseline uses **Hunar Punjab** as the pilot. This record tracks decisions for [PB-02](../ROADMAP.md#m0--foundation-and-access). The [PRD](../PRD.md#7-risks-and-open-decisions) defines scope and the [SRS](../SRS.md#71-constraints-and-decisions) defines testable behavior. The project owner confirmed the remaining design decisions on 1 January 2027. Use synthetic data until the M4 release gate.

## 1. Agreed development decisions

| Reference | Decision | Production reviewers |
| --- | --- | --- |
| D-01a | HoD and sponsor — Anil Dogra. PM — Mohammad Kashif. Project lead — Gurtaran Singh. Team members — Harvansh and Heemat. Project lead is a team assignment with no extra system permissions. | HoD and PM |
| D-01b | Individually approved participants sign in and submit requests through the NICdesk portal. Use the normal ticket queue for support. No public form, separate support role or embedded SDK. | HoD and PM |
| D-01c | The pilot operates independently of the existing NIC Service Desk. No forwarding, migration or synchronization. | HoD and PM |
| D-02a | A trusted system owner provisions the first Admin manually. Admin creates staff accounts within division or project scope. No separate identity or email verification is required for staff provisioning. Public signup cannot grant staff privileges. Only the HoD appoints PMs. A PM adds eligible members directly to a managed project. | HoD and identity owner |
| D-02b | Requesters can register with Google or email and password, irrespective of domain. Registration does not require email verification. Pilot eligibility is checked separately. | HoD and identity owner |
| D-02c | Use provider recovery for Google and lost mailboxes. For passwords, use a single-use email link, expire it after 30 minutes, limit resends to one per minute and five per hour, and revoke sessions on reset. | HoD and identity owner |
| D-06a | Requesters see their own requester-visible files. The managing PM handles private reports and replies. The managing PM can read ticket files. Active project team members can read validated requester-visible ticket attachments for their project. Team members find relevant attachments in linked work. HoD and Admin have no ticket attachment access through their staff roles. Private conversations remain with the requester and PM. | Designated reviewers |
| D-06b | Allow up to three JPG, PNG, PDF, DOCX or XLSX files per ticket, each up to 5 MB. Delete files six months after closure unless on hold. Malware scanning is deferred. Keep basic file type, content, size, count and access checks. | Designated reviewers |
| D-06c | Keep voice input off. Provide accessible text intake with optional files. | Designated reviewers |
| D-06d | Show ticket updates and replies in NICdesk. Send an email alert with a sign-in link only, excluding private content and attachments. | Designated reviewers |

## 2. Implementation follow-up

| Backlog | Work to complete |
| --- | --- |
| PB-03 / PB-04 | Implement Admin-controlled staff provisioning, ordinary sign-in, participant access and authorization. Do not allow public signup or an email match to claim a staff role. Confirm mailbox ownership before requester ticket email alerts. |
| PB-06 | Add the reviewed migration for direct membership. Preserve active members and never activate old pending invitations automatically. |
| PB-08 / PB-09 | Implement validated attachment access through linked work, withdrawal, retention and hold handling. Keep text intake available. Malware scanning is deferred, with residual risk recorded for M4. |
| PB-12 | Implement in-app and email alerts. |
| M4 / PB-28 | Confirm actual NIC pilot authorization, retention and production security policy, including the residual risk of deferred malware scanning. |

### S-01 review checks

- During a PM vacancy, the HoD oversees replacement. Pause new intake and work until appointment. Private PM permissions do not transfer to the HoD.
- Confirm immediate access on an authorized PM addition, revocation on removal and a new revision on re-addition.
- Verify private conversations and file permissions independently, including revoked and cross-project access.
- Require an accountable handover before archival. Preserve history within the original access boundaries.

## 3. Decision and approval record

| Scope | Development decision | Production approval |
| --- | --- | --- |
| D-01a–c | Confirmed — pilot, portal and Service Desk boundary | Pending M4 |
| D-02a–c | Confirmed — Admin provisioning, sign-in and recovery | Pending M4 |
| D-06a–d | Confirmed — PM/team attachments, retention, scanning deferred, voice off and alerts | Pending M4 |
| S-01 | Confirmed — existing vacancy, membership and handover rules with the updated attachment boundary | Pending M4 |

PB-02 is complete for development planning. Implementation and verification belong to the referenced backlog items. Formal NIC approval and live onboarding remain subject to the [M4 release gate](../ROADMAP.md#51-release-gate--before-live-onboarding).
