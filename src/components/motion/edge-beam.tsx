"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * A light that travels back and forth along the LEFT and BOTTOM borders only,
 * rounding the bottom-left corner. The path is measured from the element so it
 * follows the real border radius at any size.
 */
export function EdgeBeam({
  children,
  className,
  radius = 16,
  duration = 5,
}: {
  children: React.ReactNode;
  className?: string;
  radius?: number;
  duration?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [path, setPath] = React.useState<string | null>(null);

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const w = el.offsetWidth + 2; // ring sits at inset -1px
      const h = el.offsetHeight + 2;
      const r = radius + 1;
      const x = 0.5;
      const y = h - 0.5;
      // top of left edge → down → around bottom-left corner → along bottom edge
      setPath(`path("M ${x} ${r} L ${x} ${y - r} A ${r} ${r} 0 0 0 ${r} ${y} L ${w - r} ${y}")`);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [radius]);

  const blob = (extra: string) =>
    path && (
      <span
        aria-hidden
        className={cn("absolute left-0 top-0 rounded-full animate-edge-travel", extra)}
        style={
          {
            offsetPath: path,
            offsetRotate: "0deg",
            animationDuration: `${duration}s`,
          } as React.CSSProperties
        }
      />
    );

  return (
    <div ref={ref} className={cn("relative", className)} style={{ borderRadius: radius }}>
      {/* soft outer glow trailing the light */}
      <div aria-hidden className="pointer-events-none absolute -inset-px z-0" style={{ borderRadius: radius + 1 }}>
        {blob(
          "h-24 w-24 opacity-50 blur-2xl [background:radial-gradient(circle,color-mix(in_oklab,var(--brand-ink)_70%,transparent),transparent_70%)]",
        )}
      </div>
      <div className="relative z-[1]">{children}</div>
      {/* the light itself, masked to the 1px border ring */}
      <div
        aria-hidden
        className="edge-ring pointer-events-none absolute -inset-px z-[2]"
        style={{ borderRadius: radius + 1 }}
      >
        {blob("h-56 w-56 [background:radial-gradient(circle,#fff_0%,color-mix(in_oklab,var(--brand-ink)_90%,transparent)_20%,transparent_60%)]")}
      </div>
    </div>
  );
}
