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
import { CheckCircle2, ChevronRight, Lightbulb } from "lucide-react";
import { ChipGroup } from "@/components/ui/chip-group";
import { FadeInStagger, FadeInItem } from "@/components/motion/fade-in";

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
  const qs = (projectId?: string, confidence?: string) => {
    const p = new URLSearchParams();
    if (projectId) p.set("projectId", projectId);
    if (confidence) p.set("confidence", confidence);
    const str = p.toString();
    return str ? `/review?${str}` : "/review";
  };

  return (
    <div>
      <PageHeader
        title="Pending review"
        description={`${pendingItems.length} item${pendingItems.length === 1 ? "" : "s"} awaiting your decision.`}
      />

      <Section>
        <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <ChipGroup
            id="review-project"
            label="Project"
            items={[
              { href: qs(undefined, sp.confidence), label: "All", active: !sp.projectId },
              ...projects.map((p) => ({
                href: qs(p.id, sp.confidence),
                label: p.name,
                active: sp.projectId === p.id,
              })),
            ]}
          />
          <ChipGroup
            id="review-confidence"
            label="Confidence"
            items={[
              { href: qs(sp.projectId), label: "All", active: !sp.confidence },
              ...confidences.map((c) => ({
                href: qs(sp.projectId, c),
                label: c.charAt(0) + c.slice(1).toLowerCase(),
                active: sp.confidence === c,
              })),
            ]}
          />
        </div>

        {pendingItems.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="h-5 w-5 text-success" />}
            title="All caught up"
            description="No pending changes match your filters."
          />
        ) : (
          <FadeInStagger className="space-y-3" stagger={0.05}>
            {pendingItems.map((item) => (
              <FadeInItem key={item.id}>
                <article className="surface-card overflow-hidden rounded-xl transition-colors duration-150 hover:border-border-strong">
                  <header className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
                    <span className="font-mono text-[13px] font-medium text-ink">{item.field}</span>
                    <ConfidenceBadge confidence={item.confidence} />
                    <DeptBadge dept={item.affectedDepartment} />
                    <Link
                      href={`/projects/${item.diff.project.id}/diffs/${item.diff.id}`}
                      className="group ml-auto inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs text-ink-muted transition-colors hover:bg-white/[0.04] hover:text-ink"
                    >
                      <span>{item.diff.project.name}</span>
                      <span className="font-mono text-ink-subtle">
                        v{item.diff.oldVersion.versionNumber}→v{item.diff.newVersion.versionNumber}
                      </span>
                      <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </header>

                  <div className="grid md:grid-cols-2 md:divide-x md:divide-border">
                    <ValuePane
                      label={`Current · v${item.diff.oldVersion.versionNumber}`}
                      value={item.oldValue}
                      evidence={item.evidenceOld}
                      tone="old"
                    />
                    <ValuePane
                      label={`Proposed · v${item.diff.newVersion.versionNumber}`}
                      value={item.newValue}
                      evidence={item.evidenceNew}
                      tone="new"
                    />
                  </div>

                  <div className="flex items-start gap-2 border-t border-border bg-white/[0.015] px-4 py-2.5 text-xs text-ink-muted">
                    <Lightbulb className="mt-px h-3.5 w-3.5 shrink-0 text-ink-subtle" />
                    <p>
                      <span className="font-medium text-ink">Suggested action:</span> {item.suggestedAction}
                    </p>
                  </div>

                  <div className="border-t border-border px-4 py-3">
                    <DecisionButtons itemId={item.id} />
                  </div>
                </article>
              </FadeInItem>
            ))}
          </FadeInStagger>
        )}
      </Section>
    </div>
  );
}

function ValuePane({
  label,
  value,
  evidence,
  tone,
}: {
  label: string;
  value: string;
  evidence: string;
  tone: "old" | "new";
}) {
  return (
    <div className={cn("p-4", tone === "new" && "bg-[linear-gradient(180deg,var(--brand-soft),transparent_70%)]")}>
      <p
        className={cn(
          "mb-1.5 text-[11px] font-medium",
          tone === "new" ? "text-[var(--brand-ink)]" : "text-ink-subtle",
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          "text-sm leading-snug",
          tone === "old" ? "text-ink-muted line-through decoration-ink-subtle/60" : "font-medium text-ink",
        )}
      >
        {value}
      </p>
      <details className="group mt-2.5 text-xs text-ink-muted">
        <summary className="inline-flex items-center gap-1 rounded transition-colors hover:text-ink">
          <ChevronRight className="h-3 w-3 transition-transform duration-200 group-open:rotate-90" />
          Evidence
        </summary>
        <blockquote className="mt-2 border-l-2 border-border-strong pl-3 italic leading-relaxed text-ink-muted">
          &ldquo;{evidence}&rdquo;
        </blockquote>
      </details>
    </div>
  );
}
