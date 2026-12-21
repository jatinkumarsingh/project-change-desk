import { prisma } from "@/lib/db";

/**
 * On approval of a ChangeItem, create an in-app alert for the affected department.
 * One alert per approval. Idempotent-ish: callers should only invoke after a successful
 * status transition to APPROVED.
 */
export async function fanOutAlertForApproval(params: {
  orgId: string;
  changeItemId: string;
  department: string;
  field: string;
  oldValue: string;
  newValue: string;
}) {
  const { orgId, changeItemId, department, field, oldValue, newValue } = params;
  const message = `Approved change to ${field}: "${oldValue}" → "${newValue}"`;
  return prisma.alert.create({
    data: {
      orgId,
      department,
      changeItemId,
      message,
      readByUserIds: "[]",
    },
  });
}

export function parseReadByUserIds(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
