import { NextResponse } from "next/server";
import { toErrorResponse } from "@/lib/authz";
import { getSessionUser, requireDiff } from "@/lib/session";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSessionUser();
    const { id } = await context.params;
    const diff = await requireDiff(user, id);
    return NextResponse.json({ diff });
  } catch (e) {
    const { status, body } = toErrorResponse(e);
    return NextResponse.json(body, { status });
  }
}
