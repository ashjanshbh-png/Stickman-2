# Fikraty AI — Product Requirements (MVP)

**Status:** Draft baseline for implementation planning  
**Workspace:** `fikraty-ai/` on branch `fikraty-ai-work`

## 1. Product purpose

Fikraty AI is a bilingual, mobile-friendly web application that helps people create original social-media content and advertisements. The first release focuses on image-based content. Image-to-video generation is explicitly deferred to a later phase.

The application is a standalone project. Its implementation must not depend on, copy, or modify Stickman-2 or AI FILM STUDIO.

## 2. Target platforms and languages

- Responsive web application for phones, tablets, and desktop.
- Progressive Web App (PWA) is the intended delivery model; app-store publication is out of scope for the MVP.
- Arabic and English interfaces and generated text.
- Correct right-to-left (RTL) and left-to-right (LTR) layout behavior.

## 3. MVP user journeys

### 3.1 Create social content

1. The user chooses a suggested idea or enters their own idea.
2. The user selects the target platform.
3. The user chooses the output language and any available creative preferences.
4. The system generates an image and several alternative hooks/headlines.
5. The user selects or refines a hook.
6. The user may request an optional caption and hashtags.
7. The user can save the result to their private library or share the image and text using the device's native share options where supported.

### 3.2 Create an advertisement

The user supplies a product, business, service, or project name and category; selects its type; and chooses a contact method such as WhatsApp, phone, Instagram, Facebook, or a website. Optional inputs may include an uploaded image, price, discount, audience, city, and visual style.

Expected output:
- An advertising image.
- Three alternative hooks/headlines.
- Advertising copy.
- A call to action (CTA).
- The contact method/details supplied by the user.

The user reviews the result before saving or sharing it.

## 4. Sharing and user control

- Sharing should use the operating system's native share sheet when available.
- Share the selected image and text directly.
- Do not append Fikraty promotional links, referral links, or tracking links automatically.
- Do not add a watermark by default.
- The user must approve the final content before it is shared.
- Provide a download or other fallback when native sharing is unavailable.

## 5. Privacy and content isolation

- Each user's saved creations must be private to that user.
- Do not intentionally reuse one user's generated image, hook, or advertisement as another user's result.
- Use reasonable safeguards to reduce accidental duplicate outputs; do not promise absolute uniqueness across all possible users and prompts.
- Collect only data needed to provide the service.
- Define retention, deletion, and account-data policies before public launch.
- Never place API keys, credentials, or private service secrets in browser code or source control.

## 6. AI provider strategy

Use a provider-independent server-side integration layer so approved providers can be added or replaced without redesigning the product.

Potential providers include OpenAI and Google Gemini, subject to a separate review of their official APIs and terms. Consumer chat subscriptions must not be treated as API access.

Before enabling any provider, document:
- Official API and applicable service terms.
- Commercial-use permission and content rights.
- Pricing, free quotas, rate limits, and billing requirements.
- Data handling, retention, and training terms.
- Safety policies and technical limitations.
- Expected cost per successful generation.

No paid API call or provider connection may be activated without an explicit product decision and cost review. Never use unofficial automation to bypass provider limits.

## 7. Legal and dependency acceptance policy

No external component is accepted merely because it is free or publicly available.

For every library, dependency, font, icon, image, model, dataset, API, or other external asset, record its source, version, rights holder where known, exact license or service terms, commercial-use status, obligations, review evidence, and acceptance decision.

MIT, Apache-2.0, BSD, and ISC are preferred candidates but still require review of the actual license text, notices, and dependency tree. GPL and AGPL are excluded by default pending specific legal review and explicit approval. LGPL, MPL, unknown, custom, or source-available terms require individual review. Unknown or non-commercial-only rights mean reject.

Keep a third-party inventory and license notices. Automated scanners can assist but do not replace legal review.

## 8. Monetization and operating-cost constraints

The intended user experience is free to use, with advertising considered as a possible revenue source. Advertising revenue must not be assumed to cover generation, hosting, storage, bandwidth, moderation, or support costs.

Before launch, prepare a cost model covering:
- Image and text generation.
- Hosting and database.
- File storage and delivery bandwidth.
- Abuse prevention, moderation, and operational monitoring.
- Advertising revenue assumptions and uncertainty.

Add usage limits or other cost controls only after their user impact and economics are evaluated. Do not enable an uncapped generation path without a funded operating plan.

## 9. MVP scope boundaries

**In scope:** idea input, platform selection, image generation workflow, multiple hooks/headlines, optional captions and hashtags, advertisement workflow, private saved library, and user-controlled sharing.

**Deferred:** image-to-video, automated video editing, social account publishing, paid subscriptions, and any provider integration whose legal, privacy, technical, or cost review is incomplete.

## 10. Quality requirements

- Clear, beginner-friendly interface.
- Responsive layout and accessible controls.
- Reliable Arabic RTL and English LTR support.
- Clear loading, error, retry, and quota states.
- Validate user input and uploaded files on the server.
- Apply authentication and authorization checks to every private resource.
- Keep provider credentials server-side and use environment-based secret management.
- Add tests for core workflows, privacy boundaries, and language direction.

## 11. Architecture direction

The intended architecture is a web client connected to a secured application backend. The backend owns authentication, authorization, generation orchestration, provider adapters, user libraries, usage controls, and audit records. A database stores application records; object storage holds user-uploaded and generated media. Provider-specific integrations remain behind server-side adapters.

This is a logical direction, not a final technology selection. Frameworks, hosting, database, storage, authentication, and providers must be selected only after checking current maintenance, security, commercial licensing, availability, and total cost.

## 12. Release gates

Do not proceed to public launch until:
1. The technology stack and all dependencies pass the license review.
2. Privacy, retention, deletion, and security controls are implemented and tested.
3. Provider terms and commercial rights are reviewed.
4. Cost limits and abuse controls are operational.
5. Core Arabic/English and mobile workflows pass testing.
6. User-facing terms, privacy information, and content rules are prepared.
