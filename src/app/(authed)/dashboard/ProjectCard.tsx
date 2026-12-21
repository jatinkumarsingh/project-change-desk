"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowRight, FilePlus2, Clock } from "lucide-react";
import * as React from "react";
import { Badge } from "@/components/ui/badge";

type Project = {
  id: string;
  name: string;
  createdAt: Date;
  _count: { versions: number; diffs: number };
  versions: Array<{ versionNumber: number }>;
};

export function ProjectCard({ project }: { project: Project }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 220, damping: 20 });
  const smy = useSpring(my, { stiffness: 220, damping: 20 });

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set(((e.clientX - r.left) / r.width) * 100);
    my.set(((e.clientY - r.top) / r.height) * 100);
  }

  return (
    <Link href={`/projects/${project.id}`} className="block">
      <motion.div
        ref={ref}
        onMouseMove={onMove}
        whileHover={{ y: -3 }}
        transition={{ type: "spring", stiffness: 380, damping: 26 }}
        className="group relative overflow-hidden rounded-md border border-border bg-surface p-4 shadow-card transition-colors duration-250 hover:border-border-strong hover:shadow-pop"
      >
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-400 group-hover:opacity-100"
          style={{
            background: `radial-gradient(circle 240px at ${smx.get()}% ${smy.get()}%, var(--brand-soft), transparent 60%)`,
          }}
        />
        <div className="relative flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-ink">
              {project.name}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-subtle">
              Created{" "}
              {new Date(project.createdAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 translate-x-0 text-ink-subtle transition-transform duration-250 group-hover:translate-x-0.5 group-hover:text-ink" />
        </div>
        <div className="relative mt-4 flex items-center gap-3 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1">
            <FilePlus2 className="h-3 w-3" />
            {project._count.versions} version{project._count.versions === 1 ? "" : "s"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {project._count.diffs} diff{project._count.diffs === 1 ? "" : "s"}
          </span>
          {project.versions[0] && (
            <Badge tone="brand" className="ml-auto">
              v{project.versions[0].versionNumber}
            </Badge>
          )}
        </div>
      </motion.div>
    </Link>
  );
}
