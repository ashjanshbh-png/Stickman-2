# Fikraty AI — Engineering Milestones

**Baseline:** 2026-11-30  
**Working branch:** `fikraty-ai-work`  
**Release posture:** Not production-ready. The current UI is a prototype.

## Approved product decisions
- AI budget: **USD 0/month**. No paid APIs, paid fallback, billing-enabled trial, or surprise overage.
- Registration: **limited guest access**. Guests may try an approved limited feature; account required for persistent private saving.
- Retention: **30 days after last project activity** for saved projects and associated media.
- The guest trial's numeric allowance is not set until a legally approved zero-cost API and its actual quotas are verified.
- See `docs/PRODUCT_DECISIONS.md` for binding details.

## Status definitions
- **Done:** implemented and verified with evidence.
- **In progress:** implementation started; acceptance criteria remain open.
- **Blocked:** cannot proceed safely without a decision, credential, or external prerequisite.
- **Not started:** no implementation yet.

## M0 — Repository and delivery foundation
- **Status:** In progress.
- **Completed:** isolated project directory and working branch; Next.js/React/TypeScript/Tailwind scaffold; bilingual prototype; latest GitHub Actions run for HEAD `0cb48ffef2c3ceefedfc7ebe244e21b492913af0` completed successfully (typecheck, lint, build workflow).
- **Risks:** project is still nested in Stickman-2; no independent Fikraty AI repository yet.
- **Definition of Done:** independent private repository exists; clean install/build succeeds; documented environment setup; CI required on changes; original Stickman-2 main branch remains untouched.
- **Dependencies:** repository-creation capability and final standalone repository confirmation.

## M1 — Security and API foundation (Critical)
- **Status:** In progress — security baseline documented; runtime controls not implemented.
- **Tasks:** server-only provider access; strict request schemas; guest-session validation; account authentication for saving; origin/CSRF strategy; per-guest/per-user and global quotas; hard $0 spend kill switch; safe errors; audit events without secrets or raw sensitive prompts.
- **Risks:** an unauthenticated generation proxy can be abused. In-memory rate limiting is not production-safe in multi-instance deployments.
- **Definition of Done:** tests prove secrets never enter client bundles; invalid/unauthorized requests are rejected; guest and account quotas work across instances; global spend ceiling is enforced; origin/CSRF behavior is tested; kill switch is verified.
- **Dependencies:** approved hosting/runtime, auth/session design, shared rate-limit store, secret manager, and an eligible zero-cost provider before generation endpoints are enabled.

## M2 — AI text and image generation (Critical)
- **Status:** **Blocked by the approved $0/month ceiling.** No provider is connected; generation remains disabled.
- **Tasks:** evaluate official API products only; verify commercial rights, zero-cost API tier, no payment/auto-upgrade exposure, data handling, regional availability, and actual quotas; only then implement text/image adapters, safe retries, timeout, moderation, structured outputs, and usage recording.
- **Risks:** a provider may offer free consumer use but charge for API access; quotas and terms may change; free use may prohibit commercial deployment.
- **Definition of Done:** provider review is documented and approved; no billing can occur; hard spend cap and quotas are tested; end-to-end generation passes; failures are clear; no paid fallback exists.
- **Dependencies:** provider satisfying all $0, commercial, privacy, and security gates. If none exists, this milestone stays blocked rather than violating the budget.

## M3 — Identity, guest sessions, database, and ownership (High)
- **Status:** Not started; product behavior approved.
- **Tasks:** limited guest sessions; registration/login only when users want persistent saving; secure sessions and recovery; account deletion; database schema/migrations; ownership checks for every project/job/asset.
- **Risks:** account takeover, guest-session abuse, insecure direct object references, cross-user data disclosure.
- **Definition of Done:** guests cannot access a permanent library; authenticated users can save; user A cannot read/update/delete user B's records; session revocation and account deletion work; migrations/backups tested.
- **Dependencies:** approved database, authentication method, hosting region, and privacy/data map.

## M4 — Uploads, private media library, and retention (High)
- **Status:** Not started; 30-day retention requirement approved.
- **Tasks:** validate actual file signatures and formats; size limits; safe image decoding/re-encoding; private storage; short-lived authorized delivery; save/list/delete/reuse; scheduled expiry 30 days after last activity; cleanup of temporary guest files.
- **Risks:** malicious files, storage cost abuse, public bucket exposure, orphaned media, deletion jobs failing silently.
- **Definition of Done:** adversarial upload tests pass; access control verified; project and every derived object expire on schedule; early deletion works; cleanup failures are monitored; backup expiry is disclosed.
- **Dependencies:** authentication/guest identity, database, object storage, media processing, and scheduled-job mechanism.

## M5 — Complete advertisement workflow (High)
- **Status:** Prototype only.
- **Tasks:** product/service details, contact details, optional price/discount/audience/city/style/image, generated visual, three hooks, ad copy, CTA, review/edit/save/share.
- **Risks:** misleading product claims; incomplete contact data; output not matching user input.
- **Definition of Done:** end-to-end tests for required/optional fields; output accurately reflects supplied data; user review required before share.
- **Dependencies:** M2, M3, M4 and approved content policy.

## M6 — Mobile sharing and PWA (Medium)
- **Status:** manifest metadata exists; service worker/install/share flows not implemented or device-tested.
- **Tasks:** Web Share API for files/text, download/copy fallback, installability, safe offline shell, mobile accessibility and viewport testing.
- **Risks:** browser-specific share support; large image memory use; offline caching of private user content.
- **Definition of Done:** tested on supported iOS Safari and Android browsers; share initiated only by user; fallback works; private assets are not cached publicly.
- **Dependencies:** generated assets, deployment origin/HTTPS, supported device test matrix.

## M7 — Monetization and unit economics (Medium)
- **Status:** Not started.
- **Tasks:** ad-provider eligibility review; privacy/consent controls; event measurement; infrastructure cost per active user; revenue scenarios; abuse and fraud controls.
- **Risks:** advertising may not cover hosting, storage, bandwidth, moderation, and support; regional payout restrictions.
- **Definition of Done:** documented conservative/base/optimistic model; actual pilot measurements; no uncapped spend; advertising complies with provider policies and local law.
- **Dependencies:** deployed product, provider terms, privacy notice, analytics decision, actual usage data.

## M8 — Legal and commercial release gate
- **Status:** Not started; policy drafts and license register exist, evidence register pending.
- **Tasks:** inventory direct/transitive dependencies and assets; review AI provider terms; finalize privacy notice and terms; retention/deletion and backup policy; user content rights; incident process.
- **Risks:** unknown/transitive licenses, jurisdiction-specific obligations, changing provider terms.
- **Definition of Done:** every shipped external component has recorded source/version/license and approval; legal documents reviewed for target markets; security and privacy checks passed.
- **Dependencies:** final stack, providers, hosting/storage, data flows, target-market/legal review.

## Remaining owner decisions / prerequisites
1. Identify an AI API, if any, that genuinely meets the approved **$0/month** limit and commercial/privacy requirements. No provider is approved today.
2. Confirm standalone repository creation and visibility when repository-creation capability is available.
3. Choose hosting/database region only after availability, privacy, and total-cost review.

No paid provider or production vendor is enabled. No AI generation endpoint may be enabled while the zero-cost provider gate is unmet.
