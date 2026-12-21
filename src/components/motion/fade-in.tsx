"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import * as React from "react";

const ease = [0.22, 1, 0.36, 1] as const;

export function FadeIn({
  children,
  delay = 0,
  y = 10,
  className,
  ...props
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
} & Omit<HTMLMotionProps<"div">, "ref">) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function FadeInStagger({
  children,
  stagger = 0.06,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  stagger?: number;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function FadeInItem({
  children,
  className,
  y = 12,
  as: Component = motion.div,
}: {
  children: React.ReactNode;
  className?: string;
  y?: number;
  as?: any;
}) {
  return (
    <Component
      variants={{
        hidden: { opacity: 0, y },
        show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
      }}
      className={className}
    >
      {children}
    </Component>
  );
}

export function RevealOnView({
  children,
  y = 20,
  className,
}: {
  children: React.ReactNode;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.55, ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
