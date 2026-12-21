"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Bell,
  CheckCircle2,
  ClipboardCheck,
  LayoutDashboard,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";

export type NavIconName = "dashboard" | "review" | "approved" | "alerts" | "settings";

export const NAV_ICONS: Record<NavIconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  review: ClipboardCheck,
  approved: CheckCircle2,
  alerts: Bell,
  settings: Settings,
};

export type NavItem = {
  href: string;
  label: string;
  icon: NavIconName;
  badge?: number;
};

export function NavItems({
  items,
  orientation = "vertical",
}: {
  items: NavItem[];
  orientation?: "vertical" | "horizontal";
}) {
  const pathname = usePathname();
  const vertical = orientation === "vertical";
  return (
    <nav
      className={cn(
        "relative flex",
        vertical ? "flex-col gap-0.5" : "items-center gap-1 overflow-x-auto",
      )}
    >
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = NAV_ICONS[item.icon];
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative flex shrink-0 items-center gap-3 rounded-lg px-2.5 text-[14px] font-medium tracking-[-0.01em] transition-colors duration-150",
              vertical ? "h-9" : "h-9 px-3",
              active ? "text-ink" : "text-ink-muted hover:bg-white/[0.04] hover:text-ink",
            )}
          >
            {active && (
              <motion.span
                layoutId={`nav-active-${orientation}`}
                className="absolute inset-0 rounded-lg bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
            <Icon
              className={cn(
                "relative h-[18px] w-[18px] shrink-0 transition-colors",
                active ? "text-ink" : "text-ink-subtle group-hover:text-ink-muted",
              )}
              strokeWidth={1.75}
            />
            <span className="relative flex-1 truncate">{item.label}</span>
            {item.badge !== undefined && item.badge > 0 && (
              <span
                className={cn(
                  "relative flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11.5px] font-semibold tabular-nums",
                  active
                    ? "bg-[var(--brand)] text-[var(--brand-fg)]"
                    : "bg-white/[0.07] text-ink-muted",
                )}
              >
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
