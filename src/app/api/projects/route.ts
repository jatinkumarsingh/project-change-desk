import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole, toErrorResponse } from "@/lib/authz";
import { getSessionUser } from "@/lib/session";

export async function GET() {
  try {
    const user = await getSessionUser();
    const projects = await prisma.project.findMany({
      where: { orgId: user.orgId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { versions: true, diffs: true } },
      },
    });
    return NextResponse.json({ projects });
  } catch (e) {
    const { status, body } = toErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    requireRole(user, ["DESIGNER", "ADMIN"]);
    const { name } = await req.json();
    if (!name || typeof name !== "string") {
      return NextResponse.json({ error: "name required" }, { status: 400 });
    }
    const project = await prisma.project.create({
      data: { name: name.trim(), orgId: user.orgId },
    });
    return NextResponse.json({ project }, { status: 201 });
  } catch (e) {
    const { status, body } = toErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}
