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
  "group inline-flex items-center justify-center gap-1.5 font-medium whitespace-nowrap " +
  "transition-all duration-250 ease-spring select-none " +
  "disabled:opacity-50 disabled:cursor-not-allowed " +
  "focus-visible:outline-none active:scale-[0.98]";

const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--brand)] text-[var(--brand-fg)] shadow-card shadow-inner-sheen " +
    "hover:shadow-[0_8px_26px_-6px_var(--brand-glow)] hover:brightness-110 active:brightness-95",
  secondary:
    "bg-surface text-ink border border-border " +
    "hover:bg-subtle hover:border-border-strong active:bg-[var(--border)]",
  ghost:
    "bg-transparent text-ink-muted " +
    "hover:bg-subtle hover:text-ink active:bg-[var(--border)]",
  danger:
    "bg-danger text-white shadow-card " +
    "hover:brightness-110 hover:shadow-[0_8px_26px_-6px_rgba(185,28,28,0.4)] active:brightness-95",
  success:
    "bg-success text-white shadow-card " +
    "hover:brightness-110 hover:shadow-[0_8px_26px_-6px_rgba(5,150,105,0.4)] active:brightness-95",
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
