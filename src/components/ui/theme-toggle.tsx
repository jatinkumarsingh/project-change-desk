"use client";

import { Moon, Sun } from "lucide-react";
import { useTransition } from "react";
import { toggleTheme } from "@/app/actions/theme";

export function ThemeToggle({ theme }: { theme: "light" | "dark" }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      onClick={() => start(() => toggleTheme())}
      disabled={pending}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className="relative flex h-8 w-8 items-center justify-center rounded-md text-ink-muted transition-all duration-250 hover:bg-subtle hover:text-ink active:scale-95"
    >
      <Sun
        className={`absolute h-4 w-4 transition-all duration-400 ease-spring ${
          theme === "light"
            ? "rotate-0 scale-100 opacity-100"
            : "-rotate-90 scale-50 opacity-0"
        }`}
      />
      <Moon
        className={`absolute h-4 w-4 transition-all duration-400 ease-spring ${
          theme === "dark"
            ? "rotate-0 scale-100 opacity-100"
            : "rotate-90 scale-50 opacity-0"
        }`}
      />
    </button>
  );
}
