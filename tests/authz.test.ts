import { describe, expect, it } from "vitest";
import {
  AuthzError,
  requireOrgMatch,
  requireRole,
  type SessionUser,
} from "@/lib/authz";

const alphaReviewer: SessionUser = {
  id: "u1",
  orgId: "alpha",
  orgSlug: "alpha",
  role: "REVIEWER",
  department: null,
};

const betaReviewer: SessionUser = {
  id: "u2",
  orgId: "beta",
  orgSlug: "beta",
  role: "REVIEWER",
  department: null,
};

const alphaMarketing: SessionUser = {
  id: "u3",
  orgId: "alpha",
  orgSlug: "alpha",
  role: "MARKETING",
  department: "MARKETING",
};

describe("requireOrgMatch", () => {
  it("allows access when orgId matches", () => {
    expect(() => requireOrgMatch(alphaReviewer, "alpha")).not.toThrow();
  });

  it("denies Beta Reviewer trying to reach an Alpha record", () => {
    try {
      requireOrgMatch(betaReviewer, "alpha");
      throw new Error("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(AuthzError);
      expect((e as AuthzError).status).toBe(403);
      expect((e as AuthzError).message).toMatch(/Cross-org/);
    }
  });
});

describe("requireRole", () => {
  it("allows a Reviewer to approve", () => {
    expect(() => requireRole(alphaReviewer, ["REVIEWER", "ADMIN"])).not.toThrow();
  });

  it("denies a Marketing user who tries to approve", () => {
    try {
      requireRole(alphaMarketing, ["REVIEWER", "ADMIN"]);
      throw new Error("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(AuthzError);
      expect((e as AuthzError).status).toBe(403);
      expect((e as AuthzError).message).toMatch(/not permitted/);
    }
  });

  it("denies a Designer who tries to approve", () => {
    const designer: SessionUser = { ...alphaReviewer, role: "DESIGNER" };
    expect(() => requireRole(designer, ["REVIEWER", "ADMIN"])).toThrow(AuthzError);
  });
});
