import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import RetryDiffButton from "./RetryDiffButton";
import DecisionButtons from "./DecisionButtons";
import { PageHeader } from "@/components/ui/page-header";
import {
  StatusBadge,
  ConfidenceBadge,
  DeptBadge,
  Badge,
} from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Section } from "@/components/ui/section";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  AlertTriangle,
  FileText,
  Hash,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { FadeInStagger, FadeInItem } from "@/components/motion/fade-in";

export default async function DiffPage({
  params,
}: {
  params: Promise<{ id: string; diffId: string }>;
}) {
  const session = await auth();
  const user = session!.user;
  const { id: projectId, diffId } = await params;

  const diff = await prisma.diff.findFirst({
    where: { id: diffId, project: { orgId: user.orgId } },
    include: {
      project: true,
      oldVersion: true,
      newVersion: true,
      items: {
        orderBy: { createdAt: "asc" },
        include: {
          decisions: {
            orderBy: { createdAt: "desc" },
            include: { reviewer: { select: { name: true } } },
          },
        },
      },
    },
  });

  if (!diff) notFound();

  const canDecide = user.role === "REVIEWER" || user.role === "ADMIN";
  const approvedCount = diff.items.filter((i) => i.status === "APPROVED").length;
  const rejectedCount = diff.items.filter((i) => i.status === "REJECTED").length;
  const pendingCount = diff.items.filter((i) => i.status === "PENDING").length;

  return (
    <div>
      <PageHeader
        title={
          <span>
            <span className="font-mono text-ink-muted">v{diff.oldVersion.versionNumber}</span>
            <span className="mx-3 text-ink-subtle">→</span>
            <span className="font-mono">v{diff.newVersion.versionNumber}</span>
          </span>
        }
        description={
          <span className="flex flex-wrap items-center gap-3 text-xs">
            <StatusBadge status={diff.status} />
            {diff.tokensUsed != null && (
              <span className="inline-flex items-center gap-1 text-ink-muted">
                <Hash className="h-3 w-3" />
                {diff.tokensUsed.toLocaleString()} tokens
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-ink-muted">
              <Clock className="h-3 w-3" />
              {new Date(diff.createdAt).toLocaleString(undefined, {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            {diff.items.length > 0 && (
              <span className="inline-flex items-center gap-2 text-ink-muted">
                <Dot color="var(--success)" /> {approvedCount} approved
                <Dot color="var(--danger)" /> {rejectedCount} rejected
                <Dot color="var(--warning)" /> {pendingCount} pending
              </span>
            )}
          </span>
        }
        breadcrumb={
          <Link
            href={`/projects/${projectId}`}
            className="group inline-flex items-center gap-1 rounded-md py-1 pr-2 text-ink-muted transition-colors hover:text-ink"
          >
            <ChevronLeft className="h-3 w-3" />
            {diff.project.name}
          </Link>
        }
      />

      {diff.errorMessage && (
        <div role="alert" className="mb-4 flex items-start gap-2 rounded-lg border border-danger/25 bg-danger/10 px-3 py-2.5 text-xs text-[#ff8b8b]">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <div>
            <p className="font-medium">AI call failed</p>
            <p className="mt-0.5 opacity-80">{diff.errorMessage}</p>
          </div>
        </div>
      )}

      {diff.status === "FAILED" && (
        <div className="mb-6">
          <RetryDiffButton diffId={diff.id} />
        </div>
      )}

      {/* Side-by-side texts */}
      <Section title="Source documents">
        <div className="grid gap-3 lg:grid-cols-2">
          <VersionCard version={diff.oldVersion} tone="old" />
          <VersionCard version={diff.newVersion} tone="new" />
        </div>
      </Section>

      {/* Changes */}
      <Section
        title={
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[var(--brand-ink)]" />
            Detected changes
          </span>
        }
        description={`${diff.items.length} item${diff.items.length === 1 ? "" : "s"} extracted by the AI.`}
      >
        {diff.items.length === 0 && diff.status === "COMPLETE" && (
          <EmptyState
            icon={<Sparkles className="h-5 w-5" />}
            title="No changes detected"
            description="The two versions are identical as far as the AI could tell."
          />
        )}
        <FadeInStagger className="space-y-3" stagger={0.07}>
          {diff.items.map((item) => {
            const isPending = item.status === "PENDING";
            return (
              <FadeInItem key={item.id}>
              <article
                className="surface-card overflow-hidden rounded-xl transition-colors duration-150 hover:border-border-strong"
              >
                <header className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
                  <span className="font-mono text-[13px] font-medium text-ink">
                    {item.field}
                  </span>
                  <StatusBadge status={item.status} />
                  <ConfidenceBadge confidence={item.confidence} />
                  <DeptBadge dept={item.affectedDepartment} />
                </header>

                <div className="grid gap-0 md:grid-cols-2 md:divide-x md:divide-border">
                  <ValueCell
                    label={`v${diff.oldVersion.versionNumber}`}
                    value={item.oldValue}
                    evidence={item.evidenceOld}
                    tone="old"
                  />
                  <ValueCell
                    label={`v${diff.newVersion.versionNumber}`}
                    value={item.newValue}
                    evidence={item.evidenceNew}
                    tone="new"
                  />
                </div>

                <div className="border-t border-border bg-white/[0.015] px-4 py-2.5">
                  <p className="text-xs text-ink-muted">
                    <span className="font-medium text-ink">Suggested action:</span>{" "}
                    {item.suggestedAction}
                  </p>
                </div>

                {item.decisions.length > 0 && (
                  <div className="border-t border-border px-4 py-3">
                    <p className="mb-2 text-[11px] font-medium text-ink-subtle">
                      Decision history
                    </p>
                    <ul className="space-y-1.5 border-l border-border pl-3">
                      {item.decisions.map((d) => (
                        <li key={d.id} className="flex items-start gap-2 text-xs">
                          <Badge
                            tone={d.decision === "APPROVED" ? "success" : "danger"}
                            dot
                          >
                            {d.decision.charAt(0) + d.decision.slice(1).toLowerCase()}
                          </Badge>
                          <span className="text-ink-muted">
                            {d.reviewer.name} ·{" "}
                            {new Date(d.createdAt).toLocaleString(undefined, {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                          {d.comment && (
                            <span className="italic text-ink">&ldquo;{d.comment}&rdquo;</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {canDecide && isPending && (
                  <div className="border-t border-border px-4 py-3">
                    <DecisionButtons itemId={item.id} />
                  </div>
                )}
              </article>
              </FadeInItem>
            );
          })}
        </FadeInStagger>
      </Section>
    </div>
  );
}

function VersionCard({
  version,
  tone,
}: {
  version: { versionNumber: number; filename: string; content: string };
  tone: "old" | "new";
}) {
  return (
    <div className="surface-card overflow-hidden rounded-xl">
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <span className="flex gap-1" aria-hidden>
          <span className="h-2 w-2 rounded-full bg-white/10" />
          <span className="h-2 w-2 rounded-full bg-white/10" />
          <span className="h-2 w-2 rounded-full bg-white/10" />
        </span>
        <Badge tone={tone === "old" ? "neutral" : "brand"} className="font-mono">
          v{version.versionNumber}
        </Badge>
        <span className="truncate text-xs text-ink-muted font-mono">{version.filename}</span>
        <FileText className="ml-auto h-3.5 w-3.5 shrink-0 text-ink-subtle" />
      </div>
      <pre className="max-h-72 overflow-auto whitespace-pre-wrap bg-black/20 p-4 font-mono text-xs leading-relaxed text-ink-muted">
        {version.content}
      </pre>
    </div>
  );
}

function ValueCell({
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
      <div className="mb-2 flex items-center gap-1.5">
        <Badge tone={tone === "old" ? "neutral" : "brand"} className="font-mono">
          {label}
        </Badge>
      </div>
      <p
        className={cn(
          "text-sm leading-snug",
          tone === "old" ? "text-ink-muted line-through decoration-ink-subtle/60" : "font-medium text-ink",
        )}
      >
        {value}
      </p>
      <details className="group mt-2.5 text-xs text-ink-muted">
        <summary className="inline-flex items-center gap-1 transition-colors hover:text-ink">
          <ChevronRight className="h-3 w-3 transition-transform duration-200 group-open:rotate-90" />
          Evidence
        </summary>
        <blockquote className="mt-2 border-l-2 border-border-strong pl-3 italic leading-relaxed">
          &ldquo;{evidence}&rdquo;
        </blockquote>
      </details>
    </div>
  );
}

function Dot({ color }: { color: string }) {
  return <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />;
}
