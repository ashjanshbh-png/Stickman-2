/**
 * Server-side identity boundary.
 *
 * Implementations must read the session from a verified, HttpOnly-cookie-backed
 * authentication provider. Never implement this interface from request-body
 * user IDs, query parameters, or client-supplied headers.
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

export async function requireAuthenticatedUser(
  sessions: SessionProvider,
): Promise<AuthenticatedUser> {
  const session = await sessions.getCurrentSession();
  const id = session?.user?.id;
  if (typeof id !== "string" || id.trim().length === 0 || id.length > 128) {
    throw new AuthenticationRequiredError();
  }
  return Object.freeze({ id });
}
