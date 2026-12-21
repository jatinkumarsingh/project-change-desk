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
  CheckCircle2,
} from "lucide-react";
import { FadeInStagger, FadeInItem } from "@/components/motion/fade-in";
import { ProjectCard } from "./ProjectCard";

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

      <FadeInStagger className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" stagger={0.06}>
        <FadeInItem>
          <Stat
            label="Projects"
            value={projects.length}
            hint={`${totalVersions} total versions`}
            icon={<FolderOpen className="h-4 w-4" />}
            tone="brand"
          />
        </FadeInItem>
        <FadeInItem>
          <Stat
            label="Pending review"
            value={pendingCount}
            hint={pendingCount > 0 ? "Awaiting decision" : "All caught up"}
            icon={<ClipboardCheck className="h-4 w-4" />}
            tone={pendingCount > 0 ? "warning" : "neutral"}
            href={canReview ? "/review" : undefined}
          />
        </FadeInItem>
        <FadeInItem>
          <Stat
            label="Alerts"
            value={alertCount}
            hint={alertCount > 0 ? "Department notifications" : "No notifications"}
            icon={<Bell className="h-4 w-4" />}
            tone="neutral"
            href={canSeeAlerts ? "/alerts" : undefined}
          />
        </FadeInItem>
        <FadeInItem>
          <Stat
            label="Approved"
            value={recentApprovals.length}
            hint="Recent activity"
            icon={<CheckCircle2 className="h-4 w-4" />}
            tone="neutral"
            href="/approved"
          />
        </FadeInItem>
      </FadeInStagger>

      {canCreateProject && (
        <Section title="Create a project" description="Start tracking changes for a new project brief.">
          <NewProjectForm />
        </Section>
      )}

      <Section
        title="Projects"
        actions={<span className="text-xs text-ink-muted">{projects.length} total</span>}
      >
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
          <FadeInStagger className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" stagger={0.05}>
            {projects.map((p) => (
              <FadeInItem key={p.id}>
                <ProjectCard project={p} />
              </FadeInItem>
            ))}
          </FadeInStagger>
        )}
      </Section>

      {recentApprovals.length > 0 && (
        <Section
          title="Recent approvals"
          actions={
            <Link
              href="/approved"
              className="text-xs font-medium text-[var(--brand)] hover:underline"
            >
              View all →
            </Link>
          }
        >
          <div className="divide-y divide-border rounded-md border border-border bg-surface shadow-card overflow-hidden">
            {recentApprovals.map((item) => (
              <Link
                key={item.id}
                href={`/projects/${item.diff.project.id}/diffs/${item.diff.id}`}
                className="group flex items-center gap-3 px-4 py-3 transition-colors duration-250 hover:bg-subtle"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ink">
                    <span className="font-mono text-[11px] text-ink-muted">{item.field}</span>{" "}
                    <span className="text-ink-subtle">·</span>{" "}
                    <span className="text-ink-muted line-through decoration-ink-subtle/50">
                      {item.oldValue}
                    </span>{" "}
                    <ArrowRight className="inline h-3 w-3 text-ink-subtle" />{" "}
                    <span className="font-medium">{item.newValue}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-subtle">
                    {item.diff.project.name} · {item.affectedDepartment.toLowerCase()}
                  </p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-transform duration-250 group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
