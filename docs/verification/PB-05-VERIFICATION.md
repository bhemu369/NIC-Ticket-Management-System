# PB-05 · Reliable commands and client integration

**Done** · Development · 2 January 2027

The [command executor](../../src/server/commands/execute.ts) runs staff creation, eligibility, audit and receipt writes in one Read Committed transaction. It checks current access before and after locking, compares the validated input with a saved receipt before checking a new revision, and retries only explicit PostgreSQL serialization or deadlock rollbacks once. Existing PB-03 staff fingerprints remain compatible. No schema migration was required.

The [Admin form](../../src/features/account/components/hooks/useStaffSetup.ts) keeps the original attempt and input in memory until confirmation or rejection. The [Axios client](../../src/lib/api/commands.ts) checks the scoped receipt after an uncertain write. A missing receipt leaves the attempt pending for an explicit retry. The [workspace provider](../../src/store/WorkspaceProvider.tsx) creates an isolated Redux Toolkit store for each account workspace. The form and sign-out button share command status.

| Check | Evidence |
| --- | --- |
| PR-06 · V-03 command recovery | Concurrent staff requests produced one 201 and one 200 replay with the same reference and UTC timestamp, one audit record and one setup email. Changed input returned 409. A disconnected Axios POST recovered through the real receipt handler without a second POST. |
| PR-32 · V-19 conflicting updates | Two test commands competing for the same project revision produced one successful update and one 409 revision conflict. The original attempt replayed after the revision advanced. Revoking access blocked replay. |
| Atomicity and delivery | A forced receipt failure rolled back the account, eligibility and audit. Retrying the same attempt succeeded. A simulated delivery failure after commit left the receipt available without sending again. Missing Resend configuration blocked new staff writes while preserving receipt lookup and replay. A forced serialization rollback retried once with the original attempt and committed one revision increment. |
| Client isolation | Independent stores retained separate pending state. Cancelled reads and mismatched responses could not confirm the command. A 404 lookup left the outcome uncertain. |

The [integration suite](../../database/tests/pb03.test.mjs) uses disposable PostgreSQL via PGlite, actual route handlers and simulated Resend delivery. [Client checks](../../database/tests/pb05.test.mjs) use an Axios adapter and real Redux stores. The full run passed 17 checks with zero skips. Repeat the [PB-03 setup](PB-03-VERIFICATION.md) with `database/tests/*.test.mjs` for the full suite.

The project revision change is a test fixture. The mobile report scenario remains in PB-07 and the last WIP slot scenario belongs to M2. Code review completed. Both `pnpm check` and `pnpm build` passed.
