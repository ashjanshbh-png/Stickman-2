# Fikraty AI — Security Baseline

**Status:** Required engineering baseline; controls are not yet implemented unless explicitly marked.

## Trust boundaries
- Browser: untrusted. Never place API keys, service-role credentials, private storage credentials, or privileged tokens in client code.
- Application server: validates identity, input, authorization, quotas, and provider responses.
- Database/object storage: private by default; every user-owned record must be scoped by authenticated owner.
- AI providers: external processors; send only necessary data under reviewed terms.

## Required controls before production
1. **Secrets:** server-side environment/secret manager only; separate development/staging/production; rotate and revoke exposed credentials; never log secrets.
2. **Authentication:** secure, revocable sessions; HttpOnly, Secure, SameSite cookies where cookie sessions are used; safe recovery; rate-limit login and recovery.
3. **Authorization:** deny by default; verify ownership on every read/write/delete/download; never trust user-supplied owner IDs.
4. **Validation:** schema-validate all request bodies, query parameters, headers used for security, and provider responses; enforce length and enum limits.
5. **CSRF/CORS:** allow only explicit production origins; do not use wildcard origins with credentials; implement CSRF protection for cookie-authenticated state changes. CORS is not authentication.
6. **Abuse/cost:** atomic distributed per-account and global quotas; request size limits; concurrency caps; provider kill switch; idempotency for billable operations where supported.
7. **Uploads:** allowlist formats; verify file signatures and decode safely; cap bytes and dimensions; re-encode raster images; reject SVG unless a safe sanitization policy exists; store privately; scan where appropriate.
8. **AI output:** validate structured responses; handle provider errors without leaking internals; apply safety checks appropriate to product use; never silently fail over to an unapproved provider.
9. **Logging:** record security events and usage metadata; do not record passwords, tokens, API keys, private image bytes, or unnecessary raw prompts.
10. **Data lifecycle:** documented retention, user export/deletion, backup expiry, and incident response.
11. **Dependencies:** lockfile, vulnerability scanning, license inventory, update process, and review of transitive dependencies.
12. **Transport and deployment:** HTTPS, secure headers, least privilege, patched runtime, backups, restore drills, monitoring.

## Production implementation rules
- Do not use process-memory rate limits as the only production control in a multi-instance or serverless deployment.
- Do not expose provider errors or stack traces to end users.
- Do not accept a user ID from the browser as proof of ownership.
- Do not generate public object URLs for private user content.
- Do not enable generation until authentication/quotas and provider budget controls are active.
- Use bounded retries with exponential backoff and jitter only for retryable errors; avoid retrying non-idempotent billable operations without an idempotency strategy.

## Verification evidence required
- Client bundle scan confirms no provider secrets.
- Unauthorized and cross-tenant integration tests pass.
- Invalid payload, oversized body, CSRF/origin, upload spoofing, and quota concurrency tests pass.
- Provider kill switch and spending cap tests pass.
- Dependency and license reports are retained with the release artifact.

## Current implementation status
The repository currently has a client-side prototype and CI checks. The controls above are requirements, not claims that they are already active.


## Approved product-specific controls
- Guest access is limited and session-based; persistent project saving requires an authenticated account.
- AI budget is USD 0/month. A global hard-deny must block provider calls unless an officially reviewed zero-cost API passes all acceptance gates.
- Production rate limits and quotas must use an atomic shared store; process-memory counters are not sufficient.
- Saved projects and associated media expire 30 days after last activity; cleanup must include derived files and report failures.
