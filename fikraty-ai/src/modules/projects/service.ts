import { requireAuthenticatedUser, type SessionProvider } from "../auth/session";
import {
  type CreateProjectInput,
  type ProjectRecord,
  type UpdateProjectInput,
  PostgresProjectRepository,
} from "./postgres-repository";

/** Session-scoped project operations; user IDs are never accepted from clients. */
export class ProjectService {
  constructor(private readonly sessions: SessionProvider, private readonly projects: PostgresProjectRepository) {}

  async create(input: CreateProjectInput): Promise<ProjectRecord> {
    const user = await requireAuthenticatedUser(this.sessions);
    return this.projects.create(user.id, input);
  }
  async getById(projectId: string): Promise<ProjectRecord | null> {
    const user = await requireAuthenticatedUser(this.sessions);
    return this.projects.getById(user.id, projectId);
  }
  async list(limit = 50, offset = 0): Promise<ProjectRecord[]> {
    const user = await requireAuthenticatedUser(this.sessions);
    return this.projects.list(user.id, limit, offset);
  }
  async update(projectId: string, input: UpdateProjectInput): Promise<ProjectRecord | null> {
    const user = await requireAuthenticatedUser(this.sessions);
    return this.projects.update(user.id, projectId, input);
  }
  async delete(projectId: string): Promise<boolean> {
    const user = await requireAuthenticatedUser(this.sessions);
    return this.projects.delete(user.id, projectId);
  }
}
