import type { UsageGuard, CheckAndReserveInput, RecordUsageInput } from "../usage-guard/guard";
import { requireAuthenticatedUser, type SessionProvider } from "./session";

/**
 * Authenticated facade for server actions. Callers provide capability and
 * requested units only; the user ID is always derived from the verified session.
 */
export async function reserveUsageForSession(
  sessions: SessionProvider,
  guard: UsageGuard,
  request: Omit<CheckAndReserveInput, "userId">,
) {
  const user = await requireAuthenticatedUser(sessions);
  return guard.checkAndReserve({ ...request, userId: user.id });
}

/**
 * Record usage against the same authenticated account. A successful call still
 * requires the reservation created by reserveUsageForSession.
 */
export async function recordUsageForSession(
  sessions: SessionProvider,
  guard: UsageGuard,
  request: Omit<RecordUsageInput, "userId">,
): Promise<void> {
  const user = await requireAuthenticatedUser(sessions);
  await guard.recordUsage({ ...request, userId: user.id });
}
