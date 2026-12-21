"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

/**
 * Three slowly-drifting radial blobs behind content.
 * Inspired by Linear + Vercel marketing pages.
 */
export function Aurora({
  className,
  intensity = "md",
}: {
  className?: string;
  intensity?: "sm" | "md" | "lg";
}) {
  const scale = intensity === "sm" ? 0.7 : intensity === "lg" ? 1.4 : 1;

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <motion.div
        className="absolute h-[60vh] w-[60vh] rounded-full blur-3xl"
        style={{
          background: "var(--aurora-1)",
          transform: "translate(-50%, -50%)",
          left: "25%",
          top: "25%",
          opacity: 0.8 * scale,
        }}
        animate={{
          x: ["0%", "25%", "-15%", "0%"],
          y: ["0%", "15%", "25%", "0%"],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute h-[55vh] w-[55vh] rounded-full blur-3xl"
        style={{
          background: "var(--aurora-2)",
          transform: "translate(-50%, -50%)",
          left: "75%",
          top: "35%",
          opacity: 0.8 * scale,
        }}
        animate={{
          x: ["0%", "-20%", "15%", "0%"],
          y: ["0%", "-10%", "20%", "0%"],
        }}
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />
      <motion.div
        className="absolute h-[45vh] w-[45vh] rounded-full blur-3xl"
        style={{
          background: "var(--aurora-3)",
          transform: "translate(-50%, -50%)",
          left: "60%",
          top: "75%",
          opacity: 0.7 * scale,
        }}
        animate={{
          x: ["0%", "-25%", "10%", "0%"],
          y: ["0%", "-20%", "-10%", "0%"],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut", delay: 4 }}
      />
    </div>
  );
}
