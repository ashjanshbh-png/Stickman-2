# Fikraty AI — Architecture Blueprint

**Status:** Approved logical architecture; vendor selections remain open  
**Scope:** MVP  
**Working location:** `fikraty-ai/` on `fikraty-ai-work`

## 1. Architecture decisions

1. Use a modular monolith initially: one Next.js application with clear client, server, domain, and infrastructure boundaries.
2. The browser is untrusted. All privileged operations, identity checks, quotas, and provider calls run server-side.
3. AI providers are replaceable behind one internal adapter contract; UI and workflows never depend on provider SDKs.
4. PostgreSQL is the preferred relational data model for users, projects, generation jobs, assets, and usage records. A managed vendor/region is not selected yet.
5. Binary images belong in private object storage; the database stores metadata and storage keys, not image bytes.
6. Enforce the approved **USD 0/month AI budget**. No paid provider, paid trial, billing-enabled account, or automatic paid fallback.
7. Registration is optional for limited guest trial; account required for persistent private saving.
8. Saved projects and associated media expire 30 days after last activity. Guest temporary files have a shorter documented cleanup lifecycle.
9. Keep the app independent from other projects and repositories.

## 2. Logical system

    Mobile / Desktop Browser
              |
       Responsive Web UI
       Arabic RTL / English LTR
              |
       Next.js Server Layer
       /       |          \
   Identity  Workflows   Quotas
       \       |          /
        Generation Orchestrator
                  |
           Provider Adapter
             /        \
       Text API      Image API
       (only if approved $0)
                  |
        PostgreSQL + Private
          Object Storage

The diagram describes boundaries, not an approval of any cloud vendor or AI provider.

## 3. Client responsibilities

- Responsive screens and accessible interactions.
- Arabic/English language selection and RTL/LTR.
- Idea and advertisement forms.
- Preview and user-approved save, download, and share.
- Clear guest limits, loading, unavailable, error, and retry states.
- Never contain provider API keys, storage credentials, or privileged tokens.
- Never call an AI provider API directly.

## 4. Server-side modules

### 4.1 Identity and access
- Verify signed guest sessions and authenticated account sessions.
- Treat all browser-supplied identifiers as untrusted.
- Require account authentication for persistent library operations.
- Check ownership on every read, update, delete, and download.
- Support revocation and account deletion.

### 4.2 Content workflows
- Validate and normalize user input.
- Manage idea-to-content and advertisement workflows.
- Return structured outputs for user review.
- Do not invent factual product claims, prices, or contact information.

### 4.3 Generation orchestrator
- Check feature kill switch, guest/user quotas, global zero-cost gate, and provider approval before any provider request.
- Apply bounded timeouts, safe retries, and idempotency where supported.
- Record provider/model, duration, outcome, and verified cost without unnecessarily retaining raw prompts.
- No fallback to an unapproved provider.
- While no provider passes the $0/commercial/privacy gate, generation endpoints remain disabled.

### 4.4 Provider adapter contract

Application workflows depend only on an internal contract such as:

- `generateHooks(input, context)`
- `generateImage(input, context)`

The contract must define normalized input/output types, timeout behavior, normalized errors, provider/model metadata, usage/cost reporting, and optional idempotency support. Concrete provider SDKs and credentials stay in server-only modules. A mock adapter may be used in automated tests, clearly marked as test-only; it must never be presented as real AI generation to end users.

### 4.5 Data and media
- PostgreSQL stores relational records and ownership metadata.
- Private object storage stores uploaded/generated binary files.
- Store opaque object keys, content type, byte size, dimensions, checksum, owner, and lifecycle timestamps in PostgreSQL.
- Use authorization-checked delivery or short-lived signed URLs.
- No public bucket for private user creations.

### 4.6 Quotas and observability
- Enforce short-window rate limits and longer-period quotas separately.
- The usage-guard now has a PostgreSQL repository, an initial SQL migration, atomic user/system counter updates, actual-usage settlement, idempotent release, and bounded expiry cleanup. The migration intentionally has no user/project foreign keys until the authentication and project schemas are finalized; add those constraints in a later migration.
- Use a shared atomic store for production counters; process-memory counters are test/development only.
- With a $0 AI ceiling, the global AI budget guard is a hard deny unless a provider is formally approved with a genuinely zero-cost API allowance and no billing exposure.
- Record latency and outcome for every provider attempt. Record cost only from authoritative provider usage/pricing evidence; do not guess.
- Log request IDs and safe metadata, not secrets or unnecessary private prompt content.

## 5. Main request flows

### Guest trial
1. Visitor receives a short-lived signed guest session.
2. Server validates input and checks guest/global limits.
3. If a zero-cost provider has not been approved, the server returns a clear disabled/unavailable result without calling any external AI service.
4. Guest results, when eventually available, are temporary; no permanent server-side library.

### Signed-in project
1. User authenticates.
2. Server validates request and checks account quota.
3. Orchestrator checks the global zero-cost guard and provider approval.
4. Approved adapter is called only if every gate passes.
5. Server validates response, records usage, and stores project/asset metadata.
6. Every later access verifies ownership.
7. Project and related assets expire 30 days after last activity, unless deleted earlier.

## 6. Security baseline

- HTTPS and secure headers in production.
- Server-only secrets, separated by environment.
- Schema validation and request-size limits.
- Secure, revocable sessions.
- Ownership checks on every private resource.
- Explicit CORS origins and CSRF controls for cookie-authenticated mutations.
- Atomic distributed rate limits and quotas.
- Upload signature/format/size/dimension validation and safe decoding.
- Private object storage and short-lived authorized access.
- Safe error responses and minimal security logging.
- Dependency lockfile, license inventory, vulnerability checks, backup and restore tests.

## 7. Retention and privacy

- Saved projects and associated media: 30 days after last activity.
- Early user deletion must be supported.
- Guest temporary media: delete as soon as processing/sharing no longer needs it, within a documented short cleanup window.
- Expiry applies to database rows, original objects, thumbnails, and derived files.
- Backup expiry and legally required exceptions must be disclosed before launch.
- Never deliberately distribute one user's output to another user. Do not promise global uniqueness.

## 8. Deployment boundaries

Development, CI, staging, and production must be separate. Do not copy production user data or secrets into development. Hosting, database region, object storage, and shared rate-limit vendor remain unselected until commercial terms, regional availability, privacy, security, and total cost are reviewed.

## 9. Current approval state

- Approved: modular-monolith boundaries, adapter pattern, PostgreSQL relational direction, private object-storage separation, guest/account split, 30-day retention, $0 AI budget guard. The quota persistence implementation is being validated in CI against an ephemeral PostgreSQL instance; no production database is connected.
- Not yet selected: managed PostgreSQL vendor/region, object-storage vendor, authentication service, shared rate-limit service, hosting.
- Not approved: any AI provider.
- No runtime security, authentication, database, object storage, or real AI integration is claimed to be complete by this architecture document.
