# Fikraty AI — AI Provider Acceptance and Zero-Cost Gate

**Binding budget:** USD 0/month.  
**Current state:** No AI provider approved. AI generation remains disabled.

## Mandatory acceptance criteria

A provider is rejected unless all of the following are evidenced from current official documentation and applicable contract terms:

1. Exact API/model pricing per image, token/input/output, request, and any ancillary charge is clear.
2. The planned API use is genuinely zero-cost within the exact expected volume, not merely a consumer-app free plan or a temporary trial.
3. No payment card, paid account, automatic paid upgrade, overage, or billable fallback can create charges.
4. User prompts and images are not used to train general/public models without the user's informed permission; retention, human review, abuse monitoring, and deletion terms are understood.
5. Commercial use of the API and generated outputs is permitted for the intended Fikraty AI product.
6. Regional availability, data transfer, subprocessors, security, uptime, quota limits, and account eligibility are acceptable.
7. The exact terms, pricing page, privacy/data-processing terms, and review date are recorded in the third-party register.

A provider that fails one item remains Not Approved. No exception may silently override the $0/month owner decision.

## Adapter design

Application code should depend on internal operations:
- `generateHooks(input, context)`
- `generateImage(input, context)`

Each adapter must normalize:
- Input and output schemas.
- Provider/model identifiers.
- Timeouts and retryable/non-retryable errors.
- Latency measurements.
- Provider usage metadata and verified cost.
- Idempotency behavior, if supported.
- Safety/refusal responses.

Provider SDKs, credentials, and HTTP details remain in server-only modules. The UI must not import provider SDKs.

## Controlled testing policy

- Until a qualifying zero-cost provider is approved, use a test-only mock adapter in automated tests. Label all mock output as test fixture data.
- Do not send real user content to a provider during tests.
- Do not create a paid test account or enable billing under the approved $0 budget.
- If a future provider requires a paid test, stop and request a new explicit budget decision before creating the account or making any request.
- Record request duration and normalized outcome in tests. Record provider cost only from authoritative usage evidence; never invent a cost estimate.
- Keep the global kill switch off by default and test that it blocks all provider calls.

## Release gate

No real generation endpoint may be enabled until provider approval, server-side secrets, identity/session validation, atomic quotas, global spend guard, privacy disclosure, and end-to-end tests are complete.
