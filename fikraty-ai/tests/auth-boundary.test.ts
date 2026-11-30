import assert from "node:assert/strict";
import test from "node:test";
import { AuthenticationRequiredError, isUuid, requireAuthenticatedUser } from "../src/modules/auth/session";
import { requireOwnedProject } from "../src/modules/projects/authorization";

const ownerId = "6f1a2f2e-3b7d-4c9a-8f21-6b8e7d9c0a11";

test("UUID validator accepts canonical UUIDs and rejects arbitrary identifiers", () => {
  assert.equal(isUuid(ownerId), true);
  for (const value of ["account-123", "", "123", "6f1a2f2e-3b7d-4c9a-8f21-6b8e7d9c0a1Z", null, 42]) {
    assert.equal(isUuid(value), false);
  }
});

test("identity is taken from the trusted session and normalized as UUID", async () => {
  const sessions = { getCurrentSession: async () => ({ user: { id: ownerId.toUpperCase() } }) };
  assert.deepEqual(await requireAuthenticatedUser(sessions), { id: ownerId });
});

test("missing, malformed, or empty sessions fail closed", async () => {
  for (const session of [null, {}, { user: null }, { user: { id: "" } }, { user: { id: "account-123" } }, { user: { id: 42 } }]) {
    await assert.rejects(
      requireAuthenticatedUser({ getCurrentSession: async () => session }),
      AuthenticationRequiredError,
    );
  }
});

test("only the authenticated owner can access a project", async () => {
  const otherOwnerId = "7f1a2f2e-3b7d-4c9a-8f21-6b8e7d9c0a12";
  const sessions = { getCurrentSession: async () => ({ user: { id: ownerId } }) };
  const projectId = "8f1a2f2e-3b7d-4c9a-8f21-6b8e7d9c0a13";
  const otherProjectId = "9f1a2f2e-3b7d-4c9a-8f21-6b8e7d9c0a14";
  const projects = { findOwnerUserId: async (id: string) => id === projectId ? ownerId : otherOwnerId };
  assert.deepEqual(await requireOwnedProject(sessions, projects, projectId), {
    id: projectId, ownerUserId: ownerId,
  });
  await assert.rejects(requireOwnedProject(sessions, projects, otherProjectId), (error: unknown) => error instanceof Error && "code" in error && error.code === "NOT_FOUND");
  await assert.rejects(requireOwnedProject(sessions, projects, "not-a-uuid"), (error: unknown) => error instanceof Error && "code" in error && error.code === "NOT_FOUND");
});

test("project access rejects unauthenticated requests before looking up ownership", async () => {
  let lookedUp = false;
  const sessions = { getCurrentSession: async () => null };
  const projects = { findOwnerUserId: async () => { lookedUp = true; return ownerId; } };
  await assert.rejects(requireOwnedProject(sessions, projects, "8f1a2f2e-3b7d-4c9a-8f21-6b8e7d9c0a13"), AuthenticationRequiredError);
  assert.equal(lookedUp, false);
});
