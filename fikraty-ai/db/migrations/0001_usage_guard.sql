CREATE TABLE IF NOT EXISTS usage_user_quotas (
  user_id UUID NOT NULL,
  capability TEXT NOT NULL CHECK (capability IN ('hooks', 'headlines', 'ad_copy', 'image')),
  daily_limit INTEGER NOT NULL CHECK (daily_limit >= 0),
  monthly_limit INTEGER NOT NULL CHECK (monthly_limit >= 0),
  used_today INTEGER NOT NULL DEFAULT 0 CHECK (used_today >= 0),
  used_this_month INTEGER NOT NULL DEFAULT 0 CHECK (used_this_month >= 0),
  last_reset_date DATE NOT NULL,
  last_reset_month CHAR(7) NOT NULL CHECK (last_reset_month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  PRIMARY KEY (user_id, capability),
  CHECK (used_today <= daily_limit),
  CHECK (used_this_month <= monthly_limit)
);

CREATE TABLE IF NOT EXISTS usage_system_caps (
  capability TEXT PRIMARY KEY CHECK (capability IN ('hooks', 'headlines', 'ad_copy', 'image')),
  daily_system_limit INTEGER NOT NULL CHECK (daily_system_limit >= 0),
  monthly_system_limit INTEGER NOT NULL CHECK (monthly_system_limit >= 0),
  used_system_today INTEGER NOT NULL DEFAULT 0 CHECK (used_system_today >= 0),
  used_system_this_month INTEGER NOT NULL DEFAULT 0 CHECK (used_system_this_month >= 0),
  last_reset_date DATE NOT NULL,
  last_reset_month CHAR(7) NOT NULL CHECK (last_reset_month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  CHECK (used_system_today <= daily_system_limit),
  CHECK (used_system_this_month <= monthly_system_limit)
);

CREATE TABLE IF NOT EXISTS usage_reservations (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  capability TEXT NOT NULL CHECK (capability IN ('hooks', 'headlines', 'ad_copy', 'image')),
  units INTEGER NOT NULL CHECK (units > 0),
  status TEXT NOT NULL CHECK (status IN ('reserved', 'committed', 'released')),
  expires_at TIMESTAMPTZ NOT NULL,
  reserved_date DATE NOT NULL,
  reserved_month CHAR(7) NOT NULL CHECK (reserved_month ~ '^\\d{4}-(0[1-9]|1[0-2]) TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS usage_reservations_expiry_idx
  ON usage_reservations (expires_at, id) WHERE status = 'reserved';

CREATE TABLE IF NOT EXISTS usage_logs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL,
  project_id UUID,
  capability TEXT NOT NULL CHECK (capability IN ('hooks', 'headlines', 'ad_copy', 'image')),
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  units_used INTEGER NOT NULL CHECK (units_used >= 0),
  success BOOLEAN NOT NULL,
  latency_ms BIGINT NOT NULL CHECK (latency_ms >= 0),
  error_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS usage_logs_user_created_idx
  ON usage_logs (user_id, created_at DESC);
),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS usage_reservations_expiry_idx
  ON usage_reservations (expires_at, id) WHERE status = 'reserved';

CREATE TABLE IF NOT EXISTS usage_logs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL,
  project_id UUID,
  capability TEXT NOT NULL CHECK (capability IN ('hooks', 'headlines', 'ad_copy', 'image')),
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  units_used INTEGER NOT NULL CHECK (units_used >= 0),
  success BOOLEAN NOT NULL,
  latency_ms BIGINT NOT NULL CHECK (latency_ms >= 0),
  error_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS usage_logs_user_created_idx
  ON usage_logs (user_id, created_at DESC);
