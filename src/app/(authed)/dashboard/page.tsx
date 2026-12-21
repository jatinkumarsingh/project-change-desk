import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import NewProjectForm from "./NewProjectForm";
import { PageHeader } from "@/components/ui/page-header";
import { Stat } from "@/components/ui/stat";
import { Section } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import {
  FolderOpen,
  ClipboardCheck,
  Bell,
  FilePlus2,
  ArrowRight,
  Clock,
} from "lucide-react";

export default async function Dashboard() {
  const session = await auth();
  const user = session!.user;

  const [projects, pendingCount, alertCount, recentApprovals] = await Promise.all([
    prisma.project.findMany({
      where: { orgId: user.orgId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { versions: true, diffs: true } },
        versions: { orderBy: { versionNumber: "desc" }, take: 1 },
      },
    }),
    prisma.changeItem.count({
      where: {
        status: "PENDING",
        diff: { project: { orgId: user.orgId } },
      },
    }),
    prisma.alert.count({ where: { orgId: user.orgId } }),
    prisma.changeItem.findMany({
      where: {
        status: "APPROVED",
        diff: { project: { orgId: user.orgId } },
      },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: {
        diff: { include: { project: { select: { id: true, name: true } } } },
      },
    }),
  ]);

  const canCreateProject = user.role === "DESIGNER" || user.role === "ADMIN";
  const canReview = user.role === "REVIEWER" || user.role === "ADMIN";
  const canSeeAlerts = user.role === "MARKETING" || user.role === "ADMIN";

  const totalVersions = projects.reduce((n, p) => n + p._count.versions, 0);

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user.name?.split(" ")[0] ?? ""}`}
        description="Here's what's happening in your organisation today."
      />

      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Projects"
          value={projects.length}
          hint={`${totalVersions} total versions`}
          icon={<FolderOpen className="h-4 w-4" />}
          tone="brand"
        />
        <Stat
          label="Pending review"
          value={pendingCount}
          hint={pendingCount > 0 ? "Awaiting decision" : "All caught up"}
          icon={<ClipboardCheck className="h-4 w-4" />}
          tone={pendingCount > 0 ? "warning" : "neutral"}
          href={canReview ? "/review" : undefined}
        />
        <Stat
          label="Alerts"
          value={alertCount}
          hint={alertCount > 0 ? "Department notifications" : "No notifications"}
          icon={<Bell className="h-4 w-4" />}
          tone="neutral"
          href={canSeeAlerts ? "/alerts" : undefined}
        />
        <Stat
          label="Approved changes"
          value={recentApprovals.length}
          hint="Recent activity"
          icon={<ArrowRight className="h-4 w-4" />}
          tone="neutral"
          href="/approved"
        />
      </div>

      {canCreateProject && (
        <Section title="Create a project" description="Start tracking changes for a new project brief.">
          <NewProjectForm />
        </Section>
      )}

      <Section title="Projects" actions={<span className="text-xs text-ink-muted">{projects.length} total</span>}>
        {projects.length === 0 ? (
          <EmptyState
            icon={<FolderOpen className="h-5 w-5" />}
            title="No projects yet"
            description={
              canCreateProject
                ? "Create your first project above to begin uploading briefs."
                : "A Designer or Admin needs to create a project before changes can flow."
            }
          />
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="group block rounded-md border border-border bg-surface p-4 shadow-card transition-all hover:border-border-strong hover:shadow-pop"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold tracking-tight text-ink">
                      {p.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-subtle">
                      Created {new Date(p.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 translate-x-0 text-ink-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink" />
                </div>
                <div className="mt-4 flex items-center gap-3 text-[11px] text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <FilePlus2 className="h-3 w-3" />
                    {p._count.versions} version{p._count.versions === 1 ? "" : "s"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {p._count.diffs} diff{p._count.diffs === 1 ? "" : "s"}
                  </span>
                  {p.versions[0] && (
                    <Badge tone="brand" className="ml-auto">
                      v{p.versions[0].versionNumber}
                    </Badge>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </Section>

      {recentApprovals.length > 0 && (
        <Section title="Recent approvals" actions={<Link href="/approved" className="text-xs font-medium text-[var(--brand)] hover:underline">View all →</Link>}>
          <div className="divide-y divide-border rounded-md border border-border bg-surface shadow-card">
            {recentApprovals.map((item) => (
              <Link
                key={item.id}
                href={`/projects/${item.diff.project.id}/diffs/${item.diff.id}`}
                className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-subtle"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ink">
                    <span className="font-mono text-[11px] text-ink-muted">{item.field}</span>{" "}
                    <span className="text-ink-subtle">·</span>{" "}
                    <span className="text-ink-muted line-through">{item.oldValue}</span>{" "}
                    <ArrowRight className="inline h-3 w-3 text-ink-subtle" />{" "}
                    <span className="font-medium">{item.newValue}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-subtle">
                    {item.diff.project.name} · {item.affectedDepartment.toLowerCase()}
                  </p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
