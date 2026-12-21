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
  "group relative inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap font-medium select-none " +
  "transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-spring " +
  "disabled:pointer-events-none disabled:opacity-45 active:scale-[0.97]";

const variants: Record<Variant, string> = {
  // Brand fill with a top sheen and a glow on hover
  primary:
    "bg-[var(--brand)] text-[var(--brand-fg)] " +
    "shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_0_0_1px_color-mix(in_oklab,var(--brand)_70%,black),0_1px_2px_rgba(0,0,0,0.5)] " +
    "hover:bg-[color-mix(in_oklab,var(--brand)_88%,white)] " +
    "hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_0_0_1px_color-mix(in_oklab,var(--brand)_70%,black),0_6px_20px_-4px_var(--brand-glow)]",
  secondary:
    "bg-white/[0.04] text-ink border border-border shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] " +
    "hover:bg-white/[0.07] hover:border-border-strong",
  ghost: "bg-transparent text-ink-muted hover:bg-white/[0.05] hover:text-ink",
  danger:
    "bg-danger/10 text-[#ff8b8b] border border-danger/25 " +
    "hover:bg-danger/[0.18] hover:border-danger/40",
  success:
    "bg-success/10 text-[#6fd3a0] border border-success/25 " +
    "hover:bg-success/[0.18] hover:border-success/40",
};

const sizes: Record<Size, string> = {
  sm: "h-7 px-2.5 text-xs rounded-md",
  md: "h-8 px-3 text-[13px] rounded-md",
  lg: "h-10 px-4 text-sm rounded-lg",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", leading, trailing, children, ...props },
  ref,
) {
  return (
    <button ref={ref} className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {leading}
      {children}
      {trailing}
    </button>
  );
});
