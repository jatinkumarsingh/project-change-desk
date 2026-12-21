// Pure authz primitives. No imports from next-auth or prisma so this module
// can be imported safely in unit tests and from edge/middleware contexts.

export type Role = "DESIGNER" | "REVIEWER" | "MARKETING" | "ADMIN";

export type SessionUser = {
  id: string;
  orgId: string;
  orgSlug: string;
  role: Role;
  department: string | null;
};

export class AuthzError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function requireRole(user: SessionUser, roles: Role[]): void {
  if (!roles.includes(user.role)) {
    throw new AuthzError(403, `Role ${user.role} not permitted`);
  }
}

export function requireOrgMatch(user: SessionUser, recordOrgId: string): void {
  if (user.orgId !== recordOrgId) {
    throw new AuthzError(403, "Cross-org access denied");
  }
}

export function toErrorResponse(e: unknown): { status: number; body: { error: string } } {
  if (e instanceof AuthzError) {
    return { status: e.status, body: { error: e.message } };
  }
  console.error("Unhandled error:", e);
  return { status: 500, body: { error: "Internal server error" } };
}
