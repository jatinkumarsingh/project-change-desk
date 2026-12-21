import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseReadByUserIds } from "@/lib/alerts";
import MarkReadButton from "./MarkReadButton";
import { PageHeader } from "@/components/ui/page-header";
import { DeptBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Bell, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export default async function AlertsPage() {
  const session = await auth();
  const user = session!.user;

  if (user.role !== "MARKETING" && user.role !== "ADMIN") {
    return (
      <EmptyState
        icon={<Bell className="h-5 w-5" />}
        title="Alerts are role-gated"
        description="Only Marketing and Admin users see alerts in this org."
      />
    );
  }

  const where =
    user.role === "ADMIN"
      ? { orgId: user.orgId }
      : { orgId: user.orgId, department: user.department ?? "MARKETING" };

  const alerts = await prisma.alert.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      changeItem: {
        include: {
          diff: { include: { project: { select: { id: true, name: true } } } },
        },
      },
    },
  });

  const unread = alerts.filter((a) => !parseReadByUserIds(a.readByUserIds).includes(user.id));

  return (
    <div>
      <PageHeader
        title="Alerts"
        description={`${unread.length} unread · ${alerts.length} total`}
      />
      {alerts.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-5 w-5" />}
          title="No alerts yet"
          description="You'll be notified here when a reviewer approves a change affecting your department."
        />
      ) : (
        <div className="space-y-2">
          {alerts.map((a) => {
            const read = parseReadByUserIds(a.readByUserIds).includes(user.id);
            return (
              <article
                key={a.id}
                className={cn(
                  "group flex items-start gap-3 rounded-md border bg-surface p-4 shadow-card transition-colors",
                  read
                    ? "border-border opacity-75"
                    : "border-border hover:border-border-strong",
                )}
              >
                <div
                  className={cn(
                    "mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
                    read ? "bg-subtle text-ink-subtle" : "bg-[var(--brand-soft)] text-[var(--brand)]",
                  )}
                >
                  <Bell className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <DeptBadge dept={a.department} />
                    <span className="text-[11px] text-ink-subtle">
                      {new Date(a.createdAt).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {!read && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--brand)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand)]" />
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-ink">{a.message}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <Link
                      href={`/projects/${a.changeItem.diff.project.id}/diffs/${a.changeItem.diff.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand)] hover:underline"
                    >
                      View in {a.changeItem.diff.project.name}
                      <ChevronRight className="h-3 w-3" />
                    </Link>
                    {!read && <MarkReadButton alertId={a.id} />}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
