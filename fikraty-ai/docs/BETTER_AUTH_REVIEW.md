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

## Security advisory cross-check (2026-12-01)

The GitHub Security Advisories page was checked on 2026-12-01. The following Better Auth core advisories published in September/November 2026 list fixed versions no later than 1.7.16 or 1.7.7, so the candidate 1.7.29 is above those stated fixed-version thresholds:

- GHSA-9hm7-xhfp-cx58 — OAuth email verification claim handling; affected versions below 1.7.16 (plus an earlier beta range); fixed in 1.7.16.
- GHSA-g95c-wqvr-8c3j — restricted admin phone-number update permission; affected versions below 1.7.16 (plus an earlier beta range); fixed in 1.7.16.
- GHSA-2f9c-7xj7-gh55 — email OTP attempt race/address binding; affected versions below 1.7.16 (plus an earlier beta range); fixed in 1.7.16.
- GHSA-hwq2-v29r-p69r — email-change link account binding; affected versions below 1.7.16 (plus an earlier beta range); fixed in 1.7.16.
- GHSA-965c-763c-88jm — OAuth state/Magic Link token confusion; affected versions below 1.7.7; fixed in 1.7.7.

This is a scoped advisory check, not proof that every advisory or transitive dependency is clear. Avoid enabling Magic Link, email OTP, OAuth, admin, phone-number, or email-change plugins until each exact feature/configuration has a separate threat review and tests. The app currently has no selected OAuth providers or outbound email service.

Sources:
- https://github.com/better-auth/better-auth/security/advisories/GHSA-9hm7-xhfp-cx58
- https://github.com/better-auth/better-auth/security/advisories/GHSA-g95c-wqvr-8c3j
- https://github.com/better-auth/better-auth/security/advisories/GHSA-2f9c-7xj7-gh55
- https://github.com/better-auth/better-auth/security/advisories/GHSA-hwq2-v29r-p69r
- https://github.com/better-auth/better-auth/security/advisories/GHSA-965c-763c-88jm

## Current decision after advisory review

The advisory versions reviewed above do not by themselves disqualify 1.7.29. However, Better Auth remains NOT APPROVED for installation until the generated lockfile, exact production and development dependency tree, all package licenses/notices, full npm audit output, and a no-cost account recovery/verification design have been reviewed. Do not add Better Auth or its CLI yet.
