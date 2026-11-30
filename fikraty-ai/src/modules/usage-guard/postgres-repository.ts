import type { Pool, PoolClient, QueryResultRow } from "pg";
import type { AiCapability } from "../ai-engine/types";
import {
  type SystemCapRow,
  type UsageRepository,
  type UsageReservationRow,
  type UsageTransaction,
  type UserQuotaRow,
} from "./repository";

type UserDbRow = QueryResultRow & {
  user_id: string; capability: AiCapability; daily_limit: number; monthly_limit: number;
  used_today: number; used_this_month: number; last_reset_date: string; last_reset_month: string;
};
type SystemDbRow = QueryResultRow & {
  capability: AiCapability; daily_system_limit: number; monthly_system_limit: number;
  used_system_today: number; used_system_this_month: number; last_reset_date: string; last_reset_month: string;
};
type ReservationDbRow = QueryResultRow & {
  id: string; user_id: string; capability: AiCapability; units: number;
  status: "reserved" | "committed" | "released"; expires_at: Date;
};

function mapUser(row: UserDbRow): UserQuotaRow {
  return {
    userId: row.user_id, capability: row.capability,
    dailyLimit: Number(row.daily_limit), monthlyLimit: Number(row.monthly_limit),
    usedToday: Number(row.used_today), usedThisMonth: Number(row.used_this_month),
    lastResetDate: String(row.last_reset_date).slice(0, 10),
    lastResetMonth: String(row.last_reset_month).slice(0, 7),
  };
}

function mapSystem(row: SystemDbRow): SystemCapRow {
  return {
    capability: row.capability,
    dailySystemLimit: Number(row.daily_system_limit),
    monthlySystemLimit: Number(row.monthly_system_limit),
    usedSystemToday: Number(row.used_system_today),
    usedSystemThisMonth: Number(row.used_system_this_month),
    lastResetDate: String(row.last_reset_date).slice(0, 10),
    lastResetMonth: String(row.last_reset_month).slice(0, 7),
  };
}

function mapReservation(row: ReservationDbRow): UsageReservationRow {
  return {
    id: row.id, userId: row.user_id, capability: row.capability,
    units: Number(row.units), status: row.status, expiresAt: new Date(row.expires_at),
  };
}

function requireOneRow(rowCount: number | null, operation: string): void {
  if (rowCount !== 1) throw new Error(`Quota persistence invariant failed: ${operation}`);
}

class PostgresUsageTransaction implements UsageTransaction {
  constructor(private readonly client: PoolClient) {}

  async getUserQuotaForUpdate(userId: string, capability: AiCapability, utcDate: string, utcMonth: string): Promise<UserQuotaRow | null> {
    const locked = await this.client.query<UserDbRow>(
      `SELECT user_id::text, capability, daily_limit, monthly_limit, used_today, used_this_month,
              last_reset_date::text, last_reset_month
       FROM usage_user_quotas
       WHERE user_id = $1::uuid AND capability = $2
       FOR UPDATE`,
      [userId, capability],
    );
    if (!locked.rows[0]) return null;

    const reset = await this.client.query<UserDbRow>(
      `UPDATE usage_user_quotas
       SET used_today = CASE WHEN last_reset_date <> $3::date THEN 0 ELSE used_today END,
           used_this_month = CASE WHEN last_reset_month <> $4 THEN 0 ELSE used_this_month END,
           last_reset_date = $3::date,
           last_reset_month = $4
       WHERE user_id = $1::uuid AND capability = $2
       RETURNING user_id::text, capability, daily_limit, monthly_limit, used_today, used_this_month,
                 last_reset_date::text, last_reset_month`,
      [userId, capability, utcDate, utcMonth],
    );
    return reset.rows[0] ? mapUser(reset.rows[0]) : null;
  }

  async getSystemCapForUpdate(capability: AiCapability, utcDate: string, utcMonth: string): Promise<SystemCapRow | null> {
    const locked = await this.client.query<SystemDbRow>(
      `SELECT capability, daily_system_limit, monthly_system_limit, used_system_today,
              used_system_this_month, last_reset_date::text, last_reset_month
       FROM usage_system_caps WHERE capability = $1 FOR UPDATE`,
      [capability],
    );
    if (!locked.rows[0]) return null;

    const reset = await this.client.query<SystemDbRow>(
      `UPDATE usage_system_caps
       SET used_system_today = CASE WHEN last_reset_date <> $2::date THEN 0 ELSE used_system_today END,
           used_system_this_month = CASE WHEN last_reset_month <> $3 THEN 0 ELSE used_system_this_month END,
           last_reset_date = $2::date,
           last_reset_month = $3
       WHERE capability = $1
       RETURNING capability, daily_system_limit, monthly_system_limit, used_system_today,
                 used_system_this_month, last_reset_date::text, last_reset_month`,
      [capability, utcDate, utcMonth],
    );
    return reset.rows[0] ? mapSystem(reset.rows[0]) : null;
  }

