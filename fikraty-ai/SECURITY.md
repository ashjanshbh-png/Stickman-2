# Security Policy

## Supported scope
This policy covers the Fikraty AI application code in this repository.

## Reporting a vulnerability
Do not publish credentials, private user data, or exploit details in public issues. Report suspected vulnerabilities privately to the repository owner through GitHub's private vulnerability reporting feature when available.

## Secret handling
Never commit API keys, passwords, session tokens, private keys, production data, or user media. If a secret is exposed, revoke/rotate it immediately and assess Git history and downstream access.

## Current security status
Fikraty AI remains a prototype and is **not approved for production use or sensitive personal data**.

Implemented and CI-tested foundations:
- UUID-based identity contract that accepts identity only from a trusted server-side session provider.
- Project ownership checks and PostgreSQL repository predicates scoped by owner.
- PostgreSQL-backed atomic usage reservations, settlement, release, and expiry cleanup.
- Automated tests for cross-user project isolation and unauthenticated project operations.

Not yet implemented or approved:
- A production authentication/session provider; Better Auth remains an uninstalled candidate.
- Production hosting, managed database, private object storage, and distributed abuse controls.
- Secure image upload/decode/re-encode pipeline and lifecycle deletion worker.
- Real AI provider integration; the global AI generation switch must remain disabled.
- Complete lockfile-based dependency/license inventory and full vulnerability review.

## Dependency and CI controls
The isolated security-hardening branch introduces:
- npm ci rather than a floating npm install for verification once the lockfile is generated.
- npm audit --audit-level=high in CI.
- CycloneDX SBOM generation and artifact retention for dependency inventory.

A clean install, completed lockfile commit, passing audit, license review, and successful full CI run must be evidenced before these controls are considered closed. The dependency audit threshold is not a substitute for reviewing moderate/low findings or license obligations.

## Release restriction
Do not deploy this prototype publicly, store sensitive user data, or enable real AI generation until the security baseline, privacy requirements, cost gate, and release tests are complete.
