# PB-03 · Authentication verification

**Done** · Development · Synthetic integration checks and owner-confirmed live provider checks

| Check          | Result                                                                                                                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Migration 0002 | Neon development migration and grants applied. The rollback fixture passed with 42 expected rejections.                                                                                                                                    |
| V-01           | Isolated PostgreSQL test passed for session lookup, deactivation and sign-out. Project authorization remains in PB-04.                                                                                                                     |
| V-24           | PB-03 integration test passed registration, approval denial, all three staff roles, duplicate rejection, receipt replay and Admin-only access. Owner confirmed live Google OAuth works; screenshot shows the Admin staff-creation panel and successful account creation. |
| V-28           | Integration test passed generic responses, expiry, resend limits, single use, token invalidation and session revocation; simulated Resend API handling passed. Owner confirmed live Resend delivery works. |

The owner confirmed live Google OAuth and Resend delivery. The first Admin is assigned, and the owner-provided screenshot confirms successful staff account creation from the Admin panel. Production authorization remains in PB-04.

To repeat the temporary integration test, install PGlite in a disposable directory and point the test at its entry module.

```sh
test_dir=$(mktemp -d)
npm install --prefix "$test_dir" @electric-sql/pglite
PGLITE_MODULE="file://$test_dir/node_modules/@electric-sql/pglite/dist/index.js" node --experimental-test-module-mocks --test database/tests/pb03.test.mjs
```
