import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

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
          DEFAULT: "var(--brand)",
          foreground: "var(--brand-fg)",
          soft: "var(--brand-soft)",
          ink: "var(--brand-ink)",
        },
        // Fixed dark palette as literals so Tailwind opacity modifiers (bg-surface/80) work.
        // Keep in sync with the CSS variables in globals.css.
        bg: "#08090a",
        panel: "#0c0d0e",
        surface: "#111214",
        elevated: "#17181b",
        subtle: "#1c1d21",
        border: "rgba(255, 255, 255, 0.07)",
        "border-strong": "rgba(255, 255, 255, 0.12)",
        ink: {
          DEFAULT: "#f7f8f8",
          muted: "#9ba0a8",
          subtle: "#767b83",
        },
        success: "#4cb782",
        danger: "#eb5757",
        warning: "#f2994a",
        info: "#4ea7fc",
        violet: "#a78bfa",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "6px",
        md: "8px",
        lg: "10px",
        xl: "12px",
        "2xl": "16px",
        "3xl": "24px",
      },
      boxShadow: {
        card: "inset 0 1px 0 rgba(255,255,255,0.05), 0 1px 2px rgba(0,0,0,0.4)",
        pop: "inset 0 1px 0 rgba(255,255,255,0.06), 0 8px 24px -8px rgba(0,0,0,0.7), 0 2px 6px rgba(0,0,0,0.4)",
        float:
          "inset 0 1px 0 rgba(255,255,255,0.06), 0 24px 64px -16px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.08)",
        "brand-glow": "0 0 0 1px var(--brand), 0 8px 28px -6px var(--brand-glow)",
        "focus-brand": "0 0 0 3px var(--brand-soft)",
      },
      letterSpacing: {
        tight: "-0.015em",
        tighter: "-0.03em",
        tightest: "-0.045em",
      },
      transitionTimingFunction: {
        premium: "cubic-bezier(0.32, 0.72, 0, 1)",
        spring: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      transitionDuration: {
        250: "250ms",
        400: "400ms",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.5", transform: "scale(0.85)" },
        },
        "edge-travel": {
          "0%": { offsetDistance: "0%", opacity: "0" },
          "12%": { opacity: "1" },
          "88%": { opacity: "1" },
          "100%": { offsetDistance: "100%", opacity: "0" },
        },
      },
      animation: {
        shimmer: "shimmer 2.5s linear infinite",
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
        "edge-travel": "edge-travel 5s cubic-bezier(0.45, 0, 0.55, 1) infinite alternate",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
