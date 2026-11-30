import assert from "node:assert/strict";
import test from "node:test";
import { AuthenticationRequiredError, requireAuthenticatedUser } from "../src/modules/auth/session";
import { requireOwnedProject } from "../src/modules/projects/authorization";

test("identity is taken from the trusted session, not caller input", async () => {
  const sessions = { getCurrentSession: async () => ({ user: { id: "account-123" } }) };
  assert.deepEqual(await requireAuthenticatedUser(sessions), { id: "account-123" });
});

test("missing, malformed, or empty sessions fail closed", async () => {
  for (const session of [null, {}, { user: null }, { user: { id: "" } }, { user: { id: 42 } }]) {
    await assert.rejects(
      requireAuthenticatedUser({ getCurrentSession: async () => session }),
      AuthenticationRequiredError,
    );
  }
});

test("only the authenticated owner can access a project", async () => {
  const sessions = { getCurrentSession: async () => ({ user: { id: "owner-1" } }) };
  const projects = { findOwnerUserId: async (id: string) => id === "project-1" ? "owner-1" : "owner-2" };
  assert.deepEqual(await requireOwnedProject(sessions, projects, "project-1"), {
    id: "project-1", ownerUserId: "owner-1",
  });
  await assert.rejects(requireOwnedProject(sessions, projects, "project-2"), (error: unknown) => error instanceof Error && "code" in error && error.code === "NOT_FOUND");
});

test("project access rejects unauthenticated requests before looking up ownership", async () => {
  let lookedUp = false;
  const sessions = { getCurrentSession: async () => null };
  const projects = { findOwnerUserId: async () => { lookedUp = true; return "owner"; } };
  await assert.rejects(requireOwnedProject(sessions, projects, "project-1"), AuthenticationRequiredError);
  assert.equal(lookedUp, false);
});
