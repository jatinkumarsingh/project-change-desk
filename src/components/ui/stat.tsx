import * as React from "react";
import Link from "next/link";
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
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  href?: string;
  tone?: "neutral" | "brand" | "warning";
}) {
  const content = (
    <div
      className={cn(
        "group relative overflow-hidden rounded-md border border-border bg-surface shadow-card",
        "px-4 py-3.5 transition-all duration-150",
        href && "hover:border-border-strong hover:shadow-pop",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            {label}
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-ink tabular-nums">
            {value}
          </p>
          {hint && (
            <p className="mt-0.5 text-xs text-ink-muted">{hint}</p>
          )}
        </div>
        {icon && (
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-md",
              tone === "brand" && "bg-[var(--brand-soft)] text-[var(--brand)]",
              tone === "warning" && "bg-amber-50 text-amber-600",
              tone === "neutral" && "bg-subtle text-ink-muted",
            )}
          >
            {icon}
          </span>
        )}
      </div>
    </div>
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
