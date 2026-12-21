import * as React from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "brand" | "success" | "danger" | "warning" | "info" | "purple";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  dot?: boolean;
  pulse?: boolean;
}

const dots: Record<Tone, string> = {
  neutral: "bg-ink-subtle",
  brand: "bg-[var(--brand-ink)]",
  success: "bg-success",
  danger: "bg-danger",
  warning: "bg-warning",
  info: "bg-info",
  purple: "bg-violet",
};

const text: Record<Tone, string> = {
  neutral: "text-ink-muted",
  brand: "text-[var(--brand-ink)]",
  success: "text-[#6fd3a0]",
  danger: "text-[#ff8b8b]",
  warning: "text-[#f6b47a]",
  info: "text-[#86c3fd]",
  purple: "text-[#c4b5fd]",
};

/** Linear-style label: hairline pill, coloured status dot, quiet text. */
export function Badge({ tone = "neutral", dot, pulse, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-white/[0.03] px-2 text-[11px] font-medium leading-none",
        text[tone],
        className,
      )}
      {...props}
    >
      {dot && (
        <span className="relative flex h-1.5 w-1.5">
          {pulse && (
            <span className={cn("absolute inset-0 animate-ping rounded-full opacity-60", dots[tone])} />
          )}
          <span className={cn("relative h-1.5 w-1.5 rounded-full", dots[tone])} />
        </span>
      )}
      {children}
    </span>
  );
}

const title = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

const CONFIDENCE_MAP: Record<string, Tone> = {
  CERTAIN: "success",
  INFERRED: "info",
  UNCERTAIN: "warning",
};

const STATUS_MAP: Record<string, Tone> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  PROCESSING: "info",
  COMPLETE: "success",
  FAILED: "danger",
};

export function ConfidenceBadge({ confidence }: { confidence: string }) {
  return (
    <Badge tone={CONFIDENCE_MAP[confidence] ?? "neutral"} dot>
      {title(confidence)}
    </Badge>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={STATUS_MAP[status] ?? "neutral"} dot pulse={status === "PROCESSING" || status === "PENDING"}>
      {title(status)}
    </Badge>
  );
}

export function DeptBadge({ dept }: { dept: string }) {
  return (
    <Badge tone="purple" dot>
      {title(dept)}
    </Badge>
  );
}
