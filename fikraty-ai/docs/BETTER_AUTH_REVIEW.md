# Better Auth assessment — 2026-11-30

## Decision

**Candidate only — installation is not approved yet.** No Better Auth package or CLI has been added to the application.

## Evidence reviewed

- Package: `better-auth`
- Exact candidate version: `1.7.29`
- Package-level license reported by npm: MIT.
- npm reports 17 dependencies for this version.
- Official Better Auth documentation supports a direct PostgreSQL `pg.Pool` connection and UUID IDs through `advanced.database.generateId: "uuid"`.
- Official schema documentation describes the core user/session/account/verification models and supports custom model/table and field mappings.

Sources:
- https://www.npmjs.com/package/better-auth
- https://better-auth.com/docs/adapters/postgresql
- https://better-auth.com/docs/concepts/database

## Unresolved acceptance gates

1. The exact resolved transitive dependency tree has not been installed or materialized; therefore each transitive package's exact version, license, notice obligations, and security status have not been verified.
2. The project currently has no package lockfile. A reproducible lockfile and a complete license/SBOM scan are mandatory before approval.
3. The separate Better Auth CLI package must be assessed independently if it is used; it is not approved by the core package's license.
4. Email verification, account recovery, outbound email costs, privacy/retention, and the actual deployment region still need a zero-cost and policy-compliant design.
5. The production authentication schema must be generated from the pinned version, reviewed, and compared with migration 0002 before use.

## UUID and schema alignment plan

The current migration creates the application-owned `users` table with a PostgreSQL UUID primary key. If Better Auth is approved, configure it explicitly to match this schema:

- `user.modelName = "users"`
- `user.fields.emailVerified = "email_verified"`
- `user.fields.createdAt = "created_at"`
- `user.fields.updatedAt = "updated_at"`
- `advanced.database.generateId = "uuid"`

The remaining session, account, and verification tables must be generated from the exact approved Better Auth version, then reviewed for UUID user foreign keys and appropriate delete behavior. Do not run the CLI's migrate command against a production database without reviewing the generated changes.

## Security and cost boundary

- No API generation provider is enabled by this assessment.
- `AI_GENERATION_ENABLED=false` remains mandatory.
- No credentials or real secrets are to be committed.
- Installation requires the complete transitive license review and owner approval.
