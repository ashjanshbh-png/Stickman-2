# Fikraty AI — Approved Product Decisions

**Decision date:** 2026-11-30  
**Status:** Approved by the product owner  
**Scope:** Product and engineering requirements. These decisions do not mean the corresponding runtime features are already implemented.

## 1. AI operating budget: USD 0 per month

- The maximum authorized AI-provider spend is **$0/month**.
- Do not connect, call, or enable any paid API, paid fallback, trial that can convert to billing, or usage that can create an invoice.
- `AI_GENERATION_ENABLED` must remain `false` by default.
- A provider may be considered only if its official terms allow the intended commercial use, the relevant API tier has a genuinely zero price for the planned use, no payment card or automatic paid upgrade is required, and its privacy, retention, regional availability, quotas, and limits pass review.
- A consumer-app subscription or free consumer plan is not evidence of free API access.
- If no provider meets all gates, real AI generation remains disabled. Do not simulate a successful AI result or silently switch to a paid provider.
- Re-check the $0 ceiling before any provider configuration or deployment change.

## 2. Registration: limited guest access

- Visitors may enter the app and use a limited guest trial without creating an account, once a legally and technically acceptable zero-cost generation path exists.
- A guest may review, download, and share their result. Guests do not receive a permanent server-side library or cross-device project recovery.
- Creating an account is required to save projects to a persistent private library and use account-based project management.
- A server-issued, short-lived guest session should enforce trial limits. Add proportionate abuse controls without invasive device fingerprinting.
- The numeric guest allowance is intentionally **not set yet**. It must be chosen only after the zero-cost provider's real quotas and abuse limits are verified.
- Until an approved zero-cost provider is available, guest and registered users must both see a clear unavailable/disabled state for AI generation; no API endpoint should be exposed merely to imitate the future flow.

## 3. Project retention: 30 days

- Saved projects and their associated generated media are retained for **30 days after the project's last activity**, then automatically deleted.
- The UI must disclose the expiry date or remaining retention period and warn users before expiry where practical.
- Users must be able to delete a project earlier.
- Temporary guest-generation files are not a permanent library and should be deleted as soon as processing/sharing no longer requires them, subject to a documented short technical cleanup window.
- Database rows, object-storage objects, thumbnails, and derived files must follow the same deletion lifecycle. Backup expiry and legally required exceptions must be documented before launch; deletion from the live system must not be misrepresented as immediate deletion from immutable backups.

## 4. Required product behavior

- Do not require registration merely to discover the interface or try an available limited guest feature.
- Clearly distinguish guest trial, signed-in saving, and unavailable AI features.
- Never promise unlimited free generation.
- Do not retain guest prompts or media as a permanent account library.
- Keep user projects private and enforce ownership checks on every read, update, share, and delete operation.

## 5. Implementation gates

These are approved requirements, not proof of implementation:
1. Add guest-session and account authorization tests before enabling generation.
2. Add server-side quotas and a global hard stop that enforces the $0 spend ceiling.
3. Add scheduled 30-day project/media expiry and deletion tests.
4. Update the privacy notice and terms with actual providers, storage locations, backup periods, and exceptions before publication.
5. Keep generation disabled until a provider passes legal, privacy, quota, and zero-cost checks.

