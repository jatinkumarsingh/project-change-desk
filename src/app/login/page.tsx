"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ArrowRight, Sparkles } from "lucide-react";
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
    <div className="min-h-screen grid lg:grid-cols-[1.1fr_1fr]">
      {/* Left: form */}
      <div className="flex items-center justify-center px-6 py-10 lg:px-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5">
            <span
              aria-hidden
              className="flex h-9 w-9 items-center justify-center rounded-md text-sm font-bold text-white shadow-card"
              style={{ background: "var(--brand)" }}
            >
              P
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight">Project Change Desk</span>
              <span className="text-[10px] uppercase tracking-wider text-ink-subtle">
                AI-assisted change management
              </span>
            </div>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Enter your credentials, or pick a demo account below.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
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
              trailing={loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
            >
              {loading ? "Signing in" : "Sign in"}
            </Button>
            {error && (
              <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}
          </form>

          <div className="relative my-8">
            <div className="hairline" />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-bg px-3 text-[10px] uppercase tracking-wider text-ink-subtle">
              Demo accounts
            </span>
          </div>

          <p className="mb-3 text-[11px] text-ink-muted">
            All demo accounts use password{" "}
            <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[11px] text-ink">demo1234</code>
            . Click any account to prefill.
          </p>

          <div className="grid grid-cols-2 gap-1.5">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.email}
                type="button"
                onClick={() => setEmail(a.email)}
                className={cn(
                  "group flex items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-2 text-left transition-all",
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
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right: marketing panel (hidden on mobile) */}
      <div
        className="relative hidden lg:flex overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #0f766e 0%, #0a5951 50%, #164e63 100%)",
        }}
      >
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 backdrop-blur-sm text-[11px] font-medium tracking-wide">
            <Sparkles className="h-3 w-3" />
            AI-powered diffing
          </div>
          <div>
            <h2 className="text-4xl font-semibold tracking-tighter leading-[1.05]">
              Every change,
              <br />
              reviewed before
              <br />
              it ships.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              Upload a revised brief and a hosted LLM extracts structured changes with
              verbatim evidence. Reviewers approve or reject with full history. Marketing
              never sees unapproved specs.
            </p>
            <div className="mt-8 flex items-center gap-6 text-xs">
              <Stat label="Multi-tenant" />
              <Separator />
              <Stat label="Evidence-guarded" />
              <Separator />
              <Stat label="Server-authz" />
            </div>
          </div>
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 80%, rgba(255,255,255,0.12), transparent 50%), radial-gradient(circle at 80% 10%, rgba(255,255,255,0.08), transparent 50%)",
          }}
        />
      </div>
    </div>
  );
}

function Stat({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="h-1 w-1 rounded-full bg-white/60" />
      <span className="text-white/80">{label}</span>
    </div>
  );
}
function Separator() {
  return <span className="h-3 w-px bg-white/20" />;
}
