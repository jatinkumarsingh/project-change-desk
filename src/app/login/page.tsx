"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EdgeBeam } from "@/components/motion/edge-beam";
import { FadeIn, FadeInItem, FadeInStagger } from "@/components/motion/fade-in";
import { cn } from "@/lib/cn";

const DEMO_ACCOUNTS = [
  { email: "designer@alpha.test", label: "Designer", org: "Alpha", color: "#0f766e" },
  { email: "reviewer@alpha.test", label: "Reviewer", org: "Alpha", color: "#0f766e" },
  { email: "marketing@alpha.test", label: "Marketing", org: "Alpha", color: "#0f766e" },
  { email: "admin@alpha.test", label: "Admin", org: "Alpha", color: "#0f766e" },
  { email: "designer@beta.test", label: "Designer", org: "Beta", color: "#b45309" },
  { email: "reviewer@beta.test", label: "Reviewer", org: "Beta", color: "#b45309" },
  { email: "admin@beta.test", label: "Admin", org: "Beta", color: "#b45309" },
];

// How the product works: shown as a bordered grid on the landing
const STEPS = [
  { n: "01", title: "Upload", body: "Drop a revised brief as plain text or PDF. Every upload becomes an immutable version." },
  { n: "02", title: "Compare", body: "The model extracts each changed field with the exact sentence it came from." },
  { n: "03", title: "Review", body: "Reviewers approve or reject line by line. Every decision lands in the audit log." },
  { n: "04", title: "Notify", body: "Affected departments are alerted, and only see changes that have been cleared." },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-bg">
      {/* Vercel-style guide rails and a single, quiet top light */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[520px] [background:radial-gradient(50%_60%_at_30%_0%,rgba(255,255,255,0.07),transparent_70%)]" />
        {/* Whitish light drop: a soft angled cone falling from the top */}
        <div className="absolute -top-[10%] left-[8%] h-[115%] w-[55%] origin-top -rotate-[18deg] blur-2xl [background:conic-gradient(from_180deg_at_50%_0%,transparent_165deg,rgba(255,255,255,0.14)_175deg,rgba(255,255,255,0.28)_180deg,rgba(255,255,255,0.14)_185deg,transparent_195deg)] [mask-image:linear-gradient(to_bottom,#000_10%,transparent_85%)]" />
        <div className="absolute -top-40 left-[18%] h-80 w-[34rem] rounded-full bg-white/[0.12] blur-[90px]" />
        <div className="mx-auto h-full max-w-[1240px] border-x border-dashed border-white/[0.06]" />
      </div>

      {/* Top bar */}
      <header className="relative z-10 border-b border-white/[0.06]">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-6 lg:px-10">
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">Change Desk</span>
          </div>
          <span className="hidden items-center gap-2 text-[13px] text-ink-muted sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Demo environment
          </span>
        </div>
      </header>

      <div className="relative z-10 mx-auto grid max-w-[1240px] items-center gap-14 px-6 py-14 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[1fr_420px] lg:px-10 lg:py-16">
        {/* Hero */}
        <div className="hidden min-w-0 lg:block">
          <FadeInStagger stagger={0.08} delay={0.05}>
            <FadeInItem>
              <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-ink-subtle">
                Change management for project briefs
              </p>
            </FadeInItem>
            <FadeInItem>
              <h1 className="mt-5 max-w-[640px] text-[64px] font-semibold leading-[1] tracking-[-0.055em] text-white xl:text-[72px]">
                Every change, reviewed before it ships.
              </h1>
            </FadeInItem>
            <FadeInItem>
              <p className="mt-6 max-w-[520px] text-[18px] leading-[1.55] text-ink-muted">
                Upload a revised brief and get a structured list of what changed, with evidence.
                Your reviewers sign off, and the right teams hear about it.
              </p>
            </FadeInItem>
          </FadeInStagger>

          <FadeIn delay={0.35} className="relative mt-14">
            <div className="grid grid-cols-2 border-l border-t border-white/[0.08]">
              {STEPS.map((s) => (
                <div
                  key={s.n}
                  className="group relative border-b border-r border-white/[0.08] p-6 transition-colors duration-300 hover:bg-white/[0.02]"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[12px] text-ink-subtle">{s.n}</span>
                    <h3 className="text-[15px] font-medium tracking-[-0.01em] text-ink">{s.title}</h3>
                  </div>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">{s.body}</p>
                </div>
              ))}
            </div>
            <Crosshair className="-left-[5px] -top-[5px]" />
            <Crosshair className="-bottom-[5px] -right-[5px]" />
          </FadeIn>
        </div>

        {/* Form */}
        <FadeIn delay={0.15} y={12} className="w-full">
          <div className="mb-8 lg:hidden">
            <h1 className="text-[36px] font-semibold leading-[1.05] tracking-[-0.045em] text-white">
              Every change, reviewed before it ships.
            </h1>
          </div>

          <EdgeBeam radius={16} duration={5}>
            <div className="rounded-2xl border border-border bg-surface p-7 shadow-float">
              <h2 className="text-[22px] font-semibold tracking-[-0.03em] text-ink">Log in to your workspace</h2>
              <p className="mt-1 text-[13px] text-ink-muted">Sign in, or pick a demo account below.</p>

              <form onSubmit={submit} className="mt-6 space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full"
                  size="lg"
                  trailing={
                    loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ArrowRight className="h-4 w-4 transition-transform duration-250 group-hover:translate-x-0.5" />
                    )
                  }
                >
                  {loading ? "Signing in" : "Continue"}
                </Button>

                <AnimatePresence>
                  {error && (
                    <motion.p
                      role="alert"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden rounded-md border border-danger/25 bg-danger/10 px-3 py-2 text-xs text-[#ff8b8b]"
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
              </form>

              <div className="relative my-6 flex items-center gap-3">
                <div className="hairline" />
                <span className="shrink-0 text-[11px] text-ink-subtle">Demo accounts</span>
                <div className="hairline" />
              </div>

              <p className="mb-3 text-xs text-ink-muted">
                Password{" "}
                <code className="rounded border border-border bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-ink">
                  demo1234
                </code>{" "}
                for all. Click to prefill.
              </p>

              <div className="grid grid-cols-2 gap-1.5">
                {DEMO_ACCOUNTS.map((a) => {
                  const selected = email === a.email;
                  return (
                    <button
                      key={a.email}
                      type="button"
                      onClick={() => setEmail(a.email)}
                      aria-pressed={selected}
                      className={cn(
                        "group relative flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-[border-color,background-color,transform] duration-150 active:scale-[0.98]",
                        selected
                          ? "border-[color-mix(in_oklab,var(--brand-ink)_55%,transparent)] bg-[var(--brand-soft)]"
                          : "border-border bg-white/[0.02] hover:border-border-strong hover:bg-white/[0.04]",
                      )}
                    >
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                        style={{ background: a.color }}
                        aria-hidden
                      >
                        {a.org[0]}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-medium leading-tight text-ink">
                          {a.org} {a.label}
                        </span>
                        <span className="block truncate font-mono text-[10.5px] text-ink-subtle">{a.email}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </EdgeBeam>
        </FadeIn>
      </div>
    </div>
  );
}

function Crosshair({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute h-[11px] w-[11px]", className)}>
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-ink-muted" />
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-ink-muted" />
    </span>
  );
}

function LogoMark() {
  // Two offset strokes: a "before" and an "after" version
  return (
    <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-white">
      <rect x="3" y="3" width="12" height="12" rx="2.5" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.75" />
      <rect x="9" y="9" width="12" height="12" rx="2.5" fill="currentColor" />
    </svg>
  );
}
