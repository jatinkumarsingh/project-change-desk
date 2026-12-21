import * as React from "react";
import { cn } from "@/lib/cn";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-border-strong px-6 py-14 text-center",
        className,
      )}
    >
      <div
        aria-hidden
        className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_50%_60%_at_50%_40%,#000,transparent)]"
      />
      {icon && (
        <div className="surface-card relative mb-4 flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted">
          <span
            aria-hidden
            className="absolute inset-0 rounded-xl"
            style={{ boxShadow: "0 0 32px -6px var(--brand-glow)" }}
          />
          {icon}
        </div>
      )}
      <p className="relative text-sm font-medium text-ink">{title}</p>
      {description && <p className="relative mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">{description}</p>}
      {action && <div className="relative mt-5">{action}</div>}
    </div>
  );
}
