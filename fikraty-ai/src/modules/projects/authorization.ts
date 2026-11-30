import {
  requireAuthenticatedUser,
  ResourceNotFoundError,
  type SessionProvider,
} from "../auth/session";

export interface ProjectOwnerRepository {
  /** Return the owning account ID, or null when the project does not exist. */
  findOwnerUserId(projectId: string): Promise<string | null>;
}

export interface OwnedProject {
  readonly id: string;
  readonly ownerUserId: string;
}

/**
 * Authorization is deliberately performed server-side and fails closed.
 * Return the same NOT_FOUND result for absent and non-owned projects to avoid
 * leaking whether another user's project ID exists.
 */
export async function requireOwnedProject(
  sessions: SessionProvider,
  projects: ProjectOwnerRepository,
  projectId: string,
): Promise<OwnedProject> {
  if (typeof projectId !== "string" || projectId.trim().length === 0 || projectId.length > 128) {
    throw new ResourceNotFoundError();
  }
  const user = await requireAuthenticatedUser(sessions);
  const ownerUserId = await projects.findOwnerUserId(projectId);
  if (!ownerUserId || ownerUserId !== user.id) {
    throw new ResourceNotFoundError();
  }
  return Object.freeze({ id: projectId, ownerUserId: user.id });
}
