import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { toErrorResponse } from "@/lib/authz";
import { getSessionUser } from "@/lib/session";
import { parseReadByUserIds } from "@/lib/alerts";

export async function GET() {
  try {
    const user = await getSessionUser();

    // Marketing users see MARKETING-department alerts; Admin sees all.
    // Designers/Reviewers see alerts for their work's affected depts too (helpful but optional) —
    // for the demo we scope strictly: MARKETING users or ADMIN only, per PRD's "relevant alerts".
    const where =
      user.role === "ADMIN"
        ? { orgId: user.orgId }
        : user.role === "MARKETING"
          ? { orgId: user.orgId, department: user.department ?? "MARKETING" }
          : { orgId: user.orgId, department: "NOBODY" }; // empty set

    const alerts = await prisma.alert.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        changeItem: {
          include: {
            diff: {
              include: { project: { select: { id: true, name: true } } },
            },
          },
        },
      },
    });

    const withReadFlag = alerts.map((a) => ({
      ...a,
      readByUserIds: parseReadByUserIds(a.readByUserIds),
      isRead: parseReadByUserIds(a.readByUserIds).includes(user.id),
    }));

    return NextResponse.json({ alerts: withReadFlag });
  } catch (e) {
    const { status, body } = toErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}
