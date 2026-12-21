import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        brand: {
          DEFAULT: "var(--brand, #0f766e)",
          foreground: "var(--brand-fg, #ffffff)",
          soft: "var(--brand-soft, rgba(15, 118, 110, 0.08))",
        },
        bg: "var(--bg, #fafaf9)",
        surface: "var(--surface, #ffffff)",
        subtle: "var(--subtle, #f5f5f4)",
        border: "var(--border, #e7e5e4)",
        "border-strong": "var(--border-strong, #d6d3d1)",
        ink: {
          DEFAULT: "var(--ink, #1c1917)",
          muted: "var(--ink-muted, #57534e)",
          subtle: "var(--ink-subtle, #a8a29e)",
        },
        success: "#059669",
        danger: "#b91c1c",
        warning: "#ea580c",
        info: "#2563eb",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "6px",
        md: "8px",
        lg: "12px",
        xl: "16px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.03)",
        pop: "0 8px 24px rgba(15, 23, 42, 0.08)",
        "focus-brand": "0 0 0 3px var(--brand-soft, rgba(15, 118, 110, 0.18))",
      },
      letterSpacing: {
        tight: "-0.015em",
        tighter: "-0.03em",
      },
      transitionTimingFunction: {
        premium: "cubic-bezier(0.32, 0.72, 0, 1)",
      },
    },
  },
  plugins: [],
} satisfies Config;
