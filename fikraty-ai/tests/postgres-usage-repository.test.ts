import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { Pool } from "pg";
import { QuotaService } from "../src/modules/usage-guard/guard";
import { PostgresUsageRepository } from "../src/modules/usage-guard/postgres-repository";

test("PostgreSQL repository enforces concurrent quotas and atomically settles/reaps reservations", {
  skip: !process.env.DATABASE_URL,
}, async () => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const userId = randomUUID();
  const today = new Date().toISOString().slice(0, 10);
  const month = today.slice(0, 7);
  const quota = new QuotaService(new PostgresUsageRepository(pool), { reservationTtlMs: 60_000 });

  try {
    await pool.query(
      `INSERT INTO usage_user_quotas
       (user_id, capability, daily_limit, monthly_limit, used_today, used_this_month, last_reset_date, last_reset_month)
       VALUES ($1::uuid, 'hooks', 2, 5, 0, 0, $2::date, $3)`,
      [userId, today, month],
    );
    await pool.query(
      `INSERT INTO usage_system_caps
       (capability, daily_system_limit, monthly_system_limit, used_system_today, used_system_this_month, last_reset_date, last_reset_month)
       VALUES ('hooks', 100, 500, 0, 0, $1::date, $2)
       ON CONFLICT (capability) DO UPDATE SET
         daily_system_limit = 100, monthly_system_limit = 500,
         used_system_today = 0, used_system_this_month = 0,
         last_reset_date = EXCLUDED.last_reset_date, last_reset_month = EXCLUDED.last_reset_month`,
      [today, month],
    );

    const results = await Promise.all([
      quota.checkAndReserve({ userId, capability: "hooks", requestedUnits: 2 }),
      quota.checkAndReserve({ userId, capability: "hooks", requestedUnits: 2 }),
    ]);
    assert.equal(results.filter((result) => result.allowed).length, 1);
    const accepted = results.find((result) => result.allowed)!;
    assert.ok(accepted.reservationId);

    const counters = await pool.query(
      `SELECT u.used_today, s.used_system_today
       FROM usage_user_quotas u CROSS JOIN usage_system_caps s
       WHERE u.user_id = $1::uuid AND u.capability = 'hooks' AND s.capability = 'hooks'`,
      [userId],
    );
    assert.equal(Number(counters.rows[0].used_today), 2);
    assert.equal(Number(counters.rows[0].used_system_today), 2);

    await quota.recordUsage({
      reservationId: accepted.reservationId, userId, capability: "hooks",
      provider: "test-provider", model: "test-model", unitsUsed: 1,
      success: true, latencyMs: 8,
    });
    const settled = await pool.query(
      "SELECT used_today FROM usage_user_quotas WHERE user_id = $1::uuid AND capability = 'hooks'",
      [userId],
    );
    assert.equal(Number(settled.rows[0].used_today), 1);

    const expiring = await quota.checkAndReserve({ userId, capability: "hooks", requestedUnits: 1 });
    assert.equal(expiring.allowed, true);
    await pool.query(
      "UPDATE usage_reservations SET expires_at = NOW() - INTERVAL '1 second' WHERE id = $1::uuid",
      [expiring.reservationId],
    );
    assert.equal(await quota.reapExpiredReservations(25), 1);
    assert.equal(await quota.reapExpiredReservations(25), 0);

    const finalState = await pool.query(
      `SELECT u.used_today, s.used_system_today
       FROM usage_user_quotas u CROSS JOIN usage_system_caps s
       WHERE u.user_id = $1::uuid AND u.capability = 'hooks' AND s.capability = 'hooks'`,
      [userId],
    );
    assert.equal(Number(finalState.rows[0].used_today), 1);
    assert.equal(Number(finalState.rows[0].used_system_today), 1);
  } finally {
    await pool.query("DELETE FROM usage_logs WHERE user_id = $1::uuid", [userId]);
    await pool.query("DELETE FROM usage_reservations WHERE user_id = $1::uuid", [userId]);
    await pool.query("DELETE FROM usage_user_quotas WHERE user_id = $1::uuid", [userId]);
    await pool.query("DELETE FROM usage_system_caps WHERE capability = 'hooks'");
    await pool.end();
  }
});
