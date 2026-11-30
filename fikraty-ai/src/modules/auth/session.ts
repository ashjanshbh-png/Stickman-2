/**
 * Server-side identity boundary.
 *
 * Implementations must read a verified Better Auth session from its
 * HttpOnly-cookie-backed server API. Never derive identity from request bodies,
 * query parameters, or client-supplied headers. Better Auth's session response
 * includes the user row loaded from the database; projects and quota rows also
 * carry database foreign keys as a second line of defence.
 */
export interface SessionSnapshot {
  user?: {
    id?: unknown;
  } | null;
}

export interface SessionProvider {
  getCurrentSession(): Promise<SessionSnapshot | null>;
}

export interface AuthenticatedUser {
  readonly id: string;
}

export class AuthenticationRequiredError extends Error {
  readonly code = "UNAUTHENTICATED";
  constructor() {
    super("Authentication is required");
    this.name = "AuthenticationRequiredError";
  }
}

export class ResourceNotFoundError extends Error {
  readonly code = "NOT_FOUND";
  constructor() {
    super("Resource not found");
    this.name = "ResourceNotFoundError";
  }
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export async function requireAuthenticatedUser(
  sessions: SessionProvider,
): Promise<AuthenticatedUser> {
  const session = await sessions.getCurrentSession();
  const id = session?.user?.id;
  if (!isUuid(id)) {
    throw new AuthenticationRequiredError();
  }
  return Object.freeze({ id: id.toLowerCase() });
}
