import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseReadByUserIds } from "@/lib/alerts";
import MarkReadButton from "./MarkReadButton";
import { PageHeader } from "@/components/ui/page-header";
import { Badge, DeptBadge } from "@/components/ui/badge";
import { FadeInStagger, FadeInItem } from "@/components/motion/fade-in";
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
        <FadeInStagger className="space-y-2" stagger={0.04}>
          {alerts.map((a) => {
            const read = parseReadByUserIds(a.readByUserIds).includes(user.id);
            return (
              <FadeInItem key={a.id}>
              <article
                className={cn(
                  "surface-card group relative flex items-start gap-3 overflow-hidden rounded-xl p-4 transition-colors duration-150",
                  read ? "opacity-70" : "hover:border-border-strong",
                )}
              >
                {!read && (
                  <span
                    aria-hidden
                    className="absolute inset-y-3 left-0 w-[2px] rounded-full bg-[var(--brand-ink)] shadow-[0_0_12px_var(--brand-glow)]"
                  />
                )}
                <div
                  className={cn(
                    "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border",
                    read ? "bg-white/[0.02] text-ink-subtle" : "bg-[var(--brand-soft)] text-[var(--brand-ink)]",
                  )}
                >
                  <Bell className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <DeptBadge dept={a.department} />
                    <span className="text-xs text-ink-subtle">
                      {new Date(a.createdAt).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {!read && (
                      <Badge tone="brand" dot pulse>
                        New
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-ink">{a.message}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <Link
                      href={`/projects/${a.changeItem.diff.project.id}/diffs/${a.changeItem.diff.id}`}
                      className="group/link inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-ink)] transition-colors hover:text-ink"
                    >
                      View in {a.changeItem.diff.project.name}
                      <ChevronRight className="h-3 w-3 transition-transform group-hover/link:translate-x-0.5" />
                    </Link>
                    {!read && <MarkReadButton alertId={a.id} />}
                  </div>
                </div>
              </article>
              </FadeInItem>
            );
          })}
        </FadeInStagger>
      )}
    </div>
  );
}
