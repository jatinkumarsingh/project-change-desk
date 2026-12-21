import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { auth, signOut } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NavItems, type NavItem } from "@/components/layout/top-nav";
import { CommandMenuProvider, CommandMenuTrigger } from "@/components/layout/command-menu";

export default async function AuthedLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [org, pendingCount, alertCount, projects] = await Promise.all([
    prisma.organisation.findUnique({
      where: { id: session.user.orgId },
      select: { name: true, slug: true, brandingPrimary: true },
    }),
    prisma.changeItem.count({
      where: { status: "PENDING", diff: { project: { orgId: session.user.orgId } } },
    }),
    prisma.alert.count({ where: { orgId: session.user.orgId } }),
    prisma.project.findMany({
      where: { orgId: session.user.orgId },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const role = session.user.role;
  const orgName = org?.name ?? "Change Desk";

  const navItems: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
    ...(role === "REVIEWER" || role === "ADMIN"
      ? [{ href: "/review", label: "Review", icon: "review" as const, badge: pendingCount }]
      : []),
    { href: "/approved", label: "Approved", icon: "approved" },
    ...(role === "MARKETING" || role === "ADMIN"
      ? [{ href: "/alerts", label: "Alerts", icon: "alerts" as const, badge: alertCount }]
      : []),
    ...(role === "ADMIN" ? [{ href: "/admin/org", label: "Settings", icon: "settings" as const }] : []),
  ];

  const signOutAction = async () => {
    "use server";
    await signOut({ redirectTo: "/login" });
  };

  return (
    <CommandMenuProvider nav={navItems} projects={projects}>
      <div className="min-h-screen bg-bg lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Sidebar */}
        <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:px-3.5 lg:py-4">
          <Link
            href="/dashboard"
            className="group mb-4 flex h-11 items-center gap-3 rounded-lg px-2.5 transition-colors hover:bg-white/[0.04]"
          >
            <OrgMark name={orgName} size="md" />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[15px] font-semibold tracking-[-0.02em] text-ink">{orgName}</span>
              <span className="block text-[12px] text-ink-subtle">Change Desk</span>
            </span>
          </Link>

          <CommandMenuTrigger className="mb-6" />

          <p className="mb-2 px-2.5 text-[12px] font-medium text-ink-subtle">Workspace</p>
          <NavItems items={navItems} />

          <div className="mt-auto">
            <div className="flex items-center gap-3 rounded-lg border border-border bg-white/[0.02] px-2.5 py-2.5">
              <span
                aria-hidden
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-white/20 to-white/5 text-[13px] font-semibold text-ink ring-1 ring-inset ring-white/10"
              >
                {(session.user.name ?? "?")[0]}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{session.user.name}</p>
                <p className="text-[12px] capitalize text-ink-subtle">{role.toLowerCase()}</p>
              </div>
              <form action={signOutAction}>
                <button
                  type="submit"
                  aria-label="Sign out"
                  title="Sign out"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-ink-subtle transition-colors hover:bg-white/[0.06] hover:text-ink"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </aside>

        {/* Content */}
        <div className="min-w-0 lg:py-2 lg:pr-2">
          {/* Mobile header */}
          <header className="glass sticky top-0 z-30 border-b border-border lg:hidden">
            <div className="flex h-12 items-center gap-2 px-4">
              <Link href="/dashboard" className="flex items-center gap-2 text-[13px] font-semibold">
                <OrgMark name={orgName} size="sm" />
                {orgName}
              </Link>
              <div className="ml-auto flex items-center gap-1">
                <CommandMenuTrigger compact />
                <form action={signOutAction}>
                  <button
                    type="submit"
                    aria-label="Sign out"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-ink-muted hover:bg-white/[0.06] hover:text-ink"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>
            <div className="px-3 pb-2">
              <NavItems items={navItems} orientation="horizontal" />
            </div>
          </header>

          {/* Inset panel */}
          <div className="relative min-h-screen overflow-hidden bg-panel lg:min-h-[calc(100vh-1rem)] lg:rounded-xl lg:border lg:border-border lg:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
              style={{
                background:
                  "radial-gradient(60% 100% at 50% 0%, color-mix(in oklab, var(--brand) 9%, transparent), transparent 70%)",
              }}
            />
            <main className="relative mx-auto max-w-[1200px] px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
              {children}
            </main>
          </div>
        </div>
      </div>
    </CommandMenuProvider>
  );
}

function OrgMark({ name, size }: { name: string; size: "sm" | "md" }) {
  return (
    <span
      aria-hidden
      className={
        (size === "md" ? "h-8 w-8 rounded-lg text-[14px] " : "h-6 w-6 rounded-md text-[11px] ") +
        "flex shrink-0 items-center justify-center font-bold text-[var(--brand-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_8px_-2px_var(--brand-glow)]"
      }
      style={{ background: "linear-gradient(135deg, color-mix(in oklab, var(--brand) 80%, white), var(--brand))" }}
    >
      {name[0]}
    </span>
  );
}
