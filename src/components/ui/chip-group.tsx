"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export type ChipItem = { href: string; label: string; active: boolean };

/**
 * Segmented filter with a sliding active pill (shared layout animation).
 * Items are links, so filters stay deep-linkable and server-rendered.
 */
export function ChipGroup({
  id,
  label,
  items,
  className,
}: {
  id: string;
  label?: string;
  items: ChipItem[];
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {label && <span className="text-xs text-ink-subtle">{label}</span>}
      <div
        role="tablist"
        aria-label={label}
        className="flex flex-wrap items-center gap-0.5 rounded-lg border border-border bg-white/[0.02] p-0.5"
      >
        {items.map((item) => (
          <Link
            key={item.href + item.label}
            href={item.href}
            role="tab"
            aria-selected={item.active}
            scroll={false}
            className={cn(
              "relative inline-flex h-7 items-center rounded-md px-2.5 text-xs font-medium transition-colors duration-150",
              item.active ? "text-ink" : "text-ink-muted hover:text-ink",
            )}
          >
            {item.active && (
              <motion.span
                layoutId={`chip-${id}`}
                className="absolute inset-0 rounded-md border border-border-strong bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative">{item.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
