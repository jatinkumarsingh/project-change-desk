"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Loader2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Zap,
  Users,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Aurora } from "@/components/motion/aurora";
import { FadeIn, FadeInStagger, FadeInItem } from "@/components/motion/fade-in";
import { Magnetic } from "@/components/motion/magnetic-button";

const DEMO_ACCOUNTS = [
  { email: "designer@alpha.test", label: "Designer", org: "Alpha", color: "#0f766e" },
  { email: "reviewer@alpha.test", label: "Reviewer", org: "Alpha", color: "#0f766e" },
  { email: "marketing@alpha.test", label: "Marketing", org: "Alpha", color: "#0f766e" },
  { email: "admin@alpha.test", label: "Admin", org: "Alpha", color: "#0f766e" },
  { email: "designer@beta.test", label: "Designer", org: "Beta", color: "#b45309" },
  { email: "reviewer@beta.test", label: "Reviewer", org: "Beta", color: "#b45309" },
  { email: "admin@beta.test", label: "Admin", org: "Beta", color: "#b45309" },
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
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="relative min-h-screen grid lg:grid-cols-[1.05fr_1fr] overflow-hidden">
      <Aurora intensity="md" />

      {/* Left: form */}
      <div className="relative z-10 flex items-center justify-center px-6 py-10 lg:px-16">
        <FadeInStagger className="w-full max-w-sm" stagger={0.055} delay={0.05}>
          <FadeInItem className="mb-10 flex items-center gap-2.5">
            <motion.span
              initial={{ scale: 0.6, opacity: 0, rotate: -12 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden
              className="flex h-9 w-9 items-center justify-center rounded-md text-sm font-bold text-white shadow-[0_6px_24px_-4px_var(--brand-glow)]"
              style={{ background: "var(--brand)" }}
            >
              P
            </motion.span>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight">Project Change Desk</span>
              <span className="text-[10px] uppercase tracking-wider text-ink-subtle">
                AI-assisted change management
              </span>
            </div>
          </FadeInItem>

          <FadeInItem>
            <h1 className="text-[32px] font-semibold tracking-tightest leading-[1.05]">
              Welcome back.
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Sign in to continue, or pick a demo account below.
            </p>
          </FadeInItem>

          <FadeInItem className="mt-7">
            <form onSubmit={submit} className="space-y-3.5">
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
              <Magnetic className="w-full" strength={0.15}>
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
                  {loading ? "Signing in" : "Sign in"}
                </Button>
              </Magnetic>

              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400"
                >
                  {error}
                </motion.p>
              )}
            </form>
          </FadeInItem>

          <FadeInItem className="relative my-8">
            <div className="hairline" />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-bg px-3 text-[10px] uppercase tracking-wider text-ink-subtle">
              Demo accounts
            </span>
          </FadeInItem>

          <FadeInItem>
            <p className="mb-3 text-[11px] text-ink-muted">
              All demo accounts use password{" "}
              <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[11px] text-ink">
                demo1234
              </code>
              . Click any account to prefill.
            </p>
          </FadeInItem>

          <FadeInStagger className="grid grid-cols-2 gap-1.5" stagger={0.025} delay={0.1}>
            {DEMO_ACCOUNTS.map((a) => (
              <FadeInItem key={a.email} y={6}>
                <motion.button
                  type="button"
                  onClick={() => setEmail(a.email)}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className={cn(
                    "group w-full flex items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-2 text-left transition-all duration-250",
                    "hover:border-border-strong hover:shadow-card",
                    email === a.email && "border-[var(--brand)] shadow-focus-brand",
                  )}
                >
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-[10px] font-bold text-white"
                    style={{ background: a.color }}
                    aria-hidden
                  >
                    {a.org[0]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-medium text-ink leading-tight">
                      {a.org} {a.label}
                    </span>
                    <span className="block truncate text-[10px] text-ink-subtle font-mono">
                      {a.email}
                    </span>
                  </span>
                </motion.button>
              </FadeInItem>
            ))}
          </FadeInStagger>
        </FadeInStagger>
      </div>

      {/* Right: hero panel */}
      <div className="relative hidden lg:block overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, #042f2e 0%, #064e3b 40%, #0a2540 100%)",
          }}
        />
        {/* Animated grid pattern */}
        <motion.div
          aria-hidden
          className="absolute inset-0 opacity-25"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.25 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage:
              "radial-gradient(70% 50% at 60% 40%, black 0%, transparent 70%)",
            WebkitMaskImage:
              "radial-gradient(70% 50% at 60% 40%, black 0%, transparent 70%)",
          }}
        />
        {/* Drifting color blobs */}
        <motion.div
          aria-hidden
          className="absolute h-[70%] w-[70%] rounded-full blur-3xl"
          style={{ background: "rgba(45, 212, 191, 0.25)", left: "60%", top: "20%" }}
          animate={{ x: ["0%", "-10%", "5%", "0%"], y: ["0%", "15%", "-10%", "0%"] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="absolute h-[60%] w-[60%] rounded-full blur-3xl"
          style={{ background: "rgba(99, 102, 241, 0.2)", left: "20%", top: "60%" }}
          animate={{ x: ["0%", "15%", "-10%", "0%"], y: ["0%", "-10%", "10%", "0%"] }}
          transition={{ duration: 26, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />

        {/* Content */}
        <div className="relative z-10 flex h-full flex-col justify-between p-14 text-white">
          <FadeIn delay={0.1}>
            <span className="glass inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-[11px] font-medium tracking-wide text-white/80">
              <Sparkles className="h-3 w-3" />
              Powered by Groq · openai/gpt-oss-120b
            </span>
          </FadeIn>

          <FadeInStagger stagger={0.1} delay={0.25}>
            <FadeInItem>
              <h2 className="text-5xl font-semibold tracking-tightest leading-[1] bg-gradient-to-br from-white via-white to-white/60 bg-clip-text text-transparent">
                Every change,
                <br />
                reviewed before
                <br />
                it ships.
              </h2>
            </FadeInItem>
            <FadeInItem>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
                Upload a revised brief. The LLM extracts structured changes with
                verbatim evidence. Reviewers approve or reject with full history.
                Marketing never sees unapproved specs.
              </p>
            </FadeInItem>

            <FadeInItem>
              <div className="mt-10 grid grid-cols-3 gap-4 text-xs">
                <Feature
                  icon={<ShieldCheck className="h-3.5 w-3.5" />}
                  label="Multi-tenant"
                  value="2 orgs"
                />
                <Feature
                  icon={<Zap className="h-3.5 w-3.5" />}
                  label="Latency"
                  value="~1.1s"
                />
                <Feature
                  icon={<Users className="h-3.5 w-3.5" />}
                  label="Roles"
                  value="4 tiers"
                />
              </div>
            </FadeInItem>
          </FadeInStagger>
        </div>
      </div>
    </div>
  );
}

function Feature({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="glass rounded-lg border border-white/10 p-3">
      <div className="flex items-center gap-1.5 text-white/60">
        {icon}
        <span className="text-[10px] uppercase tracking-wider">{label}</span>
      </div>
      <p className="mt-1.5 text-sm font-semibold tracking-tight text-white">{value}</p>
    </div>
  );
}
