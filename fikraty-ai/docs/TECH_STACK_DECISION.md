# Fikraty AI — Technology Foundation Decision

**Decision ID:** ADR-001  
**Status:** Selected for MVP foundation, subject to dependency and deployment review  
**Date:** 2026-11-30  
**Scope:** Independent application under fikraty-ai/ on branch fikraty-ai-work

## 1. Decision

Use a TypeScript-first modular monolith for the MVP:

| Layer | Selected foundation | Reason |
|---|---|---|
| Full-stack framework | Next.js App Router | One codebase for responsive web UI and server-side endpoints |
| UI library | React | Mature component model and ecosystem |
| Language | TypeScript | Static type checking across client and server |
| Styling | Tailwind CSS | Responsive UI with minimal custom tooling |
| Request validation | Zod | Runtime validation of user input and provider responses |
| Server runtime | Node.js LTS | Broad compatibility with the selected ecosystem |
| Database | PostgreSQL | Relational storage for users, projects, jobs, assets, and usage |
| Database access / migrations | Drizzle ORM + Drizzle Kit | Typed SQL-oriented access and explicit migrations |

Use a modular monolith, not microservices. Keep business logic in independent modules so services can be separated later only if scale requires it.

## 2. MVP architecture

- Web client: Next.js + React + TypeScript + Tailwind.
- Backend: Next.js Route Handlers for authenticated server-side operations.
- Validation: Zod, with authoritative validation on the server.
- Data: PostgreSQL accessed only from trusted server code through Drizzle.
- AI integration: provider-neutral interfaces; no provider enabled until its official API, commercial terms, privacy, pricing, quota, and regional access pass review.
- Media: storage adapter interface initially; select private object storage only after regional availability, access controls, retention, pricing, and terms are verified.
- Authentication: keep behind an interface for now. Select a concrete provider/library after reviewing account recovery, email delivery, data location, and service terms.
- Hosting: intentionally not selected yet. Test runtime compatibility, target-market access, and total cost before choosing a vendor.

## 3. PWA and languages

Build the web application to support PWA installation using the framework's documented manifest and service-worker approach. This does not require app-store publication.

Implement Arabic and English from the beginning:
- Set document language and direction correctly (Arabic + RTL, English + LTR).
- Keep user-facing text in translation dictionaries.
- Test small iPhone/Android screens and desktop.
- Do not cache private images, account pages, or authenticated API responses in a public service-worker cache.

## 4. License screening — preliminary

Primary project licenses checked at repository/project level on the decision date:

| Component | Identified license | Preliminary result | Required obligations / caveat |
|---|---|---|---|
| Next.js | MIT | Accept for evaluation | Preserve copyright and license notices |
| React | MIT | Accept for evaluation | Preserve copyright and license notices |
| TypeScript | Apache-2.0 | Accept for evaluation | Include license and preserve applicable notices; mark modified files |
| Tailwind CSS | MIT | Accept for evaluation | Preserve copyright and license notices |
| Zod | MIT | Accept for evaluation | Preserve copyright and license notices |
| Drizzle ORM / Drizzle Kit | Apache-2.0 | Accept for evaluation | Include license and preserve applicable notices; mark modified files |
| PostgreSQL | PostgreSQL License | Accept for evaluation | Preserve copyright and license notices |

This is not a completed software bill of materials or legal opinion. Before installing pinned versions, inspect exact package tarballs, package-level license files, bundled assets, direct and transitive dependencies, optional dependencies, and build-time tools. Record versions, hashes, sources, SPDX identifiers, notices, and scan results. A repository's top-level license does not automatically cover every bundled file.

## 5. Options considered

### Next.js versus Vite + React

- Selected: Next.js. The MVP needs server endpoints to protect AI keys, enforce quotas, authenticate users, authorize private media, and account for generation costs. Next.js supplies the UI and server route layer in one project.
- Alternative: Vite + React with a separate backend. Viable, but introduces a second independently deployed application and API boundary earlier than necessary.

### PostgreSQL versus a document database

- Selected: PostgreSQL. Core records have clear relationships and ownership rules: users, projects, generation jobs, generated assets, saved copies, and usage records. Relational constraints and transactions suit these workflows.
- A document database is not required for the MVP.

### Drizzle versus a heavier ORM

- Selected: Drizzle. It keeps SQL visible and supports typed queries and migrations. Apache-2.0 fits the preferred permissive-license policy, subject to package and dependency review.

## 6. Decisions deliberately deferred

Do not choose or activate these yet:
1. Hosting vendor and production region.
2. Managed PostgreSQL vendor.
3. Authentication implementation and email provider.
4. Private image/object storage vendor.
5. Text and image generation providers.
6. Analytics, advertising, and push-notification services.

Each requires a separate review of terms, privacy, security, commercial rights, geographic availability (including access for users in Yemen), free-tier limits, paid overage, and realistic operating cost.

## 7. Mandatory engineering safeguards

- Never expose AI, database, or storage secrets to browser code.
- Enforce ownership checks server-side on every private record and media object.
- Apply per-user and global generation limits before provider calls.
- Include provider kill switches and a global generation kill switch.
- Require explicit user action before saving or sharing generated content.
- Do not silently switch to an unapproved provider after a failure.
- Keep private media out of public Git repositories, public buckets, and public caches.
- Test authorization isolation, cost limits, validation, and provider failure handling.
- Generate and review an SBOM before public or commercial release.

## 8. Implementation sequence

1. Create the Next.js project inside this isolated folder only.
2. Configure TypeScript, Tailwind, linting, and automated tests.
3. Build the bilingual RTL/LTR shell and static MVP screens without paid APIs.
4. Add PostgreSQL schema and migrations after the data model is reviewed.
5. Add authentication and private storage only after their own approval gates.
6. Add provider adapters in mock mode first; enable a real provider only after explicit cost and legal approval.

## 9. References checked

- Next.js App Router and Route Handlers: https://nextjs.org/docs/app
- Next.js PWA guide: https://nextjs.org/docs/app/guides/progressive-web-apps
- Next.js repository license: https://github.com/vercel/next.js
- React repository license: https://github.com/facebook/react
- TypeScript repository license: https://github.com/microsoft/TypeScript
- Tailwind CSS license: https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE
- Zod license: https://github.com/colinhacks/zod/blob/main/LICENSE
- Drizzle ORM license: https://github.com/drizzle-team/drizzle-orm/blob/main/LICENSE
- PostgreSQL license: https://www.postgresql.org/about/licence/

**Final decision:** Approve this technology foundation for the MVP, but do not treat hosting, authentication, storage, AI providers, or the complete dependency tree as approved. No paid service or generation API is activated by this decision.
