import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { Pool } from "pg";
import { AuthenticationRequiredError } from "../src/modules/auth/session";
import { ProjectService } from "../src/modules/projects/service";
import { PostgresProjectRepository } from "../src/modules/projects/postgres-repository";

test("PostgreSQL project operations are isolated by owner at query level", {
  skip: !process.env.DATABASE_URL,
}, async () => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const ownerA = randomUUID();
  const ownerB = randomUUID();
  const repo = new PostgresProjectRepository(pool);
  const serviceA = new ProjectService(
    { getCurrentSession: async () => ({ user: { id: ownerA } }) },
    repo,
  );
  const serviceB = new ProjectService(
    { getCurrentSession: async () => ({ user: { id: ownerB } }) },
    repo,
  );

  try {
    await pool.query(
      "INSERT INTO users (id, name, email) VALUES ($1::uuid, 'Owner A', $3), ($2::uuid, 'Owner B', $4)",
      [ownerA, ownerB, `${ownerA}@projects.test`, `${ownerB}@projects.test`],
    );

    await assert.rejects(
      repo.create(randomUUID(), { name: "Orphan project", projectType: "content" }),
      (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "23503",
    );

    const created = await serviceA.create({
      name: "Private draft",
      projectType: "content",
      content: { headline: "Owner A only" },
    });
    assert.equal((await serviceA.getById(created.id))?.ownerId, ownerA);
    assert.equal((await serviceA.list()).length, 1);

    assert.equal(await serviceB.getById(created.id), null);
    assert.deepEqual(await serviceB.list(), []);
    assert.equal(await serviceB.update(created.id, {
      name: "Tampered",
      projectType: "advertisement",
      status: "archived",
      content: { headline: "Tampered" },
    }), null);
    assert.equal(await serviceB.delete(created.id), false);

    const unchanged = await serviceA.getById(created.id);
    assert.equal(unchanged?.name, "Private draft");
    assert.deepEqual(unchanged?.content, { headline: "Owner A only" });

    const updated = await serviceA.update(created.id, {
      name: "Owner A updated",
      projectType: "content",
      status: "active",
      content: { headline: "Still private" },
    });
    assert.equal(updated?.name, "Owner A updated");
    assert.equal(await serviceB.delete(created.id), false);
    assert.equal(await serviceA.delete(created.id), true);
    assert.equal(await serviceA.getById(created.id), null);
  } finally {
    await pool.query("DELETE FROM projects WHERE owner_id = ANY($1::uuid[])", [[ownerA, ownerB]]);
    await pool.query("DELETE FROM users WHERE id = ANY($1::uuid[])", [[ownerA, ownerB]]);
    await pool.end();
  }
});

test("unauthenticated project operations are rejected before repository access", {
  skip: !process.env.DATABASE_URL,
}, async () => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  let queryCount = 0;
  const repo = new PostgresProjectRepository({
    query: async () => {
      queryCount += 1;
      throw new Error("Repository should not be reached");
    },
  } as unknown as Pool);
  const service = new ProjectService({ getCurrentSession: async () => null }, repo);
  try {
    await assert.rejects(service.list(), AuthenticationRequiredError);
    assert.equal(queryCount, 0);
  } finally {
    await pool.end();
  }
});
