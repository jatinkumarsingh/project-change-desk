"use client";

import Link from "next/link";
import { ArrowUpRight, FileText, GitCompareArrows } from "lucide-react";
import { SpotlightCard } from "@/components/motion/spotlight-card";

type Project = {
  id: string;
  name: string;
  createdAt: Date;
  _count: { versions: number; diffs: number };
  versions: Array<{ versionNumber: number }>;
};

export function ProjectCard({ project }: { project: Project }) {
  const latest = project.versions[0]?.versionNumber;
  return (
    <Link href={`/projects/${project.id}`} className="group block h-full rounded-xl">
      <SpotlightCard className="flex h-full flex-col p-4 transition-transform duration-250 ease-spring group-hover:-translate-y-0.5">
        <div className="flex items-start justify-between gap-3">
          <span
            aria-hidden
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-gradient-to-b from-white/[0.08] to-white/[0.02] text-[13px] font-semibold text-ink"
          >
            {project.name[0]}
          </span>
          <ArrowUpRight className="h-4 w-4 text-ink-subtle opacity-0 transition-all duration-250 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink group-hover:opacity-100" />
        </div>
        <p className="mt-4 truncate text-sm font-medium tracking-tight text-ink">{project.name}</p>
        <p className="mt-0.5 text-xs text-ink-subtle">
          Created{" "}
          {new Date(project.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
        </p>
        <div className="mt-4 flex items-center gap-3 border-t border-border pt-3 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-ink-subtle" />
            {project._count.versions}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <GitCompareArrows className="h-3.5 w-3.5 text-ink-subtle" />
            {project._count.diffs}
          </span>
          {latest !== undefined && (
            <span className="ml-auto rounded-md border border-border bg-white/[0.03] px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
              v{latest}
            </span>
          )}
        </div>
      </SpotlightCard>
    </Link>
  );
}
