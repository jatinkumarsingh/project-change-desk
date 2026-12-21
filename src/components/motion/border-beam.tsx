import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * Wraps content in a container with a light travelling around its border.
 * Use sparingly: one per screen, on the element that matters most.
 */
export function BorderBeam({
  children,
  className,
  duration = 6,
}: {
  children: React.ReactNode;
  className?: string;
  duration?: number;
}) {
  return (
    <div
      className={cn("border-beam", className)}
      style={{ ["--beam-duration" as string]: `${duration}s` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
