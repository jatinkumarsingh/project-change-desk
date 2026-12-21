import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole, toErrorResponse } from "@/lib/authz";
import { getSessionUser } from "@/lib/session";

export async function GET() {
  try {
    const user = await getSessionUser();
    const org = await prisma.organisation.findUnique({
      where: { id: user.orgId },
    });
    return NextResponse.json({ org });
  } catch (e) {
    const { status, body } = toErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await getSessionUser();
    requireRole(user, ["ADMIN"]);
    const body = await req.json();
    const data: Record<string, unknown> = {};
    if (typeof body.name === "string") data.name = body.name.trim();
    if (typeof body.brandingPrimary === "string")
      data.brandingPrimary = body.brandingPrimary.trim();
    if (typeof body.brandingLogoUrl === "string")
      data.brandingLogoUrl = body.brandingLogoUrl.trim();
    if (typeof body.requireReviewer === "boolean")
      data.requireReviewer = body.requireReviewer;
    if (Number.isInteger(body.minReviewers))
      data.minReviewers = body.minReviewers;

    const org = await prisma.organisation.update({
      where: { id: user.orgId },
      data,
    });
    return NextResponse.json({ org });
  } catch (e) {
    const { status, body } = toErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}
