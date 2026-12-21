import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import DecisionButtons from "../projects/[id]/diffs/[diffId]/DecisionButtons";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { ConfidenceBadge, DeptBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/cn";
import { ArrowRight, CheckCircle2, ChevronRight, ClipboardCheck } from "lucide-react";

export default async function PendingReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string; confidence?: string }>;
}) {
  const session = await auth();
  const user = session!.user;

  if (user.role !== "REVIEWER" && user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const sp = await searchParams;

  const [pendingItems, projects] = await Promise.all([
    prisma.changeItem.findMany({
      where: {
        status: "PENDING",
        diff: {
          status: "COMPLETE",
          project: {
            orgId: user.orgId,
            ...(sp.projectId ? { id: sp.projectId } : {}),
          },
        },
        ...(sp.confidence ? { confidence: sp.confidence } : {}),
      },
      orderBy: { createdAt: "asc" },
      include: {
        diff: {
          include: {
            project: { select: { id: true, name: true } },
            oldVersion: { select: { versionNumber: true } },
            newVersion: { select: { versionNumber: true } },
          },
        },
      },
    }),
    prisma.project.findMany({
      where: { orgId: user.orgId },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const confidences = ["CERTAIN", "INFERRED", "UNCERTAIN"];

  return (
    <div>
      <PageHeader
        title="Pending review"
        description={`${pendingItems.length} item${pendingItems.length === 1 ? "" : "s"} awaiting your decision.`}
      />

      <Section>
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          <FilterLabel>Project</FilterLabel>
          <Chip href="/review" active={!sp.projectId}>
            All
          </Chip>
          {projects.map((p) => (
            <Chip
              key={p.id}
              href={`/review?projectId=${p.id}${sp.confidence ? `&confidence=${sp.confidence}` : ""}`}
              active={sp.projectId === p.id}
            >
              {p.name}
            </Chip>
          ))}
          <span className="mx-2 h-4 w-px bg-border" />
          <FilterLabel>Confidence</FilterLabel>
          <Chip
            href={sp.projectId ? `/review?projectId=${sp.projectId}` : "/review"}
            active={!sp.confidence}
          >
            All
          </Chip>
          {confidences.map((c) => (
            <Chip
              key={c}
              href={
                sp.projectId
                  ? `/review?projectId=${sp.projectId}&confidence=${c}`
                  : `/review?confidence=${c}`
              }
              active={sp.confidence === c}
            >
              {c}
            </Chip>
          ))}
        </div>

        {pendingItems.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
            title="All caught up"
            description="No pending changes match your filters."
          />
        ) : (
          <div className="space-y-3">
            {pendingItems.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-md border border-border bg-surface shadow-card"
              >
                <header className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
                  <ClipboardCheck className="h-3.5 w-3.5 text-ink-subtle" />
                  <span className="font-mono text-sm font-semibold text-ink">
                    {item.field}
                  </span>
                  <ConfidenceBadge confidence={item.confidence} />
                  <DeptBadge dept={item.affectedDepartment} />
                  <Link
                    href={`/projects/${item.diff.project.id}/diffs/${item.diff.id}`}
                    className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted transition-colors hover:text-[var(--brand)]"
                  >
                    <span>{item.diff.project.name}</span>
                    <span className="font-mono">v{item.diff.oldVersion.versionNumber}→v{item.diff.newVersion.versionNumber}</span>
                    <ChevronRight className="h-3 w-3" />
                  </Link>
                </header>

                <div className="grid gap-0 md:grid-cols-2 md:divide-x md:divide-border">
                  <div className="p-4">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                      Current (v{item.diff.oldVersion.versionNumber})
                    </p>
                    <p className="text-sm text-ink-muted line-through decoration-ink-subtle/50">
                      {item.oldValue}
                    </p>
                    <details className="group mt-2 text-[11px] text-ink-muted">
                      <summary className="inline-flex items-center gap-1 hover:text-ink">
                        <ChevronRight className="h-3 w-3 transition-transform group-open:rotate-90" />
                        Evidence
                      </summary>
                      <p className="mt-1 rounded bg-subtle px-2 py-1.5 italic">
                        &ldquo;{item.evidenceOld}&rdquo;
                      </p>
                    </details>
                  </div>
                  <div className="p-4">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--brand)]">
                      Proposed (v{item.diff.newVersion.versionNumber})
                    </p>
                    <p className="text-sm font-semibold text-ink">
                      {item.newValue}
                    </p>
                    <details className="group mt-2 text-[11px] text-ink-muted">
                      <summary className="inline-flex items-center gap-1 hover:text-ink">
                        <ChevronRight className="h-3 w-3 transition-transform group-open:rotate-90" />
                        Evidence
                      </summary>
                      <p className="mt-1 rounded bg-subtle px-2 py-1.5 italic">
                        &ldquo;{item.evidenceNew}&rdquo;
                      </p>
                    </details>
                  </div>
                </div>

                <div className="border-t border-border bg-subtle/60 px-4 py-2.5">
                  <p className="text-xs text-ink-muted">
                    <span className="font-medium text-ink">Suggested action:</span>{" "}
                    {item.suggestedAction}
                  </p>
                </div>

                <div className="border-t border-border px-4 py-3">
                  <DecisionButtons itemId={item.id} />
                </div>
              </article>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

function FilterLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
      {children}
    </span>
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
