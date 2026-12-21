import { cn } from "@/lib/cn";

/**
 * Minimal, low-cost CSS shimmer for skeleton placeholders.
 */
export function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-shimmer rounded-md bg-gradient-to-r from-subtle via-border to-subtle bg-[length:400%_100%]",
        className,
      )}
    />
  );
}
