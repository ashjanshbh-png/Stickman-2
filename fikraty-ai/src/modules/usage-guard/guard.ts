import type { AiCapability } from "../ai-engine/types";
import {
  assertValidQuotaRow,
  assertValidSystemCapRow,
  assertValidUsageUnits,
  type UsageRepository,
} from "./repository";

export type QuotaDenialReason = "RATE_LIMIT_EXCEEDED" | "QUOTA_EXCEEDED";

export interface CheckAndReserveInput {
  userId: string;
  capability: AiCapability;
  requestedUnits: number;
}

export interface QuotaReservationResult {
  allowed: boolean;
  reason?: QuotaDenialReason;
  reservationId?: string;
}

export interface RecordUsageInput {
  reservationId?: string;
  userId: string;
  projectId?: string;
  capability: AiCapability;
  provider: string;
  model: string;
  unitsUsed: number;
  success: boolean;
  latencyMs: number;
  errorCode?: string;
}

export interface UsageGuard {
  checkAndReserve(input: CheckAndReserveInput): Promise<QuotaReservationResult>;
  recordUsage(input: RecordUsageInput): Promise<void>;
  releaseReservation(reservationId: string): Promise<void>;
  reapExpiredReservations(batchSize?: number): Promise<number>;
}

/**
 * Atomic, fail-closed quota service. No in-memory fallback is provided.
 * The repository must implement the transaction contract using a shared DB.
 */
export class QuotaService implements UsageGuard {
  constructor(
    private readonly repository: UsageRepository,
    private readonly options: { reservationTtlMs?: number } = {},
  ) {}

  async checkAndReserve(input: CheckAndReserveInput): Promise<QuotaReservationResult> {
    if (!input.userId) throw new Error("Authenticated user context is required");
    assertValidUsageUnits(input.requestedUnits);

    const now = new Date();
    const utcDate = now.toISOString().slice(0, 10);
    const utcMonth = utcDate.slice(0, 7);
    const reservationId = crypto.randomUUID();
    const ttl = this.options.reservationTtlMs ?? 5 * 60 * 1000;
    if (!Number.isSafeInteger(ttl) || ttl < 10_000 || ttl > 30 * 60 * 1000) {
      throw new Error("Invalid reservation TTL configuration");
    }

    return this.repository.withTransaction(async (tx) => {
      // Repository implementations must preserve this lock order.
      const user = await tx.getUserQuotaForUpdate(input.userId, input.capability, utcDate, utcMonth);
      const system = await tx.getSystemCapForUpdate(input.capability, utcDate, utcMonth);
      if (!user || !system) throw new Error("Quota configuration missing; request denied");
      assertValidQuotaRow(user);
      assertValidSystemCapRow(system);

      const units = input.requestedUnits;
      if (user.usedToday + units > user.dailyLimit ||
          user.usedThisMonth + units > user.monthlyLimit) {
        return { allowed: false, reason: "QUOTA_EXCEEDED" };
      }
      if (system.usedSystemToday + units > system.dailySystemLimit ||
          system.usedSystemThisMonth + units > system.monthlySystemLimit) {
        return { allowed: false, reason: "RATE_LIMIT_EXCEEDED" };
      }

      await tx.reserveUsageCounters({ userId: input.userId, capability: input.capability, units });
      await tx.createReservation({
        id: reservationId,
        userId: input.userId,
        capability: input.capability,
        units,
        expiresAt: new Date(now.getTime() + ttl),
        reservedDate: utcDate,
        reservedMonth: utcMonth,
      });
      return { allowed: true, reservationId };
    });
  }

  async recordUsage(input: RecordUsageInput): Promise<void> {
    if (!input.userId || !input.provider || !input.model ||
        !Number.isSafeInteger(input.unitsUsed) || input.unitsUsed < 0 ||
        !Number.isFinite(input.latencyMs) || input.latencyMs < 0 || !Number.isSafeInteger(Math.ceil(input.latencyMs))) {
      throw new Error("Invalid usage record");
    }

    await this.repository.withTransaction(async (tx) => {
      if (input.reservationId) {
        const reservation = await tx.getReservationForUpdate(input.reservationId);
        if (!reservation || reservation.status !== "reserved" ||
            reservation.userId !== input.userId ||
            reservation.capability !== input.capability) {
          throw new Error("Reservation invalid or already finalized");
        }
        if (input.success && input.unitsUsed > reservation.units) {
          throw new Error("Reported usage exceeds reserved units");
        }
        // Reconcile the initial reservation to actual provider usage atomically.
        // The unused portion is returned to both user and system counters.
        if (!input.success) throw new Error("Release failed reservations before logging failure");
        await tx.settleUsageCounters({
          userId: reservation.userId,
          capability: reservation.capability,
          reservedUnits: reservation.units,
          actualUnits: input.unitsUsed,
          reservedDate: reservation.reservedDate,
          reservedMonth: reservation.reservedMonth,
        });
        await tx.setReservationStatus(input.reservationId, "committed");
      } else if (input.success) {
        throw new Error("Successful usage requires a reservation");
      }

      await tx.insertUsageLog({
        userId: input.userId,
        projectId: input.projectId,
        capability: input.capability,
        provider: input.provider,
        model: input.model,
        unitsUsed: input.success ? input.unitsUsed : 0,
        success: input.success,
        latencyMs: input.latencyMs,
        errorCode: input.errorCode,
      });
    });
  }

  /**
   * Reclaims timed-out reservations in bounded batches. The repository must
   * use row locks with SKIP LOCKED so multiple workers cannot release twice.
   */
  async reapExpiredReservations(batchSize = 100): Promise<number> {
    if (!Number.isSafeInteger(batchSize) || batchSize < 1 || batchSize > 500) {
      throw new Error("Invalid reservation cleanup batch size");
    }
    const now = new Date();
    return this.repository.withTransaction(async (tx) => {
      const expired = await tx.getExpiredReservationsForUpdate(now, batchSize);
      let releasedCount = 0;
      for (const reservation of expired) {
        if (reservation.status !== "reserved" || reservation.expiresAt > now) continue;
        await tx.releaseUsageCounters({
          userId: reservation.userId,
          capability: reservation.capability,
          units: reservation.units,
          reservedDate: reservation.reservedDate,
          reservedMonth: reservation.reservedMonth,
        });
        await tx.setReservationStatus(reservation.id, "released");
        releasedCount += 1;
      }
      return releasedCount;
    });
  }

  async releaseReservation(reservationId: string): Promise<void> {
    if (!reservationId) return;
    await this.repository.withTransaction(async (tx) => {
      const reservation = await tx.getReservationForUpdate(reservationId);
      // Idempotent: duplicate cleanup must not decrement counters twice.
      if (!reservation || reservation.status !== "reserved") return;
      await tx.releaseUsageCounters({
        userId: reservation.userId,
        capability: reservation.capability,
        units: reservation.units,
        reservedDate: reservation.reservedDate,
        reservedMonth: reservation.reservedMonth,
      });
      await tx.setReservationStatus(reservationId, "released");
    });
  }
}
