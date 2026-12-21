"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * A card with a cursor-following soft glow. Nudges 3D-tilt on hover.
 * Linear-style: subtle, confident, premium.
 */
export function SpotlightCard({
  children,
  className,
  tilt = false,
  as: Component = "div",
}: {
  children: React.ReactNode;
  className?: string;
  tilt?: boolean;
  as?: React.ElementType;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 220, damping: 20, mass: 0.4 });
  const smy = useSpring(my, { stiffness: 220, damping: 20, mass: 0.4 });

  // 3D tilt derived from spotlight position
  const rotX = useTransform(smy, [0, 320], [4, -4]);
  const rotY = useTransform(smx, [0, 320], [-4, 4]);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      style={tilt ? { rotateX: rotX, rotateY: rotY, transformPerspective: 1200 } : undefined}
      className={cn(
        "group relative overflow-hidden rounded-md border border-border bg-surface shadow-card transition-colors duration-250",
        "hover:border-border-strong",
        className,
      )}
    >
      {/* Spotlight glow */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -inset-px rounded-md opacity-0 transition-opacity duration-250 group-hover:opacity-100"
        style={{
          background: `radial-gradient(260px circle at ${smx.get()}px ${smy.get()}px, var(--brand-soft), transparent 50%)`,
        }}
      />
      {/* Fallback CSS fill for non-JS hover */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-250 group-hover:opacity-100"
        style={{
          background: "radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), var(--brand-soft), transparent 50%)",
        }}
      />
      <div className="relative">{children}</div>
    </motion.div>
  );
}
