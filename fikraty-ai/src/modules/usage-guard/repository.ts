import type { AiCapability } from "../ai-engine/types";

/**
 * Persistent quota rows. Missing rows must be treated as unconfigured and
 * denied by the caller; repositories must not silently invent unlimited caps.
 */
export interface UserQuotaRow {
  userId: string;
  capability: AiCapability;
  dailyLimit: number;
  monthlyLimit: number;
  usedToday: number;
  usedThisMonth: number;
  /** UTC date in YYYY-MM-DD form. */
  lastResetDate: string;
}

export interface SystemCapRow {
  capability: AiCapability;
  dailySystemLimit: number;
  monthlySystemLimit: number;
  usedSystemToday: number;
  usedSystemThisMonth: number;
}

/**
 * Operations available only inside a database transaction.
 *
 * get*ForUpdate must issue row-level locks (or an equivalent atomic
 * serialization mechanism). All reads, quota checks, counter updates, and
 * usage-log writes for one reservation must share the same transaction.
 */
export interface UsageTransaction {
  getUserQuotaForUpdate(
    userId: string,
    capability: AiCapability,
  ): Promise<UserQuotaRow>;

  getSystemCapForUpdate(
    capability: AiCapability,
  ): Promise<SystemCapRow>;

  incrementUsageCounters(params: {
    userId: string;
    capability: AiCapability;
    units: number;
  }): Promise<void>;

  insertUsageLog(params: {
    userId: string;
    projectId?: string;
    capability: AiCapability;
    provider: string;
    model: string;
    unitsUsed: number;
    success: boolean;
    latencyMs: number;
    errorCode?: string;
  }): Promise<void>;
}

/**
 * Persistence boundary for usage and quota enforcement.
 *
 * The transaction callback must commit all its changes together or roll
 * everything back. Implementations must use PostgreSQL transactions and
 * deterministic lock ordering (user quota, then system cap) to reduce
 * deadlock risk. Never implement production quota enforcement with
 * process-local memory counters.
 */
export interface UsageRepository {
  withTransaction<T>(
    operation: (transaction: UsageTransaction) => Promise<T>,
  ): Promise<T>;
}

/**
 * Validate untrusted configuration and counter values before doing arithmetic.
 * Limits must be finite non-negative integers; units must be positive integers.
 */
export function assertValidQuotaRow(row: UserQuotaRow): void {
  const values = [
    row.dailyLimit,
    row.monthlyLimit,
    row.usedToday,
    row.usedThisMonth,
  ];

  if (
    !row.userId ||
    !row.capability ||
    !/^\d{4}-\d{2}-\d{2}$/.test(row.lastResetDate) ||
    values.some((value) => !Number.isSafeInteger(value) || value < 0)
  ) {
    throw new Error("Invalid user quota row");
  }
}

export function assertValidSystemCapRow(row: SystemCapRow): void {
  const values = [
    row.dailySystemLimit,
    row.monthlySystemLimit,
    row.usedSystemToday,
    row.usedSystemThisMonth,
  ];

  if (
    !row.capability ||
    values.some((value) => !Number.isSafeInteger(value) || value < 0)
  ) {
    throw new Error("Invalid system cap row");
  }
}

export function assertValidUsageUnits(units: number): void {
  if (!Number.isSafeInteger(units) || units <= 0) {
    throw new Error("Usage units must be a positive safe integer");
  }
}
