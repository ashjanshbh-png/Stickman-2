# Fikraty AI — Implementation Plan from Product-Owner Proposal

## Accepted direction

The proposal is accepted as the implementation direction, with one binding adjustment: the approved AI budget is USD 0/month. Therefore, a paid limited-budget test account is not permitted unless the owner explicitly changes the budget. Until then, provider integration is adapter-ready but real provider calls stay disabled.

## Work packages

| Work package | Status | Next deliverable | Main risk / dependency |
|---|---|---|---|
| Provider acceptance + adapter boundary | Spec documented | Server-only typed adapter interface and mock tests | No provider passes $0, commercial, and privacy gates |
| PostgreSQL model | Conceptual schema documented | Select managed provider/region; then migration | Region, price, backup, and terms review |
| Private object storage | Architecture accepted | Vendor review and upload threat model | Public exposure, storage cost, regional support |
| Identity and guest access | Behavior approved | Select maintained auth/session approach and implement tests | Account recovery, guest abuse, cross-user access |
| Distributed quotas | Required | Atomic counters and global zero-cost gate | Shared store vendor and concurrency correctness |
| Independent repository | Blocked | Create private Fikraty AI repository and move project | Repository-creation capability/owner access |

## Implementation order

1. Preserve the current isolated branch and keep Stickman-2 main untouched.
2. Build and test domain contracts and test-only mock adapter without enabling public generation.
3. Decide hosting/database/auth/shared-quota/storage vendors only after license, terms, privacy, regional availability, and full cost review.
4. Implement identity and database ownership checks before private save/library endpoints.
5. Implement private object storage and 30-day lifecycle deletion with failure monitoring.
6. Implement atomic guest/account quotas and the global AI hard-deny guard.
7. Only if a provider passes the $0 gate, add its adapter and end-to-end tests.
8. Complete the advertisement workflow, sharing/PWA, monitoring, and legal release review.

## Delivery safeguards

- No paid API calls, paid test accounts, auto-upgrades, or overages under the current budget.
- No public unauthenticated generation proxy.
- No permanent guest library.
- No private assets in public buckets or public caches.
- No production-ready claim until automated tests and deployment evidence support it.
