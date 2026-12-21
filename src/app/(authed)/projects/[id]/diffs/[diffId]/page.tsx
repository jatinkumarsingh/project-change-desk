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
            <span className="mx-2 text-ink-subtle">→</span>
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
                <Dot color="#059669" /> {approvedCount} approved
                <Dot color="#b91c1c" /> {rejectedCount} rejected
                <Dot color="#a8a29e" /> {pendingCount} pending
              </span>
            )}
          </span>
        }
        breadcrumb={
          <Link
            href={`/projects/${projectId}`}
            className="inline-flex items-center gap-1 hover:text-ink"
          >
            <ChevronLeft className="h-3 w-3" />
            {diff.project.name}
          </Link>
        }
      />

      {diff.errorMessage && (
        <div className="mb-4 flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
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
            <Sparkles className="h-3.5 w-3.5 text-[var(--brand)]" />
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
                className="overflow-hidden rounded-md border border-border bg-surface shadow-card transition-all duration-250 hover:border-border-strong hover:shadow-pop"
              >
                <header className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
                  <span className="font-mono text-sm font-semibold text-ink">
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

                <div className="border-t border-border bg-subtle/60 px-4 py-2.5">
                  <p className="text-xs text-ink-muted">
                    <span className="font-medium text-ink">Suggested action:</span>{" "}
                    {item.suggestedAction}
                  </p>
                </div>

                {item.decisions.length > 0 && (
                  <div className="border-t border-border px-4 py-3">
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                      Decision history
                    </p>
                    <ul className="space-y-1">
                      {item.decisions.map((d) => (
                        <li key={d.id} className="flex items-start gap-2 text-xs">
                          <Badge
                            tone={d.decision === "APPROVED" ? "success" : "danger"}
                            dot
                          >
                            {d.decision}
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
    <div className="overflow-hidden rounded-md border border-border bg-surface shadow-card">
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <Badge tone={tone === "old" ? "neutral" : "brand"} className="font-mono normal-case tracking-normal">
          v{version.versionNumber}
        </Badge>
        <span className="truncate text-xs text-ink-muted font-mono">{version.filename}</span>
        <FileText className="ml-auto h-3.5 w-3.5 shrink-0 text-ink-subtle" />
      </div>
      <pre className="max-h-64 overflow-auto p-4 text-xs leading-relaxed text-ink font-mono whitespace-pre-wrap">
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
    <div className="p-4">
      <div className="mb-1.5 flex items-center gap-1.5">
        <Badge tone={tone === "old" ? "neutral" : "brand"} className="font-mono normal-case tracking-normal">
          {label}
        </Badge>
      </div>
      <p
        className={cn(
          "text-sm leading-snug",
          tone === "old" ? "text-ink-muted line-through decoration-ink-subtle/50" : "font-semibold text-ink",
        )}
      >
        {value}
      </p>
      <details className="group mt-2 text-[11px] text-ink-muted">
        <summary className="inline-flex items-center gap-1 hover:text-ink">
          <ChevronRight className="h-3 w-3 transition-transform group-open:rotate-90" />
          Evidence
        </summary>
        <p className="mt-1 rounded bg-subtle px-2 py-1.5 italic">&ldquo;{evidence}&rdquo;</p>
      </details>
    </div>
  );
}

function Dot({ color }: { color: string }) {
  return <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />;
}
