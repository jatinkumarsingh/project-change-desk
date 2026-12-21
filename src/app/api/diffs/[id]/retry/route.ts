import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole, toErrorResponse } from "@/lib/authz";
import { getSessionUser, requireDiff } from "@/lib/session";
import { runDiff } from "@/lib/ai/runDiff";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSessionUser();
    requireRole(user, ["DESIGNER", "REVIEWER", "ADMIN"]);
    const { id } = await context.params;
    const diff = await requireDiff(user, id);

    if (diff.status !== "FAILED") {
      return NextResponse.json(
        { error: `Diff is ${diff.status}; only FAILED diffs can be retried.` },
        { status: 409 },
      );
    }

    // Reset to PROCESSING, clear old error.
    await prisma.diff.update({
      where: { id: diff.id },
      data: { status: "PROCESSING", errorMessage: null },
    });

    try {
      const result = await runDiff(diff.oldVersion.content, diff.newVersion.content);
      await prisma.$transaction([
        // Clear any stale items from previous failed run (shouldn't exist, but be safe).
        prisma.changeItem.deleteMany({ where: { diffId: diff.id } }),
        ...result.changes.map((c) =>
          prisma.changeItem.create({
            data: {
              diffId: diff.id,
              field: c.field,
              oldValue: c.old_value,
              newValue: c.new_value,
              evidenceOld: c.evidence_old,
              evidenceNew: c.evidence_new,
              affectedDepartment: c.affected_department,
              suggestedAction: c.suggested_action,
              confidence: c.confidence,
              status: "PENDING",
            },
          }),
        ),
        prisma.diff.update({
          where: { id: diff.id },
          data: {
            status: "COMPLETE",
            completedAt: new Date(),
            tokensUsed: result.tokensUsed,
            rawAiResponse: JSON.stringify(result.raw),
          },
        }),
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "AI call failed";
      await prisma.diff.update({
        where: { id: diff.id },
        data: { status: "FAILED", errorMessage: msg },
      });
      return NextResponse.json({ error: msg }, { status: 502 });
    }

    const full = await prisma.diff.findUnique({
      where: { id: diff.id },
      include: { items: true },
    });
    return NextResponse.json({ diff: full });
  } catch (e) {
    const { status, body } = toErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}
