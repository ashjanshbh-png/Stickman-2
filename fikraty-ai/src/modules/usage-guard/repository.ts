import type { AiCapability } from "../ai-engine/types";

export interface UserQuotaRow {
  userId: string;
  capability: AiCapability;
  dailyLimit: number;
  monthlyLimit: number;
  usedToday: number;
  usedThisMonth: number;
  lastResetDate: string;
  lastResetMonth: string;
}

export interface SystemCapRow {
  capability: AiCapability;
  dailySystemLimit: number;
  monthlySystemLimit: number;
  usedSystemToday: number;
  usedSystemThisMonth: number;
  lastResetDate: string;
  lastResetMonth: string;
}

export type ReservationStatus = "reserved" | "committed" | "released";

export interface UsageReservationRow {
  id: string;
  userId: string;
  capability: AiCapability;
  units: number;
  status: ReservationStatus;
  expiresAt: Date;
  reservedDate: string;
  reservedMonth: string;
}

/**
 * Transaction-scoped persistence API. Implementations must use database row
 * locks, deterministic lock order (user quota, then system cap), and atomically
 * reset daily/monthly counters to the supplied UTC date/month before returning.
 * Reserve, settle, and release operations MUST update user and system counters
 * in the same transaction. Missing quota configuration must fail closed.
 */
export interface UsageTransaction {
  getUserQuotaForUpdate(userId: string, capability: AiCapability, utcDate: string, utcMonth: string): Promise<UserQuotaRow | null>;
  getSystemCapForUpdate(capability: AiCapability, utcDate: string, utcMonth: string): Promise<SystemCapRow | null>;
  /** Atomically increments both the user's and the system's daily/monthly counters. */
  reserveUsageCounters(params: { userId: string; capability: AiCapability; units: number }): Promise<void>;
  /** Releases reservedUnits - actualUnits from BOTH counter sets; actualUnits must not exceed reservedUnits. */
  settleUsageCounters(params: { userId: string; capability: AiCapability; reservedUnits: number; actualUnits: number; reservedDate: string; reservedMonth: string }): Promise<void>;
  createReservation(params: { id: string; userId: string; capability: AiCapability; units: number; expiresAt: Date; reservedDate: string; reservedMonth: string }): Promise<void>;
  getReservationForUpdate(id: string): Promise<UsageReservationRow | null>;
  /** Selects expired reserved rows in stable order using FOR UPDATE SKIP LOCKED, capped by limit. */
  getExpiredReservationsForUpdate(now: Date, limit: number): Promise<UsageReservationRow[]>;
  setReservationStatus(id: string, status: Exclude<ReservationStatus, "reserved">): Promise<void>;
  /** Atomically decrements both the user's and system's daily/monthly counters. */
  releaseUsageCounters(params: { userId: string; capability: AiCapability; units: number; reservedDate: string; reservedMonth: string }): Promise<void>;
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

export interface UsageRepository {
  /** Commit every callback mutation together or roll all of them back. */
  withTransaction<T>(operation: (transaction: UsageTransaction) => Promise<T>): Promise<T>;
}

export function assertValidQuotaRow(row: UserQuotaRow): void {
  const values = [row.dailyLimit, row.monthlyLimit, row.usedToday, row.usedThisMonth];
  if (!row.userId || !row.capability ||
      !/^\d{4}-\d{2}-\d{2}$/.test(row.lastResetDate) ||
      !/^\d{4}-\d{2}$/.test(row.lastResetMonth) ||
      values.some((value) => !Number.isSafeInteger(value) || value < 0)) {
    throw new Error("Invalid user quota row");
  }
}

export function assertValidSystemCapRow(row: SystemCapRow): void {
  const values = [row.dailySystemLimit, row.monthlySystemLimit, row.usedSystemToday, row.usedSystemThisMonth];
  if (!row.capability ||
      !/^\d{4}-\d{2}-\d{2}$/.test(row.lastResetDate) ||
      !/^\d{4}-\d{2}$/.test(row.lastResetMonth) ||
      values.some((value) => !Number.isSafeInteger(value) || value < 0)) {
    throw new Error("Invalid system cap row");
  }
}

export function assertValidUsageUnits(units: number): void {
  if (!Number.isSafeInteger(units) || units <= 0) {
    throw new Error("Usage units must be a positive safe integer");
  }
}
