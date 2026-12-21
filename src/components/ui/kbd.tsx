import * as React from "react";
import { cn } from "@/lib/cn";

export function Kbd({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-white/[0.04] px-1 font-sans text-[10.5px] font-medium text-ink-muted shadow-[inset_0_-1px_0_rgba(255,255,255,0.04)]",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
