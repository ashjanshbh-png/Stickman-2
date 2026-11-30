# Fikraty AI — Architecture Blueprint

**Status:** Initial logical architecture; technology choices remain unapproved  
**Scope:** MVP only  
**Location:** fikraty-ai/ on branch fikraty-ai-work

## 1. Architecture principles

1. Keep Fikraty AI independent of all other repositories and projects.
2. Keep the browser client separate from privileged server-side operations.
3. Keep AI providers replaceable through a provider adapter interface.
4. Make privacy, authorization, cost control, and license review part of the design.
5. Prefer maintained, well-documented components with clear commercial-use terms.
6. Do not commit secrets, user uploads, generated private media, or production data to Git.
7. Do not select a technology solely because it is popular or has a free tier.

## 2. Logical system

    Mobile / Desktop Browser
              |
              v
    Responsive Web Client (Arabic RTL / English LTR)
              |
              v
        Application Backend
       /       |        |       \
      v        v        v        v
    Auth    Content   Private   Usage & Cost
            Workflows Library   Controls
       \       |        |       /
              v
      Generation Orchestrator
              |
      Provider Adapter Layer
          /          \
         v            v
    Approved Text  Approved Image
      Provider       Provider

    Backend ---> Database
    Backend ---> Private Object Storage
    Backend ---> Security / Audit Logs

This diagram describes responsibilities, not a commitment to a particular framework, cloud, or vendor.

## 3. Client responsibilities

The client is responsible for:
- Responsive screens and accessible interactions.
- Arabic and English language selection.
- Correct RTL/LTR direction.
- Idea and advertisement forms.
- Previewing generated text and images.
- User-approved save, download, and share actions.
- Clear progress, error, retry, and usage-limit messages.

The client must never contain provider API keys or privileged storage credentials. It must not call paid generation APIs directly.

## 4. Backend modules

### 4.1 Authentication and authorization
- Establish and verify user identity.
- Enforce ownership checks on every private project, image, and saved result.
- Prevent one user from reading or modifying another user's data.
- Support account deletion and session revocation.

### 4.2 Content workflow
- Validate and normalize user input.
- Manage idea-to-content and advertisement workflows.
- Store user-selected language, platform, and optional creative preferences.
- Return structured results for user review.

### 4.3 Generation orchestrator
- Select only providers that have passed legal, privacy, security, and cost approval gates.
- Apply per-user and system-wide usage limits.
- Handle provider timeouts, retries, and failures safely.
- Record provider, model, request metadata, estimated cost, and outcome without unnecessarily retaining sensitive prompt data.
- Avoid duplicate charges when retrying requests where the provider supports idempotency.

### 4.4 Provider adapters

Each provider adapter must implement a common internal contract for supported operations, error handling, timeouts, and usage reporting. Provider-specific SDKs and credentials remain server-side.

A provider is disabled by default until its official API, commercial terms, data handling, pricing, quota, and technical limits have been reviewed and documented.

### 4.5 Private media library
- Store metadata in the database and binary media in private object storage.
- Use authorization-checked access or short-lived signed URLs.
- Validate file type, size, and actual file content on upload.
- Define retention and deletion behavior.
- Never expose a public bucket for private user creations.

### 4.6 Usage and cost controls
- Track generation attempts and successful outputs.
- Enforce configurable limits before calling a provider.
- Maintain a kill switch for each provider and for all generation.
- Separate free quota from paid provider usage.
- Alert operators when spending or error rates exceed approved thresholds.

## 5. Core data model (conceptual)

| Record | Purpose | Privacy rule |
|---|---|---|
| User | Account identity and preferences | User can access only their own profile |
| Project | A content or advertisement task | Owner-only |
| GenerationJob | Request state, provider, outcome, usage | Owner-only; minimize prompt retention |
| GeneratedAsset | Image and related metadata | Owner-only |
| SavedCopy | Hooks, captions, CTA, hashtags | Owner-only |
| ProviderConfig | Server-side provider configuration | Operator-only; secrets stored separately |
| UsageRecord | Quota and cost accounting | User sees only their own usage |
| LicenseRecord | Third-party component review | Maintainer-controlled |
| AuditEvent | Security-sensitive actions | Restricted access and limited retention |

This is a conceptual model. Field definitions and database technology will be decided separately.

## 6. Main request flow

1. User signs in and submits a content or advertisement request.
2. Backend authenticates the user and validates the request.
3. Backend checks authorization, quotas, provider availability, and system spending limits.
4. Orchestrator calls an approved provider through its adapter.
5. Backend validates the provider response and records usage.
6. Result is stored privately and associated with the requesting user.
7. Client displays the result for review.
8. User chooses whether to save, download, or share it.

If a provider fails, the backend returns a clear error. It must not silently switch to an unreviewed provider or create an unapproved paid request.

## 7. Security baseline

- HTTPS for all production traffic.
- Server-side secret management; no secrets in source code, browser bundles, logs, or Git history.
- Authorization checks on every private resource.
- Input validation and output encoding.
- Upload size/type/content validation and malware scanning where appropriate.
- Rate limiting and abuse prevention.
- CSRF protection where cookie-based sessions are used.
- Secure session handling and password recovery if passwords are supported.
- Least-privilege database and storage credentials.
- Dependency updates and vulnerability monitoring.
- Backups, restore testing, and an incident-response procedure.
- Avoid logging raw credentials, private images, or unnecessary personal content.

## 8. Privacy and uniqueness safeguards

- Tenant isolation is mandatory.
- Generated results are not placed in a shared user-facing content pool.
- Do not deliberately serve one user's generated asset or hook to another user.
- Similarity checks may help reduce accidental repetition but cannot guarantee global uniqueness.
- Define data retention, deletion, and backup-expiration rules before launch.
- Review each AI provider's retention and training terms before sending user content.

## 9. Sharing design

Use the browser/device native sharing capability when supported. Share only the asset and text the user selected. Do not append referral URLs, promotional links, or tracking parameters. Provide a download/copy fallback. Sharing must be initiated by an explicit user action.

## 10. Deployment boundaries

Development, testing, and production environments must be separate. Production secrets and user data must never be copied into development fixtures. A deployment must be reversible, monitored, and documented. Hosting and storage providers remain undecided until their terms, geographic availability, privacy posture, pricing, and commercial use are checked.

## 11. Decisions still open

The following decisions must be researched and recorded before implementation:
- Frontend framework and build tooling.
- Backend framework and runtime.
- Database and migration tooling.
- Authentication approach.
- Private object storage and media delivery.
- Hosting and deployment platform.
- Image and text generation providers.
- Analytics and advertising provider, if any.
- Logging, monitoring, and backup services.

For every candidate, verify current maintenance, security history, exact license or service terms, commercial-use rights, free-tier limits, regional availability, and realistic operating cost.

## 12. Architecture approval gates

No candidate is approved until:
1. Its exact license or service terms are identified.
2. Commercial use is permitted for the intended deployment.
3. Data handling and privacy implications are understood.
4. Security and maintenance status are acceptable.
5. Total cost and free-tier limitations are documented.
6. It can be removed or replaced without compromising user data.

**Current decision:** Approve this logical separation as the planning baseline only. No framework, hosting vendor, database, or AI provider is approved by this document.
