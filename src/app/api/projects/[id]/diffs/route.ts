import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole, toErrorResponse } from "@/lib/authz";
import { getSessionUser, requireProject } from "@/lib/session";
import { runDiff } from "@/lib/ai/runDiff";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSessionUser();
    const { id } = await context.params;
    const project = await requireProject(user, id);
    const diffs = await prisma.diff.findMany({
      where: { projectId: project.id },
      orderBy: { createdAt: "desc" },
      include: {
        oldVersion: { select: { id: true, versionNumber: true } },
        newVersion: { select: { id: true, versionNumber: true } },
        _count: { select: { items: true } },
      },
    });
    return NextResponse.json({ diffs });
  } catch (e) {
    const { status, body } = toErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSessionUser();
    requireRole(user, ["DESIGNER", "REVIEWER", "ADMIN"]);
    const { id: projectId } = await context.params;
    const project = await requireProject(user, projectId);

    const { oldVersionId, newVersionId } = await req.json();
    if (!oldVersionId || !newVersionId) {
      return NextResponse.json(
        { error: "oldVersionId and newVersionId required" },
        { status: 400 },
      );
    }
    if (oldVersionId === newVersionId) {
      return NextResponse.json(
        { error: "Versions must differ" },
        { status: 400 },
      );
    }

    const [oldV, newV] = await Promise.all([
      prisma.version.findFirst({ where: { id: oldVersionId, projectId: project.id } }),
      prisma.version.findFirst({ where: { id: newVersionId, projectId: project.id } }),
    ]);
    if (!oldV || !newV) {
      return NextResponse.json(
        { error: "Version(s) not found in this project" },
        { status: 404 },
      );
    }

    // Create Diff row first in PROCESSING state so failures are recoverable.
    const diff = await prisma.diff.create({
      data: {
        projectId: project.id,
        oldVersionId: oldV.id,
        newVersionId: newV.id,
        status: "PROCESSING",
      },
    });

    try {
      const result = await runDiff(oldV.content, newV.content);
      await prisma.$transaction([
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
      return NextResponse.json(
        { diffId: diff.id, error: msg },
        { status: 502 },
      );
    }

    const full = await prisma.diff.findUnique({
      where: { id: diff.id },
      include: { items: true },
    });
    return NextResponse.json({ diff: full }, { status: 201 });
  } catch (e) {
    const { status, body } = toErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}
