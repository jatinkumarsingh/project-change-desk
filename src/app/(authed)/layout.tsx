import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  CheckCircle2,
  ClipboardCheck,
  Bell,
  Settings,
  LogOut,
} from "lucide-react";
import { getTheme } from "@/lib/theme";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { NavItems } from "@/components/layout/top-nav";

export default async function AuthedLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [org, pendingCount, alertCount, theme] = await Promise.all([
    prisma.organisation.findUnique({
      where: { id: session.user.orgId },
      select: { name: true, slug: true, brandingPrimary: true },
    }),
    prisma.changeItem.count({
      where: {
        status: "PENDING",
        diff: { project: { orgId: session.user.orgId } },
      },
    }),
    prisma.alert.count({ where: { orgId: session.user.orgId } }),
    getTheme(),
  ]);

  const role = session.user.role;

  const navItems = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard className="h-3.5 w-3.5" />,
    },
    ...(role === "REVIEWER" || role === "ADMIN"
      ? [
          {
            href: "/review",
            label: "Review",
            icon: <ClipboardCheck className="h-3.5 w-3.5" />,
            badge: pendingCount,
          },
        ]
      : []),
    {
      href: "/approved",
      label: "Approved",
      icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    },
    ...(role === "MARKETING" || role === "ADMIN"
      ? [
          {
            href: "/alerts",
            label: "Alerts",
            icon: <Bell className="h-3.5 w-3.5" />,
            badge: alertCount,
          },
        ]
      : []),
    ...(role === "ADMIN"
      ? [
          {
            href: "/admin/org",
            label: "Settings",
            icon: <Settings className="h-3.5 w-3.5" />,
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-border glass">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-5 px-6">
          {/* Brand */}
          <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0 group">
            <span
              aria-hidden
              className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold text-white shadow-[0_6px_18px_-4px_var(--brand-glow)] transition-transform duration-250 group-hover:scale-105"
              style={{ background: "var(--brand)" }}
            >
              {(org?.name ?? "P")[0]}
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[13px] font-semibold tracking-tight text-ink">
                {org?.name ?? "Change Desk"}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-ink-subtle">
                Change Desk
              </span>
            </span>
          </Link>

          <NavItems items={navItems} />

          <div className="ml-auto flex items-center gap-2.5">
            <ThemeToggle theme={theme} />
            <span className="hidden h-6 w-px bg-border sm:block" />
            <div className="hidden text-right sm:block">
              <p className="text-xs font-medium text-ink leading-none">{session.user.name}</p>
              <p className="mt-1 text-[10px] uppercase tracking-wider text-ink-subtle leading-none">
                {role}
              </p>
            </div>
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white shadow-[0_4px_14px_-3px_var(--brand-glow)]"
              style={{ background: "var(--brand)" }}
              aria-hidden
            >
              {(session.user.name ?? "?")[0]}
            </div>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                aria-label="Sign out"
                className="flex h-8 w-8 items-center justify-center rounded-md text-ink-muted transition-colors duration-250 hover:bg-subtle hover:text-ink"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
