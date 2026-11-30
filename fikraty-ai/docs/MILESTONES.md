# Fikraty AI — Engineering Milestones

**Baseline:** 2026-11-30  
**Working branch:** `fikraty-ai-work`  
**Release posture:** Not production-ready. The current UI is a prototype.

## Status definitions
- **Done:** implemented and verified with evidence.
- **In progress:** implementation started; acceptance criteria remain open.
- **Blocked:** cannot proceed safely without a decision, credential, or external prerequisite.
- **Not started:** no implementation yet.

## M0 — Repository and delivery foundation
- **Status:** In progress.
- **Completed:** isolated project directory and working branch; Next.js/React/TypeScript/Tailwind scaffold; bilingual prototype; GitHub Actions typecheck, lint, and production build passed on commit `ccd021e67ebe2d32b42289ac99f2b75cceb22923`.
- **Risks:** project is still nested in Stickman-2; no independent Fikraty AI repository yet.
- **Definition of Done:** independent repository exists; clean install/build succeeds; documented environment setup; CI required on changes; original Stickman-2 main branch remains untouched.
- **Dependencies:** GitHub repository-creation permission/action and owner approval of final repository visibility/name.

## M1 — Security and API foundation (Critical)
- **Status:** In progress — policy and design documented; runtime controls not implemented.
- **Tasks:** server-only provider access; request schema validation; authentication before protected operations; strict origin/CSRF strategy; per-user and global quotas; secret management; safe error handling; audit events without secrets or raw sensitive prompts.
- **Risks:** a backend proxy without authentication, quotas, and abuse controls can expose paid credentials to public abuse. In-memory rate limiting is not production-safe in multi-instance deployments.
- **Definition of Done:** automated tests prove secrets never enter client bundles; unauthenticated calls are rejected; invalid payloads rejected; origin/CSRF behavior tested; distributed quotas survive multiple instances; provider kill switch works; security review completed.
- **Dependencies:** selected hosting/runtime, authentication, shared rate-limit store, secret manager, and provider approval.

## M2 — AI text and image generation (Critical)
- **Status:** Not started; no provider connected.
- **Tasks:** provider adapters; real hooks and image generation; loading, timeout, retry, idempotency, moderation/safety, structured outputs, usage/cost recording.
- **Risks:** variable costs, unsupported free-tier assumptions, provider retention/training terms, regional availability, retries causing duplicate charges.
- **Definition of Done:** end-to-end tests against an approved provider; measured cost per successful output; clear UI progress/failure states; no unapproved fallback; quotas and kill switch verified.
- **Dependencies:** official API terms, commercial rights, data policy, pricing/quota review, funded budget decision, server secret storage.

## M3 — Identity, database, and ownership (High)
- **Status:** Not started.
- **Tasks:** registration/login, secure sessions, recovery, account deletion, database schema/migrations, ownership checks for every project/job/asset.
- **Risks:** account takeover, insecure direct object references, weak recovery, accidental cross-user data disclosure.
- **Definition of Done:** integration tests prove user A cannot read/update/delete user B's records; session revocation and account deletion work; migrations and backups are tested.
- **Dependencies:** approved database, authentication method, hosting region, privacy/retention policy.

## M4 — Uploads and private media library (High)
- **Status:** Not started.
- **Tasks:** upload validation by actual file signature and allowed formats; size limits; safe image decoding/re-encoding; malware scanning where appropriate; private object storage; short-lived authorized delivery; save/list/delete/reuse.
- **Risks:** malicious files, storage cost abuse, public bucket exposure, orphaned media.
- **Definition of Done:** adversarial upload tests pass; private access control verified; deletion and retention behavior tested; per-user storage quotas active.
- **Dependencies:** authentication, database, object storage, media processing strategy, retention decision.

## M5 — Complete advertisement workflow (High)
- **Status:** Prototype only.
- **Tasks:** product/service details, contact details, optional price/discount/audience/city/style/image, generated visual, three hooks, ad copy, CTA, review/edit/save/share.
- **Risks:** missing or misleading product claims; incomplete contact data; generated text not matching user input.
- **Definition of Done:** end-to-end tests for required/optional fields; output accurately reflects supplied data; user review required before share.
- **Dependencies:** M2, M3, M4 and approved content policy.

## M6 — Mobile sharing and PWA (Medium)
- **Status:** manifest metadata exists; service worker/install/share flows not implemented or device-tested.
- **Tasks:** Web Share API for files/text, download/copy fallback, installability, offline shell only where safe, mobile accessibility and viewport testing.
- **Risks:** browser-specific share support; large image memory use; offline caching of private user content.
- **Definition of Done:** tested on supported iOS Safari and Android browsers; share initiated only by user; fallback works; private assets are not cached publicly.
- **Dependencies:** generated assets, deployment origin/HTTPS, supported device test matrix.

## M7 — Monetization and unit economics (Medium)
- **Status:** Not started.
- **Tasks:** ad-provider eligibility review; privacy/consent controls; event measurement; cost per active user and generation; revenue scenarios; abuse and fraud controls.
- **Risks:** ad revenue may not cover AI, storage, bandwidth, moderation, and support; regional payout restrictions.
- **Definition of Done:** documented conservative/base/optimistic model; actual pilot measurements; no uncapped generation unless funded; ad integration complies with provider policies and local law.
- **Dependencies:** deployed product, provider terms, privacy notice, analytics decision, actual usage data.

## M8 — Legal and commercial release gate
- **Status:** Not started; acceptance policy exists, evidence register pending.
- **Tasks:** inventory all direct/transitive dependencies and assets; review AI provider terms; privacy policy; terms of use; retention/deletion; user content rights; incident process.
- **Risks:** unknown/transitive licenses, jurisdiction-specific obligations, changing provider terms.
- **Definition of Done:** every shipped external component has recorded source/version/license and approval; legal documents reviewed for target markets; security and privacy checks passed.
- **Dependencies:** final stack, providers, hosting/storage, data flows, target-market/legal review.

## Decisions requiring product-owner approval
1. Maximum initial generation spend per day and per user (must be numeric).
2. Whether first release may require sign-in before any generation.
3. Whether to store prompts and generated media, and for how long.
4. Which provider(s) to approve after terms, privacy, and price review.
5. Final standalone GitHub repository name and visibility (recommended private during development).
6. Hosting/database region and any acceptable monthly budget.

No paid provider or production vendor is enabled by this plan.
