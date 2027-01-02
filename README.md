# NICdesk

Project-based ticket management for a single NIC division. The product connects requester feedback with project-level ticket handling, delivery tracking and agile reporting.

## Project status

| Area | Status |
| --- | --- |
| Next.js, TypeScript and Tailwind CSS | Configured |
| Sign-in and requester screens | Better Auth sign-in and protected requester prototypes |
| Neon PostgreSQL 18 and Drizzle ORM | Migrations 0000 and 0001 verified on development in [PB-01](docs/verification/PB-01-VERIFICATION.md) |
| Evidence object storage | Private bucket and server-side client configured |
| Identity | Migration 0002 applied on development. Staff setup and password recovery require Resend. |
| Redux Toolkit and Axios | Admin staff setup uses a workspace store and a same-origin client with receipt reconciliation. |
| Background worker | Planned |

The [PB-02 decision record](docs/verification/PB-02-DECISION-RECORD.md) defines the development policy. The schema still uses invitations. Production authorization remains pending.

## Getting started

Use Node.js 22.18+ or 24 LTS and the pnpm version specified in [package.json](package.json).

For a new checkout, copy `.env.example` to `.env.local` and fill in the Neon development branch ID, pooled `app_user` connection URL and storage credentials. Preserve any existing credentials.

```sh
test -f .env.local || cp .env.example .env.local
pnpm install
pnpm dev
```

