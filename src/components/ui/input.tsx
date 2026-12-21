import * as React from "react";
import { cn } from "@/lib/cn";

const field =
  "w-full rounded-md border border-border bg-white/[0.03] text-[13px] text-ink " +
  "shadow-[inset_0_1px_2px_rgba(0,0,0,0.3)] placeholder:text-ink-subtle " +
  "transition-[border-color,box-shadow,background-color] duration-150 " +
  "hover:border-border-strong " +
  "focus:outline-none focus:border-[color-mix(in_oklab,var(--brand-ink)_70%,transparent)] focus:bg-white/[0.04] " +
  "focus:shadow-[0_0_0_3px_var(--brand-soft)] " +
  "disabled:cursor-not-allowed disabled:opacity-50";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return <input ref={ref} className={cn(field, "flex h-9 px-3", className)} {...props} />;
  },
);

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} className={cn(field, "flex min-h-[72px] px-3 py-2", className)} {...props} />;
});

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, ...props }, ref) {
    return (
      <select
        ref={ref}
        className={cn(field, "flex h-9 cursor-pointer px-2.5 [&>option]:bg-elevated", className)}
        {...props}
      />
    );
  },
);
