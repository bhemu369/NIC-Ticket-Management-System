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
| Redux Toolkit, Axios and background worker | Planned |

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
.
├── src/
│   ├── app/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── requester/
│   │   │   ├── known-issues/
│   │   │   ├── new/
│   │   │   ├── receipt/
│   │   │   ├── reports/
│   │   │   │   └── [id]/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── auth/
│   │   ├── requester/
│   │   │   ├── lib/
│   │   │   │   └── mock-data.ts
│   │   │   ├── status.ts
│   │   │   └── types.ts
│   │   └── ui/
│   ├── config/
│   │   ├── neon-target.ts
│   │   └── roles.ts
│   ├── lib/
│   │   ├── db/
│   │   │   ├── client.ts
│   │   │   ├── index.ts
│   │   │   ├── runtime.ts
│   │   │   └── schema.ts
│   │   └── storage/
│   │       ├── client.ts
│   │       └── index.ts
│   ├── styles/
│   │   └── globals.css
│   └── types/
│       └── index.ts
├── database/
│   ├── migrations/
│   │   ├── 0000_ptm_baseline.sql
│   │   ├── 0001_workflow_contracts.sql
│   │   └── meta/
│   │       └── _journal.json
│   ├── tests/
│   │   ├── foundation.test.mjs
│   │   ├── neon-smoke.mjs
│   │   ├── schema-checks.sql
│   │   └── schema.test.mjs
│   ├── grants.sql
│   └── manage.mjs
├── docs/
│   ├── PRD.md
│   ├── SRS.md
│   ├── HLD.md
│   ├── LLD.md
│   ├── ERD.md
│   ├── API.md
│   ├── openapi.json
│   ├── ROADMAP.md
│   ├── schema.sql
│   └── verification/
│       ├── PB-01-VERIFICATION.md
│       └── PB-02-DECISION-RECORD.md
├── .env.example
├── .gitignore
├── neon.ts
├── package.json
├── pnpm-lock.yaml
└── README.md
```

### Folder responsibilities

| Path | Responsibility |
| --- | --- |
| `src/app/` | Routes, layouts, page composition and future API route handlers |
| `src/components/auth/` | Authentication UI |
| `src/components/requester/` | Requester UI, local types, status presentation and mock data |
| `src/components/ui/` | Reusable, domain-independent UI primitives |
| `src/config/` | Shared static configuration such as roles and development branch settings |
| `src/lib/` | Shared application services and server-side database and storage access |
| `src/types/` | TypeScript types shared across application areas |
| `src/styles/` | Global styles and design tokens |
| `database/` | Versioned migrations, grants, maintenance commands and database tests |
| `docs/` | Product requirements, engineering design, interface contracts, database reference and delivery planning |

## Development conventions

Keep the architecture simple and modular. Follow **KISS, DRY, low coupling and high cohesion**.

- Keep route files thin. Compose screens in `app/` and keep related components together in `components/<area>/`.
- Keep area-specific types, constants, mock data and logic with that area. Promote them to shared folders when multiple areas genuinely need them.
- Keep reusable UI primitives independent of ticket logic, database clients, authentication and routing. Pass data and callbacks through props.
- Use local state for simple UI interactions. Extract a custom hook when it owns meaningful stateful logic, a side effect or reused behavior.
- Keep business rules and server-side data access outside UI components. Next.js server code imports `@/lib/db` and `@/lib/storage`. Their server-only entry points must remain protected.
- Use the existing `@/` alias for imports across source directories. Use local relative imports within an area.
- Avoid empty folders, duplicate abstractions, generic dumping grounds and layers introduced solely for anticipated features.

### Adding future functionality

Add files when functionality requires them. Preserve the existing directory pattern.

| Requirement | Placement guidance |
| --- | --- |
| Project manager, HoD or team member workspace | A corresponding route under `src/app/` and related components under `src/components/` |
| Shared UI component | `src/components/ui/` |
| Area-specific hook or utility | Within its component area, using a local `hooks/` or `lib/` folder if needed |
| API endpoint | The relevant `src/app/api/` route when the API is implemented |
| Shared business logic | A cohesive service or domain module under `src/lib/` when needed |
| Redux Toolkit | A shared store under `src/store/` when global state integration begins |
| Axios | A shared client under `src/lib/` when real API requests are introduced |
| Database change | A new SQL migration in `database/migrations/` and matching Drizzle query mappings |
| Background worker | Introduce its entry point and separate runtime configuration when background processing is implemented |

These placements are future guidance. Create only the directories required by the current implementation.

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
