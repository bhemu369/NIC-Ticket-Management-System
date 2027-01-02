# PB-01 · Engineering foundation verification

**Done** · Verified 1 January 2027 · Neon `development` with synthetic data

PB-01 covers the development database baseline, private evidence access, environment safeguards and a review of the gaps that must remain visible before later modules are enabled. It does not claim that authentication, business API routes or evidence validation are implemented.

## Acceptance evidence

| Area | Evidence | Result |
| --- | --- | --- |
| Offline contracts | `pnpm test:db` | Pass: schema mappings, runtime target guards, storage guards and migration/standalone-schema parity |
| Migration and grants | `pnpm db:migrate` using `.env.migrate.local` | Pass: migration history verified and reviewed runtime grants applied |
| PostgreSQL fixture | `pnpm db:check` using `.env.migrate.local` | Pass: rollback fixture and constraint/trigger checks; synthetic rows rolled back |
| Database smoke | `pnpm smoke:neon` using `.env.local` | Pass: `app_user` read-only transaction against PostgreSQL 18 and private bucket reachability |
| Evidence round trip | `pnpm smoke:neon --write-storage` using `.env.local` | Pass: synthetic object upload, download, byte comparison and delete |
| Evidence permissions | Development catalog check | Both runtime roles can read evidence metadata. Neither can delete evidence rows. The worker cannot insert evidence rows. |

**Read-only recheck on 1 January 2027** — Neon development reported PostgreSQL 18 (`server_version_num` `180007`), 37 domain tables, one view, no domain row-level security policies and no tables in the planned `auth` schema. The hashes and timestamps of both ledger entries matched migrations 0000 and 0001. Evidence privileges matched the table above.

The storage round trip and rollback fixture are the original PB-01 results. The review did not repeat those writes.

## Implemented safeguards

- Runtime database connections require a TLS-enabled pooled Neon URL, the expected runtime role, the allowed branch name and the pinned development host/branch ID. When `NODE_ENV=development`, the runtime rejects a production target.
- Migration maintenance requires the pinned development direct owner URL and verifies database identity before applying SQL or grants.
- Evidence storage requires all credentials, a branch-scoped HTTPS Neon endpoint and the pinned development branch ID. The S3 client receives the reviewed endpoint and credentials explicitly, so it cannot fall back to an unrelated ambient AWS profile or role.
- Database and storage entry points remain server-only. Browser code receives no database or bucket client.
- The repository ignores local environment files and keeps only the credential-free `.env.example` under version control.

## Discrepancies and remediation

| Gap | Classification | Remediation / owner |
| --- | --- | --- |
| Better Auth identity/session tables and session handlers are not deployed. | Planned dependency | PB-03, using the confirmed [PB-02 development decisions](PB-02-DECISION-RECORD.md) for D-02 and S-01. Keep auth tables separate from `ptm.account`. |
| Business API route handlers and authorization services are not implemented. | Planned dependency | PB-03–PB-07 establish the first routes. The OpenAPI document remains design-first and no prototype screen is treated as a live workflow. |
| Evidence validation worker, file limits and retention policy are not enabled. | Planned dependency / open decision | PB-08 and D-06. Text intake must remain usable when optional evidence is unavailable. |
| Production branch, credentials, backup/restore and operational controls are reserved but not approved or verified. | Release gate | M4/PB-28. Development verification is not production readiness. |
| Both runtime roles have schema-wide table read grants and the domain has no row-level security policies. | Access review | PB-04 must test server-side isolation. PB-08 should narrow worker reads to the required data. Recheck effective grants before PB-28. |

These gaps do not block PB-01 because the acceptance item is foundation verification. They do block live-user onboarding and are retained as dependencies for the owning backlog items and the M4 release gate.
