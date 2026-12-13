import test from "node:test";
import assert from "node:assert/strict";
import { evaluateWorkspaceAccess, classifyRouteAccess } from "./policy";

test("evaluateWorkspaceAccess blocks unauthenticated callers with 401", () => {
  const res = evaluateWorkspaceAccess(null, null, false);
  assert.deepEqual(res, { ok: false, status: 401, error: "Authentication required" });
});

test("evaluateWorkspaceAccess blocks users without workspace membership with 403", () => {
  const res = evaluateWorkspaceAccess({ id: "u1" }, null, false);
  assert.deepEqual(res, { ok: false, status: 403, error: "Workspace access required" });
});

test("evaluateWorkspaceAccess enforces write role for mutations", () => {
  const viewerRead = evaluateWorkspaceAccess({ id: "u1" }, { workspaceId: "w1", role: "viewer" }, false);
  assert.equal(viewerRead.ok, true);

  const viewerWrite = evaluateWorkspaceAccess({ id: "u1" }, { workspaceId: "w1", role: "viewer" }, true);
  assert.deepEqual(viewerWrite, { ok: false, status: 403, error: "Insufficient workspace permissions" });

  const editorWrite = evaluateWorkspaceAccess({ id: "u1" }, { workspaceId: "w1", role: "editor" }, true);
  assert.equal(editorWrite.ok, true);

  const ownerWrite = evaluateWorkspaceAccess({ id: "u1" }, { workspaceId: "w1", role: "owner" }, true);
  assert.equal(ownerWrite.ok, true);
});

test("classifyRouteAccess redirects unauthenticated users away from protected routes", () => {
  const protectedPaths = [
    "/dashboard",
    "/comparison",
    "/ai-screening",
    "/ledger",
    "/transactions",
    "/captable",
    "/governance",
    "/integrations",
    "/settings",
    "/help",
    "/onboarding",
  ];
  for (const path of protectedPaths) {
    const decision = classifyRouteAccess(path, false);
    assert.equal(decision.action, "redirect-login", `Expected ${path} to redirect to login`);
  }

  assert.equal(classifyRouteAccess("/", false).action, "allow");
  assert.equal(classifyRouteAccess("/login", false).action, "allow");
  assert.equal(classifyRouteAccess("/signup", false).action, "allow");
  assert.equal(classifyRouteAccess("/auth/callback", false).action, "allow");
});

test("classifyRouteAccess redirects authenticated users away from /login and /signup", () => {
  assert.equal(classifyRouteAccess("/login", true).action, "redirect-dashboard");
  assert.equal(classifyRouteAccess("/signup", true).action, "redirect-dashboard");
  assert.equal(classifyRouteAccess("/dashboard", true).action, "allow");
  assert.equal(classifyRouteAccess("/", true).action, "allow");
});
