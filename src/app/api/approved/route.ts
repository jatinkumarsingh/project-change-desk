import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { toErrorResponse } from "@/lib/authz";
import { getSessionUser } from "@/lib/session";

export async function GET(req: Request) {
  try {
    const user = await getSessionUser();
    const { searchParams } = new URL(req.url);
    const department = searchParams.get("department");
    const projectId = searchParams.get("projectId");

    const items = await prisma.changeItem.findMany({
      where: {
        status: "APPROVED",
        diff: {
          project: {
            orgId: user.orgId,
            ...(projectId ? { id: projectId } : {}),
          },
        },
        ...(department ? { affectedDepartment: department } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        diff: {
          include: {
            project: { select: { id: true, name: true } },
            oldVersion: { select: { versionNumber: true } },
            newVersion: { select: { versionNumber: true } },
          },
        },
      },
    });
    return NextResponse.json({ items });
  } catch (e) {
    const { status, body } = toErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}
