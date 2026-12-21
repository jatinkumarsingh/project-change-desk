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
import { cn } from "@/lib/cn";

export default async function AuthedLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [org, pendingCount, alertCount] = await Promise.all([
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
  ]);

  const role = session.user.role;

  return (
    <div className="min-h-screen">
      {/* Sticky top nav */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-5 px-6">
          {/* Brand */}
          <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
            <span
              aria-hidden
              className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold text-white shadow-card"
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

          {/* Nav */}
          <nav className="flex items-center gap-0.5">
            <NavLink href="/dashboard" icon={<LayoutDashboard className="h-3.5 w-3.5" />}>
              Dashboard
            </NavLink>
            {(role === "REVIEWER" || role === "ADMIN") && (
              <NavLink
                href="/review"
                icon={<ClipboardCheck className="h-3.5 w-3.5" />}
                badge={pendingCount > 0 ? pendingCount : undefined}
              >
                Review
              </NavLink>
            )}
            <NavLink href="/approved" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
              Approved
            </NavLink>
            {(role === "MARKETING" || role === "ADMIN") && (
              <NavLink
                href="/alerts"
                icon={<Bell className="h-3.5 w-3.5" />}
                badge={alertCount > 0 ? alertCount : undefined}
              >
                Alerts
              </NavLink>
            )}
            {role === "ADMIN" && (
              <NavLink href="/admin/org" icon={<Settings className="h-3.5 w-3.5" />}>
                Settings
              </NavLink>
            )}
          </nav>

          {/* Right side: user + sign out */}
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-medium text-ink leading-none">{session.user.name}</p>
              <p className="mt-1 text-[10px] uppercase tracking-wider text-ink-subtle leading-none">
                {role}
              </p>
            </div>
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white"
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
                className="flex h-8 w-8 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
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

function NavLink({
  href,
  icon,
  badge,
  children,
}: {
  href: string;
  icon?: React.ReactNode;
  badge?: number;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium",
        "text-ink-muted transition-colors duration-150",
        "hover:bg-subtle hover:text-ink",
      )}
    >
      {icon}
      <span>{children}</span>
      {badge !== undefined && (
        <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--brand)] px-1 text-[10px] font-semibold text-white">
          {badge}
        </span>
      )}
    </Link>
  );
}
