import * as React from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";
type Size = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
}

const base =
  "inline-flex items-center justify-center gap-1.5 font-medium whitespace-nowrap " +
  "transition-all duration-150 ease-premium select-none " +
  "disabled:opacity-50 disabled:cursor-not-allowed " +
  "focus-visible:outline-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--brand)] text-[var(--brand-fg)] shadow-card " +
    "hover:brightness-110 active:brightness-95",
  secondary:
    "bg-surface text-ink border border-border " +
    "hover:bg-subtle active:bg-[var(--border)]",
  ghost:
    "bg-transparent text-ink-muted " +
    "hover:bg-subtle hover:text-ink active:bg-[var(--border)]",
  danger:
    "bg-danger text-white shadow-card " +
    "hover:brightness-110 active:brightness-95",
  success:
    "bg-success text-white shadow-card " +
    "hover:brightness-110 active:brightness-95",
};

const sizes: Record<Size, string> = {
  sm: "h-7 px-2.5 text-xs rounded",
  md: "h-9 px-3.5 text-sm rounded-md",
  lg: "h-11 px-5 text-sm rounded-md",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, variant = "primary", size = "md", leading, trailing, children, ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {leading}
        {children}
        {trailing}
      </button>
    );
  },
);