Open [http://localhost:3000/login](http://localhost:3000/login) to register or sign in. Set `BETTER_AUTH_URL` to the application origin and generate a private `BETTER_AUTH_SECRET` with `openssl rand -base64 48`. Configure Google credentials with the callback `http://localhost:3000/api/auth/callback/google` for local use. Set `RESEND_API_KEY` and `RESEND_FROM` for password links. Use `onboarding@resend.dev` for delivery to your own Resend account email. For other recipients, use a sender on a verified domain.

After the designated person has signed in once, the trusted development owner can assign the first Admin with `pnpm db:bootstrap-admin person@example.gov.in`. The command resolves that email to its Better Auth identity and audits the one-time assignment. Participant access requires a separate explicit owner grant in `ptm.participant` for the account and project.

## Project structure

The repository has three main working directories. The following tree shows the current layout and selected important files. Individual UI component files, framework configuration, generated output and local credentials are omitted for readability.

```text
src/
├── app/
│   ├── (auth)/                 # Login and recovery routes
│   ├── (workspace)/            # Account and requester routes
│   └── api/                    # HTTP route handlers
├── components/
│   ├── aceternity/            # Aceternity presentation components
│   ├── shared/                # Cross-feature application chrome
│   └── ui/                    # Domain-independent UI primitives
├── features/
│   ├── account/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── index.ts
│   ├── auth/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── index.ts
│   ├── landing/
│   │   ├── components/
│   │   └── index.ts
│   └── requester/
│       ├── components/
│       ├── mocks/
│       ├── index.ts
│       ├── status.ts
│       └── types.ts
├── lib/
│   ├── auth/runtime.ts        # Next.js auth/runtime composition
│   ├── api/
│   │   ├── client.ts
│   │   └── commands.ts
│   ├── email/resend.ts        # Resend transport adapter
│   ├── db/
│   │   ├── client.ts          # Runtime-neutral Neon pool factory
│   │   ├── index.ts           # Next.js server-only app_user entry point
│   │   ├── runtime.ts
│   │   ├── schema.ts
│   │   └── types.ts           # Shared Drizzle database/transaction types
│   ├── storage/
│   └── utils.ts
├── server/
│   ├── accounts/index.ts
│   ├── auth/index.ts
│   ├── commands/index.ts
│   └── workflows/index.ts
├── store/
│   ├── hooks.ts
│   ├── store.ts
│   ├── workspaceSlice.ts
│   └── WorkspaceProvider.tsx
├── config/
├── styles/
└── types/
```

### Folder responsibilities

| Path | Responsibility |
| --- | --- |
| `src/app/` | Next.js route files, layouts, metadata and thin composition |
| `src/components/ui/` | Reusable, domain-independent primitives. They may use pure presentation helpers such as `@/lib/utils`, but not feature, server, store, database, storage or API modules. |
| `src/components/aceternity/` | Aceternity based presentation components |
| `src/components/shared/` | Application wide presentation components |
| `src/features/<feature>/` | Feature-owned UI, types, mocks, API calls and slices. A feature's `hooks/` is a sibling of `components/`; its `index.ts` is the public boundary. |
| `src/lib/api/` | Shared Axios configuration and command receipt utilities |
| `src/lib/db/client.ts` | Runtime-neutral Neon pool and Drizzle factory for Next.js, worker and test adapters; `schema.ts` and `types.ts` are importable without using the Next.js singleton. |
| `src/lib/db/index.ts`, `src/lib/storage/index.ts` | Next.js server-only runtime entry points. Thin route/component/script adapters supply handles and adapters to server modules. |
| `src/lib/email/resend.ts` | Resend transport adapter; server business functions receive its mail capability explicitly. |
| `src/server/<domain>/` | Runtime-independent business modules. Each domain has an `index.ts`, owns writes to its tables, accepts injected `db`/`tx` and relevant adapters, and returns explicit DTO/domain values. |
| `src/server/commands/` | Shared transaction, authorization recheck, audit and receipt coordination; participating writes receive the active transaction. |
| `src/server/workflows/` | Atomic use cases that coordinate multiple business domains through their barrels. The current staff provisioning flow uses this boundary. |
| `src/store/` | Redux store factory, typed hooks, workspace provider and shared workspace state |
| `src/config/` | Shared static configuration |
| `src/types/` | Shared client-safe DTOs; no Drizzle or database schema imports |
| `database/` | Versioned migrations, grants, maintenance commands and database tests |
| `docs/` | Product requirements, engineering contracts, verification and delivery planning |

## Development conventions

Keep the architecture simple and modular. Follow **KISS, DRY, low coupling and high cohesion**.

- Keep route files thin. Compose screens in `app/` and keep business feature code under `features/<feature>/`.
- Keep area-specific types, constants, mock data and logic with that area. Promote them to shared folders when multiple areas genuinely need them.
- Keep reusable UI primitives independent of ticket logic, database clients, authentication and routing. Pass data and callbacks through props.
- Use local state for simple UI interactions. Extract a custom hook when it owns meaningful stateful logic, a side effect or reused behavior.
- Keep business rules in `src/server/` and runtime wiring in thin Next.js Route Handlers, Server Components and scripts. Inject Drizzle `db`/`tx`, identity, storage and mail adapters into server functions so a Node.js worker or tests can provide their own runtime.
- A server domain owns writes to its tables and exposes them through `index.ts`. Cross-domain consumers import another domain's barrel; modules within one domain use relative imports. Multi-domain atomic commands belong in `src/server/workflows/` when that layer is introduced (planned when needed from PB-11), with one-way `workflows -> domains` dependencies.
- Features and app routes import another feature through `@/features/<name>`; intra-feature imports stay relative. Feature types and shared DTOs must not import Drizzle or schema types. `pnpm check` runs ESLint rules that enforce the client/server and barrel boundaries.
- Use the existing `@/` alias for imports across source directories. Use local relative imports within a feature or server domain.
- Avoid empty folders, duplicate abstractions, generic dumping grounds and layers introduced solely for anticipated features.

### Adding future functionality

Add files when functionality requires them. Preserve the existing directory pattern.

| Requirement | Placement guidance |
| --- | --- |
| Staff workspace capability | Add capability-based features such as `projects/`, `triage/`, `work/`, `sprints/`, `incidents/`, `recovery/` or `reports/`; do not duplicate UI in `pm/`, `team/` or `hod/` folders. Keep `requester/`, `auth/`, `account/` and `landing/`. |
| Role-specific route | Add a URL-preserving route under `src/app/(workspace)/` and compose the shared capability feature for that route |
| Shared UI component | `src/components/ui/` |
| Area-specific hook or utility | Within `features/<feature>/`, using local `hooks/` or `lib/` folders when needed |
| API endpoint | The relevant `src/app/api/` route when the API is implemented |
| Shared business logic | A runtime-independent domain module under `src/server/<domain>/`, with an `index.ts` public barrel and injected infrastructure |
| Redux Toolkit | Create one store per workspace with `src/store/WorkspaceProvider.tsx` |
| Axios | Use `src/lib/api/client.ts` for Axios configuration and `src/lib/api/commands.ts` for receipt-aware commands |
| Database change | A new SQL migration in `database/migrations/` and matching Drizzle query mappings |
| Background worker | Introduce its entry point and worker runtime adapter when background processing starts; inject `client.ts` handles and existing domain services |

These placements are future guidance. Create only the directories required by the current implementation.

### Incremental server growth map

This map connects the roadmap to likely capability boundaries. It is a placement guide, not a request to pre-create directories; add each module or folder only when its PB item starts and the code needs it.

The non-empty `src/server/workflows/` module already coordinates PB-03 staff provisioning across auth and accounts. Add further workflow modules only when their backlog item requires cross-domain atomic work.

| Backlog items | Capability growth |
| --- | --- |
| PB-06 | Projects, membership and project lifecycle |
| PB-07–09 | Ticket intake, evidence, conversations and requester communication; PB-08 introduces the worker entry point when implementation begins |
| PB-10–12 | Work, triage, cross-domain workflows when needed, obligations and notifications |
| PB-13–15 | Incidents, priority/service clocks, assignment and escalation |
| PB-16–20 | Backlog, sprint planning, board execution, urgent interruptions and sprint review |
| PB-21–24 | Release availability, requester recovery, outcomes and knowledge |
| PB-25–26 | Authorized reporting and service/agile measures |

The detailed item scope and dependencies remain authoritative in the [roadmap](docs/ROADMAP.md).

## Environment configuration

The project uses two Neon branches, `development` and `production`. All local maintenance commands target development.

| File | Purpose |
| --- | --- |
| `.env.local` | Pooled development application connection and evidence storage credentials |
| `.env.migrate.local` | Direct development owner connection for migration and integrity checks |
| `.env.example` | Credential-free reference for both profiles |

Keep the active variables and their order in `.env.example` and `.env.local` aligned. The example documents the separate migration profile in comments. `DB_POOL_MAX` defaults to 5. Keep the database owner URL out of the web application profile. Never commit actual credentials or local credential archives. If the development compute changes, review [the pinned target](src/config/neon-target.ts). Use synthetic data on development.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Create the production build |
| `pnpm start` | Serve the built application |
| `pnpm check` | Generate route types, run TypeScript checks, lint and offline database tests |
| `pnpm typecheck` | Generate route types and check TypeScript |
| `pnpm lint` | Run ESLint |
| `pnpm test:db` | Verify database and storage configuration guards, query mappings and migration parity offline |
| `pnpm smoke:neon` | Check development database and bucket access |
| `pnpm smoke:neon --write-storage` | Upload, read and delete a synthetic development object |
| `pnpm db:migrate` | Verify migration history, apply pending SQL and grant runtime access |
| `pnpm db:check` | Run SQL integrity checks with a rollback fixture on empty development |

Run `pnpm check` before submitting changes. Use the live Neon commands when working on database or storage integration.

## Database maintenance

Keep applied migrations immutable. Add new SQL in [database/migrations/](database/migrations/) and update the [Drizzle query mappings](src/lib/db/schema.ts) in the same change.

The reviewed SQL owns physical constraints, triggers and indexes. The TypeScript mappings are used for typed queries, so avoid schema push against those mappings. The [standalone schema](docs/schema.sql) installs the domain and identity tables through [0002](database/migrations/0002_identity.sql) on an empty database. For an existing development database use `pnpm db:migrate` to apply pending migrations before running the updated application or fixture.

Run `pnpm db:check` only on an empty, migrated development database with application processes stopped. The fixture rolls back synthetic records, although identity sequences may advance.

The reserved production branch requires hosting and data-location approval, separate credentials, deployment controls and tested recovery before handling live NIC data. Configure a separate worker profile when that process is implemented.

## Engineering documents

| Document | Responsibility |
| --- | --- |
| [PRD](docs/PRD.md) | **Why / what:** product goals, user needs, scope and pilot success |
| [SRS](docs/SRS.md) | **What must work:** testable behavior, permissions, Agile metrics and acceptance checks |
| [HLD](docs/HLD.md) | **How the system fits together:** architecture, boundaries and technology decisions |
| [LLD](docs/LLD.md) | **How to implement:** coding rules for non-trivial operations such as safe retries, concurrent writes and recovery |
| [ERD](docs/ERD.md) | **Where data lives:** relationships, table dictionary, integrity and schema reference |
| [Database schema](docs/schema.sql) | Standalone SQL through migration 0002 |
| [API Specification](docs/API.md) | **How clients communicate:** interface conventions, role-scoped endpoints, request/response and error contracts; [OpenAPI contract](docs/openapi.json) |
| [Product Roadmap & Backlog](docs/ROADMAP.md) | **When / what next:** milestone outcomes, prioritized delivery work, dependencies, iteration planning and pilot readiness |

Start with the PRD to understand the product, then use the SRS for the behavior being built. Read the HLD for architecture; consult the LLD and ERD when implementing a specific workflow. Use the API Specification and its OpenAPI contract when integrating routes and clients. Use the Product Roadmap & Backlog to select development work and track milestone and pilot readiness.

Keep this README aligned with the repository whenever structure, commands or configuration change. Maintain one authoritative home for each decision; link to it rather than duplicating rules.

**Documentation convention:** Simplicity means clarity and ease of reading, not a word-count target. Keep the applicable engineering document structure, stable requirement IDs and traceability. Include the necessary detail for critical behavior and implementation decisions; use targeted examples, diagrams and tables when they make a rule easier to understand. Avoid filler, redundant requirements and unnecessary abstractions.
