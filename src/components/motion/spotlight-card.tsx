"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * Card with a cursor-following glow and a border highlight that tracks the
 * pointer (Linear feature-card style). Pure CSS painting; JS only writes
 * two custom properties, so there are no re-renders on mouse move.
 */
export function SpotlightCard({
  children,
  className,
  as: Component = "div",
  ...props
}: {
  children: React.ReactNode;
  className?: string;
  as?: React.ElementType;
} & React.HTMLAttributes<HTMLElement>) {
  const onMove = React.useCallback((e: React.MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - r.left}px`);
    el.style.setProperty("--y", `${e.clientY - r.top}px`);
  }, []);

  return (
    <Component
      onMouseMove={onMove}
      className={cn("spotlight surface-card rounded-xl", className)}
      {...props}
    >
      <div className="relative z-[2]">{children}</div>
    </Component>
  );
}
