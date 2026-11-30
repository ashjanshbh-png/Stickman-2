# Fikraty AI — Third-Party and License Register

**Status:** Initial register; not a legal clearance certificate.  
**Policy:** No external component or service is commercially approved until exact version/terms and intended use are reviewed.

## Current first-party application dependencies (declared)
| Package | Declared version | Role | Review status |
|---|---:|---|---|
| next | 16.4.6 | Web framework | Pending exact license + dependency tree review |
| react | ^19.2.0 | UI library | Pending exact resolved version and license evidence |
| react-dom | ^19.2.0 | React browser rendering | Pending exact resolved version and license evidence |
| @tailwindcss/postcss | ^4.3.3 | CSS build integration | Pending |
| tailwindcss | ^4.3.3 | CSS framework | Pending |
| typescript | ^5.9.3 | Type checking | Pending |
| eslint | ^9.39.1 | Linting | Pending |
| eslint-config-next | 16.4.6 | Framework lint rules | Pending |
| @types/node | ^22.19.0 | Type definitions | Pending |
| @types/react | ^19.2.7 | Type definitions | Pending |
| @types/react-dom | ^19.2.3 | Type definitions | Pending |
| pg | 8.23.1 | PostgreSQL client / connection pool | MIT reviewed; dependency notices required; lockfile audit pending |
| better-auth | 1.7.29 candidate only | Authentication framework | Package MIT; not installed; exact transitive license/security audit pending — see BETTER_AUTH_REVIEW.md |
| @types/pg | 8.23.1 | PostgreSQL type definitions | MIT reviewed; lockfile audit pending |

**PostgreSQL driver review (2026-11-30):** `pg@8.23.1` is MIT; `@types/pg@8.23.1` is MIT. The reviewed `pg` dependency family includes MIT packages (`pg-cloudflare`, `pg-connection-string`, `pg-pool`, `pg-protocol`, `pg-types`, `pgpass`, `postgres-array`, `postgres-bytea`, `postgres-date`, `postgres-interval`, `xtend`) and ISC packages (`pg-int8`, `split2`). Preserve all notices. PostgreSQL itself uses the permissive PostgreSQL License. Evidence: npm package metadata and license pages for [pg](https://www.npmjs.com/package/pg), [@types/pg](https://www.npmjs.com/package/@types/pg), and [PostgreSQL](https://www.postgresql.org/about/licence/). A generated lockfile and exact resolved-tree scan are still required before commercial release.

**Important:** package.json ranges are not the exact resolved inventory. Inspect the generated lockfile and all transitive packages before commercial release.

## External assets and services
| Candidate | Intended use | Evidence required | Decision |
|---|---|---|---|
| Google Gemini API | Text/image generation candidate | Official API terms, model-specific price/quota, data use/retention, commercial rights, region support | Not approved |
| OpenAI API | Text/image generation candidate | Official API terms, model-specific price/quota, data use/retention, commercial rights, region support | Not approved |
| Cloudflare | Hosting/runtime candidate | Current plan commercial terms, Next.js compatibility, region/data processing, limits and price | Not approved |
| Google Fonts | Font source candidate | Exact font file, per-font license, redistribution and attribution obligations | Not approved |
| Lucide | Icon source candidate | Exact package/version, ISC license and notices | Not approved |
| Openverse assets | Optional image/audio discovery | Per-asset creator, source, exact license, attribution and modification conditions | Not approved |

## Required record for each addition
- Name, package/asset/service and exact version or asset identifier.
- Source URL and retrieval date.
- Copyright holder/creator where known.
- Exact license or service terms URL and archived evidence.
- Commercial use, redistribution, modification, attribution, sublicensing, and restrictions.
- Data sent/received and retention/training terms for services.
- Pricing, free quota, overage behavior, and region availability.
- Direct/transitive dependency relationships.
- Decision: approved / rejected / pending, reviewer, date, rationale.
- Required notices and SBOM reference.

## Acceptance policy
- MIT, Apache-2.0, BSD, ISC are preferred, not auto-approved.
- GPL/AGPL are excluded by default pending specific legal review and explicit owner approval.
- LGPL/MPL and custom/source-available terms require individual review.
- Unknown, conflicting, or non-commercial-only rights are rejected.
- Automated scanners assist but do not replace license review or qualified legal advice.
