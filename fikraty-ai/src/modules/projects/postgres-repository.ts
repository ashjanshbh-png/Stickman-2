import { randomUUID } from "node:crypto";
import type { Pool, QueryResultRow } from "pg";
import { AuthenticationRequiredError, isUuid } from "../auth/session";

export type ProjectType = "content" | "advertisement";
export type ProjectStatus = "active" | "archived";

export interface ProjectRecord {
  readonly id: string;
  readonly ownerId: string;
  readonly name: string;
  readonly projectType: ProjectType;
  readonly status: ProjectStatus;
  readonly content: Record<string, unknown>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CreateProjectInput {
  name: string;
  projectType: ProjectType;
  content?: Record<string, unknown>;
}

export interface UpdateProjectInput {
  name: string;
  projectType: ProjectType;
  status: ProjectStatus;
  content: Record<string, unknown>;
}

type ProjectRow = QueryResultRow & {
  id: string;
  owner_id: string;
  name: string;
  project_type: ProjectType;
  status: ProjectStatus;
  content: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
};

function assertIdentity(userId: string): void {
  if (!isUuid(userId)) throw new AuthenticationRequiredError();
}

function validateName(name: string): void {
  if (typeof name !== "string" || name.trim().length < 1 || name.trim().length > 160) {
    throw new Error("Project name must contain 1 to 160 characters");
  }
}

function mapProject(row: ProjectRow): ProjectRecord {
  return Object.freeze({
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    projectType: row.project_type,
    status: row.status,
    content: row.content,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  });
}

/** Every operation is scoped to the UUID derived from a verified server session. */
export class PostgresProjectRepository {
  constructor(private readonly pool: Pool) {}

  async create(userId: string, input: CreateProjectInput): Promise<ProjectRecord> {
    assertIdentity(userId);
    validateName(input.name);
    if (!["content", "advertisement"].includes(input.projectType)) throw new Error("Invalid project type");
    const result = await this.pool.query<ProjectRow>(
      `INSERT INTO projects (id, owner_id, name, project_type, content)
       VALUES ($1::uuid, $2::uuid, $3, $4, $5::jsonb)
       RETURNING id::text, owner_id::text, name, project_type, status, content, created_at, updated_at`,
      [randomUUID(), userId, input.name.trim(), input.projectType, JSON.stringify(input.content ?? {})],
    );
    return mapProject(result.rows[0]);
  }

  async getById(userId: string, projectId: string): Promise<ProjectRecord | null> {
    assertIdentity(userId);
    if (!isUuid(projectId)) return null;
    const result = await this.pool.query<ProjectRow>(
      `SELECT id::text, owner_id::text, name, project_type, status, content, created_at, updated_at
       FROM projects WHERE id = $1::uuid AND owner_id = $2::uuid`,
      [projectId, userId],
    );
    return result.rows[0] ? mapProject(result.rows[0]) : null;
  }

  async list(userId: string, limit = 50, offset = 0): Promise<ProjectRecord[]> {
    assertIdentity(userId);
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100 ||
        !Number.isSafeInteger(offset) || offset < 0) throw new Error("Invalid project pagination");
    const result = await this.pool.query<ProjectRow>(
      `SELECT id::text, owner_id::text, name, project_type, status, content, created_at, updated_at
       FROM projects WHERE owner_id = $1::uuid
       ORDER BY updated_at DESC, id LIMIT $2 OFFSET $3`,
      [userId, limit, offset],
    );
    return result.rows.map(mapProject);
  }

  async update(userId: string, projectId: string, input: UpdateProjectInput): Promise<ProjectRecord | null> {
    assertIdentity(userId);
    if (!isUuid(projectId)) return null;
    validateName(input.name);
    if (!["content", "advertisement"].includes(input.projectType) ||
        !["active", "archived"].includes(input.status)) throw new Error("Invalid project fields");
    const result = await this.pool.query<ProjectRow>(
      `UPDATE projects
       SET name = $3, project_type = $4, status = $5, content = $6::jsonb, updated_at = NOW()
       WHERE id = $1::uuid AND owner_id = $2::uuid
       RETURNING id::text, owner_id::text, name, project_type, status, content, created_at, updated_at`,
      [projectId, userId, input.name.trim(), input.projectType, input.status, JSON.stringify(input.content)],
    );
    return result.rows[0] ? mapProject(result.rows[0]) : null;
  }

  async delete(userId: string, projectId: string): Promise<boolean> {
    assertIdentity(userId);
    if (!isUuid(projectId)) return false;
    const result = await this.pool.query(
      "DELETE FROM projects WHERE id = $1::uuid AND owner_id = $2::uuid RETURNING id",
      [projectId, userId],
    );
    return result.rowCount === 1;
  }
}
