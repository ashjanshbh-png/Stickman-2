import assert from "node:assert/strict";
import test from "node:test";
import type { AiCapability } from "../src/modules/ai-engine/types";
import { QuotaService } from "../src/modules/usage-guard/guard";
import {
  assertValidQuotaRow,
  assertValidSystemCapRow,
  type SystemCapRow,
  type UsageRepository,
  type UsageTransaction,
  type UsageReservationRow,
  type UserQuotaRow,
} from "../src/modules/usage-guard/repository";

interface State {
  user: UserQuotaRow | null;
  system: SystemCapRow | null;
  reservations: Map<string, UsageReservationRow>;
  logs: Array<Record<string, unknown>>;
}

class FakeUsageRepository implements UsageRepository, UsageTransaction {
  state: State;
  private tail: Promise<void> = Promise.resolve();

  constructor(options: { user?: UserQuotaRow | null; system?: SystemCapRow | null } = {}) {
    const today = new Date().toISOString().slice(0, 10);
    const month = today.slice(0, 7);
    this.state = {
      user: options.user === undefined ? {
        userId: "user-1", capability: "hooks", dailyLimit: 2, monthlyLimit: 4,
        usedToday: 0, usedThisMonth: 0, lastResetDate: today, lastResetMonth: month,
      } : options.user,
      system: options.system === undefined ? {
        capability: "hooks", dailySystemLimit: 10, monthlySystemLimit: 20,
        usedSystemToday: 0, usedSystemThisMonth: 0,
        lastResetDate: today, lastResetMonth: month,
      } : options.system,
      reservations: new Map(),
      logs: [],
    };
  }

  async withTransaction<T>(operation: (transaction: UsageTransaction) => Promise<T>): Promise<T> {
    let release!: () => void;
    const previous = this.tail;
    this.tail = new Promise<void>((resolve) => { release = resolve; });
    await previous;
    const snapshot = structuredClone(this.state) as State;
    try {
      return await operation(this);
    } catch (error) {
      this.state = snapshot;
      throw error;
    } finally {
      release();
    }
  }

  async getUserQuotaForUpdate(userId: string, capability: AiCapability, utcDate: string, utcMonth: string) {
    const row = this.state.user;
    if (!row || row.userId !== userId || row.capability !== capability) return null;
    if (row.lastResetDate !== utcDate) { row.usedToday = 0; row.lastResetDate = utcDate; }
    if (row.lastResetMonth !== utcMonth) { row.usedThisMonth = 0; row.lastResetMonth = utcMonth; }
    return row;
  }

  async getSystemCapForUpdate(capability: AiCapability, utcDate: string, utcMonth: string) {
    const row = this.state.system;
    if (!row || row.capability !== capability) return null;
    if (row.lastResetDate !== utcDate) { row.usedSystemToday = 0; row.lastResetDate = utcDate; }
    if (row.lastResetMonth !== utcMonth) { row.usedSystemThisMonth = 0; row.lastResetMonth = utcMonth; }
    return row;
  }

  async reserveUsageCounters(params: { userId: string; capability: AiCapability; units: number }) {
    if (!this.state.user || !this.state.system) throw new Error("Quota rows missing");
    this.state.user.usedToday += params.units;
    this.state.user.usedThisMonth += params.units;
    this.state.system.usedSystemToday += params.units;
    this.state.system.usedSystemThisMonth += params.units;
  }

  async settleUsageCounters(params: { userId: string; capability: AiCapability; reservedUnits: number; actualUnits: number; reservedDate: string; reservedMonth: string }) {
    if (params.actualUnits > params.reservedUnits) throw new Error("Actual usage exceeds reservation");
    const unused = params.reservedUnits - params.actualUnits;
    await this.releaseUsageCounters({ userId: params.userId, capability: params.capability, units: unused, reservedDate: params.reservedDate, reservedMonth: params.reservedMonth });
  }

  async createReservation(params: { id: string; userId: string; capability: AiCapability; units: number; expiresAt: Date; reservedDate: string; reservedMonth: string }) {
    this.state.reservations.set(params.id, { ...params, status: "reserved" });
  }

  async getReservationForUpdate(id: string) {
    return this.state.reservations.get(id) ?? null;
  }

  async getExpiredReservationsForUpdate(now: Date, limit: number) {
    return [...this.state.reservations.values()]
      .filter((item) => item.status === "reserved" && item.expiresAt <= now)
      .sort((left, right) => left.expiresAt.getTime() - right.expiresAt.getTime())
      .slice(0, limit);
  }

  async setReservationStatus(id: string, status: "committed" | "released") {
    const row = this.state.reservations.get(id);
    if (!row) throw new Error("Reservation not found");
    row.status = status;
  }

  async releaseUsageCounters(params: { userId: string; capability: AiCapability; units: number; reservedDate: string; reservedMonth: string }) {
    if (!this.state.user || !this.state.system) throw new Error("Quota rows missing");
    if (this.state.user.lastResetDate === params.reservedDate) this.state.user.usedToday -= params.units;
    if (this.state.user.lastResetMonth === params.reservedMonth) this.state.user.usedThisMonth -= params.units;
    if (this.state.system.lastResetDate === params.reservedDate) this.state.system.usedSystemToday -= params.units;
    if (this.state.system.lastResetMonth === params.reservedMonth) this.state.system.usedSystemThisMonth -= params.units;
    if ([this.state.user.usedToday, this.state.user.usedThisMonth,
      this.state.system.usedSystemToday, this.state.system.usedSystemThisMonth].some((value) => value < 0)) {
      throw new Error("Quota counter underflow");
    }
  }

