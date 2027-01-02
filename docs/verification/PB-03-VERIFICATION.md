# PB-03 · Authentication verification

**In review** · Development · Synthetic identities

| Check          | Result                                                                                                                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Migration 0002 | Neon development migration and grants applied. The rollback fixture passed with 42 expected rejections.                                                                                                                                    |
| V-01           | Isolated PostgreSQL test passed for session lookup, deactivation and sign-out. Project authorization remains in PB-04.                                                                                                                     |
| V-24           | Email registration, approval denial, staff provisioning for all three roles, duplicate email rejection, receipt replay and Admin-only access passed. Google authorization redirect passed with synthetic configuration.                    |
| V-28           | Known and unknown responses matched. The test covered expiry, resend limits, single use, invalidation of other links and revocation of existing sessions. The Resend SDK request and error handling passed with a simulated HTTP response. |

Live Google callback and mailbox delivery require configured OAuth and Resend credentials. The trusted owner must select the first Admin by identity subject. No live user was provisioned.

To repeat the temporary integration test, install PGlite in a disposable directory and point the test at its entry module.

```sh
test_dir=$(mktemp -d)
npm install --prefix "$test_dir" @electric-sql/pglite
PGLITE_MODULE="file://$test_dir/node_modules/@electric-sql/pglite/dist/index.js" node --experimental-test-module-mocks --test database/tests/pb03.test.mjs
```
