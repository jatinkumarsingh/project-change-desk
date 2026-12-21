"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AnimatedNumber } from "@/components/motion/animated-number";
import { cn } from "@/lib/cn";

export function Stat({
  label,
  value,
  hint,
  icon,
  href,
  tone = "neutral",
}: {
  label: string;
  value: number | string;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  href?: string;
  tone?: "neutral" | "brand" | "warning";
}) {
  const numeric = typeof value === "number" ? value : null;

  const content = (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 380, damping: 26 }}
      className={cn(
        "group relative overflow-hidden rounded-md border border-border bg-surface shadow-card",
        "px-4 py-3.5 transition-colors duration-250",
        href && "hover:border-border-strong hover:shadow-pop",
      )}
    >
      {/* subtle gradient wash on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-400 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(400px circle at 100% 0%, var(--brand-soft), transparent 50%)",
        }}
      />
      <div className="relative flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            {label}
          </p>
          <p className="mt-1 text-[26px] font-semibold tracking-tighter text-ink tabular-nums leading-none">
            {numeric !== null ? <AnimatedNumber value={numeric} /> : value}
          </p>
          {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
        </div>
        {icon && (
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-all duration-250 group-hover:scale-105",
              tone === "brand" && "bg-[var(--brand-soft)] text-[var(--brand)]",
              tone === "warning" && "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
              tone === "neutral" && "bg-subtle text-ink-muted",
            )}
          >
            {icon}
          </span>
        )}
      </div>
    </motion.div>
  );
  if (href) {
    return (
      <Link href={href} className="block">
        {content}
      </Link>
    );
  }
  return content;
}