  async insertUsageLog(params: Record<string, unknown>) {
    this.state.logs.push(params);
  }
}

function service(repository: FakeUsageRepository) {
  return new QuotaService(repository, { reservationTtlMs: 60_000 });
}

test("quota rows accept valid ISO dates and reject malformed reset markers", () => {
  const repository = new FakeUsageRepository();
  assertValidQuotaRow(repository.state.user!);
  assertValidSystemCapRow(repository.state.system!);
  assert.throws(() => assertValidQuotaRow({ ...repository.state.user!, lastResetDate: "2026/11/30" }));
  assert.throws(() => assertValidSystemCapRow({ ...repository.state.system!, lastResetMonth: "2026-1" }));
});

test("reservation increments user and global counters, then settlement charges actual units only", async () => {
  const repository = new FakeUsageRepository();
  const quota = service(repository);
  const reserved = await quota.checkAndReserve({ userId: "user-1", capability: "hooks", requestedUnits: 2 });
  assert.equal(reserved.allowed, true);
  assert.equal(repository.state.user!.usedToday, 2);
  assert.equal(repository.state.system!.usedSystemToday, 2);

  await quota.recordUsage({
    reservationId: reserved.reservationId, userId: "user-1", capability: "hooks",
    provider: "approved-free-provider", model: "model-a", unitsUsed: 1,
    success: true, latencyMs: 125,
  });
  assert.equal(repository.state.user!.usedToday, 1);
  assert.equal(repository.state.system!.usedSystemToday, 1);
  assert.equal(repository.state.reservations.get(reserved.reservationId!)!.status, "committed");
  assert.equal(repository.state.logs[0].unitsUsed, 1);
});

test("missing quota configuration fails closed", async () => {
  const quota = service(new FakeUsageRepository({ user: null }));
  await assert.rejects(() => quota.checkAndReserve({
    userId: "user-1", capability: "hooks", requestedUnits: 1,
  }), /configuration missing/);
});

test("user daily limit and system cap independently deny reservations", async () => {
  const userLimited = new FakeUsageRepository();
  userLimited.state.user!.dailyLimit = 0;
  const userResult = await service(userLimited).checkAndReserve({
    userId: "user-1", capability: "hooks", requestedUnits: 1,
  });
  assert.deepEqual(userResult, { allowed: false, reason: "QUOTA_EXCEEDED" });

  const systemLimited = new FakeUsageRepository();
  systemLimited.state.system!.dailySystemLimit = 0;
  const systemResult = await service(systemLimited).checkAndReserve({
    userId: "user-1", capability: "hooks", requestedUnits: 1,
  });
  assert.deepEqual(systemResult, { allowed: false, reason: "RATE_LIMIT_EXCEEDED" });
});

test("release is idempotent and restores both counter sets", async () => {
  const repository = new FakeUsageRepository();
  const quota = service(repository);
  const reserved = await quota.checkAndReserve({ userId: "user-1", capability: "hooks", requestedUnits: 2 });
  await quota.releaseReservation(reserved.reservationId!);
  await quota.releaseReservation(reserved.reservationId!);
  assert.equal(repository.state.user!.usedToday, 0);
  assert.equal(repository.state.system!.usedSystemToday, 0);
  assert.equal(repository.state.reservations.get(reserved.reservationId!)!.status, "released");
});

test("expired reservations are reclaimed once in bounded batches", async () => {
  const repository = new FakeUsageRepository();
  const quota = service(repository);
  const reserved = await quota.checkAndReserve({ userId: "user-1", capability: "hooks", requestedUnits: 1 });
  repository.state.reservations.get(reserved.reservationId!)!.expiresAt = new Date(Date.now() - 1);
  assert.equal(await quota.reapExpiredReservations(10), 1);
  assert.equal(await quota.reapExpiredReservations(10), 0);
  assert.equal(repository.state.user!.usedToday, 0);
  assert.equal(repository.state.system!.usedSystemToday, 0);
});

test("concurrent reservations cannot exceed a locked user quota", async () => {
  const repository = new FakeUsageRepository();
  const quota = service(repository);
  const results = await Promise.all([
    quota.checkAndReserve({ userId: "user-1", capability: "hooks", requestedUnits: 2 }),
    quota.checkAndReserve({ userId: "user-1", capability: "hooks", requestedUnits: 2 }),
  ]);
  assert.equal(results.filter((result) => result.allowed).length, 1);
  assert.equal(repository.state.user!.usedToday, 2);
  assert.equal(repository.state.system!.usedSystemToday, 2);
});

test("releasing a reservation after UTC day rollover does not subtract from the new day", async () => {
  const repository = new FakeUsageRepository();
  const quota = service(repository);
  const reserved = await quota.checkAndReserve({ userId: "user-1", capability: "hooks", requestedUnits: 1 });
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  repository.state.user!.usedToday = 0;
  repository.state.system!.usedSystemToday = 0;
  repository.state.user!.lastResetDate = tomorrow;
  repository.state.system!.lastResetDate = tomorrow;

  await quota.releaseReservation(reserved.reservationId!);
  assert.equal(repository.state.user!.usedToday, 0);
  assert.equal(repository.state.system!.usedSystemToday, 0);
  assert.equal(repository.state.user!.usedThisMonth, 0);
  assert.equal(repository.state.system!.usedSystemThisMonth, 0);
});
