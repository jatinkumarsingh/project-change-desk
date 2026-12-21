import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole, toErrorResponse } from "@/lib/authz";
import { getSessionUser, requireChangeItem } from "@/lib/session";
import { fanOutAlertForApproval } from "@/lib/alerts";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSessionUser();
    requireRole(user, ["REVIEWER", "ADMIN"]);
    const { id } = await context.params;
    const item = await requireChangeItem(user, id);

    const { decision, comment } = await req.json();
    if (decision !== "APPROVED" && decision !== "REJECTED") {
      return NextResponse.json(
        { error: "decision must be APPROVED or REJECTED" },
        { status: 400 },
      );
    }
    if (item.status !== "PENDING") {
      return NextResponse.json(
        { error: `Change item already ${item.status}` },
        { status: 409 },
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.changeItem.update({
        where: { id: item.id },
        data: { status: decision },
      });
      await tx.decision.create({
        data: {
          changeItemId: item.id,
          reviewerId: user.id,
          decision,
          comment: comment ?? null,
        },
      });
      return updated;
    });

    if (decision === "APPROVED") {
      await fanOutAlertForApproval({
        orgId: item.diff.project.orgId,
        changeItemId: item.id,
        department: item.affectedDepartment,
        field: item.field,
        oldValue: item.oldValue,
        newValue: item.newValue,
      });
    }

    return NextResponse.json({ item: result });
  } catch (e) {
    const { status, body } = toErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}
