import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import RunDiffForm from "./RunDiffForm";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { BorderBeam } from "@/components/motion/border-beam";
import {
  ChevronLeft,
  Upload,
  FileText,
  Sparkles,
  ChevronRight,
  Calendar,
  User as UserIcon,
} from "lucide-react";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const user = session!.user;
  const { id } = await params;

  const project = await prisma.project.findFirst({
    where: { id, orgId: user.orgId },
    include: {
      versions: {
        orderBy: { versionNumber: "desc" },
        include: { uploadedBy: { select: { name: true } } },
      },
      diffs: {
        orderBy: { createdAt: "desc" },
        include: {
          oldVersion: { select: { versionNumber: true } },
          newVersion: { select: { versionNumber: true } },
          _count: { select: { items: true } },
        },
      },
    },
  });

  if (!project) notFound();

  const canUpload = user.role === "DESIGNER" || user.role === "ADMIN";
  const canRunDiff = user.role !== "MARKETING";

  return (
    <div>
      <PageHeader
        title={project.name}
        description={`${project.versions.length} version${project.versions.length === 1 ? "" : "s"} · ${project.diffs.length} diff${project.diffs.length === 1 ? "" : "s"}`}
        breadcrumb={
          <Link href="/dashboard" className="group inline-flex items-center gap-1 rounded-md py-1 pr-2 text-ink-muted transition-colors hover:text-ink">
            <ChevronLeft className="h-3 w-3" />
            Dashboard
          </Link>
        }
        actions={
          canUpload && (
            <Link href={`/projects/${project.id}/upload`}>
              <Button leading={<Upload className="h-3.5 w-3.5" />}>Upload version</Button>
            </Link>
          )
        }
      />

      {/* AI diff launcher */}
      {canRunDiff && project.versions.length >= 2 && (
        <Section
          title={
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-ink)]" />
              Run AI comparison
            </span>
          }
          description="Pick two versions. The AI extracts structured changes with verbatim evidence."
        >
          <BorderBeam className="rounded-xl" duration={10}>
          <div className="surface-card relative overflow-hidden rounded-xl p-5">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ background: "radial-gradient(60% 120% at 100% 0%, var(--brand-soft), transparent 60%)" }}
            />
            <div className="relative">
            <RunDiffForm
              projectId={project.id}
              versions={project.versions.map((v) => ({
                id: v.id,
                versionNumber: v.versionNumber,
              }))}
            />
            </div>
          </div>
          </BorderBeam>
        </Section>
      )}

      {/* Versions */}
      <Section
        title="Versions"
        description="All uploads are immutable — new uploads create new version numbers."
      >
        {project.versions.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="No versions yet"
            description="A Designer uploads a .txt or text-based .pdf to start tracking."
            action={
              canUpload && (
                <Link href={`/projects/${project.id}/upload`}>
                  <Button leading={<Upload className="h-3.5 w-3.5" />}>Upload first version</Button>
                </Link>
              )
            }
          />
        ) : (
          <div className="surface-card divide-y divide-border overflow-hidden rounded-xl">
            {project.versions.map((v) => (
              <details key={v.id} className="group">
                <summary className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.03]">
                  <Badge tone="brand" className="font-mono">
                    v{v.versionNumber}
                  </Badge>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-[13px] text-ink">{v.filename}</p>
                    <p className="mt-0.5 flex items-center gap-3 text-xs text-ink-subtle">
                      <span className="inline-flex items-center gap-1">
                        <UserIcon className="h-3 w-3" />
                        {v.uploadedBy.name}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(v.createdAt).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-subtle transition-transform duration-200 group-open:rotate-90" />
                </summary>
                <pre className="mx-4 mb-4 max-h-80 overflow-auto rounded-lg border border-border bg-black/30 p-4 font-mono text-xs leading-relaxed text-ink-muted">
                  {v.content}
                </pre>
              </details>
            ))}
          </div>
        )}
      </Section>

      {/* Diffs */}
      <Section title="Diffs" description="Every AI comparison run against two versions.">
        {project.diffs.length === 0 ? (
          <EmptyState
            icon={<Sparkles className="h-5 w-5" />}
            title="No diffs yet"
            description={
              project.versions.length < 2
                ? "Upload a second version to enable AI comparison."
                : "Run an AI comparison above to generate your first diff."
            }
          />
        ) : (
          <div className="surface-card divide-y divide-border overflow-hidden rounded-xl">
            {project.diffs.map((d) => (
              <Link
                key={d.id}
                href={`/projects/${project.id}/diffs/${d.id}`}
                className="group flex items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-white/[0.03]"
              >
                <div className="flex items-center gap-1.5 font-mono text-sm">
                  <span className="rounded-md border border-border bg-white/[0.03] px-1.5 py-0.5 text-[11px] text-ink-muted">
                    v{d.oldVersion.versionNumber}
                  </span>
                  <ChevronRight className="h-3 w-3 text-ink-subtle" />
                  <span className="rounded-md border border-border bg-[var(--brand-soft)] px-1.5 py-0.5 text-[11px] text-[var(--brand-ink)]">
                    v{d.newVersion.versionNumber}
                  </span>
                </div>
                <StatusBadge status={d.status} />
                <span className="text-xs text-ink-muted">
                  {d._count.items} change{d._count.items === 1 ? "" : "s"}
                </span>
                {d.errorMessage && (
                  <span className="truncate text-xs text-[#ff8b8b]">{d.errorMessage}</span>
                )}
                <span className="ml-auto text-xs text-ink-subtle">
                  {new Date(d.createdAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
