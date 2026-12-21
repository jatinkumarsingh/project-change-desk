import * as React from "react";
import { cn } from "@/lib/cn";

type Tone =
  | "neutral"
  | "brand"
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "purple";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  dot?: boolean;
}

const tones: Record<Tone, { text: string; bg: string; border: string; dot: string }> = {
  neutral: {
    text: "text-ink-muted",
    bg: "bg-subtle",
    border: "border-border",
    dot: "bg-ink-subtle",
  },
  brand: {
    text: "text-[var(--brand)]",
    bg: "bg-[var(--brand-soft)]",
    border: "border-[var(--brand-soft)]",
    dot: "bg-[var(--brand)]",
  },
  success: {
    text: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    dot: "bg-emerald-600",
  },
  danger: {
    text: "text-rose-700",
    bg: "bg-rose-50",
    border: "border-rose-200",
    dot: "bg-rose-600",
  },
  warning: {
    text: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-600",
  },
  info: {
    text: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-200",
    dot: "bg-blue-600",
  },
  purple: {
    text: "text-violet-700",
    bg: "bg-violet-50",
    border: "border-violet-200",
    dot: "bg-violet-600",
  },
};

export function Badge({ tone = "neutral", dot, className, children, ...props }: BadgeProps) {
  const t = tones[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 text-[10.5px] font-medium uppercase tracking-wider",
        t.text,
        t.bg,
        t.border,
        className,
      )}
      {...props}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", t.dot)} />}
      {children}
    </span>
  );
}

const CONFIDENCE_MAP: Record<string, Tone> = {
  CERTAIN: "success",
  INFERRED: "info",
  UNCERTAIN: "warning",
};

const STATUS_MAP: Record<string, Tone> = {
  PENDING: "neutral",
  APPROVED: "success",
  REJECTED: "danger",
  PROCESSING: "info",
  COMPLETE: "success",
  FAILED: "danger",
};

export function ConfidenceBadge({ confidence }: { confidence: string }) {
  return (
    <Badge tone={CONFIDENCE_MAP[confidence] ?? "neutral"} dot>
      {confidence}
    </Badge>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={STATUS_MAP[status] ?? "neutral"} dot>
      {status}
    </Badge>
  );
}

export function DeptBadge({ dept }: { dept: string }) {
  return (
    <Badge tone="purple" dot>
      {dept}
    </Badge>
  );
}
