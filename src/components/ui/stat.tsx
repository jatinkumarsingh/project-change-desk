"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatedNumber } from "@/components/motion/animated-number";
import { SpotlightCard } from "@/components/motion/spotlight-card";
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
    <SpotlightCard
      className={cn(
        "h-full px-4 py-4 transition-[border-color,transform] duration-250 ease-spring",
        href && "hover:-translate-y-0.5",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-ink-muted">{label}</p>
        {icon && (
          <span
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border",
              tone === "brand" && "bg-[var(--brand-soft)] text-[var(--brand-ink)]",
              tone === "warning" && "bg-warning/10 text-warning",
              tone === "neutral" && "bg-white/[0.03] text-ink-muted",
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <p className="mt-3 text-[30px] font-semibold leading-none tracking-[-0.04em] text-ink tabular-nums">
        {numeric !== null ? <AnimatedNumber value={numeric} /> : value}
      </p>
      {hint && <p className="mt-2 text-xs text-ink-subtle">{hint}</p>}
    </SpotlightCard>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full rounded-xl">
        {content}
      </Link>
    );
  }
  return content;
}
