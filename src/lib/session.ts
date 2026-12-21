import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AuthzError, type SessionUser } from "@/lib/authz";

export async function getSessionUser(): Promise<SessionUser> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new AuthzError(401, "Not authenticated");
  }
  return session.user as SessionUser;
}

/**
 * Resolve a project by id AND verify it belongs to the session's org in one query.
 * Returns 404 for both "not found" and "wrong org" so a wrong-org user can't probe existence.
 */
export async function requireProject(user: SessionUser, projectId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, orgId: user.orgId },
  });
  if (!project) throw new AuthzError(404, "Project not found");
  return project;
}

export async function requireVersion(user: SessionUser, versionId: string) {
  const version = await prisma.version.findFirst({
    where: { id: versionId, project: { orgId: user.orgId } },
    include: { project: true },
  });
  if (!version) throw new AuthzError(404, "Version not found");
  return version;
}

export async function requireDiff(user: SessionUser, diffId: string) {
  const diff = await prisma.diff.findFirst({
    where: { id: diffId, project: { orgId: user.orgId } },
    include: { project: true, items: true, oldVersion: true, newVersion: true },
  });
  if (!diff) throw new AuthzError(404, "Diff not found");
  return diff;
}

export async function requireChangeItem(user: SessionUser, itemId: string) {
  const item = await prisma.changeItem.findFirst({
    where: { id: itemId, diff: { project: { orgId: user.orgId } } },
    include: { diff: { include: { project: true } } },
  });
  if (!item) throw new AuthzError(404, "Change item not found");
  return item;
}
