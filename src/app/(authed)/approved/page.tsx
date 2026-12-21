import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import { DeptBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/cn";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const DEPARTMENTS = ["MARKETING", "SALES", "OPERATIONS", "DESIGN", "OTHER"];

export default async function ApprovedFeed({
  searchParams,
}: {
  searchParams: Promise<{ department?: string; projectId?: string }>;
}) {
  const session = await auth();
  const user = session!.user;
  const sp = await searchParams;

  const items = await prisma.changeItem.findMany({
    where: {
      status: "APPROVED",
      diff: {
        project: {
          orgId: user.orgId,
          ...(sp.projectId ? { id: sp.projectId } : {}),
        },
      },
      ...(sp.department ? { affectedDepartment: sp.department } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      diff: {
        include: {
          project: true,
          oldVersion: { select: { versionNumber: true } },
          newVersion: { select: { versionNumber: true } },
        },
      },
    },
  });

  return (
    <div>
      <PageHeader
        title="Approved changes"
        description={`${items.length} approved change${items.length === 1 ? "" : "s"} visible across your organisation.`}
      />

      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
          Department
        </span>
        <Chip href="/approved" active={!sp.department}>
          All
        </Chip>
        {DEPARTMENTS.map((d) => (
          <Chip
            key={d}
            href={`/approved?department=${d}`}
            active={sp.department === d}
          >
            {d}
          </Chip>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-5 w-5" />}
          title="No approved changes"
          description={
            sp.department
              ? `No changes approved for ${sp.department.toLowerCase()} yet.`
              : "Approved changes will appear here once a reviewer clears them."
          }
        />
      ) : (
        <div className="divide-y divide-border rounded-md border border-border bg-surface shadow-card">
          {items.map((i) => (
            <Link
              key={i.id}
              href={`/projects/${i.diff.project.id}/diffs/${i.diff.id}`}
              className="group block px-4 py-3.5 transition-colors hover:bg-subtle"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-ink">
                      {i.field}
                    </span>
                    <DeptBadge dept={i.affectedDepartment} />
                  </div>
                  <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm">
                    <span className="text-ink-muted line-through decoration-ink-subtle/50">
                      {i.oldValue}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-ink-subtle" />
                    <span className="font-medium text-ink">{i.newValue}</span>
                  </p>
                  <p className="mt-1.5 text-xs text-ink-muted">
                    <span className="font-medium text-ink">Action:</span>{" "}
                    {i.suggestedAction}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-medium text-ink">
                    {i.diff.project.name}
                  </p>
                  <p className="font-mono text-[11px] text-ink-subtle">
                    v{i.diff.oldVersion.versionNumber}→v{i.diff.newVersion.versionNumber}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-subtle">
                    {new Date(i.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function Chip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-7 items-center rounded-md border px-2.5 text-[11px] font-medium transition-colors",
        active
          ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
          : "border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink",
      )}
    >
      {children}
    </Link>
  );
}
