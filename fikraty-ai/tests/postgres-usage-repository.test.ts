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
    await pool.query("INSERT INTO users (id, name, email) VALUES ($1::uuid, 'Quota Test', $2)", [userId, `${userId}@quota.test`]);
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
    const reapResults = await Promise.all([quota.reapExpiredReservations(25), quota.reapExpiredReservations(25)]);
    assert.equal(reapResults.reduce((sum, count) => sum + count, 0), 1);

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
    await pool.query("DELETE FROM users WHERE id = $1::uuid", [userId]);
    await pool.end();
  }
});

test("global capability cap serializes reservations from different users", {
  skip: !process.env.DATABASE_URL,
}, async () => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const firstUser = randomUUID();
  const secondUser = randomUUID();
  const today = new Date().toISOString().slice(0, 10);
  const month = today.slice(0, 7);
  const quota = new QuotaService(new PostgresUsageRepository(pool));

  try {
    await pool.query(
      "INSERT INTO users (id, name, email) VALUES ($1::uuid, 'Quota User One', $3), ($2::uuid, 'Quota User Two', $4)",
      [firstUser, secondUser, `${firstUser}@quota.test`, `${secondUser}@quota.test`],
    );
    await pool.query(
      `INSERT INTO usage_user_quotas
       (user_id, capability, daily_limit, monthly_limit, used_today, used_this_month, last_reset_date, last_reset_month)
       VALUES ($1::uuid, 'headlines', 10, 20, 0, 0, $3::date, $4),
              ($2::uuid, 'headlines', 10, 20, 0, 0, $3::date, $4)`,
      [firstUser, secondUser, today, month],
    );
    await pool.query(
      `INSERT INTO usage_system_caps
       (capability, daily_system_limit, monthly_system_limit, used_system_today, used_system_this_month, last_reset_date, last_reset_month)
       VALUES ('headlines', 2, 10, 0, 0, $1::date, $2)
       ON CONFLICT (capability) DO UPDATE SET
         daily_system_limit = 2, monthly_system_limit = 10,
         used_system_today = 0, used_system_this_month = 0,
         last_reset_date = EXCLUDED.last_reset_date, last_reset_month = EXCLUDED.last_reset_month`,
      [today, month],
    );

    const results = await Promise.all([
      quota.checkAndReserve({ userId: firstUser, capability: "headlines", requestedUnits: 2 }),
      quota.checkAndReserve({ userId: secondUser, capability: "headlines", requestedUnits: 2 }),
    ]);
    assert.equal(results.filter((result) => result.allowed).length, 1);
    assert.equal(results.filter((result) => result.reason === "RATE_LIMIT_EXCEEDED").length, 1);
    const system = await pool.query(
      "SELECT used_system_today FROM usage_system_caps WHERE capability = 'headlines'",
    );
    assert.equal(Number(system.rows[0].used_system_today), 2);
  } finally {
    await pool.query("DELETE FROM usage_reservations WHERE user_id = ANY($1::uuid[])", [[firstUser, secondUser]]);
    await pool.query("DELETE FROM usage_user_quotas WHERE user_id = ANY($1::uuid[])", [[firstUser, secondUser]]);
    await pool.query("DELETE FROM usage_system_caps WHERE capability = 'headlines'");
    await pool.query("DELETE FROM users WHERE id = ANY($1::uuid[])", [[firstUser, secondUser]]);
    await pool.end();
  }
});