  async reserveUsageCounters(params: { userId: string; capability: AiCapability; units: number }): Promise<void> {
    const user = await this.client.query(
      `UPDATE usage_user_quotas
       SET used_today = used_today + $3, used_this_month = used_this_month + $3
       WHERE user_id = $1::uuid AND capability = $2
         AND used_today + $3 <= daily_limit AND used_this_month + $3 <= monthly_limit
       RETURNING user_id`,
      [params.userId, params.capability, params.units],
    );
    requireOneRow(user.rowCount, "reserve user quota");

    const system = await this.client.query(
      `UPDATE usage_system_caps
       SET used_system_today = used_system_today + $2, used_system_this_month = used_system_this_month + $2
       WHERE capability = $1
         AND used_system_today + $2 <= daily_system_limit
         AND used_system_this_month + $2 <= monthly_system_limit
       RETURNING capability`,
      [params.capability, params.units],
    );
    requireOneRow(system.rowCount, "reserve system cap");
  }

  async settleUsageCounters(params: { userId: string; capability: AiCapability; reservedUnits: number; actualUnits: number }): Promise<void> {
    if (!Number.isSafeInteger(params.reservedUnits) || params.reservedUnits <= 0 ||
        !Number.isSafeInteger(params.actualUnits) || params.actualUnits < 0 ||
        params.actualUnits > params.reservedUnits) {
      throw new Error("Invalid quota settlement");
    }
    await this.releaseUsageCounters({
      userId: params.userId,
      capability: params.capability,
      units: params.reservedUnits - params.actualUnits,
    });
  }

  async createReservation(params: { id: string; userId: string; capability: AiCapability; units: number; expiresAt: Date }): Promise<void> {
    await this.client.query(
      `INSERT INTO usage_reservations (id, user_id, capability, units, status, expires_at)
       VALUES ($1::uuid, $2::uuid, $3, $4, 'reserved', $5)`,
      [params.id, params.userId, params.capability, params.units, params.expiresAt],
    );
  }

  async getReservationForUpdate(id: string): Promise<UsageReservationRow | null> {
    const result = await this.client.query<ReservationDbRow>(
      `SELECT id::text, user_id::text, capability, units, status, expires_at
       FROM usage_reservations WHERE id = $1::uuid FOR UPDATE`,
      [id],
    );
    return result.rows[0] ? mapReservation(result.rows[0]) : null;
  }

  async getExpiredReservationsForUpdate(now: Date, limit: number): Promise<UsageReservationRow[]> {
    const result = await this.client.query<ReservationDbRow>(
      `SELECT id::text, user_id::text, capability, units, status, expires_at
       FROM usage_reservations
       WHERE status = 'reserved' AND expires_at <= $1
       ORDER BY expires_at, id
       LIMIT $2
       FOR UPDATE SKIP LOCKED`,
      [now, limit],
    );
    return result.rows.map(mapReservation);
  }

  async setReservationStatus(id: string, status: "committed" | "released"): Promise<void> {
    const result = await this.client.query(
      `UPDATE usage_reservations SET status = $2
       WHERE id = $1::uuid AND status = 'reserved' RETURNING id`,
      [id, status],
    );
    requireOneRow(result.rowCount, "finalize reservation");
  }

  async releaseUsageCounters(params: { userId: string; capability: AiCapability; units: number }): Promise<void> {
    if (!Number.isSafeInteger(params.units) || params.units < 0) throw new Error("Invalid release units");
    if (params.units === 0) return;

    const user = await this.client.query(
      `UPDATE usage_user_quotas
       SET used_today = used_today - $3, used_this_month = used_this_month - $3
       WHERE user_id = $1::uuid AND capability = $2
         AND used_today >= $3 AND used_this_month >= $3
       RETURNING user_id`,
      [params.userId, params.capability, params.units],
    );
    requireOneRow(user.rowCount, "release user quota");

    const system = await this.client.query(
      `UPDATE usage_system_caps
       SET used_system_today = used_system_today - $2, used_system_this_month = used_system_this_month - $2
       WHERE capability = $1
         AND used_system_today >= $2 AND used_system_this_month >= $2
       RETURNING capability`,
      [params.capability, params.units],
    );
    requireOneRow(system.rowCount, "release system cap");
  }

  async insertUsageLog(params: {
    userId: string; projectId?: string; capability: AiCapability; provider: string;
    model: string; unitsUsed: number; success: boolean; latencyMs: number; errorCode?: string;
  }): Promise<void> {
    await this.client.query(
      `INSERT INTO usage_logs
       (user_id, project_id, capability, provider, model, units_used, success, latency_ms, error_code)
       VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, $7, $8, $9)`,
      [params.userId, params.projectId ?? null, params.capability, params.provider,
        params.model, params.unitsUsed, params.success, Math.ceil(params.latencyMs), params.errorCode ?? null],
    );
  }
}

/**
 * PostgreSQL-backed implementation. A single transaction protects reservation,
 * both counter sets, status changes, and usage logs from partial commits.
 */
export class PostgresUsageRepository implements UsageRepository {
  constructor(private readonly pool: Pool) {}

  async withTransaction<T>(operation: (transaction: UsageTransaction) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const result = await operation(new PostgresUsageTransaction(client));
      await client.query("COMMIT");
      return result;
    } catch (error) {
      try { await client.query("ROLLBACK"); } catch { /* preserve the original failure */ }
      throw error;
    } finally {
      client.release();
    }
  }
}
