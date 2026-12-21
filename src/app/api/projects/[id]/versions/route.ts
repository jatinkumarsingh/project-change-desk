import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole, toErrorResponse } from "@/lib/authz";
import { getSessionUser, requireProject } from "@/lib/session";
import { parseTxt } from "@/lib/parse/txt";
import { parsePdf } from "@/lib/parse/pdf";

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIMES = new Set([
  "text/plain",
  "application/pdf",
]);

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSessionUser();
    const { id } = await context.params;
    const project = await requireProject(user, id);
    const versions = await prisma.version.findMany({
      where: { projectId: project.id },
      orderBy: { versionNumber: "desc" },
      include: { uploadedBy: { select: { id: true, name: true, email: true } } },
    });
    return NextResponse.json({ project, versions });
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
    requireRole(user, ["DESIGNER", "ADMIN"]);
    const { id: projectId } = await context.params;
    const project = await requireProject(user, projectId);

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "file field required" }, { status: 400 });
    }
    if (file.size === 0) {
      return NextResponse.json({ error: "Empty file" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: `File too large; max ${MAX_BYTES} bytes` },
        { status: 400 },
      );
    }
    const mime = file.type || "application/octet-stream";
    if (!ALLOWED_MIMES.has(mime)) {
      return NextResponse.json(
        { error: `Unsupported MIME type: ${mime}. Allowed: text/plain, application/pdf.` },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let content: string;
    try {
      content = mime === "application/pdf"
        ? await parsePdf(buffer)
        : await parseTxt(buffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Parse failed";
      return NextResponse.json({ error: `Could not parse file: ${msg}` }, { status: 400 });
    }

    const latest = await prisma.version.findFirst({
      where: { projectId: project.id },
      orderBy: { versionNumber: "desc" },
      select: { versionNumber: true },
    });
    const nextVersion = (latest?.versionNumber ?? 0) + 1;

    const version = await prisma.version.create({
      data: {
        projectId: project.id,
        versionNumber: nextVersion,
        filename: file.name,
        mimeType: mime,
        content,
        uploadedById: user.id,
      },
    });

    return NextResponse.json({ version }, { status: 201 });
  } catch (e) {
    const { status, body } = toErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}
