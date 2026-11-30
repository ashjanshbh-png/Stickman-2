# Fikraty AI — Initial Data Model

**Status:** Conceptual schema for review; no database migration has been applied.  
**Preferred database:** PostgreSQL. Managed provider and region remain undecided.

## Core tables

### users
- `id` UUID primary key
- `email` unique, nullable only if a future approved auth method does not require email
- `created_at`, `updated_at`, `deleted_at`
- Authentication credentials/secrets are owned by the selected auth system; never store plaintext passwords.

### guest_sessions
- `id` UUID primary key
- `session_token_hash` unique (never store the raw bearer token)
- `created_at`, `expires_at`, `revoked_at`
- Minimal abuse-control metadata with a documented retention period; avoid invasive device fingerprinting.

### projects
- `id` UUID primary key
- `owner_user_id` nullable FK to users
- `guest_session_id` nullable FK to guest_sessions
- `project_type` (content | advertisement)
- `title`, `input_data` JSONB with strict server-side schema
- `status` (draft | queued | processing | completed | failed | expired)
- `created_at`, `updated_at`, `last_activity_at`, `expires_at`, `deleted_at`
- Exactly one owner reference is set according to the project lifecycle. Guests do not get a permanent library.

### generation_jobs
- `id` UUID primary key
- `project_id` FK to projects
- `operation` (generate_hooks | generate_image)
- `provider_key`, `model_key` nullable until an approved provider exists
- `status`, `request_id`, `idempotency_key`
- `started_at`, `finished_at`, `latency_ms`
- `reported_usage` JSONB, `verified_cost_usd` numeric default 0
- Do not store raw prompts in operational logs. Prompt retention must follow the privacy notice.

### assets
- `id` UUID primary key
- `project_id` FK to projects
- `owner_user_id` nullable FK to users
- `guest_session_id` nullable FK to guest_sessions
- `storage_key` unique (not a public URL)
- `asset_kind`, `mime_type`, `byte_size`, `width`, `height`, `checksum`
- `created_at`, `last_activity_at`, `expires_at`, `deleted_at`

### saved_copies
- `id` UUID primary key
- `project_id` FK to projects
- `owner_user_id` FK to users
- `kind` (hook | caption | call_to_action | hashtag_set)
- `content` text
- `created_at`, `updated_at`, `expires_at`

### usage_records
- `id` UUID primary key
- `owner_user_id` nullable FK to users
- `guest_session_id` nullable FK to guest_sessions
- `generation_job_id` FK to generation_jobs
- `operation`, `outcome`, `latency_ms`
- `verified_cost_usd` numeric default 0
- `created_at`

## Required database constraints and indexes

- Check exactly one of `owner_user_id` and `guest_session_id` is populated where appropriate.
- Foreign keys with deliberate deletion behavior; no accidental orphan assets.
- Index projects by owner and expiry; assets by project and expiry; jobs/usage by owner and creation time.
- Unique idempotency key within the relevant owner scope.
- Use transactions for project creation, quota reservation, job state, and usage settlement.
- Consider PostgreSQL row-level security as defense in depth, not a replacement for server authorization checks.

## Retention worker

A scheduled server-side task must:
1. Select expired projects in bounded batches.
2. Delete associated object-storage assets and derived thumbnails.
3. Delete or anonymize related jobs/usage according to the approved retention schedule and legal requirements.
4. Mark completion and retry transient storage failures safely.
5. Emit operational metrics without exposing user content.

Do not claim a 30-day deletion guarantee until the worker, object cleanup, backup expiry, and failure monitoring are implemented and tested.

## Migration policy

- Add schema migrations only after selecting the database provider/region and reviewing ORM/migration tool licenses.
- Test migrations against an empty database and a representative upgrade path.
- Back up before production migrations and test restore procedures.
