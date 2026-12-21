import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireOrgMatch, toErrorResponse } from "@/lib/authz";
import { getSessionUser } from "@/lib/session";
import { parseReadByUserIds } from "@/lib/alerts";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSessionUser();
    const { id } = await context.params;

    const alert = await prisma.alert.findUnique({ where: { id } });
    if (!alert) return NextResponse.json({ error: "Not found" }, { status: 404 });
    requireOrgMatch(user, alert.orgId);

    const ids = parseReadByUserIds(alert.readByUserIds);
    if (!ids.includes(user.id)) ids.push(user.id);

    const updated = await prisma.alert.update({
      where: { id: alert.id },
      data: { readByUserIds: JSON.stringify(ids) },
    });
    return NextResponse.json({ alert: updated });
  } catch (e) {
    const { status, body } = toErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}
