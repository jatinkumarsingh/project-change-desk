import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import { DeptBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ChipGroup } from "@/components/ui/chip-group";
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

      <ChipGroup
        id="approved-dept"
        label="Department"
        className="mb-6"
        items={[
          { href: "/approved", label: "All", active: !sp.department },
          ...DEPARTMENTS.map((d) => ({
            href: `/approved?department=${d}`,
            label: d.charAt(0) + d.slice(1).toLowerCase(),
            active: sp.department === d,
          })),
        ]}
      />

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
        <div className="surface-card divide-y divide-border overflow-hidden rounded-xl">
          {items.map((i) => (
            <Link
              key={i.id}
              href={`/projects/${i.diff.project.id}/diffs/${i.diff.id}`}
              className="group relative block px-4 py-3.5 transition-colors duration-150 hover:bg-white/[0.03]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[13px] font-medium text-ink">
                      {i.field}
                    </span>
                    <DeptBadge dept={i.affectedDepartment} />
                  </div>
                  <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm">
                    <span className="text-ink-muted line-through decoration-ink-subtle/60">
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
                  <p className="mt-0.5 font-mono text-[11px] text-ink-subtle">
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
